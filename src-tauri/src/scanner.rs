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
                                results.push((arg.start_position().row+1,key.into()));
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
