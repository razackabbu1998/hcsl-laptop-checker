// File: src/App.jsx
// What it is for: moves the buyer through the five steps: Welcome -> Auto scan -> Guided tests -> Heat test offer -> Results.
//   It holds every check result in one list and hands it to the next step.
// Uses: src/screens/*.jsx, src/lib/api.js.
// Used by: src/main.jsx.

import { useEffect, useState } from 'react'; // React's memory and side-effect helpers
import { api } from './lib/api.js'; // the door to the laptop
import Welcome from './screens/Welcome.jsx'; // step 1
import AutoScan from './screens/AutoScan.jsx'; // step 2
import Guided from './screens/Guided.jsx'; // step 3
import StressTest from './screens/StressTest.jsx'; // step 4
import Results from './screens/Results.jsx'; // step 5

export default function App() { // the app
  const [step, setStep] = useState('welcome'); // which step is showing
  const [results, setResults] = useState([]); // every check result so far
  const [prices, setPrices] = useState(null); // the price file and where it came from

  useEffect(() => { api.getPrices().then(setPrices); }, []); // load prices once, while the buyer reads the welcome page

  const add = (more) => setResults((old) => [...old, ...more]); // add results from a step
  const restart = () => { api.clear(); setResults([]); setStep('welcome'); }; // "Check another laptop": forget everything

  return ( // what to draw
    <main className="app"> {/* the page box */}
      {step === 'welcome' && <Welcome onStart={() => setStep('scan')} />} {/* step 1 */}
      {step === 'scan' && <AutoScan onDone={(r) => { add(r); setStep('guided'); }} />} {/* step 2 */}
      {step === 'guided' && <Guided autoResults={results} onDone={(r) => { add(r); setStep('stress'); }} />} {/* step 3 */}
      {step === 'stress' && <StressTest onDone={(r) => { add(r); setStep('results'); }} />} {/* step 4 */}
      {step === 'results' && <Results results={results} prices={prices} onRestart={restart} />} {/* step 5 */}
    </main> // end of the page box
  ); // end of what to draw
} // end of App
