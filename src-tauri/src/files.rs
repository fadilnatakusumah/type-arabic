use encoding_rs::WINDOWS_1256;
use serde::{Deserialize, Serialize};
use std::fs;
use std::io::Write;
use std::path::Path;

/// A file as read from disk, with everything needed to round-trip it faithfully.
#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct OpenedFile {
    pub path: String,
    pub text: String,
    /// "utf-8" | "utf-16le" | "utf-16be" | "windows-1256"
    pub encoding: String,
    pub had_bom: bool,
    /// "lf" | "crlf"
    pub line_ending: String,
    /// True when the byte stream was not valid UTF-8 and had to be guessed.
    pub guessed: bool,
}

fn detect_line_ending(text: &str) -> &'static str {
    let crlf = text.matches("\r\n").count();
    if crlf > 0 {
        return "crlf";
    }
    let lf = text.matches('\n').count();
    let cr = text.matches('\r').count();
    if cr > lf {
        "crlf"
    } else {
        "lf"
    }
}

fn decode_utf16(bytes: &[u8], little_endian: bool) -> String {
    let units: Vec<u16> = bytes
        .chunks_exact(2)
        .map(|pair| {
            if little_endian {
                u16::from_le_bytes([pair[0], pair[1]])
            } else {
                u16::from_be_bytes([pair[0], pair[1]])
            }
        })
        .collect();
    String::from_utf16_lossy(&units)
}

fn decode_with(bytes: &[u8], encoding: &str) -> (String, bool) {
    match encoding {
        "windows-1256" => {
            let (cow, _, had_errors) = WINDOWS_1256.decode(bytes);
            (cow.into_owned(), had_errors)
        }
        "utf-16le" => (decode_utf16(bytes, true), false),
        "utf-16be" => (decode_utf16(bytes, false), false),
        _ => match std::str::from_utf8(bytes) {
            Ok(text) => (text.to_owned(), false),
            Err(_) => {
                let (cow, _, had_errors) = WINDOWS_1256.decode(bytes);
                (cow.into_owned(), had_errors)
            }
        },
    }
}

/// Decode bytes, honouring a BOM first, then strict UTF-8, then windows-1256.
/// `forced` overrides detection when the user picks an encoding in the status bar.
fn decode(bytes: &[u8], forced: Option<&str>) -> (String, String, bool, bool) {
    if let Some(enc) = forced {
        let (text, errored) = decode_with(bytes, enc);
        return (text, enc.to_string(), false, errored);
    }

    if bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
        let (text, _) = decode_with(&bytes[3..], "utf-8");
        return (text, "utf-8".into(), true, false);
    }
    if bytes.starts_with(&[0xFF, 0xFE]) {
        return (decode_utf16(&bytes[2..], true), "utf-16le".into(), true, false);
    }
    if bytes.starts_with(&[0xFE, 0xFF]) {
        return (decode_utf16(&bytes[2..], false), "utf-16be".into(), true, false);
    }

    match std::str::from_utf8(bytes) {
        Ok(text) => (text.to_owned(), "utf-8".into(), false, false),
        Err(_) => {
            let (cow, _, had_errors) = WINDOWS_1256.decode(bytes);
            (cow.into_owned(), "windows-1256".into(), false, had_errors)
        }
    }
}

#[tauri::command]
pub fn read_text_file(path: String, encoding: Option<String>) -> Result<OpenedFile, String> {
    let bytes = fs::read(&path).map_err(|err| format!("Could not read {path}: {err}"))?;
    let (text, encoding, had_bom, guessed) = decode(&bytes, encoding.as_deref());
    Ok(OpenedFile {
        path,
        line_ending: detect_line_ending(&text).to_string(),
        text,
        encoding,
        had_bom,
        guessed,
    })
}

