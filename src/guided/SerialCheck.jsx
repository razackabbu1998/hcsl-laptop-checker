// File: src/guided/SerialCheck.jsx
// What it is for: the serial number check. It shows the serial in the BIOS and asks the buyer to type the one on the sticker.
// Uses: the system check's result (autoResults). Used by: src/guided/index.js for src/checks/serial.js.

import { useState } from 'react'; // React's memory

export default function SerialCheck({ autoResults, setAnswer }) { // the test screen
  const bios = autoResults.find((r) => r.id === 'system')?.info?.serial || ''; // the serial Windows read from the BIOS
  const [sticker, setSticker] = useState(''); // what the buyer types
  const type = (v) => { setSticker(v); setAnswer(v.trim() ? { bios, sticker: v } : undefined); }; // answer once something is typed
  return ( // what to draw
    <div> {/* the test */}
      <p>Serial number in the BIOS: <b>{bios || 'not reported'}</b></p> {/* from Windows */}
      <label>Serial number on the sticker under the laptop (S/N): <input value={sticker} onChange={(e) => type(e.target.value)} /></label> {/* from the buyer */}
    </div> // end of the test
  ); // end of what to draw
} // end of SerialCheck
