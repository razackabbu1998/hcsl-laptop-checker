// File: src/checks/mic.js
// What it is for: the microphone records, with a 5-second record and play-back test and a sound level reading.
// Uses: the screen src/guided/MicTest.jsx.
// Used by: src/checks/index.js.

export default { // the check
  id: 'mic', // unique name
  title: 'Microphone', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'guided', // the buyer speaks and listens
  component: 'MicTest', // the screen in src/guided/
  evaluate({ found, peak = 0, heard }) { // turn the test into a result
    const details = { peakLevelPct: Math.round(peak * 100) }; // the loudest sound it picked up, as a %
    if (!found || peak < 0.02) return { status: 'fail', summary: 'The microphone picked up no sound.', details, repairs: ['mic'], fix: 'Check that the mic is not muted in Windows, then get it repaired.' }; // silent
    if (!heard) return { status: 'warn', summary: 'The microphone picks up sound, but the play-back was not clear.', details }; // records poorly
    return { status: 'pass', summary: 'The microphone records clearly.', details }; // fine
  }, // end of evaluate
}; // end of the check
