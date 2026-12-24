# Third-party notices

HCSL's own code is MIT licensed (see `LICENSE`). Release builds also ship these tools, each under its own licence:

- **smartmontools (`smartctl.exe`)**, GPL-2.0-or-later. HCSL runs it as a separate program and reads its JSON output; it is not linked into HCSL. Source: https://www.smartmontools.org/ and https://github.com/smartmontools/smartmontools
- **LibreHardwareMonitorLib**, MPL-2.0. Source: https://github.com/LibreHardwareMonitor/LibreHardwareMonitor
- **HidSharp** (used by LibreHardwareMonitorLib), Apache-2.0. Source: https://github.com/IntergatedCircuits/HidSharpCore
- **Electron, React and their dependencies**, MIT and similar licences, listed in `node_modules` and in the built app's `LICENSES.chromium.html`.
