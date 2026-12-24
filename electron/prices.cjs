// File: electron/prices.cjs
// What it is for: gets the price file. Online it downloads the latest data/prices.json from GitHub and saves a copy;
//   offline it uses the last saved copy, or the copy built into the app.
// Uses: Node's fetch and fs; data/prices.json (the built-in copy).
// Used by: electron/main.cjs (the "prices:get" message).

const fs = require('fs'); // reads and writes the saved copy
const path = require('path'); // builds file paths
const builtIn = require('../data/prices.json'); // the copy inside the app, always there

const URL = 'https://raw.githubusercontent.com/razackabbu1998/hcsl-laptop-checker/main/data/prices.json'; // the price file in the GitHub repo (works once the repo is public)

function looksValid(data) { // a quick check that a downloaded file is a real price file
  return data && data.version === 1 && data.parts && data.benchmarks?.cpu?.list; // the parts every price needs
} // end of looksValid

async function getPrices(saveDir) { // returns { data, source, updated }
  const saved = path.join(saveDir, 'hcsl-prices.json'); // where the last download is kept
  try { // try the internet first
    const res = await fetch(URL, { signal: AbortSignal.timeout(8000) }); // give up after 8 seconds on weak Wi-Fi
    const data = await res.json(); // read it
    if (!res.ok || !looksValid(data)) throw new Error('bad price file'); // refuse a broken download
    try { fs.writeFileSync(saved, JSON.stringify(data)); } catch { /* a read-only pen drive is fine, we just don't save */ } // keep it for next time offline
    return { data, source: 'online', updated: data.updated }; // fresh prices
  } catch { // offline, or the download failed
    try { // try the last saved copy
      const data = JSON.parse(fs.readFileSync(saved, 'utf8')); // read it
      if (looksValid(data)) return { data, source: 'saved', updated: data.updated }; // last downloaded prices
    } catch { /* no saved copy yet */ } // fall through to the built-in copy
    return { data: builtIn, source: 'built-in', updated: builtIn.updated }; // the prices the app shipped with
  } // end of try
} // end of getPrices

module.exports = { getPrices }; // what other files may use
