// Ordinary Value deserialization silently replaces earlier members with the same name.
// Preserve the structure used by collect and discard non-string scalars as before.
use serde::de::{Deserialize, Deserializer, Error, MapAccess, SeqAccess, Visitor};
use serde_json::Value;

pub(crate) struct Dictionary(pub Value);

impl<'de> Deserialize<'de> for Dictionary {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        deserializer.deserialize_any(DictionaryVisitor)
    }
}
struct DictionaryVisitor;
impl<'de> Visitor<'de> for DictionaryVisitor {
    type Value = Dictionary;
    fn expecting(&self, formatter: &mut std::fmt::Formatter) -> std::fmt::Result {
        formatter.write_str("a dictionary with unique keys")
    }
    fn visit_map<M: MapAccess<'de>>(self, mut entries: M) -> Result<Dictionary, M::Error> {
        let mut object = serde_json::Map::new();
        while let Some(key) = entries.next_key::<String>()? {
            if object.contains_key(&key) {
                return Err(M::Error::custom(format!("Duplicate JSON key {key}")));
            }
            object.insert(key, entries.next_value::<Dictionary>()?.0);
        }
        Ok(Dictionary(Value::Object(object)))
    }
    fn visit_seq<S: SeqAccess<'de>>(self, mut seq: S) -> Result<Dictionary, S::Error> {
        let mut array = Vec::new();
        while let Some(item) = seq.next_element::<Dictionary>()? {
            array.push(item.0);
        }
        Ok(Dictionary(Value::Array(array)))
    }
    fn visit_str<E: Error>(self, text: &str) -> Result<Dictionary, E> {
        Ok(Dictionary(Value::String(text.to_owned())))
    }
    fn visit_unit<E: Error>(self) -> Result<Dictionary, E> {
        Ok(Dictionary(Value::Null))
    }
    fn visit_bool<E: Error>(self, _: bool) -> Result<Dictionary, E> {
        self.visit_unit()
    }
    fn visit_u64<E: Error>(self, _: u64) -> Result<Dictionary, E> {
        self.visit_unit()
    }
    fn visit_i64<E: Error>(self, _: i64) -> Result<Dictionary, E> {
        self.visit_unit()
    }
    fn visit_f64<E: Error>(self, _: f64) -> Result<Dictionary, E> {
        self.visit_unit()
    }
}
