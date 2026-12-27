use tree_sitter::Parser;

pub fn references(ext:&str,text:&str)->Result<Vec<(usize,String)>,String>{
    let language=match ext {
        "ts"=>tree_sitter_typescript::LANGUAGE_TYPESCRIPT.into(),
        "tsx"=>tree_sitter_typescript::LANGUAGE_TSX.into(),
        "php"=>tree_sitter_php::LANGUAGE_PHP.into(),
        _=>tree_sitter_javascript::LANGUAGE.into(),
    };
    let mut parser=Parser::new();
    parser.set_language(&language).map_err(|e|e.to_string())?;
    let tree=parser.parse(text,None).ok_or("Source parse interrupted")?;
    let mut cursor=tree.walk();
    let mut results=Vec::new();
    let ns=regex::Regex::new(r#"useTranslation\(\s*['"]([\w.-]+)['"]\s*\)"#).map_err(|e|e.to_string())?;
    let namespaces:std::collections::HashSet<_>=ns.captures_iter(text).map(|m|m[1].to_owned()).collect();
    loop {
        let node=cursor.node();
        if matches!(node.kind(),"call_expression"|"function_call_expression"){
            if let (Some(function),Some(arguments))=(node.child_by_field_name("function"),node.child_by_field_name("arguments")){
                let callee=&text[function.byte_range()];
                if matches!(callee,"t"|"i18n.t"|"$t"|"__"|"trans"|"lang"){
                    if let Some(arg)=arguments.named_child(0){
                        let literal=&text[arg.byte_range()];
                        if literal.len()>2 && literal.len()<=258 &&
                            (literal.starts_with('"')||literal.starts_with('\'')) &&
                            literal.as_bytes().first()==literal.as_bytes().last(){
                            let key=&literal[1..literal.len()-1];
                            if !key.chars().any(|c|matches!(c,'\\'|'$'|'\''|'"'|'\n')){
                                let id=if callee=="t" && !key.contains(':') && namespaces.len()==1{
                                    format!("{}:{key}",namespaces.iter().next().unwrap())
                                }else{key.to_owned()};
                                results.push((arg.start_position().row+1,id));
                            }
                        }
                    }
                }
            }
        }
        if cursor.goto_first_child(){continue}
        while !cursor.goto_next_sibling(){
            if !cursor.goto_parent(){return Ok(results)}
        }
    }
}

// Only quoted scalar replacements are allowed. Reject interpolation, calls and nested code.
pub fn php_shape(text:&str)->Result<Vec<String>,String>{
    let envelope=regex::Regex::new(r"(?s)^\s*<\?php\s+return\s+(?:\[\s*(.*)\]\s*;|array\s*\(\s*(.*)\)\s*;)\s*(?:\?>)?\s*$").map_err(|e|e.to_string())?;
    let caps=envelope.captures(text).ok_or("Expected literal return array")?;
    let body=caps.get(1).or_else(||caps.get(2)).ok_or("Missing array")?.as_str();
    let entry=regex::Regex::new(r#"^\s*(?:'([\w.-]+)'|"([\w.-]+)")\s*=>\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\$]|\\.)*")\s*(,?)\s*"#).map_err(|e|e.to_string())?;
    let mut rest=body.trim();
    let mut keys=Vec::new();
    while !rest.is_empty(){
        let row=entry.captures(rest).ok_or("Only static literal PHP is writable")?;
        keys.push(row.get(1).or_else(||row.get(2)).ok_or("Invalid key")?.as_str().to_owned());
        rest=&rest[row[0].len()..];
        if !rest.is_empty() && row[3].is_empty(){return Err("Missing comma".into())}
    }
    Ok(keys)
}

pub fn vue(text:&str)->Result<Vec<(usize,String)>,String>{
    let mut parser=Parser::new();
    parser.set_language(&tree_sitter_html::LANGUAGE.into()).map_err(|e|e.to_string())?;
    let tree=parser.parse(text,None).ok_or("Vue parse interrupted")?;
    let mut cursor=tree.walk();
    let mut result=Vec::new();
    loop {
        let node=cursor.node();
        let source=&text[node.byte_range()];
        let script=node.kind()=="raw_text" && node.parent().is_some_and(|p|p.kind()=="script_element");
        if script || node.kind()=="attribute_value" || (node.kind()=="text" && source.contains("{{")){
            for (line,key) in references("ts",source)?{
                result.push((node.start_position().row+line,key));
            }
        }
        if cursor.goto_first_child(){continue}
        while !cursor.goto_next_sibling(){
            if !cursor.goto_parent(){return Ok(result)}
        }
    }
}
