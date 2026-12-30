pub(crate) mod dictionary;
mod properties;
use crate::rules::{schema, Policy};
use dictionary::Dictionary;
use regex::Regex;
use serde_json::Value;
use std::{collections::BTreeMap, fs, io::Read, path::Path};

fn read(file: &str) -> Result<String, String> {
    read_encoded(file).map(|pair| pair.0)
}
fn read_encoded(file: &str) -> Result<(String, &'static str), String> {
    let p = Path::new(file);
    if p.is_symlink() || !p.is_file() {
        return Err("Expected regular file".into());
    }
    let mut text = Vec::new();
    fs::File::open(p)
        .map_err(|e| e.to_string())?
        .take(2097153)
        .read_to_end(&mut text)
        .map_err(|e| e.to_string())?;
    if text.len() > 2097152 {
        return Err("File exceeds 2 MiB".into());
    }
    crate::encoding::decode(&text)
}
fn collect(value: &Value, path: String, out: &mut BTreeMap<String, String>) {
    match value {
        Value::Object(map) => {
            for (key, item) in map {
                collect(
                    item,
                    format!("{path}/{}", key.replace('~', "~0").replace('/', "~1")),
                    out,
                )
            }
        }
        Value::Array(list) => {
            for (index, item) in list.iter().enumerate() {
                collect(item, format!("{path}/{index}"), out)
            }
        }
        Value::String(s) => {
            out.insert(path, s.clone());
        }
        _ => {}
    }
}
fn parse(file: &str, text: &str) -> Result<BTreeMap<String, String>, String> {
    let ext = Path::new(file)
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("");
    let text = text.trim_start_matches('\u{feff}');
    let mut map = BTreeMap::new();
    match ext {
        "json" | "arb" | "yaml" | "yml" | "json5" | "jsonc" => {
            let root: Value = match ext {
                "json5" | "jsonc" => {
                    json5::from_str::<Dictionary>(text)
                        .map_err(|e| e.to_string())?
                        .0
                }
                "yaml" | "yml" => {
                    if Regex::new(r"(?m)(?:^|[\s,\[{])(?:!|[&*][^\s]+)")
                        .map_err(|e| e.to_string())?
                        .is_match(text)
                    {
                        return Err("Restricted YAML syntax".into());
                    }
                    serde_yaml_ng::from_str(text).map_err(|e| e.to_string())?
                }
                _ => {
                    serde_json::from_str::<Dictionary>(text)
                        .map_err(|e| e.to_string())?
                        .0
                }
            };
            collect(&root, String::new(), &mut map);
            if ext == "arb" {
                map.retain(|k, _| !k.starts_with("/@"))
            }
        }
        "xml" | "resx" | "xlf" | "xliff" => {
            let doc = roxmltree::Document::parse(text).map_err(|e| e.to_string())?;
            let mut indexes = std::collections::HashMap::new();
            for parent in doc.descendants().filter(|n| {
                n.is_element() && matches!(n.tag_name().name(), "string-array" | "unit" | "xliff")
            }) {
                for (index, child) in parent
                    .children()
                    .filter(|n| {
                        n.is_element() && matches!(n.tag_name().name(), "item" | "segment" | "file")
                    })
                    .enumerate()
                {
                    indexes.insert(child.id(), index);
                }
            }
            let multiple_files = doc
                .descendants()
                .filter(|n| n.tag_name().name() == "file")
                .take(2)
                .count()
                > 1;
            for node in doc.descendants().filter(|n| n.is_element()) {
                let Some(parent) = node.parent_element() else {
                    continue;
                };
                let key = match node.tag_name().name() {
                    "string" if node.attribute("translatable") != Some("false") => {
                        node.attribute("name").map(str::to_owned)
                    }
                    "value"
                        if parent.attribute("mimetype").is_none()
                            && parent
                                .attribute("type")
                                .is_none_or(|t| t.split(',').next() == Some("System.String")) =>
                    {
                        parent.attribute("name").map(str::to_owned)
                    }
                    "target"
                        if !node
                            .ancestors()
                            .any(|n| n.attribute("translate") == Some("no")) =>
                    {
                        let unit = node
                            .ancestors()
                            .find(|n| matches!(n.tag_name().name(), "unit" | "trans-unit"));
                        let file = node.ancestors().find(|n| n.tag_name().name() == "file");
                        let file_id = if let Some(f) = file.filter(|_| multiple_files) {
                            Some(
                                match f.attribute("original").or_else(|| f.attribute("id")) {
                                    Some(name) => serde_json::json!(name),
                                    None => serde_json::json!(indexes
                                        .get(&f.id())
                                        .ok_or("Missing XLIFF file identity")?),
                                },
                            )
                        } else {
                            None
                        };
                        let segment = if parent.tag_name().name() == "segment" {
                            Some(match parent.attribute("id") {
                                Some(name) => serde_json::json!(name),
                                None => serde_json::json!(indexes
                                    .get(&parent.id())
                                    .ok_or("Missing XLIFF segment identity")?),
                            })
                        } else {
                            None
                        };
                        let id = unit
                            .and_then(|n| n.attribute("id").or_else(|| n.attribute("name")))
                            .ok_or("Missing XLIFF unit identifier")?;
                        if file_id.is_none() && segment.is_none() {
                            Some(id.to_owned())
                        } else {
                            Some(serde_json::json!([file_id, id, segment]).to_string())
                        }
                    }
                    "item"
                        if parent.attribute("translatable") != Some("false")
                            && matches!(parent.tag_name().name(), "string-array" | "plurals") =>
                    {
                        let name = parent
                            .attribute("name")
                            .ok_or("Missing Android resource name")?;
                        let item = if parent.tag_name().name() == "plurals" {
                            serde_json::json!(node
                                .attribute("quantity")
                                .ok_or("Missing plural quantity")?)
                        } else {
                            serde_json::json!(indexes[&node.id()])
                        };
                        Some(serde_json::json!([name, item]).to_string())
                    }
                    _ => None,
                };
                if let Some(key) = key {
                    let value = node
                        .descendants()
                        .filter(|x| x.is_text())
                        .filter_map(|x| x.text())
                        .collect::<String>();
                    if map.insert(key, value).is_some() {
                        return Err("Duplicate XML key".into());
                    }
                }
            }
        }
        "php" => map = crate::scanner::php_strings(text)?,
        "properties" => map = properties::parse(text)?,
        "strings" => {
            let tokens = Regex::new(
                r#"(?s)/\*.*?\*/|//[^\r\n]*|("(?:[^"\\]|\\.)*")\s*=\s*("(?:[^"\\]|\\.)*")\s*;"#,
            )
            .map_err(|e| e.to_string())?;
            let mut last = 0;
            for m in tokens.captures_iter(text) {
                let span = m.get(0).unwrap();
                if !text[last..span.start()].trim().is_empty() {
                    return Err("Invalid Apple strings entry".into());
                }
                last = span.end();
                if m.get(1).is_none() {
                    continue;
                }
                let key = serde_json::from_str::<String>(&m[1]).map_err(|e| e.to_string())?;
                let value = serde_json::from_str::<String>(&m[2]).map_err(|e| e.to_string())?;
                if map.insert(key, value).is_some() {
                    return Err("Duplicate key".into());
                }
            }
            if !text[last..].trim().is_empty() {
                return Err("Invalid Apple strings entry".into());
            }
        }
        "po" | "pot" => {
            let normalized = text.replace("\r\n", "\n");
            for block in normalized.split("\n\n") {
                let mut fields = BTreeMap::<String, String>::new();
                let mut field = String::new();
                for line in block
                    .lines()
                    .map(str::trim)
                    .filter(|l| !l.is_empty() && !l.starts_with('#'))
                {
                    let pos = line.find('"').ok_or("Malformed PO field")?;
                    if pos > 0 {
                        field = line[..pos].trim().to_string();
                        if fields.contains_key(&field) {
                            return Err("Duplicate PO field".into());
                        }
                    }
                    let value: String =
                        serde_json::from_str(&line[pos..]).map_err(|e| e.to_string())?;
                    fields.entry(field.clone()).or_default().push_str(&value);
                }
                let Some(id) = fields.get("msgid").filter(|id| !id.is_empty()) else {
                    continue;
                };
                for (name, value) in &fields {
                    if let Some(index) = name.strip_prefix("msgstr") {
                        let key = serde_json::json!([fields.get("msgctxt"), id, index]).to_string();
                        let value = if ext != "pot" {
                            value
                        } else if index.is_empty() || index == "[0]" {
                            id
                        } else {
                            fields.get("msgid_plural").unwrap_or(id)
                        };
                        if map.insert(key, value.clone()).is_some() {
                            return Err("Duplicate PO key".into());
                        }
                    }
                }
            }
        }
        _ => return Err("Unsupported CLI input format".into()),
    }
    Ok(map)
}
fn validate(
    policy: &Policy,
    left: BTreeMap<String, String>,
    mut right: BTreeMap<String, String>,
) -> Result<Vec<(String, String)>, String> {
    if left.is_empty() {
        return Err("Empty source".into());
    }
    let re = Regex::new(r"\{\{\w+\}\}|\{\w+\}|%\{\w+\}|%(?:\d+\$)?[sd@]|:\w+")
        .map_err(|e| e.to_string())?;
    let tokens = |s: &str| {
        let mut v: Vec<_> = re.find_iter(s).map(|m| m.as_str().to_string()).collect();
        v.sort();
        v
    };
    let markup = Regex::new(r"</?[\w:-]+[^>]*>|https?://[^\s)]+").map_err(|e| e.to_string())?;
    let tags = |s: &str| {
        markup
            .find_iter(s)
            .map(|m| m.as_str().to_owned())
            .collect::<Vec<_>>()
    };
    let icu = Regex::new(
        r"\{[^,{}]+,\s*(plural|selectordinal|select|number|date|time|spellout|ordinal|duration)\b",
    )
    .map_err(|e| e.to_string())?;
    let neutral = Policy::default();
    let mut issues = Vec::new();
    for (key, original) in left {
        let status = match right.remove(&key) {
            None => "Missing",
            Some(v) if v.trim().is_empty() => "Empty",
            Some(v)
                if (icu.is_match(&original) || icu.is_match(&v))
                    && (schema(&original, &neutral).is_none()
                        || schema(&original, &neutral) != schema(&v, policy)) =>
            {
                "ICU argument mismatch"
            }
            Some(v) if !icu.is_match(&original) && tokens(&original) != tokens(&v) => {
                "Placeholder mismatch"
            }
            Some(v) if tags(&original) != tags(&v) => "Markup or link mismatch",
            Some(v) if original.matches('\n').count() != v.matches('\n').count() => "Line breaks",
            Some(v) if policy.check(&original, &v).is_some() => {
                policy.check(&original, &v).unwrap_or("Rule")
            }
            Some(v) if v == original => "Same as source",
            _ => continue,
        };
        issues.push((key, status.into()))
    }
    issues.extend(right.into_keys().map(|key| (key, "Extra".to_owned())));
    Ok(issues)
}
type Strings = BTreeMap<String, String>;

