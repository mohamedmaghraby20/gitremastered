//! `get_install_kind`: tells the screens whether this install can update itself.
//!
//! Windows, macOS and the Linux AppImage update themselves with the Tauri updater.
//! A Linux `.deb` cannot (the package manager owns its files), so the update banner
//! shows a download link and the `sudo apt install` command instead (docs/SPEC.md 13.2).

use serde::Serialize;

/// How this copy of the app was installed, as far as updates care.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum InstallKind {
    /// The Tauri updater can download and install new versions.
    SelfUpdating,
    /// A Linux `.deb`: the student downloads and installs new versions by hand.
    LinuxDeb,
}

/// Answers how this copy of the app was installed. Read-only: it only looks at
/// the operating system and one environment variable.
///
/// Inputs: none. Output: `self_updating` or `linux_deb`.
#[tauri::command]
pub fn get_install_kind() -> InstallKind {
    let is_app_image = std::env::var_os("APPIMAGE").is_some();
    decide_install_kind(std::env::consts::OS, is_app_image)
}

/// Decides the install kind from the operating system and the AppImage marker.
///
/// Inputs: the OS name as Rust spells it (`windows`, `macos`, `linux`), and whether
/// the `APPIMAGE` environment variable is set (the AppImage runtime always sets it).
/// Output: `LinuxDeb` only for Linux without `APPIMAGE`; `SelfUpdating` otherwise.
pub fn decide_install_kind(operating_system: &str, is_app_image: bool) -> InstallKind {
    if operating_system == "linux" && !is_app_image {
        return InstallKind::LinuxDeb;
    }
    InstallKind::SelfUpdating
}

#[cfg(test)]
mod tests {
    use super::{InstallKind, decide_install_kind};

    #[test]
    fn windows_updates_itself() {
        assert_eq!(
            decide_install_kind("windows", false),
            InstallKind::SelfUpdating
        );
    }

    #[test]
    fn macos_updates_itself() {
        assert_eq!(
            decide_install_kind("macos", false),
            InstallKind::SelfUpdating
        );
    }

    #[test]
    fn linux_app_image_updates_itself() {
        assert_eq!(
            decide_install_kind("linux", true),
            InstallKind::SelfUpdating
        );
    }

    #[test]
    fn linux_without_app_image_is_a_deb() {
        assert_eq!(decide_install_kind("linux", false), InstallKind::LinuxDeb);
    }

    /// The screens compare against these exact strings.
    #[test]
    fn sends_snake_case_names_to_the_screens() {
        let deb_text = serde_json::to_string(&InstallKind::LinuxDeb).unwrap();
        let self_text = serde_json::to_string(&InstallKind::SelfUpdating).unwrap();
        assert_eq!(deb_text, "\"linux_deb\"");
        assert_eq!(self_text, "\"self_updating\"");
    }
}
