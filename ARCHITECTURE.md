# How HCSL fits together

HCSL has three layers. The **screens** (React) show the steps and never touch Windows. The **checks** turn readings into results. The **Electron side** runs PowerShell scripts and bundled tools to get the readings.

## Mind map

```mermaid
mindmap
  root((HCSL))
    Screens src/screens
      App.jsx steps
      Welcome
      AutoScan
      Guided
        guided test screens src/guided
      StressTest
      Results and PDF
    Checks src/checks
      index.js list
      auto checks
      guided checks
      optional heat test
    Logic src/logic
      score.js
      price.js
      life.js
      performance.js
      flags.js
      report.js
    Bridge
      src/lib/api.js
      electron/preload.cjs
    Electron electron
      main.cjs window and IPC
      collectors.cjs
      runner.cjs
      stress.cjs and stress-worker.cjs
      memtest.cjs
      prices.cjs
    Windows readers scripts/ps
      system battery disk memory
      network software locks malware
      power devices sensors
    Data
      data/prices.json
      GitHub copy every 3 days
```

## How one reading travels

```mermaid
flowchart LR
  S[Screen: AutoScan.jsx] --> C[Check: src/checks/battery.js]
  C -->|"api.collect battery"| A[src/lib/api.js]
  A -->|"window.hcsl.collect"| P[electron/preload.cjs]
  P -->|"IPC collect"| M[electron/main.cjs]
  M --> K[electron/collectors.cjs]
  K --> R[electron/runner.cjs]
  R --> PS[scripts/ps/battery.ps1]
  PS -->|JSON| R
  R --> K --> M --> P --> A --> C
  C -->|"evaluate: status, summary, flags"| S
  S --> Rep[src/logic/report.js]
  Rep --> Res[Results.jsx and the PDF]
```

## Files

| Folder | What lives there |
|---|---|
| `src/screens/` | The five steps: Welcome, AutoScan, Guided, StressTest, Results. `StatusIcon.jsx` is the small coloured mark. |
| `src/guided/` | One screen per guided test, plus `parts.jsx` (shared answer buttons) and `index.js` (name to screen). |
| `src/checks/` | One file per check, all the same shape (see `_template.js`). `index.js` sets the order. |
| `src/logic/` | Pure maths with tests: score out of 100, verdict, fair price, life left, performance level, red flags, and `report.js`, which joins them. |
| `src/lib/` | `api.js` (the one door to the laptop, with a cache), `runCheck.js` (runs a check safely), `format.js` (₹, GB, %), `renderTest.js` (graphics test). |
| `electron/` | The main process: window, IPC, collectors, load test, memory test, price download. |
| `scripts/ps/` | Windows PowerShell 5.1 scripts. Each prints one JSON object. `_common.ps1` holds `Safe` and `Out-Json`. |
| `resources/tools/` | smartctl and LibreHardwareMonitor, added at release time. |
| `data/prices.json` | Part prices in rupees, CPU and graphics benchmark lists, launch prices. |
| `tests/` | Vitest unit tests: `npm test`. |
| `.github/workflows/` | `build.yml` (tests, Windows build, draft release) and `update-prices.yml` (every 3 days). |

## Rules that keep it simple

- A check never calls Windows; it asks a collector. A collector never judges; it only reads.
- Every result has the same shape: `{ status, summary, fix, repairs, flags, info, details }`.
- A reading that fails becomes "Not checked" and is left out of the score, never counted as a failure.
- The price and the score never mix: worn parts lower the price; the score says how healthy the laptop is; locks and theft signs mean Walk away whatever the score.
- Nothing leaves the laptop. The only network call downloads `data/prices.json`. Temporary files go in one folder that is deleted on close.
