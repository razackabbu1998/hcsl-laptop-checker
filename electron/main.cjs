// File: electron/main.cjs
// What it is for: the app's starting point. Opens the window, answers the screens' messages, saves the PDF,
//   and deletes the app's own temporary files when it closes. It changes nothing else on the laptop.
// Uses: electron/preload.cjs (bridge), electron/collectors.cjs (readings), electron/prices.cjs (price file).
// Used by: Electron itself (package.json "main").

const { app, BrowserWindow, ipcMain, dialog, shell, session } = require('electron'); // Electron's building blocks
const path = require('path'); // builds file paths
const fs = require('fs'); // writes the PDF and removes temp files
const os = require('os'); // finds the Windows temp folder
const { spawn } = require('child_process'); // used for the last clean-up after the app closes
const { collect } = require('./collectors.cjs'); // the laptop readings
const { getPrices } = require('./prices.cjs'); // the price file

const TEMP_DIR = path.join(os.tmpdir(), `hcsl-${process.pid}`); // our own temp folder, unique to this run
const PORTABLE_DIR = process.env.PORTABLE_EXECUTABLE_DIR; // set by the portable .exe: the folder on the pen drive it runs from
if (PORTABLE_DIR) app.setPath('userData', path.join(TEMP_DIR, 'data')); // portable: keep Electron's own files in our temp folder, so nothing stays on the seller's laptop

const WARRANTY_PAGES = { // each maker's own warranty page; the app never adds the serial to the address
  dell: 'https://www.dell.com/support/home/en-in', // Dell
  hp: 'https://support.hp.com/in-en/check-warranty', // HP
  lenovo: 'https://pcsupport.lenovo.com/in/en/warranty-lookup', // Lenovo
  asus: 'https://www.asus.com/in/support/warranty-status-inquiry/', // ASUS
  acer: 'https://www.acer.com/in-en/support/warranty', // Acer
  msi: 'https://www.msi.com/support/warranty-check', // MSI
  apple: 'https://checkcoverage.apple.com/', // Apple (for Boot Camp laptops)
}; // end of WARRANTY_PAGES

let win; // the app window

function createWindow() { // opens the app window
  win = new BrowserWindow({ // window settings
    width: 1200, // wide enough for the keyboard map
    height: 820, // tall enough for the report
    title: 'HCSL Laptop Checker', // window title
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true }, // screens get only the bridge, nothing else
  }); // end of settings
  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL); // while developing, load from the Vite server
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html')); // in the built app, load the bundled screens
} // end of createWindow

function registerMessages() { // answers the screens' requests
  ipcMain.handle('collect', (event, name, opts) => collect(name, opts, { tempDir: TEMP_DIR, progress: (p) => event.sender.send('progress', p) })); // run a collector
  ipcMain.handle('prices:get', () => getPrices(PORTABLE_DIR || app.getPath('userData'))); // portable saves prices on the pen drive; installed saves in its own app folder
  ipcMain.handle('warranty:open', (_e, maker) => { // open the maker's warranty page
    const key = Object.keys(WARRANTY_PAGES).find((k) => String(maker).toLowerCase().includes(k)); // match "ASUSTeK COMPUTER INC." to asus
    return key ? shell.openExternal(WARRANTY_PAGES[key]).then(() => true) : false; // false tells the screen we don't know this maker
  }); // end of warranty:open
  ipcMain.handle('report:savePdf', async (event) => { // save the results page as a PDF
    const { canceled, filePath } = await dialog.showSaveDialog(win, { defaultPath: 'HCSL-report.pdf', filters: [{ name: 'PDF', extensions: ['pdf'] }] }); // ask where to save
    if (canceled || !filePath) return null; // the buyer closed the dialog
    const pdf = await event.sender.printToPDF({ printBackground: true, pageSize: 'A4' }); // Electron's built-in PDF export, no extra library
    fs.writeFileSync(filePath, pdf); // write the file
    return filePath; // tell the screen where it went
  }); // end of report:savePdf
} // end of registerMessages

app.whenReady().then(() => { // Electron is ready
  fs.mkdirSync(TEMP_DIR, { recursive: true }); // make our temp folder
  session.defaultSession.setPermissionRequestHandler((_wc, permission, allow) => allow(permission === 'media')); // allow only the camera and microphone (for those tests), nothing else
  registerMessages(); // start answering the screens
  createWindow(); // open the window
}); // end of whenReady

app.on('window-all-closed', () => app.quit()); // closing the window closes the app

app.on('quit', () => { // the app is closing: delete our temp files
  try { fs.rmSync(TEMP_DIR, { recursive: true, force: true }); } catch { /* some files are still in use; the step below removes them */ } // try right away
  if (process.platform === 'win32') spawn('cmd.exe', ['/c', `ping -n 3 127.0.0.1 >nul & rmdir /s /q "${TEMP_DIR}"`], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); // wait 2 seconds after we exit, then remove what Windows kept locked
}); // end of quit
