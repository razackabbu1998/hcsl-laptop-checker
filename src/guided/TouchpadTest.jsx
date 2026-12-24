// File: src/guided/TouchpadTest.jsx
// What it is for: the touchpad test. A box listens for movement, left and right clicks, two-finger scroll and drag.
// Uses: src/checks/touchpad.js (TOUCHPAD_ACTIONS). Used by: src/guided/index.js.

import { useEffect, useRef, useState } from 'react'; // React helpers
import { TOUCHPAD_ACTIONS } from '../checks/touchpad.js'; // the actions to see

export default function TouchpadTest({ setAnswer }) { // the test screen
  const [seen, setSeen] = useState({}); // action -> true once seen
  const down = useRef(false); // is the button held (for drag)
  const mark = (k) => setSeen((s) => (s[k] ? s : { ...s, [k]: true })); // note an action once

  useEffect(() => { if (Object.keys(seen).length) setAnswer(seen); }, [seen, setAnswer]); // the answer is what was seen

  return ( // what to draw
    <div> {/* the test */}
      <p>Use only the touchpad inside the box: move, left click, right click, scroll with two fingers, and hold a click while moving to drag.</p> {/* what to do */}
      <div className="pad" // the listening box
        onMouseMove={() => { mark('move'); if (down.current) mark('drag'); }} // movement, and drag while held
        onMouseDown={(e) => { if (e.button === 0) down.current = true; }} // left button pressed
        onMouseUp={() => { down.current = false; }} // button let go
        onClick={() => mark('click')} // left click
        onContextMenu={(e) => { e.preventDefault(); mark('rightClick'); }} // right click, without the menu
        onWheel={() => mark('scroll')} // two-finger scroll
      >Touchpad area</div> {/* end of the box */}
      <ul className="inline">{Object.entries(TOUCHPAD_ACTIONS).map(([k, t]) => <li key={k} className={seen[k] ? 'done' : ''}>{seen[k] ? '✓' : '○'} {t}</li>)}</ul> {/* what has been seen */}
    </div> // end of the test
  ); // end of what to draw
} // end of TouchpadTest
