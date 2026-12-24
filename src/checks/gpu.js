// File: src/checks/gpu.js
// What it is for: graphics chip model, memory and driver, plus a short render test drawn in the app window.
// Uses: the "system" collector (graphics list) and src/lib/renderTest.js (the render test).
// Used by: src/checks/index.js.

import { renderTest } from '../lib/renderTest.js'; // draws on screen for 3 seconds and counts frames
import { gb } from '../lib/format.js'; // shows memory in GB

export default { // the check
  id: 'gpu', // unique name
  title: 'Graphics (GPU)', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  async collect(api) { // needs the graphics list and a render test
    const system = await api.collect('system'); // graphics chips Windows knows
    return { gpus: system.gpus || [], render: await renderTest() }; // both together
  }, // end of collect
  evaluate({ gpus, render }) { // turn the readings into a result
    const names = gpus.map((g) => g.name).join(' and ') || 'No graphics chip reported'; // every chip, in plain words
    const details = { chips: gpus.map((g) => `${g.name}${g.ramBytes ? `, ${gb(g.ramBytes)}` : ''}, driver ${g.driver}`), renderFps: render.fps, renderer: render.renderer }; // technical numbers
    const broken = gpus.filter((g) => g.errorCode && g.errorCode !== 22); // chips with a driver error (22 only means switched off)
    if (broken.length) return { status: 'fail', summary: `${broken.map((g) => g.name).join(', ')} has a driver error.`, details, fix: 'Reinstall the graphics driver from the maker. If the error stays, the chip may be faulty.' }; // driver or chip problem
    if (!render.ok) return { status: 'warn', summary: `${names}. The render test could not run.`, details, fix: 'Update the graphics driver and try again.' }; // 3D drawing doesn't work
    return { status: 'pass', summary: `${names}. Render test ran at ${render.fps} frames a second.`, details }; // fine
  }, // end of evaluate
}; // end of the check
