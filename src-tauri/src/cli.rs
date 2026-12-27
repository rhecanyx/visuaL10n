use std::{collections::BTreeMap,fs,io::Read,path::Path};
use serde_json::Value;
use regex::Regex;
use crate::rules::{schema,Policy};

fn read(file:&str)->Result<String,String>{
    let p=Path::new(file);
    if p.is_symlink() || !p.is_file(){return Err("Expected regular file".into())}
    let mut text=Vec::new();
    fs::File::open(p).map_err(|e|e.to_string())?.take(2097153).read_to_end(&mut text).map_err(|e|e.to_string())?;
    if text.len()>2097152{return Err("File exceeds 2 MiB".into())}
    crate::encoding::decode(&text).map(|pair|pair.0)
}
fn collect(value:&Value,path:String,out:&mut BTreeMap<String,String>){
    match value{
        Value::Object(map)=>for (key,item) in map{
            collect(item,format!("{path}/{}",key.replace('~',"~0").replace('/',"~1")),out)
        },
        Value::Array(list)=>for (index,item) in list.iter().enumerate(){collect(item,format!("{path}/{index}"),out)},
        Value::String(s)=>{out.insert(path,s.clone());},
        _=>{}
    }
}
fn parse(file:&str,text:&str)->Result<BTreeMap<String,String>,String>{
    let ext=Path::new(file).extension().and_then(|s|s.to_str()).unwrap_or("");
    let text=text.trim_start_matches('\u{feff}');
    let mut map=BTreeMap::new();
    match ext{
        "json"|"arb"|"yaml"|"yml"|"json5"|"jsonc"=>{
            let root:Value=match ext{
                "json5"|"jsonc"=>json5::from_str(text).map_err(|e|e.to_string())?,
                "yaml"|"yml"=>{
                    if Regex::new(r"(?m)(?:^|[\s,\[{])(?:!|[&*][^\s]+)").map_err(|e|e.to_string())?.is_match(text){return Err("Restricted YAML syntax".into())}
                    serde_yaml_ng::from_str(text).map_err(|e|e.to_string())?
                },
                _=>serde_json::from_str(text).map_err(|e|e.to_string())?
            };
            collect(&root,String::new(),&mut map);
            if ext=="arb"{map.retain(|k,_|!k.starts_with("/@"))}
        }
        "xml"|"resx"|"xlf"|"xliff"=>{
            let doc=roxmltree::Document::parse(text).map_err(|e|e.to_string())?;
            for node in doc.descendants().filter(|n|n.is_element()){
                let Some(parent)=node.parent_element() else {continue};
                let key=match node.tag_name().name(){
                    "string"=>node.attribute("name").map(str::to_owned),
                    "value" if parent.attribute("type").is_none()=>parent.attribute("name").map(str::to_owned),
                    "target"=>node.ancestors().find_map(|p|p.attribute("id")).map(str::to_owned),
                    "item"=>parent.attribute("name").map(|n|format!("{n}/{}",node.attribute("quantity").unwrap_or(""))),
                    _=>None
                };
                if let Some(key)=key{
                    let value=node.descendants().filter(|x|x.is_text()).filter_map(|x|x.text()).collect::<String>();
                    if map.insert(key,value).is_some(){return Err("Duplicate XML key".into())}
                }
            }
        }
        "php"=>map=crate::scanner::php_strings(text)?,
        "properties"|"strings"=>{
            let pattern=match ext{
                "strings"=>r#"(?m)^\s*"([^"\\]+)"\s*=\s*("(?:[^"\\]|\\.)*")\s*;\s*$"#,
                _=>r"(?m)^[ \t]*([^#!\s=:][^\s=:]*)\s*[:=][ \t]*(.*)$"
            };
            let re=Regex::new(pattern).map_err(|e|e.to_string())?;
            for m in re.captures_iter(text){
                let raw=&m[2];
                let value=if ext=="properties"{raw.trim_end_matches('\r').to_owned()}
                else if raw.starts_with('\''){raw[1..raw.len()-1].replace("\\'","'").replace("\\\\","\\")}
                else{serde_json::from_str::<String>(raw).map_err(|e|e.to_string())?};
                if map.insert(m[1].to_owned(),value).is_some(){return Err("Duplicate key".into())}
            }
        }
        "po"|"pot"=>{
            let normalized=text.replace("\r\n","\n");
            for block in normalized.split("\n\n"){
                let mut fields=BTreeMap::<String,String>::new();
                let mut field=String::new();
                for line in block.lines().map(str::trim).filter(|l|!l.is_empty()&&!l.starts_with('#')){
                    let pos=line.find('"').ok_or("Malformed PO field")?;
                    if pos>0{
                        field=line[..pos].trim().to_string();
                        if fields.contains_key(&field){return Err("Duplicate PO field".into())}
                    }
                    let value:String=serde_json::from_str(&line[pos..]).map_err(|e|e.to_string())?;
                    fields.entry(field.clone()).or_default().push_str(&value);
                }
                let Some(id)=fields.get("msgid").filter(|id|!id.is_empty())else{continue};
                for (name,value) in &fields{
                    if let Some(index)=name.strip_prefix("msgstr"){
                        let key=serde_json::json!([fields.get("msgctxt"),id,index]).to_string();
                        let value=if ext!="pot"{value}else if index.is_empty()||index=="[0]"{id}else{fields.get("msgid_plural").unwrap_or(id)};
                        if map.insert(key,value.clone()).is_some(){return Err("Duplicate PO key".into())}
                    }
                }
            }
        }
        _=>return Err("Unsupported CLI input format".into())
    }
    Ok(map)
}
fn validate(policy:&Policy,left:BTreeMap<String,String>,mut right:BTreeMap<String,String>)->Result<Vec<(String,String)>,String>{
    if left.is_empty(){return Err("Empty source".into())}
    let re=Regex::new(r"\{\{\w+\}\}|\{\w+\}|%\{\w+\}|%(?:\d+\$)?[sd@]|:\w+").map_err(|e|e.to_string())?;
    let tokens=|s:&str|{
        let mut v:Vec<_>=re.find_iter(s).map(|m|m.as_str().to_string()).collect();
        v.sort();v
    };
    let markup=Regex::new(r"</?[\w:-]+[^>]*>|https?://[^\s)]+").map_err(|e|e.to_string())?;
    let tags=|s:&str|markup.find_iter(s).map(|m|m.as_str().to_owned()).collect::<Vec<_>>();
    let icu=Regex::new(r"\{[^,{}]+,\s*(plural|selectordinal|select|number|date|time|spellout|ordinal|duration)\b").map_err(|e|e.to_string())?;
    let neutral=Policy::default();
    let mut issues=Vec::new();
    for (key,original) in left{
        let status=match right.remove(&key){
            None=>"Missing",
            Some(v) if v.trim().is_empty()=>"Empty",
            Some(v) if (icu.is_match(&original)||icu.is_match(&v)) &&
                (schema(&original,&neutral).is_none()||schema(&original,&neutral)!=schema(&v,policy))=>"ICU argument mismatch",
            Some(v) if !icu.is_match(&original)&&tokens(&original)!=tokens(&v)=>"Placeholder mismatch",
            Some(v) if tags(&original)!=tags(&v)=>"Markup or link mismatch",
            Some(v) if original.matches('\n').count()!=v.matches('\n').count()=>"Line breaks",
            Some(v) if policy.check(&original,&v).is_some()=>policy.check(&original,&v).unwrap_or("Rule"),
            Some(v) if v==original=>"Same as source",
            _=>continue
        };
        issues.push((key,status.into()))
    }
    issues.extend(right.into_keys().map(|key|(key,"Extra".to_owned())));
    Ok(issues)
}
pub fn run(args:&[String])->Result<i32,String>{
    let (args,policy)=match args{
        [rest @ ..,flag,config] if flag=="--config"=>{
            let policy:Policy=serde_json::from_str(&read(config)?).map_err(|e|e.to_string())?;
            (rest,policy)
        },
        _=>(args,Policy::default())
    };
    match args {
        [mode,src,dst] if mode=="validate"=>{
            let findings=validate(&policy,parse(src,&read(src)?)?,parse(dst,&read(dst)?)?)?;
            println!("{}",serde_json::json!({"findings":findings}));
            Ok(i32::from(findings.iter().any(|(_,s)|!matches!(s.as_str(),"Same as source"|"Extra"))))
        }
        [mode,src,dst,candidate,flag] if mode=="apply" && (flag=="--dry-run"||flag=="--write")=>{
            let extension=Path::new(dst).extension().ok_or("Missing target format")?;
            if [src,candidate].iter().any(|file|Path::new(file).extension()!=Some(extension)){
                return Err("Source, destination and reviewed copy must use the same format".into())
            }
            let source=read(src)?;
            let original=read(dst)?;
            let edited=read(candidate)?;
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
                crate::storage::cli_replace(&path,&original,&edited)?;
            }
            println!("{}",serde_json::json!({"changed":original!=edited,"write":flag=="--write"}));
            Ok(0)
        }
        _=>Err("Expected validate SOURCE TARGET or apply SOURCE TARGET REVIEWED_COPY --dry-run|--write".into())
    }
}
