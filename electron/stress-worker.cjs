// File: electron/stress-worker.cjs
// What it is for: keeps one processor core fully busy and reports how much work it did each second.
//   electron/stress.cjs starts one of these per core. If the work rate falls, the processor is slowing down from heat.
// Uses: Node's worker_threads.
// Used by: electron/stress.cjs.

const { parentPort } = require('worker_threads'); // the line back to electron/stress.cjs

let x = 1; // a running number so the maths can't be skipped by the engine

function second() { // works hard for one second, then reports
  let rounds = 0; // units of work done this second
  const end = Date.now() + 1000; // one second from now
  while (Date.now() < end) { // keep the core busy
    for (let i = 0; i < 10000; i++) x = Math.sqrt(x + i) * 1.0000001; // pure maths, no memory or disk
    rounds++; // one unit done
  } // end of the busy loop
  parentPort.postMessage(rounds); // tell stress.cjs how much work this second held
  setImmediate(second); // start the next second, letting messages through in between
} // end of second

second(); // start working
