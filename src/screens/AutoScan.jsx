// File: src/screens/AutoScan.jsx
// What it is for: runs every automatic check one after another and shows each one's result as it finishes.
// Uses: src/checks/index.js (autoChecks), src/lib/runCheck.js, src/lib/api.js, src/screens/StatusIcon.jsx.
// Used by: src/App.jsx.

import { useEffect, useRef, useState } from 'react'; // React helpers
import { autoChecks } from '../checks/index.js'; // the automatic checks, in order
import { runAuto } from '../lib/runCheck.js'; // runs one check safely
import { api } from '../lib/api.js'; // the door to the laptop
import StatusIcon from './StatusIcon.jsx'; // the small coloured mark

export default function AutoScan({ onDone }) { // the scan page
  const [done, setDone] = useState([]); // results so far
  const [progress, setProgress] = useState(null); // seconds done in the load test
  const started = useRef(false); // stops React's double start in development from running the scan twice

  useEffect(() => { // start the scan when the page opens
    if (started.current) return; // already running
    started.current = true; // mark it running
    const stop = api.onProgress(setProgress); // show the load test's seconds
    (async () => { // run the checks in order
      const all = []; // every result
      for (const check of autoChecks) { // one at a time, so the load test runs alone and its numbers are fair
        const result = await runAuto(check, api); // collect and judge
        all.push(result); // keep it
        setDone([...all]); // show it
      } // end of the loop
      stop(); // stop listening to progress
      onDone(all); // hand the results to the next step
    })(); // start now
  }, [onDone]); // run once

  const current = autoChecks[done.length]; // the check that is running now
  return ( // what to draw
    <section className="card"> {/* one card */}
      <h2>Automatic scan</h2> {/* title */}
      <p className="muted">Keep the charger plugged in and don't close the lid. {done.length} of {autoChecks.length} done.</p> {/* what to do */}
      <progress max={autoChecks.length} value={done.length} /> {/* the overall bar */}
      {current && <p className="now">Checking: {current.title}{progress && current.id === 'cpu' ? ` (${progress.done} of ${progress.total} seconds)` : ''}…</p>} {/* the running check */}
      <ul className="list"> {/* finished checks */}
        {done.map((r) => <li key={r.id}><StatusIcon status={r.status} /> <b>{r.title}:</b> {r.summary}</li>)} {/* one line each */}
      </ul> {/* end of the list */}
    </section> // end of the card
  ); // end of what to draw
} // end of AutoScan
