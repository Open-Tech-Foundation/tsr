//! Tests for the PATH setup in `install.sh`: which profile file it picks for
//! the user's `$SHELL`, and the line it writes there. The script is sourced
//! with `TSR_INSTALL_LIB=1`, which loads its functions without downloading or
//! installing anything, and each test runs against a temp `$HOME`.
#![cfg(unix)]

use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicUsize, Ordering};

const SCRIPT: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/install.sh");

fn home() -> PathBuf {
    static N: AtomicUsize = AtomicUsize::new(0);
    let id = N.fetch_add(1, Ordering::Relaxed);
    let dir = std::env::temp_dir().join(format!("tsr-install-{}-{id}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

/// Run `snippet` in bash after sourcing the installer, with `$HOME` set to
/// `home` and `$SHELL` to `shell`. Returns stdout; panics if it fails.
fn run(home: &Path, shell: &str, snippet: &str) -> String {
    let out = Command::new("bash")
        .arg("-c")
        .arg(format!("source \"$1\"; {snippet}"))
        .arg("bash")
        .arg(SCRIPT)
        .env("TSR_INSTALL_LIB", "1")
        .env("HOME", home)
        .env("SHELL", shell)
        .env_remove("XDG_CONFIG_HOME")
        .output()
        .expect("bash runs");
    assert!(
        out.status.success(),
        "{snippet}: {}",
        String::from_utf8_lossy(&out.stderr)
    );
    String::from_utf8(out.stdout).unwrap()
}

fn has_shell(shell: &str) -> bool {
    Command::new(shell)
        .arg("-c")
        .arg("true")
        .output()
        .is_ok_and(|o| o.status.success())
}

#[test]
fn sourcing_with_lib_flag_installs_nothing() {
    let h = home();
    assert_eq!(run(&h, "/bin/bash", "true"), "");
    assert!(!h.join(".tsr").exists());
}

#[test]
fn fish_uses_its_own_config_file() {
    let h = home();
    // Even with a ~/.bashrc around, fish must not get it: fish never reads it.
    fs::write(h.join(".bashrc"), "").unwrap();
    let profile = run(&h, "/usr/bin/fish", "profile_for_shell");
    assert_eq!(
        profile.trim(),
        h.join(".config/fish/config.fish").to_str().unwrap()
    );
}

#[test]
fn fish_honours_xdg_config_home() {
    let h = home();
    let out = run(
        &h,
        "/opt/homebrew/bin/fish",
        "XDG_CONFIG_HOME=/xdg profile_for_shell",
    );
    assert_eq!(out.trim(), "/xdg/fish/config.fish");
}

#[test]
fn fish_gets_fish_syntax() {
    let h = home();
    let line = run(&h, "/usr/bin/fish", "path_line /opt/tsr/bin");
    assert_eq!(line.trim(), r#"set -gx PATH "/opt/tsr/bin" $PATH"#);
}

#[test]
fn posix_shells_keep_export_syntax_and_their_rc_files() {
    let h = home();
    for (shell, rc) in [("/bin/bash", ".bashrc"), ("/bin/zsh", ".zshrc")] {
        assert_eq!(
            run(&h, shell, "path_line /opt/tsr/bin").trim(),
            r#"export PATH="/opt/tsr/bin:$PATH""#
        );
        assert_eq!(
            run(&h, shell, "profile_for_shell").trim(),
            h.join(rc).to_str().unwrap()
        );
    }
}

#[test]
fn unknown_shell_falls_back_to_an_existing_rc_file() {
    let h = home();
    assert_eq!(run(&h, "/bin/ksh", "profile_for_shell").trim(), "");
    fs::write(h.join(".profile"), "").unwrap();
    assert_eq!(
        run(&h, "/bin/ksh", "profile_for_shell").trim(),
        h.join(".profile").to_str().unwrap()
    );
}

#[test]
fn fish_profile_is_created_with_its_directory_and_not_duplicated() {
    let h = home();
    let snippet = "p=\"$(profile_for_shell)\"; add_to_profile \"$p\" /opt/tsr/bin; \
                   add_to_profile \"$p\" /opt/tsr/bin";
    run(&h, "/usr/bin/fish", snippet);
    let config = fs::read_to_string(h.join(".config/fish/config.fish")).unwrap();
    assert_eq!(config, "\n# tsr\nset -gx PATH \"/opt/tsr/bin\" $PATH\n");
}

#[test]
fn bash_profile_is_appended_to() {
    let h = home();
    fs::write(h.join(".bashrc"), "alias ll='ls -l'\n").unwrap();
    run(
        &h,
        "/bin/bash",
        "add_to_profile \"$(profile_for_shell)\" /opt/tsr/bin",
    );
    let rc = fs::read_to_string(h.join(".bashrc")).unwrap();
    assert_eq!(
        rc,
        "alias ll='ls -l'\n\n# tsr\nexport PATH=\"/opt/tsr/bin:$PATH\"\n"
    );
}

#[test]
fn suggest_path_is_silent_when_already_on_path() {
    let h = home();
    let out = run(
        &h,
        "/usr/bin/fish",
        "PATH=\"/opt/tsr/bin:$PATH\" suggest_path /opt/tsr/bin",
    );
    assert_eq!(out, "");
}

/// With fish installed, the written config really puts the dir on fish's PATH.
#[test]
fn fish_config_puts_tsr_on_path_in_fish() {
    if !has_shell("fish") {
        return;
    }
    let h = home();
    let bin = h.join(".tsr/bin");
    run(
        &h,
        "/usr/bin/fish",
        &format!(
            "add_to_profile \"$(profile_for_shell)\" '{}'",
            bin.display()
        ),
    );
    let out = Command::new("fish")
        .arg("-c")
        .arg("contains -- $argv[1] $PATH; and echo yes")
        .arg(&bin)
        .env("HOME", &h)
        .env_remove("XDG_CONFIG_HOME")
        .output()
        .unwrap();
    assert_eq!(String::from_utf8_lossy(&out.stdout).trim(), "yes");
}
