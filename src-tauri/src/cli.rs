use std::{collections::BTreeMap,fs,io::Read,path::Path};
use serde_json::Value;
use regex::Regex;

fn read(file:&str)->Result<String,String>{
    let p=Path::new(file);
    if p.is_symlink() || !p.is_file(){return Err("Expected regular file".into())}
    let mut text=String::new();
    fs::File::open(p).map_err(|e|e.to_string())?.take(2097153).read_to_string(&mut text).map_err(|e|e.to_string())?;
    if text.len()>2097152{return Err("File exceeds 2 MiB".into())}
    Ok(text)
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
                    if text.contains('&')||text.contains('*')||text.contains('!'){return Err("Restricted YAML syntax".into())}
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
        _=>return Err("Unsupported CLI input format".into())
    }
    Ok(map)
}
fn validate(left:BTreeMap<String,String>,mut right:BTreeMap<String,String>)->Result<Vec<(String,String)>,String>{
    if left.is_empty(){return Err("Empty source".into())}
    let re=Regex::new(r"\{\{\w+\}\}|\{\w+\}|%\{\w+\}|%(?:\d+\$)?[sd@]|:\w+").map_err(|e|e.to_string())?;
    let tokens=|s:&str|{
        let mut v:Vec<_>=re.find_iter(s).map(|m|m.as_str().to_string()).collect();
        v.sort();v
    };
    let markup=Regex::new(r"</?[\w:-]+[^>]*>|https?://[^\s)]+").map_err(|e|e.to_string())?;
    let tags=|s:&str|markup.find_iter(s).map(|m|m.as_str().to_owned()).collect::<Vec<_>>();
    let mut issues=Vec::new();
    for (key,original) in left{
        let status=match right.remove(&key){
            None=>"Missing",
            Some(v) if v.trim().is_empty()=>"Empty",
            Some(v) if tokens(&original)!=tokens(&v)=>"Placeholder mismatch",
            Some(v) if tags(&original)!=tags(&v)=>"Markup or link mismatch",
            Some(v) if original.matches('\n').count()!=v.matches('\n').count()=>"Line breaks",
            Some(v) if v==original=>"Same as source",
            _=>continue
        };
        issues.push((key,status.into()))
    }
    issues.extend(right.into_keys().map(|key|(key,"Extra".to_owned())));
    Ok(issues)
}
pub fn run(args:&[String])->Result<i32,String>{
    match args {
        [mode,src,dst] if mode=="validate"=>{
            let findings=validate(parse(src,&read(src)?)?,parse(dst,&read(dst)?)?)?;
            println!("{}",serde_json::json!({"findings":findings}));
            Ok(i32::from(findings.iter().any(|(_,s)|!matches!(s.as_str(),"Same as source"|"Extra"))))
        }
        [mode,src,dst,candidate,flag] if mode=="apply" && (flag=="--dry-run"||flag=="--write")=>{
            if ![src,dst,candidate].iter().all(|p|p.ends_with(".json")){return Err("Apply requires JSON".into())}
            let source=read(src)?;
            let original=read(dst)?;
            let edited=read(candidate)?;
            let findings=validate(parse(src,&source)?,parse(candidate,&edited)?)?;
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
