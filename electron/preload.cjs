// File: electron/preload.cjs
// What it is for: the safe bridge between the screens and electron/main.cjs. The screens get only these few functions,
//   never full access to Node or Windows.
// Uses: Electron's contextBridge and ipcRenderer.
// Used by: electron/main.cjs loads it into the window; src/lib/api.js calls window.hcsl.

const { contextBridge, ipcRenderer } = require('electron'); // the two Electron tools a sandboxed preload may use

contextBridge.exposeInMainWorld('hcsl', { // creates window.hcsl for the screens
  collect: (name, opts) => ipcRenderer.invoke('collect', name, opts), // run a collector and get its readings
  getPrices: () => ipcRenderer.invoke('prices:get'), // get the price file
  savePdf: () => ipcRenderer.invoke('report:savePdf'), // save the results page as a PDF
  openWarranty: (maker) => ipcRenderer.invoke('warranty:open', maker), // open the maker's warranty page
  onProgress: (fn) => { // listen to progress of long tests
    const listener = (_event, p) => fn(p); // pass only the progress object, not Electron's event
    ipcRenderer.on('progress', listener); // start listening
    return () => ipcRenderer.removeListener('progress', listener); // a function to stop listening
  }, // end of onProgress
}); // end of window.hcsl
