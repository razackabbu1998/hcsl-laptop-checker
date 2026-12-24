// File: src/checks/memory.js
// What it is for: memory (RAM) size, type, speed and free slots, plus a quick memory test.
// Uses: the "memory" collector (scripts/ps/memory.ps1 and electron/memtest.cjs).
// Used by: src/checks/index.js.

import { gb } from '../lib/format.js'; // shows sizes in GB

const TYPES = { 20: 'DDR', 21: 'DDR2', 24: 'DDR3', 26: 'DDR4', 29: 'LPDDR3', 30: 'LPDDR4', 34: 'DDR5', 35: 'LPDDR5' }; // Windows memory type numbers and their names

export default { // the check
  id: 'memory', // unique name
  title: 'Memory (RAM)', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('memory'), // ask for the memory readings
  evaluate(raw) { // turn the readings into a result
    const total = raw.totalBytes || 0; // total memory Windows can see
    const used = raw.modules?.length || 0; // slots with a stick in them
    const free = Math.max(0, (raw.slots || used) - used); // empty slots for an upgrade
    const type = TYPES[raw.modules?.[0]?.type] || 'Unknown type'; // memory type of the first stick
    const speed = raw.modules?.[0]?.speed; // memory speed in MT/s
    const line = `${gb(total)} ${type}${speed ? ` at ${speed} MT/s` : ''}, ${free} free slot${free === 1 ? '' : 's'}.`; // the plain line
    const details = { total: gb(total), type, speed, slotsUsed: used, slotsFree: free, testedMB: raw.quickTest?.testedMB, testErrors: raw.quickTest?.errors }; // technical numbers
    if (raw.quickTest?.errors > 0) return { status: 'fail', summary: `The quick memory test found errors. ${line}`, details, repairs: ['ram'], fix: 'Run Windows Memory Diagnostic to confirm, then replace the faulty memory.' }; // bad memory
    if (total < 7.5 * 1024 ** 3) return { status: 'warn', summary: `${line} Under 8 GB feels slow today.`, details, fix: free ? 'Add a memory stick in the free slot.' : 'Memory may be soldered; check before you plan an upgrade.' }; // too little memory, not a fault
    return { status: 'pass', summary: line, details }; // fine
  }, // end of evaluate
}; // end of the check
