// File: electron/stress.cjs
// What it is for: the processor load test. Runs every core flat out for a set time, records the work rate each second,
//   and reads the temperature sensors every 15 seconds. Used for the 3-minute check and the 10-minute heat test.
// Uses: electron/stress-worker.cjs (one per core) and the sensors script through electron/runner.cjs.
// Used by: electron/collectors.cjs ("cpuLoad" and "stress10").

const { Worker } = require('worker_threads'); // runs code on other cores
const os = require('os'); // tells us how many cores there are
const path = require('path'); // builds the worker's file path

const average = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0); // the mean of a list of numbers

async function runLoad(seconds, readSensors, progress) { // runs the load and resolves with the readings
  const rest = await readSensors().catch(() => null); // temperatures before the load, at rest
  const file = path.join(__dirname, 'stress-worker.cjs').replace('app.asar', 'app.asar.unpacked'); // workers can't start from inside the packed app, so the build keeps this file unpacked (see "asarUnpack" in package.json)
  const workers = os.cpus().map(() => new Worker(file)); // one busy worker per core
  let thisSecond = 0; // work counted in the current second
  let crashed = false; // set if any worker dies
  for (const w of workers) { // listen to every worker
    w.on('message', (rounds) => { thisSecond += rounds; }); // add its work to this second's total
    w.on('error', () => { crashed = true; }); // a worker that dies means the processor failed under load
  } // end of the listen loop
  const rates = []; // work done in each second
  const samples = []; // temperature readings during the load
  for (let t = 1; t <= seconds && !crashed; t++) { // one loop per second
    await new Promise((r) => setTimeout(r, 1000)); // wait a second
    rates.push(thisSecond); // record its work
    thisSecond = 0; // start counting the next second
    progress({ done: t, total: seconds }); // tell the screen how far along we are
    if (t % 15 === 0) readSensors().then((s) => s && samples.push({ t, cpuMax: s.cpuMax, fans: s.fans })).catch(() => {}); // read temperatures every 15 seconds without pausing the load
  } // end of the timing loop
  await Promise.all(workers.map((w) => w.terminate())); // stop all the work
  const steady = rates.slice(2); // skip the first 2 seconds while workers start up
  return { // what the checks need
    seconds, // how long it ran
    crashed, // did it crash
    rest, // temperatures at rest
    samples, // temperatures under load
    firstRate: average(steady.slice(0, 30)), // average work rate in the first 30 seconds
    lastRate: average(steady.slice(-30)), // average work rate in the last 30 seconds
  }; // end of the readings
} // end of runLoad

module.exports = { runLoad }; // what other files may use
