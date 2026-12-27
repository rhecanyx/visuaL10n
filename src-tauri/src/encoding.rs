pub fn decode(bytes:&[u8])->Result<(String,&'static str),String>{
    let little=bytes.starts_with(&[255,254]);
    if !little && !bytes.starts_with(&[254,255]){
        return std::str::from_utf8(bytes).map(|s|(s.to_owned(),"utf-8")).map_err(|e|e.to_string())
    }
    if bytes.len()%2!=0{return Err("Truncated UTF-16".into())}
    let units:Vec<u16>=bytes.chunks_exact(2).map(|b|if little{
        u16::from_le_bytes([b[0],b[1]])
    }else{u16::from_be_bytes([b[0],b[1]])}).collect();
    String::from_utf16(&units).map(|s|(s,if little{"utf-16le"}else{"utf-16be"})).map_err(|e|e.to_string())
}

pub fn encode(text:&str,encoding:&str)->Result<Vec<u8>,String>{
    if encoding=="utf-8"{return Ok(text.as_bytes().to_vec())}
    if !text.starts_with('\u{feff}'){return Err("UTF-16 byte order mark lost".into())}
    Ok(text.encode_utf16().flat_map(|u|if encoding=="utf-16le"{u.to_le_bytes()}else{u.to_be_bytes()}).collect())
}