#[derive(serde::Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
struct ExchangeRow {
    key: String,
    source: String,
    #[serde(deserialize_with = "serde::Deserialize::deserialize")]
    before: Option<String>,
    #[serde(deserialize_with = "serde::Deserialize::deserialize")]
    value: Option<String>,
}

#[derive(serde::Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
struct Exchange {
    version: u32,
    rows: Vec<ExchangeRow>,
}

fn severity(status: &str) -> u8 {
    match status {
        "Same as source" => 1,
        "Extra" => 2,
        _ => 3,
    }
}

fn emit_review(
    policy: &Policy,
    left: Strings,
    right: Strings,
    threshold: u8,
    summary: bool,
) -> Result<i32, String> {
    let total = left.len();
    let present = left
        .keys()
        .filter(|key| right.get(*key).is_some_and(|s| !s.trim().is_empty()))
        .count();
    let findings = validate(policy, left, right)?;
    let mut counts = BTreeMap::new();
    for (_, status) in &findings {
        *counts.entry(status.as_str()).or_insert(0usize) += 1;
    }
    let valid = total - findings.iter().filter(|(_, s)| severity(s) == 3).count();
    let result = if summary {
        serde_json::json!({"sourceKeys":total,"populated":present,"valid":valid,
            "coverage":present as f64/total as f64,"completion":valid as f64/total as f64,
            "counts":counts,"findings":findings})
    } else {
        serde_json::json!({"findings":findings})
    };
    println!("{result}");
    Ok(i32::from(
        findings
            .iter()
            .any(|(_, status)| severity(status) >= threshold),
    ))
}

