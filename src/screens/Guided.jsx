// File: src/screens/Guided.jsx
// What it is for: shows the guided tests one at a time. Each test's screen fills in an answer; Next saves it, Skip leaves the test out.
//   After the last test it finishes checks that run in the background (the battery drain test) and judges every answer.
// Uses: src/checks/index.js (guidedChecks), src/guided/index.js (the test screens), src/lib/runCheck.js, src/lib/api.js.
// Used by: src/App.jsx.

import { useState } from 'react'; // React's memory
import { guidedChecks } from '../checks/index.js'; // the guided checks, in order
import { SCREENS } from '../guided/index.js'; // component name -> test screen
import { judgeGuided } from '../lib/runCheck.js'; // judges an answer safely
import { api } from '../lib/api.js'; // the door to the laptop

export default function Guided({ autoResults, onDone }) { // the guided page
  const [index, setIndex] = useState(0); // which test is showing
  const [answers, setAnswers] = useState({}); // check id -> answer (null means skipped)
  const [answer, setAnswer] = useState(undefined); // the answer the current screen is building
  const [finishing, setFinishing] = useState(false); // true while background tests finish

  const check = guidedChecks[index]; // the current check
  const Screen = SCREENS[check.component]; // its screen

  async function next(value) { // save this answer and move on
    const all = { ...answers, [check.id]: value }; // add it
    setAnswers(all); // keep it
    setAnswer(undefined); // the next screen starts empty
    if (index + 1 < guidedChecks.length) return setIndex(index + 1); // more tests to go
    setFinishing(true); // last test done
    const results = []; // the judged results
    for (const c of guidedChecks) { // judge every answer
      let a = all[c.id] ?? null; // the answer, or null when skipped
      if (a !== null && c.finish) a = await c.finish(api, a).catch(() => null); // background tests read their end values now
      results.push(judgeGuided(c, a)); // judge it
    } // end of the loop
    onDone(results); // hand the results on
  } // end of next

  if (finishing) return <section className="card"><h2>Finishing the tests…</h2></section>; // a short wait while the drain test reads the battery

  return ( // what to draw
    <section className="card"> {/* one card */}
      <p className="muted">Guided test {index + 1} of {guidedChecks.length}</p> {/* where we are */}
      <h2>{check.title}</h2> {/* the test's name */}
      <Screen key={check.id} api={api} autoResults={autoResults} answer={answer} setAnswer={setAnswer} /> {/* the test itself; key gives each test a fresh screen */}
      <div className="buttons no-print"> {/* the step buttons */}
        <button onClick={() => next(null)}>Skip this test</button> {/* leave it out of the score */}
        <button className="primary" disabled={answer === undefined} onClick={() => next(answer)}>Save and next</button> {/* only when the test has an answer */}
      </div> {/* end of the buttons */}
    </section> // end of the card
  ); // end of what to draw
} // end of Guided
