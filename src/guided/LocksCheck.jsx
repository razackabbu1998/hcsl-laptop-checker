// File: src/guided/LocksCheck.jsx
// What it is for: locks only the buyer can see: a BIOS password prompt, anti-theft tracking in the BIOS, Find My Device,
//   and the BitLocker recovery key. Each has short instructions.
// Uses: the bitlocker check's result (autoResults), src/guided/parts.jsx. Used by: src/guided/index.js for src/checks/locks.js.

import { useEffect, useState } from 'react'; // React helpers
import { Choice } from './parts.jsx'; // answer buttons

const YNU = { yes: 'Yes', no: 'No', unknown: "Didn't check" }; // yes, no or not checked

export default function LocksCheck({ autoResults, setAnswer }) { // the test screen
  const bitlockerOn = autoResults.find((r) => r.id === 'bitlocker')?.info?.on; // only ask about the key when BitLocker is on
  const [a, setA] = useState({}); // the answers
  const set = (k) => (v) => setA((old) => ({ ...old, [k]: v })); // stores one answer
  useEffect(() => { // answer once the main three questions are done
    if (a.biosPrompt && a.biosTracking && a.findMyDevice && (!bitlockerOn || a.bitlockerKey)) setAnswer(a); // all answered
  }, [a, bitlockerOn, setAnswer]); // whenever an answer changes

  return ( // what to draw
    <div> {/* the test */}
      <p>These answers come from the BIOS look you did before starting the app (see the first page). Don't restart now: the results so far would be lost.</p> {/* BIOS steps were done first */}
      <Choice label="Did the BIOS ask for a password?" value={a.biosPrompt} options={YNU} onChange={set('biosPrompt')} /> {/* BIOS password */}
      <Choice label="Is anti-theft tracking set to on?" value={a.biosTracking} options={YNU} onChange={set('biosTracking')} /> {/* Computrace */}
      <p>Open Settings, then Privacy and security, then Find my device.</p> {/* where to look */}
      <Choice label="Find My Device is" value={a.findMyDevice} options={{ on: 'On', off: 'Off', unknown: "Didn't check" }} onChange={set('findMyDevice')} /> {/* Find My Device */}
      {bitlockerOn && <Choice label="BitLocker is on. Does the seller have the recovery key?" value={a.bitlockerKey} options={{ yes: 'Yes', no: 'No' }} onChange={set('bitlockerKey')} />} {/* BitLocker key */}
    </div> // end of the test
  ); // end of what to draw
} // end of LocksCheck
