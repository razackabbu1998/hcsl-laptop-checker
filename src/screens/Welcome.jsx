// File: src/screens/Welcome.jsx
// What it is for: the first page: what the app does, how long it takes and what to have ready.
// Uses: nothing. Used by: src/App.jsx.

export default function Welcome({ onStart }) { // the welcome page
  return ( // what to draw
    <section className="card"> {/* one white card */}
      <h1>HCSL Laptop Checker</h1> {/* the name */}
      <p className="lead">Check a second-hand laptop before you pay for it.</p> {/* the one-line promise */}
      <ol> {/* the steps the buyer will go through */}
        <li>An automatic scan reads the battery, disk, memory, processor, locks and Windows (about 10 minutes).</li> {/* step 2 */}
        <li>Short guided tests: charger, screen, keys, touchpad, ports, camera, mic, speakers and the body.</li> {/* step 3 */}
        <li>An optional 10-minute heat test.</li> {/* step 4 */}
        <li>A score out of 100, a verdict, a fair price and a PDF report.</li> {/* step 5 */}
      </ol> {/* end of the steps */}
      <p><b>Before you start:</b> restart the laptop and press the BIOS key as it starts (often F2, F10, Del or Esc). Note whether it asks for a password, and whether the security page shows "Absolute", "Computrace" or "Anti-theft" switched on. The app asks about this later.</p> {/* the BIOS look must come first, because restarting later would lose the results */}
      <p>Have ready: the charger, a USB stick, earphones, and the bill or the price it was bought for.</p> {/* things to bring */}
      <p className="muted">Nothing leaves this laptop. The app only downloads the latest part prices.</p> {/* privacy promise */}
      <button className="primary" onClick={onStart}>Start the check</button> {/* go to step 2 */}
    </section> // end of the card
  ); // end of what to draw
} // end of Welcome
