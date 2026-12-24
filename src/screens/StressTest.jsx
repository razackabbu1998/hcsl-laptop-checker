// File: src/screens/StressTest.jsx
// What it is for: offers the optional 10-minute heat test, runs it if the buyer agrees, and shows its progress.
// Uses: src/checks/index.js (stressCheck), src/lib/runCheck.js, src/lib/api.js.
// Used by: src/App.jsx.

import { useState } from 'react'; // React's memory
import { stressCheck } from '../checks/index.js'; // the heat test check
import { runAuto, judgeGuided } from '../lib/runCheck.js'; // runs a check safely; judgeGuided(check, null) marks it skipped
import { api } from '../lib/api.js'; // the door to the laptop

export default function StressTest({ onDone }) { // the heat test page
  const [running, setRunning] = useState(false); // is the test running
  const [progress, setProgress] = useState(null); // seconds done

  async function start() { // run the test
    setRunning(true); // show the progress view
    const stop = api.onProgress((p) => p.name === 'stress10' && setProgress(p)); // only this test's progress
    const result = await runAuto(stressCheck, api); // 10 minutes of full load
    stop(); // stop listening
    onDone([result]); // on to the results
  } // end of start

  if (running) return ( // the progress view
    <section className="card"> {/* one card */}
      <h2>Heat test running</h2> {/* title */}
      <p className="muted">Keep the charger in and the laptop on a hard table. The fan will get loud. That's normal.</p> {/* what to expect */}
      <progress max={progress?.total || 600} value={progress?.done || 0} /> {/* the bar */}
      <p>{Math.floor((progress?.done || 0) / 60)} of 10 minutes</p> {/* minutes done */}
    </section> // end of the card
  ); // end of the progress view

  return ( // the offer
    <section className="card"> {/* one card */}
      <h2>Optional: 10-minute heat test</h2> {/* title */}
      <p>This runs the processor flat out for 10 minutes and watches the temperature, the fans and whether it slows down. It finds cooling problems that a short test misses.</p> {/* why */}
      <div className="buttons"> {/* the choice */}
        <button onClick={() => onDone([judgeGuided(stressCheck, null)])}>Skip, show results</button> {/* skip it */}
        <button className="primary" onClick={start}>Run the heat test</button> {/* run it */}
      </div> {/* end of the choice */}
    </section> // end of the card
  ); // end of the offer
} // end of StressTest
