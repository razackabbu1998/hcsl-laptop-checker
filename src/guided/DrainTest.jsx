// File: src/guided/DrainTest.jsx
// What it is for: starts the battery drain test. It keeps running while the buyer does the other tests; src/checks/drain.js finishes it at the end.
// Uses: the "drainStart" collector through src/lib/api.js.
// Used by: src/guided/index.js for src/checks/drain.js.

import { useState } from 'react'; // React's memory

export default function DrainTest({ api, setAnswer }) { // the test screen
  const [start, setStart] = useState(null); // the reading when the test started

  async function begin() { // start the drain test
    const s = await api.collect('drainStart', { fresh: true }); // note the charge and the time
    setStart(s); // show it
    if (s.started) setAnswer(s); // only a real start counts as an answer
  } // end of begin

  return ( // what to draw
    <div> {/* the test */}
      <p>Keep the charger unplugged. The battery drains while you do the next tests, and the result comes at the end. Do at least 10 minutes of tests for a fair reading.</p> {/* what happens */}
      {!start?.started && <button onClick={begin}>Start the drain test</button>} {/* the start button */}
      {start?.onAC && <p className="warn-text">The charger is still plugged in. Unplug it and press start again.</p>} {/* can't start on the charger */}
      {start?.started && <p>Started at {start.pct}%. Press Save and next.</p>} {/* started */}
    </div> // end of the test
  ); // end of what to draw
} // end of DrainTest
