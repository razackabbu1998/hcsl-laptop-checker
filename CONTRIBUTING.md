# Contributing to HCSL

Thanks for helping. HCSL is meant to be easy to read: every file starts with a header (what it's for, what it uses, what uses it), and every line has a short comment saying what it does and why. Please keep that style.

## Get it running

```bash
npm install          # on Linux or Mac add ELECTRON_SKIP_BINARY_DOWNLOAD=1 if you only run the tests
npm test             # unit tests for the score, price, life and checks
npm run build        # builds the screens into dist/
npm start            # builds and opens the app (Windows, run as administrator)
npm run dist         # builds the portable .exe and the installer into release/
```

`npm run dev` opens the screens in a browser for layout work only; the laptop readings need the Electron app.

## Add a new check

1. Copy `src/checks/_template.js` to `src/checks/yourCheck.js` and fill it in. Every check has the same shape:
   - `id`, `title`, `part` (`battery`, `disk`, `screen`, `system`, `locks` or `null`), `kind` (`auto`, `guided` or `optional`)
   - `collect(api)` for auto checks: ask for collectors by name, for example `api.collect('system')`
   - `component` for guided checks: the name of a screen in `src/guided/`
   - `evaluate(raw)` returns `{ status, summary, fix?, repairs?, flags?, info?, details? }`
2. Add it to the list in `src/checks/index.js`.
3. If it needs new readings, add a collector in `electron/collectors.cjs` and a PowerShell script in `scripts/ps/` that prints one JSON object (start it with `. "$PSScriptRoot\_common.ps1"`).
4. If it's guided, add its screen in `src/guided/` and list it in `src/guided/index.js`. Screens get `{ api, autoResults, answer, setAnswer }`.
5. Add a sample-reading test in `tests/checks.test.js`.

Rules: a check never talks to Windows directly, only through collectors. A failed reading should become "Not checked", never a failure. A new red flag goes in `src/logic/flags.js`. A part that needs replacing goes in `repairs` and must exist in `data/prices.json`.

## Update prices

Edit `data/prices.json` (rupees, online part prices without shop fitting charges) and run `npm run check-prices`. Or set the repo variable `PRICE_SHEET_CSV_URL` to a published sheet with columns `key,name,min,max`; the Update prices workflow copies it every 3 days.

## Add a country

Today the price file is for India (`country: IN`, `currency: INR`). A new country needs its own price file and a choice in the app; please open an issue first so we agree on the shape.

## Test on real laptops

The most useful help is running HCSL on real laptops and opening an issue with the report and what was really wrong. Say the laptop model and Windows version.
