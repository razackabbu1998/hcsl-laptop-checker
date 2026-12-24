// File: src/guided/PortsTest.jsx
// What it is for: the ports test. For each port the buyer plugs something in and presses Detect; the app looks for a new
//   device, screen or cable. Ports Windows can't see (like the headphone jack) are marked by the buyer.
// Uses: the "devices" collector (scripts/ps/devices.ps1), src/guided/parts.jsx. Used by: src/guided/index.js for src/checks/ports.js.

import { useEffect, useRef, useState } from 'react'; // React helpers
import { Choice } from './parts.jsx'; // answer buttons

const PORTS = ['USB-A (left)', 'USB-A (right)', 'USB-C', 'HDMI', 'Network cable (LAN)', 'SD card slot', 'Headphone jack']; // ports most laptops have
const RESULTS = { works: 'Works', failed: "Doesn't work", none: 'Not on this laptop' }; // the answers for each port

export default function PortsTest({ api, setAnswer }) { // the test screen
  const [ports, setPorts] = useState(Object.fromEntries(PORTS.map((p) => [p, undefined]))); // port -> result
  const [pair, setPair] = useState(undefined); // Bluetooth pairing answer
  const [busy, setBusy] = useState(null); // the port being detected
  const before = useRef(null); // the devices before anything was plugged in

  useEffect(() => { api.collect('devices', { fresh: true }).then((d) => { before.current = d; }).catch(() => {}); }, [api]); // snapshot at the start
  useEffect(() => { // keep the answer up to date
    const list = Object.entries(ports).filter(([, r]) => r).map(([name, result]) => ({ name, result })); // answered ports
    if (list.length || pair) setAnswer({ ports: list, bluetoothPair: pair }); // answer once anything is answered
  }, [ports, pair, setAnswer]); // whenever something changes

  async function detect(name) { // looks for something new on the laptop
    setBusy(name); // show "looking"
    const now = await api.collect('devices', { fresh: true }).catch(() => null); // a fresh snapshot
    const old = before.current; // the first snapshot
    const found = now && old && (now.ids.some((id) => !old.ids.includes(id)) || now.monitors > old.monitors || (now.lanUp && !old.lanUp)); // a new device, a new screen or a live cable
    setPorts((p) => ({ ...p, [name]: found ? 'works' : p[name] })); // mark it working; if nothing was found the buyer decides
    setBusy(null); // done looking
  } // end of detect

  return ( // what to draw
    <div> {/* the test */}
      <p>Plug a USB stick, a screen or cable, or earphones into each port, then press Detect or mark it yourself. Unplug before the next port.</p> {/* what to do */}
      {PORTS.map((name) => ( // one row per port
        <div key={name} className="port-row"> {/* the row */}
          <Choice label={name} value={ports[name]} options={RESULTS} onChange={(r) => setPorts((p) => ({ ...p, [name]: r }))} /> {/* the buyer's answer */}
          {name !== 'Headphone jack' && name !== 'SD card slot' && <button onClick={() => detect(name)} disabled={!!busy}>{busy === name ? 'Looking…' : 'Detect'}</button>} {/* automatic detection where Windows can see it */}
        </div> // end of the row
      ))} {/* end of the ports */}
      <Choice label="Bluetooth pairs with your phone?" value={pair} options={{ yes: 'Yes', no: 'No', skip: 'Not tried' }} onChange={setPair} /> {/* pairing test */}
    </div> // end of the test
  ); // end of what to draw
} // end of PortsTest
