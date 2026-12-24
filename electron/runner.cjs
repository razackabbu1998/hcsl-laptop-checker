// File: electron/runner.cjs
// What it is for: runs a PowerShell script or a bundled tool (smartctl) and hands back its JSON answer.
// Uses: Node's child_process; the scripts in scripts/ps/ and the tools in resources/tools/.
// Used by: electron/collectors.cjs.

const { execFile } = require('child_process'); // starts another program and collects its output
const path = require('path'); // builds file paths that work on Windows
const { app } = require('electron'); // tells us whether we run from the built app or from the source folder

const RES = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..'); // where the scripts and tools live: inside the built app, or the project folder
const PS_DIR = app.isPackaged ? path.join(RES, 'ps') : path.join(RES, 'scripts', 'ps'); // folder of PowerShell scripts
const TOOLS_DIR = app.isPackaged ? path.join(RES, 'tools') : path.join(RES, 'resources', 'tools'); // folder of bundled tools (smartctl, LibreHardwareMonitor)

function run(file, args, timeoutMs) { // runs a program and resolves with what it printed
  return new Promise((resolve, reject) => { // finish when the program ends
    execFile(file, args, { timeout: timeoutMs, windowsHide: true, maxBuffer: 20 * 1024 * 1024 }, (error, stdout) => { // no console window pops up
      if (stdout && stdout.trim()) return resolve(stdout); // smartctl exits with warning codes but still prints good JSON, so output wins over the exit code
      reject(error || new Error(`${path.basename(file)} printed nothing`)); // no output at all is a real failure
    }); // end of execFile
  }); // end of the promise
} // end of run

async function ps(script, args = [], timeoutMs = 120000) { // runs one of our PowerShell scripts and parses its JSON
  const file = path.join(PS_DIR, script); // full path to the script
  const out = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', file, ...args], timeoutMs); // Windows PowerShell 5.1 is on every Windows 10 and 11 laptop
  return JSON.parse(out); // every script prints exactly one JSON object
} // end of ps

async function tool(exe, args, timeoutMs = 60000) { // runs a bundled tool and parses its JSON
  const out = await run(path.join(TOOLS_DIR, exe), args, timeoutMs); // the tool sits in the tools folder
  return JSON.parse(out); // smartctl -j prints JSON
} // end of tool

module.exports = { ps, tool, TOOLS_DIR }; // what other files may use
