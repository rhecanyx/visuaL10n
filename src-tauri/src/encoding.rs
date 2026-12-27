pub fn decode(bytes: &[u8]) -> Result<(String, &'static str), String> {
    let little = bytes.starts_with(&[255, 254]);
    if !little && !bytes.starts_with(&[254, 255]) {
        return std::str::from_utf8(bytes)
            .map(|s| (s.to_owned(), "utf-8"))
            .map_err(|e| e.to_string());
    }
    let (pairs, remainder) = bytes.as_chunks::<2>();
    if !remainder.is_empty() {
        return Err("Truncated UTF-16".into());
    }
    let units: Vec<u16> = pairs
        .iter()
        .map(|b| {
            if little {
                u16::from_le_bytes(*b)
            } else {
                u16::from_be_bytes(*b)
            }
        })
        .collect();
    String::from_utf16(&units)
        .map(|s| (s, if little { "utf-16le" } else { "utf-16be" }))
        .map_err(|e| e.to_string())
}

pub fn encode(text: &str, encoding: &str) -> Result<Vec<u8>, String> {
    if encoding == "utf-8" {
        return Ok(text.as_bytes().to_vec());
    }
    if !text.starts_with('\u{feff}') {
        return Err("UTF-16 byte order mark lost".into());
    }
    Ok(text
        .encode_utf16()
        .flat_map(|u| {
            if encoding == "utf-16le" {
                u.to_le_bytes()
            } else {
                u.to_be_bytes()
            }
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preserves_bom_and_surrogate_pairs() {
        for format in ["utf-8", "utf-16le", "utf-16be"] {
            let original = "\u{feff}Aç 🌱\r\n";
            let bytes = encode(original, format).unwrap();
            let (text, detected) = decode(&bytes).unwrap();
            assert_eq!(detected, format);
            assert_eq!(text, original);
            assert_eq!(encode(&text, detected).unwrap(), bytes);
        }
    }

    #[test]
    fn rejects_lossy_conversions() {
        assert!(decode(&[255, 254, 1]).is_err());
        assert!(decode(&[254, 255, 216, 0]).is_err());
        assert!(decode(&[128]).is_err());
        assert!(encode("no bom", "utf-16le").is_err());
    }
}
