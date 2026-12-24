// File: src/guided/BodyCheck.jsx
// What it is for: the body check. A drawing shows where to look, and the buyer ticks what they find.
//   A bulging base raises the swollen-battery safety warning.
// Uses: src/checks/body.js (BODY_ISSUES), src/guided/parts.jsx. Used by: src/guided/index.js.

import { useState } from 'react'; // React's memory
import { BODY_ISSUES } from '../checks/body.js'; // the tick list
import { Ticks } from './parts.jsx'; // tick boxes

export default function BodyCheck({ setAnswer }) { // the test screen
  const [issues, setIssues] = useState([]); // what the buyer ticked
  const tick = (list) => { setIssues(list); setAnswer({ issues: list }); }; // keep the ticks and the answer in step
  return ( // what to draw
    <div> {/* the test */}
      <svg viewBox="0 0 320 130" className="drawing" role="img" aria-label="Where to look on the laptop"> {/* a simple side view */}
        <rect x="20" y="80" width="280" height="22" rx="6" className="part" /> {/* the base */}
        <path d="M 120 80 Q 160 62 200 80" className="bad" /> {/* a bulge on the base */}
        <line x1="30" y1="80" x2="60" y2="8" className="part-line" /> {/* the open screen */}
        <circle cx="30" cy="80" r="6" className="spot" /> {/* the hinge */}
        <text x="140" y="60">bulge = swollen battery</text> {/* label */}
        <text x="42" y="118">hinge</text> {/* label */}
        <text x="210" y="122">base: screws, cracks, liquid marks</text> {/* label */}
      </svg> {/* end of the drawing */}
      <p>Close the lid and look along the base on a flat table. Open and close the screen a few times. Turn it over.</p> {/* what to do */}
      <Ticks items={BODY_ISSUES} picked={issues} onChange={tick} /> {/* the tick boxes */}
      <button onClick={() => tick([])}>Nothing wrong</button> {/* a quick "all fine" answer */}
    </div> // end of the test
  ); // end of what to draw
} // end of BodyCheck