fn preview_import(
    policy: &Policy,
    left: Strings,
    mut right: Strings,
    file: &str,
    threshold: u8,
) -> Result<i32, String> {
    let exchange: Exchange = serde_json::from_str(read(file)?.trim_start_matches('\u{feff}'))
        .map_err(|e| e.to_string())?;
    if exchange.version != 1 {
        return Err("Unknown exchange version".into());
    }
    let mut seen = std::collections::BTreeSet::new();
    let mut changed = Vec::new();
    for row in exchange.rows {
        if !seen.insert(row.key.clone())
            || left.get(&row.key) != Some(&row.source)
            || right.get(&row.key) != row.before.as_ref()
        {
            return Err(format!("Repeated, unknown or stale row {}", row.key));
        }
        if row.value == row.before {
            continue;
        }
        let value = row.value.ok_or("Import cannot delete keys")?;
        right.insert(row.key.clone(), value);
        changed.push(row.key);
    }
    let findings = validate(policy, left, right)?;
    println!(
        "{}",
        serde_json::json!({"dryRun":true,"changed":changed,"findings":findings})
    );
    Ok(i32::from(
        findings
            .iter()
            .any(|(_, status)| severity(status) >= threshold),
    ))
}

pub fn run(args: &[String]) -> Result<i32, String> {
    let mut policy = Policy::default();
    let mut threshold = None;
    let mut configured = false;
    let mut args = args;
    while let [rest @ .., flag, value] = args {
        match flag.as_str() {
            "--config" if !configured => {
                policy = serde_json::from_str(read(value)?.trim_start_matches('\u{feff}'))
                    .map_err(|e| e.to_string())?;
                configured = true;
            }
            "--fail-on" if threshold.is_none() => {
                threshold = Some(match value.as_str() {
                    "error" => 3,
                    "warning" => 2,
                    "info" => 1,
                    _ => return Err("Expected error, warning or info".into()),
                });
            }
            _ => break,
        }
        args = rest;
    }
    if threshold.is_some()
        && !matches!(
            args.first().map(String::as_str),
            Some("validate" | "report" | "import")
        )
    {
        return Err("Use --fail-on with validate, report or import".into());
    }
    match args {
        [mode,src,dst] if matches!(mode.as_str(),"validate"|"report"|"diff"|"export")=>{
            let left=parse(src,&read(src)?)?;
            let right=parse(dst,&read(dst)?)?;
            if mode=="diff"{
                let keys:std::collections::BTreeSet<_>=left.keys().chain(right.keys()).collect();
                let changes:Vec<_>=keys.into_iter().filter(|key|left.get(*key)!=right.get(*key))
                    .map(|key|serde_json::json!({"key":key,"before":left.get(key),"after":right.get(key)})).collect();
                println!("{}",serde_json::json!({"changes":changes}));
                return Ok(0)
            }
            if mode=="export"{
                let rows=left.into_iter().map(|(key,source)|{
                    let before=right.get(&key).cloned();
                    ExchangeRow{key,source,value:before.clone(),before}
                }).collect();
                let output=serde_json::to_string(&Exchange{version:1,rows}).map_err(|e|e.to_string())?;
                if output.len()+2>2097152{return Err("Exchange exceeds 2 MiB import limit".into())}
                println!("{output}");
                return Ok(0)
            }
            emit_review(&policy,left,right,threshold.unwrap_or(if mode=="report"{4}else{3}),mode=="report")
        }
        [mode,flag,src,dst,file] if mode=="import" && flag=="--dry-run"=>{
            preview_import(&policy,parse(src,&read(src)?)?,parse(dst,&read(dst)?)?,file,threshold.unwrap_or(3))
        }
        [mode,src,dst,candidate,flag] if mode=="apply" && (flag=="--dry-run"||flag=="--write")=>{
            let extension=Path::new(dst).extension().ok_or("Missing target format")?;
            if [src,candidate].iter().any(|file|Path::new(file).extension()!=Some(extension)){
                return Err("Source, destination and reviewed copy must use the same format".into())
            }
            let source=read(src)?;
            let (original,encoding)=read_encoded(dst)?;
            let mut edited=read(candidate)?;
            let bom='\u{feff}';
            match (original.starts_with(bom),edited.starts_with(bom)){
                (true,false)=>edited.insert(0,bom),
                (false,true)=>{edited.remove(0);},
                _=>{}
            }
            if crate::encoding::encode(&edited,encoding)?.len()>2097152 {
                return Err("Encoded file too large".into())
            }
            if extension=="pot"{return Err("POT is a source template".into())}
            if extension=="php"{return Err("Use desktop review for PHP".into())}
            let baseline=parse(dst,&original)?;
            let proposed=parse(candidate,&edited)?;
            if baseline.keys().any(|key|!proposed.contains_key(key)){
                return Err("Reviewed copy removes existing keys".into())
            }
            let findings=validate(&policy,parse(src,&source)?,proposed)?;
            if findings.iter().any(|(_,s)| !matches!(s.as_str(),"Same as source"|"Extra")){
                println!("{}",serde_json::json!({"findings":findings}));return Ok(1)
            }
            let path=Path::new(dst).canonicalize().map_err(|e|e.to_string())?;
            if path==Path::new(src).canonicalize().map_err(|e|e.to_string())?{return Err("Source and destination must differ".into())}
            if flag=="--write" && original!=edited{
                crate::storage::cli_replace(&path,&original,&edited,encoding)?;
            }
            println!("{}",serde_json::json!({"changed":original!=edited,"write":flag=="--write"}));
            Ok(0)
        }
        _=>Err("Expected validate|report|diff|export SOURCE TARGET, import --dry-run SOURCE TARGET EXCHANGE or apply SOURCE TARGET REVIEWED_COPY --dry-run|--write".into())
    }
}
