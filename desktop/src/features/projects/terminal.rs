//! Opening a terminal window on a folder.
use std::ffi::OsStr;
use std::io;
use std::path::Path;

use crate::infra::process;

#[cfg(windows)]
pub fn open(folder: &Path) -> io::Result<()> {
    if let Some(terminal) = process::find_on_path("wt") {
        return process::launch_detached(&terminal, [OsStr::new("-d"), folder.as_os_str()]);
    }
    let shell = process::find_on_path("cmd").ok_or_else(|| io::Error::from(io::ErrorKind::NotFound))?;
    process::launch_detached(&shell, [OsStr::new("/C"), OsStr::new("start"), OsStr::new(""), OsStr::new("/D"), folder.as_os_str(), OsStr::new("cmd")])
}

#[cfg(target_os = "macos")]
pub fn open(folder: &Path) -> io::Result<()> {
    process::launch_detached(Path::new("open"), [OsStr::new("-a"), OsStr::new("Terminal"), folder.as_os_str()])
}

#[cfg(all(unix, not(target_os = "macos")))]
pub fn open(folder: &Path) -> io::Result<()> {
    let terminal = process::find_on_path("x-terminal-emulator").ok_or_else(|| io::Error::from(io::ErrorKind::NotFound))?;
    let directory = format!("--working-directory={}", folder.display());
    process::launch_detached(&terminal, [OsStr::new(&directory)])
}
