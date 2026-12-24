# Bundled tools

This folder is filled when a release is built (see `.github/workflows/build.yml`). It stays empty in git.

| File | What it does | Where it comes from | Licence |
|---|---|---|---|
| `smartctl.exe` | Reads disk health (SMART) | smartmontools (Chocolatey package) | GPL-2.0, run as a separate program |
| `LibreHardwareMonitorLib.dll` and `HidSharp.dll` | Reads temperatures and fan speeds | LibreHardwareMonitorLib (NuGet) | MPL-2.0 |

For a local Windows build, copy them here yourself. Without them the app still runs: the disk check uses Windows' own counters and the heat checks use the rough ACPI temperature.
