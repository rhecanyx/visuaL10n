use super::Strings;

fn decode(raw: &str) -> Result<String, String> {
    let mut units = Vec::new();
    let mut chars = raw.chars();
    while let Some(mut ch) = chars.next() {
        if ch == '\\' {
            ch = match chars.next().ok_or("Incomplete escape")? {
                'u' => {
                    let mut unit = 0u16;
                    for _ in 0..4 {
                        let digit = chars
                            .next()
                            .and_then(|x| x.to_digit(16))
                            .ok_or("Malformed Unicode escape")?;
                        unit = (unit << 4) | digit as u16;
                    }
                    units.push(unit);
                    continue;
                }
                'n' => '\n',
                't' => '\t',
                'r' => '\r',
                'f' => '\x0c',
                other => other,
            }
        }
        units.extend_from_slice(ch.encode_utf16(&mut [0; 2]));
    }
    String::from_utf16(&units).map_err(|e| e.to_string())
}

pub(super) fn parse(text: &str) -> Result<Strings, String> {
    let mut values = Strings::new();
    let mut logical = String::new();
    let whitespace = [' ', '\t', '\x0c'];
    let mut continuing = false;
    for line in text.replace("\r\n", "\n").split_terminator(['\r', '\n']) {
        let line = line.trim_start_matches(whitespace);
        if !continuing && (line.is_empty() || line.starts_with(['#', '!'])) {
            continue;
        }
        continuing = line.bytes().rev().take_while(|b| *b == b'\\').count() % 2 == 1;
        if continuing {
            logical.push_str(&line[..line.len() - 1]);
            continue;
        }
        logical.push_str(line);
        let mut end = logical.len();
        let mut chars = logical.char_indices();
        while let Some((i, ch)) = chars.next() {
            if ch == '\\' {
                chars.next();
            } else if whitespace.contains(&ch) || matches!(ch, ':' | '=') {
                end = i;
                break;
            }
        }
        let key = decode(&logical[..end])?;
        let rest = logical[end..].trim_start_matches(whitespace);
        let raw = rest
            .strip_prefix([':', '='])
            .unwrap_or(rest)
            .trim_start_matches(whitespace);
        if values.insert(key, decode(raw)?).is_some() {
            return Err("Duplicate properties key".into());
        }
        logical.clear();
    }
    if continuing {
        return Err("Incomplete continuation".into());
    }
    Ok(values)
}
