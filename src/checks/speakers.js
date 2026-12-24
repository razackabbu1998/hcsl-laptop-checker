// File: src/checks/speakers.js
// What it is for: left and right speakers both play, and no rattle at high volume.
// Uses: the screen src/guided/SpeakerTest.jsx (left, right and sweep tones).
// Used by: src/checks/index.js.

export default { // the check
  id: 'speakers', // unique name
  title: 'Speakers', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'guided', // the buyer listens
  component: 'SpeakerTest', // the screen in src/guided/
  evaluate({ left, right, rattle }) { // turn the test into a result
    const dead = [!left && 'left', !right && 'right'].filter(Boolean); // channels that made no sound
    if (dead.length) return { status: 'fail', summary: `No sound from the ${dead.join(' and ')} speaker.`, repairs: ['speakers'], fix: 'Replace the speakers.' }; // a dead speaker
    if (rattle) return { status: 'warn', summary: 'Both speakers play, but they rattle at high volume.', repairs: ['speakers'], fix: 'A torn speaker rattles; replacing it fixes this.' }; // damaged speaker
    return { status: 'pass', summary: 'Both speakers play cleanly.' }; // fine
  }, // end of evaluate
}; // end of the check
