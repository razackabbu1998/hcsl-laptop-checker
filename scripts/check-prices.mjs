// File: scripts/check-prices.mjs
// What it is for: keeps data/prices.json safe to ship. It checks every part has a name and a sensible min and max.
//   If the PRICE_SHEET_CSV_URL setting is given (a published Google Sheet or any CSV with key,name,min,max columns),
//   it first copies the part prices from that sheet. It never scrapes shop websites.
// Uses: data/prices.json. Used by: npm run check-prices, and .github/workflows/update-prices.yml every 3 days.

import { readFileSync, writeFileSync } from 'node:fs'; // read and write the price file

const FILE = new URL('../data/prices.json', import.meta.url); // the price file, found from this script's folder
const data = JSON.parse(readFileSync(FILE, 'utf8')); // load it
const problems = []; // everything wrong, reported together

const sheet = process.env.PRICE_SHEET_CSV_URL; // optional sheet address from the repo settings
if (sheet) { // copy prices from the sheet first
  const csv = await (await fetch(sheet)).text(); // download it
  const rows = csv.trim().split(/\r?\n/).slice(1).map((line) => line.split(',').map((x) => x.trim())); // shortcut: plain CSV without quoted commas; use a CSV library if names need commas
  for (const [key, name, min, max] of rows) { // one part per row
    if (!key) continue; // skip blank rows
    data.parts[key] = { name: name || data.parts[key]?.name || key, min: Number(min), max: Number(max) }; // replace the part
  } // end of the rows
  data.updated = new Date().toISOString().slice(0, 10); // today's date, so the app shows how fresh the prices are
} // end of the sheet copy

if (data.version !== 1) problems.push('version must be 1'); // the app only reads version 1
if (data.currency !== 'INR') problems.push('currency must be INR for now'); // rupees first, as the plan says
for (const [key, p] of Object.entries(data.parts || {})) { // every part
  if (!p.name) problems.push(`${key}: missing name`); // shown on the report
  if (!(p.min > 0 && p.max >= p.min && p.max < 200000)) problems.push(`${key}: min ${p.min} and max ${p.max} look wrong`); // catches typos like an extra zero
} // end of the parts
for (const kind of ['cpu', 'gpu']) { // both benchmark lists
  const b = data.benchmarks?.[kind]; // the list
  if (!b || !(b.top > b.low) || !Array.isArray(b.list) || !b.list.length) problems.push(`benchmarks.${kind}: needs top > low and a list`); // the tier maths needs these
} // end of the benchmarks

if (problems.length) { console.error('Price file problems:\n- ' + problems.join('\n- ')); process.exit(1); } // fail loudly, so a bad file never ships
if (sheet) writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n'); // save the sheet's prices only after they pass the checks
console.log(`prices.json is fine: ${Object.keys(data.parts).length} parts, updated ${data.updated}.`); // all good
