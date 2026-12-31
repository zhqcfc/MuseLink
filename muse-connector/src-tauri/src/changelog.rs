//! 随包内置更新日志与安装形态诊断。
//!
//! 本 fork 已去除应用内更新：不检查、不下载、不安装上游新版，
//! 更新日志只展示随包内置版本，避免上游版本覆盖 full_access 等 fork 功能。

use crate::profile::{Language, RuntimeProfile};
use serde::Serialize;
#[cfg(any(target_os = "windows", target_os = "linux", test))]
use std::path::Path;

const BUNDLED_CHANGELOG_ZH: &str = include_str!("../../../CHANGELOG.md");
const BUNDLED_CHANGELOG_EN: &str = include_str!("../../../CHANGELOG.en.md");
const BUNDLED_CHANGELOG_JA: &str = include_str!("../../../CHANGELOG.ja.md");
const BUNDLED_CHANGELOG_KO: &str = include_str!("../../../CHANGELOG.ko.md");
const CHANGELOG_WEB_ZH_URL: &str = "https://github.com/Aenvo/MuseLink/blob/main/CHANGELOG.md";
const CHANGELOG_WEB_EN_URL: &str = "https://github.com/Aenvo/MuseLink/blob/main/CHANGELOG.en.md";
const CHANGELOG_WEB_JA_URL: &str = "https://github.com/Aenvo/MuseLink/blob/main/CHANGELOG.ja.md";
const CHANGELOG_WEB_KO_URL: &str = "https://github.com/Aenvo/MuseLink/blob/main/CHANGELOG.ko.md";

#[derive(Debug, Clone, Serialize)]
pub struct ChangelogResponse {
    pub markdown: String,
    pub source: String,
    pub synced_at: Option<String>,
    pub remote_url: String,
}

#[tauri::command]
pub fn get_bundled_changelog(language: Language) -> ChangelogResponse {
    let (bundled, web_url) = match language {
        Language::Chinese => (BUNDLED_CHANGELOG_ZH, CHANGELOG_WEB_ZH_URL),
        Language::English => (BUNDLED_CHANGELOG_EN, CHANGELOG_WEB_EN_URL),
        Language::Japanese => (BUNDLED_CHANGELOG_JA, CHANGELOG_WEB_JA_URL),
        Language::Korean => (BUNDLED_CHANGELOG_KO, CHANGELOG_WEB_KO_URL),
    };
    ChangelogResponse {
        markdown: bundled.to_owned(),
        source: "bundled".into(),
        synced_at: None,
        remote_url: web_url.into(),
    }
}

/// 安装形态仅用于日志导出等诊断信息，不再驱动任何更新行为。
pub fn install_kind_str(profile: &RuntimeProfile) -> &'static str {
    if profile.is_development() {
        return "development";
    }
    #[cfg(target_os = "windows")]
    {
        let installed = std::env::current_exe()
            .ok()
            .and_then(|exe| exe.parent().map(|dir| dir.join("uninstall.exe").is_file()))
            .unwrap_or(false);
        if installed { "nsis" } else { "portable" }
    }
    #[cfg(target_os = "linux")]
    {
        let running_appimage = std::env::var_os("APPIMAGE")
            .is_some_and(|path| !path.is_empty() && Path::new(&path).is_file());
        if running_appimage {
            "appimage"
        } else {
            "linux"
        }
    }
    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    {
        "unsupported"
    }
}
