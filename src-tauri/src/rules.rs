use serde::Deserialize;
use std::collections::BTreeSet;

#[derive(Default, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Policy {
    plural_categories: Vec<String>,
    ordinal_categories: Vec<String>,
    source: String,
    pub target: String,
    max_length: usize,
    rules: Rules,
    terms: Vec<Term>,
}
#[derive(Default, Deserialize)]
#[serde(default, rename_all = "camelCase")]
struct Rules {
    preserve_whitespace: bool,
    check_punctuation: bool,
    forbidden: String,
}
#[derive(Deserialize)]
struct Term {
    source: String,
    target: String,
    term: String,
    value: String,
}

impl Policy {
    pub fn check(&self, a: &str, b: &str) -> Option<&'static str> {
        if self.terms.iter().any(|t| {
            t.source == self.source
                && t.target == self.target
                && a.contains(&t.term)
                && !b.contains(&t.value)
        }) {
            return Some("Terminology");
        }
        if self.max_length > 0 && b.chars().count() > self.max_length {
            return Some("Length limit");
        }
        fn edges(x: &str) -> (&str, &str) {
            (
                &x[..x.len() - x.trim_start().len()],
                &x[x.trim_end().len()..],
            )
        }
        if self.rules.preserve_whitespace && edges(a) != edges(b) {
            return Some("Whitespace");
        }
        let last = |s: &str| s.chars().last().filter(|c| ".!?…".contains(*c));
        if self.rules.check_punctuation && last(a) != last(b) {
            return Some("Punctuation");
        }
        if self
            .rules
            .forbidden
            .split(',')
            .map(str::trim)
            .any(|s| !s.is_empty() && b.contains(s))
        {
            return Some("Forbidden term");
        }
        None
    }
}

struct Message<'a> {
    policy: &'a Policy,
    input: Vec<char>,
    pos: usize,
    args: BTreeSet<String>,
}
impl Message<'_> {
    fn current(&self) -> Option<char> {
        self.input.get(self.pos).copied()
    }
    fn spaces(&mut self) {
        while self.current().is_some_and(char::is_whitespace) {
            self.pos += 1
        }
    }
    fn take(&mut self, c: char) -> Result<(), ()> {
        self.spaces();
        if self.current() != Some(c) {
            return Err(());
        }
        self.pos += 1;
        Ok(())
    }
    fn word(&mut self) -> Result<String, ()> {
        self.spaces();
        let start = self.pos;
        while self
            .current()
            .is_some_and(|c| !c.is_whitespace() && !"{},".contains(c))
        {
            self.pos += 1
        }
        if start == self.pos {
            return Err(());
        }
        let result = self.input[start..self.pos].iter().collect();
        self.spaces();
        Ok(result)
    }
    fn message(&mut self, depth: usize) -> Result<(), ()> {
        if depth > 40 {
            return Err(());
        }
        while let Some(c) = self.current() {
            self.pos += 1;
            if c == '\'' && self.current().is_some_and(|x| "'{}#".contains(x)) {
                while let Some(q) = self.current() {
                    self.pos += 1;
                    if q == '\'' {
                        if self.current() != Some('\'') {
                            break;
                        }
                        self.pos += 1;
                    }
                }
                continue;
            }
            if c == '}' {
                return if depth > 0 { Ok(()) } else { Err(()) };
            }
            if c != '{' {
                continue;
            }
            let name = self.word()?;
            if self.current() == Some('}') {
                self.pos += 1;
                self.args.insert(name);
                continue;
            }
            self.take(',')?;
            let kind = self.word()?;
            self.args.insert(format!("{name}:{kind}"));
            match kind.as_str() {
                "number" | "date" | "time" | "spellout" | "ordinal" | "duration" => {
                    if self.current() == Some(',') {
                        self.pos += 1;
                        let start = self.pos;
                        let mut quoted = false;
                        while let Some(ch) = self.current() {
                            if ch == '\'' {
                                quoted = !quoted
                            }
                            if !quoted && ch == '}' {
                                break;
                            }
                            if !quoted && ch == '{' {
                                return Err(());
                            }
                            self.pos += 1;
                        }
                        if quoted || self.pos == start {
                            return Err(());
                        }
                    }
                }
                "plural" | "selectordinal" | "select" => {
                    self.take(',')?;
                    self.spaces();
                    let mut choices = BTreeSet::new();
                    while self.current() != Some('}') {
                        let option = self.word()?;
                        if let Some(offset) = option.strip_prefix("offset:") {
                            if !choices.is_empty() || kind == "select" {
                                return Err(());
                            }
                            let n = if offset.is_empty() {
                                self.word()?
                            } else {
                                offset.to_owned()
                            };
                            self.args.insert(format!(
                                "{name}:offset:{}",
                                n.parse::<u32>().map_err(|_| ())?
                            ));
                            continue;
                        }
                        if !choices.insert(option.clone()) {
                            return Err(());
                        }
                        if kind == "select" || option.starts_with('=') {
                            self.args.insert(format!("{name}={option}"));
                        } else if !matches!(
                            option.as_str(),
                            "one" | "two" | "zero" | "few" | "many" | "other"
                        ) {
                            return Err(());
                        }
                        self.take('{')?;
                        self.message(depth + 1)?;
                        self.spaces();
                    }
                    let required = if kind == "plural" {
                        &self.policy.plural_categories
                    } else {
                        &self.policy.ordinal_categories
                    };
                    if kind != "select" && required.iter().any(|k| !choices.contains(k)) {
                        return Err(());
                    }
                    if !choices.contains("other") {
                        return Err(());
                    }
                }
                _ => return Err(()),
            }
            self.take('}')?;
        }
        if depth == 0 {
            Ok(())
        } else {
            Err(())
        }
    }
}
pub fn schema(s: &str, policy: &Policy) -> Option<BTreeSet<String>> {
    let mut parser = Message {
        policy,
        input: s.chars().collect(),
        pos: 0,
        args: BTreeSet::new(),
    };
    parser.message(0).ok()?;
    Some(parser.args)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn checks_nested_messages_and_required_categories() {
        let policy = Policy {
            plural_categories: vec!["one".into(), "other".into()],
            ..Policy::default()
        };
        assert!(schema("{n, plural, one{{name}} other{# items}}", &policy).is_some());
        assert!(schema("{n, plural, other{# items}}", &policy).is_none());
        assert!(schema("{n, select, other{yes} other{no}}", &policy).is_none());
        assert!(schema("{n, select, choice{yes}}", &policy).is_none());
    }

    #[test]
    fn settings_count_unicode_characters() {
        let policy: Policy =
            serde_json::from_str(r#"{"maxLength":1,"rules":{"forbidden":"X"}}"#).unwrap();
        assert_eq!(policy.check("A", "🌱"), None);
        assert_eq!(policy.check("A", "🌱!"), Some("Length limit"));
        assert_eq!(policy.check("A", "X"), Some("Forbidden term"));
    }
}
