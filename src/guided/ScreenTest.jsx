// File: src/guided/ScreenTest.jsx
// What it is for: the screen test. It fills the screen with plain colours so dead pixels, lines and light leaks show up,
//   then the buyer ticks what they saw.
// Uses: src/checks/screen.js (SCREEN_ISSUES), src/guided/parts.jsx. Used by: src/guided/index.js.

import { useState } from 'react'; // React's memory
import { SCREEN_ISSUES } from '../checks/screen.js'; // the tick list
import { Ticks } from './parts.jsx'; // tick boxes

const COLOURS = ['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff', '#808080']; // white, black, red, green, blue, grey: each hides different faults

export default function ScreenTest({ setAnswer }) { // the test screen
  const [colour, setColour] = useState(-1); // which colour is showing (-1 means none)
  const [issues, setIssues] = useState([]); // what the buyer ticked

  function show() { // start the colour pages
    document.documentElement.requestFullscreen?.().catch(() => {}); // full screen so the edges show too
    setColour(0); // first colour
  } // end of show
  function nextColour() { // a click moves to the next colour
    if (colour + 1 < COLOURS.length) return setColour(colour + 1); // more colours
    setColour(-1); // done
    document.exitFullscreen?.().catch(() => {}); // leave full screen
    setAnswer({ issues }); // now the buyer can save (no ticks means the screen is fine)
  } // end of nextColour
  const tick = (list) => { setIssues(list); setAnswer({ issues: list }); }; // keep the ticks and the answer in step

  if (colour >= 0) return <div className="colour-page" style={{ background: COLOURS[colour] }} onClick={nextColour} role="button" aria-label="Next colour" />; // the full-screen colour; click for the next

  return ( // what to draw
    <div> {/* the test */}
      <p>You'll see six plain colours. Look for dots that stay one colour, lines, flicker and light leaking at the edges. Click anywhere for the next colour. Try the brightness keys too.</p> {/* what to do */}
      <button onClick={show}>Show the colours</button> {/* start */}
      <p>Tick anything you saw:</p> {/* the question */}
      <Ticks items={SCREEN_ISSUES} picked={issues} onChange={tick} /> {/* the tick boxes */}
    </div> // end of the test
  ); // end of what to draw
} // end of ScreenTest
