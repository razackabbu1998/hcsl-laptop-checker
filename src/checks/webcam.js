// File: src/checks/webcam.js
// What it is for: the webcam shows a picture, and its resolution.
// Uses: the screen src/guided/WebcamTest.jsx (a live preview).
// Used by: src/checks/index.js.

export default { // the check
  id: 'webcam', // unique name
  title: 'Webcam', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'guided', // the buyer looks at the preview
  component: 'WebcamTest', // the screen in src/guided/
  evaluate({ found, width, height, clear }) { // turn the test into a result
    const details = { resolution: found ? `${width} x ${height}` : 'none' }; // technical numbers
    if (!found) return { status: 'fail', summary: 'No webcam picture.', details, repairs: ['webcam'], fix: 'Check for a camera switch or shutter first, then replace the webcam module.' }; // no camera
    if (!clear) return { status: 'warn', summary: `The webcam works (${width} x ${height}) but the picture is not clear.`, details, fix: 'Clean the lens. A blurry picture may need a new module.' }; // blurry
    return { status: 'pass', summary: `The webcam works at ${width} x ${height}.`, details }; // fine
  }, // end of evaluate
}; // end of the check