/// Write UTF-8 (with an optional BOM) through a sibling temp file and an atomic rename.
/// `fs::rename` replaces an existing destination on both Unix and Windows.
#[tauri::command]
pub fn write_text_file(path: String, text: String, bom: bool) -> Result<(), String> {
    let target = Path::new(&path);
    let parent = target
        .parent()
        .ok_or_else(|| format!("Invalid path: {path}"))?;
    fs::create_dir_all(parent).map_err(|err| format!("Could not create {parent:?}: {err}"))?;

    let file_name = target
        .file_name()
        .and_then(|name| name.to_str())
        .ok_or_else(|| format!("Invalid file name: {path}"))?;
    let temp = parent.join(format!(".{file_name}.typearabic-tmp"));

    let mut bytes: Vec<u8> = Vec::with_capacity(text.len() + 3);
    if bom {
        bytes.extend_from_slice(&[0xEF, 0xBB, 0xBF]);
    }
    bytes.extend_from_slice(text.as_bytes());

    {
        let mut file =
            fs::File::create(&temp).map_err(|err| format!("Could not write {temp:?}: {err}"))?;
        file.write_all(&bytes)
            .map_err(|err| format!("Could not write {temp:?}: {err}"))?;
        file.sync_all()
            .map_err(|err| format!("Could not flush {temp:?}: {err}"))?;
    }

    fs::rename(&temp, target).map_err(|err| {
        let _ = fs::remove_file(&temp);
        format!("Could not replace {path}: {err}")
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn roundtrip(input: &[u8]) -> (String, String, bool, bool) {
        decode(input, None)
    }

    #[test]
    fn detects_utf8_without_bom() {
        let (text, enc, bom, _) = roundtrip("مرحبا".as_bytes());
        assert_eq!(text, "مرحبا");
        assert_eq!(enc, "utf-8");
        assert!(!bom);
    }

    #[test]
    fn strips_utf8_bom() {
        let mut bytes = vec![0xEF, 0xBB, 0xBF];
        bytes.extend_from_slice("مرحبا".as_bytes());
        let (text, enc, bom, _) = roundtrip(&bytes);
        assert_eq!(text, "مرحبا");
        assert_eq!(enc, "utf-8");
        assert!(bom);
    }

    #[test]
    fn detects_utf16le() {
        let mut bytes = vec![0xFF, 0xFE];
        for unit in "مرحبا".encode_utf16() {
            bytes.extend_from_slice(&unit.to_le_bytes());
        }
        let (text, enc, bom, _) = roundtrip(&bytes);
        assert_eq!(text, "مرحبا");
        assert_eq!(enc, "utf-16le");
        assert!(bom);
    }

    #[test]
    fn falls_back_to_windows_1256() {
        // 0xC7 is ALEF WITH HAMZA ABOVE in windows-1256 and invalid standalone UTF-8.
        let bytes = [0xC7, 0xE1, 0xDA];
        let (text, enc, _, _) = roundtrip(&bytes);
        assert_eq!(enc, "windows-1256");
        assert!(text.chars().count() == 3);
    }

    #[test]
    fn honours_forced_encoding() {
        let bytes = [0x61, 0x62];
        let (text, enc, _, _) = decode(&bytes, Some("windows-1256"));
        assert_eq!(text, "ab");
        assert_eq!(enc, "windows-1256");
    }

    #[test]
    fn detects_crlf() {
        assert_eq!(detect_line_ending("a\r\nb\r\n"), "crlf");
        assert_eq!(detect_line_ending("a\nb\n"), "lf");
    }

    #[test]
    fn atomic_write_replaces_existing() {
        let dir = std::env::temp_dir().join(format!("typearabic-test-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let path = dir.join("doc.txt");
        fs::write(&path, "old").unwrap();
        write_text_file(path.to_string_lossy().into_owned(), "new".into(), false).unwrap();
        assert_eq!(fs::read_to_string(&path).unwrap(), "new");
        write_text_file(path.to_string_lossy().into_owned(), "bom".into(), true).unwrap();
        assert!(fs::read(&path).unwrap().starts_with(&[0xEF, 0xBB, 0xBF]));
        fs::remove_dir_all(&dir).ok();
    }
}