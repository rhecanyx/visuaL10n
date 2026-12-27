use tree_sitter::Parser;

pub fn references(ext: &str, text: &str) -> Result<Vec<(usize, String)>, String> {
    let language = match ext {
        "ts" => tree_sitter_typescript::LANGUAGE_TYPESCRIPT.into(),
        "tsx" => tree_sitter_typescript::LANGUAGE_TSX.into(),
        "php" => tree_sitter_php::LANGUAGE_PHP.into(),
        _ => tree_sitter_javascript::LANGUAGE.into(),
    };
    let mut parser = Parser::new();
    parser.set_language(&language).map_err(|e| e.to_string())?;
    let tree = parser.parse(text, None).ok_or("Source parse interrupted")?;
    let mut cursor = tree.walk();
    let mut results = Vec::new();
    let binding=regex::Regex::new(r#"\{\s*t(?:\s*:\s*([A-Za-z_$][\w$]*))?\s*[,}]?.*?\}\s*=\s*useTranslation\(\s*['"]([\w.-]+)['"]"#).map_err(|e|e.to_string())?;
    let explicit =
        regex::Regex::new(r#"\bns\s*:\s*['"]([\w.-]+)['"]"#).map_err(|e| e.to_string())?;
    let mut bindings = std::collections::HashMap::<String, Vec<String>>::new();
    let mut scopes = Vec::new();
    loop {
        let node = cursor.node();
        while scopes
            .last()
            .is_some_and(|(end, _, _): &(usize, String, String)| *end <= node.start_byte())
        {
            if let Some((_, name, _)) = scopes.pop() {
                if let Some(stack) = bindings.get_mut(&name) {
                    stack.pop();
                }
            }
        }
        if node.kind() == "variable_declarator" {
            if let Some(m) = binding.captures(&text[node.byte_range()]) {
                let alias = m.get(1).map(|x| x.as_str()).unwrap_or("t").to_owned();
                let mut scope = node;
                while !matches!(scope.kind(), "statement_block" | "program") {
                    if let Some(parent) = scope.parent() {
                        scope = parent
                    } else {
                        break;
                    }
                }
                bindings
                    .entry(alias.clone())
                    .or_default()
                    .push(m[2].to_owned());
                scopes.push((scope.end_byte(), alias, m[2].to_owned()));
            }
        }
        if matches!(node.kind(), "call_expression" | "function_call_expression") {
            if let (Some(function), Some(arguments)) = (
                node.child_by_field_name("function"),
                node.child_by_field_name("arguments"),
            ) {
                let callee = &text[function.byte_range()];
                if bindings.get(callee).is_some_and(|v| !v.is_empty())
                    || matches!(callee, "t" | "i18n.t" | "$t" | "__" | "trans" | "lang")
                {
                    if let Some(arg) = arguments.named_child(0) {
                        let literal = &text[arg.byte_range()];
                        let ns = explicit
                            .captures(&text[arguments.byte_range()])
                            .map(|m| m[1].to_owned())
                            .or_else(|| bindings.get(callee).and_then(|v| v.last()).cloned());
                        if literal.starts_with('`') && literal.contains("${") {
                            let prefix = literal[1..].split("${").next().unwrap_or("");
                            let namespace =
                                ns.as_ref().map(|x| format!("{x}:")).unwrap_or_default();
                            results.push((
                                arg.start_position().row + 1,
                                format!("{namespace}{prefix}*"),
                            ));
                        } else if literal.len() > 2
                            && literal.len() <= 258
                            && (literal.starts_with('"') || literal.starts_with('\''))
                            && literal.as_bytes().first() == literal.as_bytes().last()
                        {
                            let key = &literal[1..literal.len() - 1];
                            if !key
                                .chars()
                                .any(|c| matches!(c, '\\' | '$' | '\'' | '"' | '\n'))
                            {
                                let id = if !key.contains(':') && ns.is_some() {
                                    format!("{}:{key}", ns.as_deref().unwrap_or_default())
                                } else {
                                    key.to_owned()
                                };
                                results.push((arg.start_position().row + 1, id));
                            }
                        }
                    }
                }
            }
        }
        if cursor.goto_first_child() {
            continue;
        }
        while !cursor.goto_next_sibling() {
            if !cursor.goto_parent() {
                return Ok(results);
            }
        }
    }
}

// Preserve the complete program except the quoted translation values.
pub fn php_shape(text: &str) -> Result<String, String> {
    let mut parser = Parser::new();
    parser
        .set_language(&tree_sitter_php::LANGUAGE_PHP.into())
        .map_err(|e| e.to_string())?;
    let tree = parser.parse(text, None).ok_or("PHP parse interrupted")?;
    if tree.root_node().has_error() {
        return Err("Invalid PHP".into());
    }
    let mut cursor = tree.walk();
    let mut shape = String::new();
    let mut end = 0;
    let mut returns = 0;
    loop {
        let node = cursor.node();
        if node.is_named() {
            match node.kind() {
                "program"
                | "php_tag"
                | "php_end_tag"
                | "text_interpolation"
                | "comment"
                | "array_creation_expression"
                | "array_element_initializer"
                | "integer"
                | "float"
                | "boolean"
                | "null"
                | "string_content"
                | "escape_sequence" => {}
                "return_statement" => returns += 1,
                "string" | "encapsed_string" => {
                    if let Some(parent) = node.parent() {
                        if parent.kind() == "array_element_initializer"
                            && node.next_named_sibling().is_none()
                        {
                            shape.push_str(&text[end..node.start_byte()]);
                            shape.push_str("''");
                            end = node.end_byte();
                        }
                    }
                }
                _ => return Err(format!("Unsupported PHP expression: {}", node.kind())),
            }
        }
        if cursor.goto_first_child() {
            continue;
        }
        while !cursor.goto_next_sibling() {
            if !cursor.goto_parent() {
                if returns != 1 {
                    return Err("Expected one return statement".into());
                }
                shape.push_str(&text[end..]);
                return Ok(shape);
            }
        }
    }
}

pub fn vue(text: &str) -> Result<Vec<(usize, String)>, String> {
    let mut parser = Parser::new();
    parser
        .set_language(&tree_sitter_html::LANGUAGE.into())
        .map_err(|e| e.to_string())?;
    let tree = parser.parse(text, None).ok_or("Vue parse interrupted")?;
    let mut cursor = tree.walk();
    let mut result = Vec::new();
    loop {
        let node = cursor.node();
        let source = &text[node.byte_range()];
        let script = node.kind() == "raw_text"
            && node.parent().is_some_and(|p| p.kind() == "script_element");
        if script
            || node.kind() == "attribute_value"
            || (node.kind() == "text" && source.contains("{{"))
        {
            for (line, key) in references("ts", source)? {
                result.push((node.start_position().row + line, key));
            }
        }
        if cursor.goto_first_child() {
            continue;
        }
        while !cursor.goto_next_sibling() {
            if !cursor.goto_parent() {
                return Ok(result);
            }
        }
    }
}

pub fn php_strings(text: &str) -> Result<std::collections::BTreeMap<String, String>, String> {
    php_shape(text)?;
    let mut parser = Parser::new();
    parser
        .set_language(&tree_sitter_php::LANGUAGE_PHP.into())
        .map_err(|e| e.to_string())?;
    let tree = parser.parse(text, None).ok_or("PHP parse interrupted")?;
    fn literal(raw: &str) -> Result<String, String> {
        if raw.starts_with('\'') {
            Ok(raw[1..raw.len() - 1]
                .replace("\\'", "'")
                .replace("\\\\", "\\"))
        } else if raw.starts_with('"') {
            serde_json::from_str(&raw.replace("\\$", "$")).map_err(|e| e.to_string())
        } else {
            Ok(raw.to_owned())
        }
    }
    fn walk(
        node: tree_sitter::Node<'_>,
        text: &str,
        path: &str,
        depth: usize,
        out: &mut std::collections::BTreeMap<String, String>,
    ) -> Result<(), String> {
        if depth > 64 {
            return Err("PHP depth limit".into());
        }
        let mut cursor = node.walk();
        let mut next = 0u64;
        let mut seen = std::collections::HashSet::new();
        for child in node.named_children(&mut cursor) {
            if child.kind() != "array_element_initializer" {
                if matches!(
                    child.kind(),
                    "return_statement" | "array_creation_expression"
                ) {
                    walk(child, text, path, depth + 1, out)?;
                }
                continue;
            }
            let mut c = child.walk();
            let items: Vec<_> = child
                .named_children(&mut c)
                .filter(|n| n.kind() != "comment")
                .collect();
            let value = items.last().ok_or("Empty PHP element")?;
            let key = if items.len() == 2 {
                literal(&text[items[0].byte_range()])?
            } else {
                next.to_string()
            };
            if let Ok(index) = key.parse::<u64>() {
                next = next.max(index.checked_add(1).ok_or("Index overflow")?)
            }
            if !seen.insert(key.clone()) {
                return Err("Duplicate PHP key".into());
            }
            let name = format!("{path}/{}", key.replace('~', "~0").replace('/', "~1"));
            match value.kind() {
                "array_creation_expression" => walk(*value, text, &name, depth + 1, out)?,
                "string" | "encapsed_string" => {
                    out.insert(name, literal(&text[value.byte_range()])?);
                }
                _ => {}
            }
        }
        Ok(())
    }
    let mut out = std::collections::BTreeMap::new();
    walk(tree.root_node(), text, "", 0, &mut out)?;
    Ok(out)
}
