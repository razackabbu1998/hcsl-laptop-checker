// File: src/lib/runCheck.js
// What it is for: runs one check safely and turns its answer into a full result (with id, title and part attached).
//   A check that crashes becomes "Not checked" instead of breaking the app.
// Uses: a check from src/checks/ and the api from src/lib/api.js.
// Used by: src/screens/AutoScan.jsx, src/screens/Guided.jsx and src/screens/StressTest.jsx.

function wrap(check, result) { // adds the check's name and part to its result
  return { id: check.id, title: check.title, part: check.part, weight: check.weight, ...result }; // one object the report understands
} // end of wrap

export async function runAuto(check, api) { // collects and judges an automatic check
  try { // anything can fail on a strange laptop
    const raw = await check.collect(api); // read the laptop
    return wrap(check, check.evaluate(raw)); // judge the readings
  } catch (error) { // the readings failed or were odd
    return wrap(check, { status: 'error', summary: `Not checked: ${error.message}` }); // left out of the score, never a failure
  } // end of try
} // end of runAuto

export function judgeGuided(check, answer) { // judges a guided check from the buyer's answers
  if (answer === null) return wrap(check, { status: 'skipped', summary: 'Not checked: skipped by the buyer.' }); // the buyer pressed Skip
  try { // answers can be incomplete
    return wrap(check, check.evaluate(answer)); // judge the answers
  } catch (error) { // something was missing
    return wrap(check, { status: 'error', summary: `Not checked: ${error.message}` }); // left out of the score
  } // end of try
} // end of judgeGuided
