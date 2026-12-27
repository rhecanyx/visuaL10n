use std::{collections::BTreeMap,fs,io::Read,path::Path};
use serde_json::Value;
use regex::Regex;

fn read(file:&str)->Result<String,String>{
    let p=Path::new(file);
    if p.is_symlink() || !p.is_file() || !file.ends_with(".json"){return Err("Expected regular JSON file".into())}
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
pub fn validate(source:&str,target:&str)->Result<Vec<(String,String)>,String>{
    let mut left=BTreeMap::new();
    let mut right=BTreeMap::new();
    for (text,map) in [(source,&mut left),(target,&mut right)]{
        let root:Value=serde_json::from_str(text.trim_start_matches('\u{feff}')).map_err(|e|e.to_string())?;
        collect(&root,String::new(),map)
    }
    if left.is_empty(){return Err("Empty source".into())}
    let re=Regex::new(r"\{\{\w+\}\}|\{\w+\}|%\{\w+\}|%(?:\d+\$)?[sd@]|:\w+").map_err(|e|e.to_string())?;
    let tokens=|s:&str|{
        let mut v:Vec<_>=re.find_iter(s).map(|m|m.as_str().to_string()).collect();
        v.sort();v
    };
    let mut issues=Vec::new();
    for (key,original) in left{
        let status=match right.remove(&key){
            None=>"Missing",
            Some(v) if v.trim().is_empty()=>"Empty",
            Some(v) if tokens(&original)!=tokens(&v)=>"Placeholder mismatch",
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
            let findings=validate(&read(src)?,&read(dst)?)?;
            println!("{}",serde_json::json!({"findings":findings}));
            Ok(i32::from(findings.iter().any(|(_,s)|!matches!(s.as_str(),"Same as source"|"Extra"))))
        }
        [mode,src,dst,candidate,flag] if mode=="apply" && (flag=="--dry-run"||flag=="--write")=>{
            let source=read(src)?;
            let original=read(dst)?;
            let edited=read(candidate)?;
            let findings=validate(&source,&edited)?;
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
