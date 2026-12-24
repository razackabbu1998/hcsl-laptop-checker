# HCSL: Hardware Checker for Second-hand Laptops

Check a used Windows laptop before you pay: a score out of 100, a clear verdict, a fair price in rupees, and a PDF report.

<!-- Screen recording (GIF) goes here once the app has been tried on real laptops. -->
<!-- Sample report (PDF) link goes here. -->

## What it checks

**Automatic scan** (about 10 minutes): battery wear and cycles (Windows battery report), disk health and read speed (smartctl and Windows counters), memory and a quick memory test, graphics, Wi-Fi and Bluetooth, Windows version and Windows 11 support, Windows licence (yes or no for a BIOS licence, never the key), BIOS password, company or school lock, anti-theft tracking, BitLocker, Find My Device and Microsoft accounts (counted, never read), driver errors, crashes in the last 30 days, waiting updates and free space, a Windows Defender quick scan and leftover remote-access apps, and a 3-minute processor load test with temperatures and fans.

**Guided tests**: charger, battery drain, screen colours (dead pixels, lines, light leaks), every key, touchpad, ports, webcam, microphone, speakers (left, right, rattle), body (including a swollen battery), serial number on the sticker against the BIOS, BIOS and Find My Device locks, and the price and warranty details.

**Optional**: a 10-minute heat stress test.

## The result

- **Score out of 100**: battery, disk, screen and keyboard, and the rest, 25 points each. Skipped tests are left out, not counted as failures.
- **Verdict**: Good buy (80+), Buy after fixes (50 to 79), Think twice (under 50), or **Walk away** if it's locked to a company, tracked, BIOS-locked, Find My Device is still on, or the serial numbers don't match.
- **Safety warning** in red if the battery looks swollen or very worn.
- **Fair price**: the first price times a share for its age, look and performance, plus a warranty boost, minus the online price of parts to replace, with a bargaining tip.
- **Life left**: rough battery and disk estimates.

## Download

Get it from [Releases](../../releases): `HCSL-x.y.z-portable.exe` runs without installing (and leaves nothing behind), `HCSL-x.y.z-setup.exe` installs it. It asks for administrator rights because the disk, BIOS and lock readings need them.

The app isn't code-signed yet, so Windows may show "Windows protected your PC". Click **More info**, then **Run anyway**. Free signing through SignPath is planned. See the [Code signing policy](#code-signing-policy).

## Prices

Part prices live in `data/prices.json` in rupees, from Indian online shops, without shop fitting charges. The app downloads the latest copy at start, falls back to its last download, then to the copy inside the app. The current values are starter estimates.

## Build it yourself

See [CONTRIBUTING.md](CONTRIBUTING.md) and [ARCHITECTURE.md](ARCHITECTURE.md). Every file has a header and every line has a plain-English comment.

## Why I built this

I built a second-hand laptop checker as my final-year project in 2024, then lost the code. This is the rebuild, done properly and in the open, so anyone buying a used laptop can check it first.

## Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).

Only builds made by this repository's GitHub Actions workflow, from this repository's source code, are signed, and every release is approved by hand.

**Team roles**

- Committers and reviewers: [razackabbu1998](https://github.com/razackabbu1998) (Abbubacker Sithick J)
- Approvers: [razackabbu1998](https://github.com/razackabbu1998) (Abbubacker Sithick J)

Changes from anyone else come in as pull requests and are reviewed before they're merged.

**Privacy policy**

This program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it. The one automatic connection is a download of the public price list (`data/prices.json`) from this GitHub repository when the app starts; it sends nothing about your laptop. Warranty pages open in your browser only when you press the button for them. Every reading and the PDF report stay on your computer.

## Licence

MIT. Bundled tools keep their own licences: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
