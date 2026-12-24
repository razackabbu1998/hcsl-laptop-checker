// File: src/lib/api.js
// What it is for: the one door from the screens to the laptop. It asks electron/main.cjs (through electron/preload.cjs)
//   for readings, and remembers each collector's answer so two checks that need the same readings collect them once.
// Uses: window.hcsl, set up by electron/preload.cjs.
// Used by: every check's collect() and every screen in src/screens/ and src/guided/.

const cache = new Map(); // collector name -> its answer (a promise), for this run of the app

export const api = { // the functions the screens can call
  collect(name, opts = {}) { // asks for one collector's readings
    if (opts.fresh || !cache.has(name)) cache.set(name, window.hcsl.collect(name, opts)); // ask main once, or again when fresh readings are needed
    return cache.get(name); // the same promise for everyone who asks
  }, // end of collect
  onProgress: (fn) => window.hcsl.onProgress(fn), // progress of long tests (seconds done and total)
  getPrices: () => window.hcsl.getPrices(), // the price file: online, last saved, or the copy inside the app
  savePdf: () => window.hcsl.savePdf(), // saves the results page as a PDF report
  openWarranty: (maker) => window.hcsl.openWarranty(maker), // opens the maker's own warranty page in the browser
  clear: () => cache.clear(), // forget all readings, for "Check another laptop"
}; // end of api
