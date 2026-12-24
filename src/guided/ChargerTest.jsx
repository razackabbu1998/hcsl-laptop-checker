// File: src/guided/ChargerTest.jsx
// What it is for: the charger test. It reads the power state every 2 seconds while the buyer plugs in and unplugs the charger.
// Uses: the "power" collector (scripts/ps/power.ps1) through src/lib/api.js.
// Used by: src/guided/index.js for src/checks/charger.js.

import { useEffect, useState } from 'react'; // React helpers

export default function ChargerTest({ api, setAnswer }) { // the test screen
  const [power, setPower] = useState(null); // the latest reading
  const [seen, setSeen] = useState({ plugged: false, charging: false, full: false, unplugged: false, watts: 0 }); // what we have seen so far

  useEffect(() => { // read the power state over and over
    const timer = setInterval(async () => { // every 2 seconds
      const p = await api.collect('power', { fresh: true }).catch(() => null); // a fresh reading
      if (!p) return; // a reading failed; try again next time
      setPower(p); // show it
      setSeen((s) => { // remember what has happened
        const plugged = s.plugged || p.onAC; // charger noticed at least once
        const next = { plugged, charging: s.charging || (p.onAC && p.charging), full: s.full || (p.onAC && p.pct >= 95), unplugged: s.unplugged || (plugged && !p.onAC), watts: Math.max(s.watts, Math.round((p.chargeRateMw || 0) / 1000)) }; // update each fact
        setAnswer(next); // the answer so far (the buyer can save at any time)
        return next; // keep it
      }); // end of the update
    }, 2000); // end of the timer
    return () => clearInterval(timer); // stop when the screen closes
  }, [api, setAnswer]); // start once

  return ( // what to draw
    <div> {/* the test */}
      <ol> {/* the steps */}
        <li className={seen.plugged ? 'done' : ''}>Plug in the seller's charger.{seen.plugged && ' ✓ Seen'}</li> {/* step 1 */}
        <li className={seen.unplugged ? 'done' : ''}>Wait until it shows charging, then unplug it and leave it unplugged.{seen.unplugged && ' ✓ Seen'}</li> {/* step 2, which also starts the drain test next */}
      </ol> {/* end of the steps */}
      {power && <p className="muted">Now: {power.onAC ? 'on charger' : 'on battery'}, {power.pct}%{power.charging ? ', charging' : ''}{seen.watts ? `, about ${seen.watts} W` : ''}.</p>} {/* live reading */}
    </div> // end of the test
  ); // end of what to draw
} // end of ChargerTest
