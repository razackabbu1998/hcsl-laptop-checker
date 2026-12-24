// File: src/guided/SpeakerTest.jsx
// What it is for: the speaker test. It plays a tone on the left, then the right, then a low-to-high sweep that shows rattles.
// Uses: Web Audio (made in code, no sound files), src/guided/parts.jsx. Used by: src/guided/index.js for src/checks/speakers.js.

import { useEffect, useState } from 'react'; // React helpers
import { Choice, YES_NO } from './parts.jsx'; // answer buttons

function play(pan, from, to, seconds) { // plays one tone; pan -1 is left, 1 is right
  const ctx = new AudioContext(); // the audio engine
  const osc = ctx.createOscillator(); // makes the tone
  const gain = ctx.createGain(); // volume
  const panner = ctx.createStereoPanner(); // left or right
  panner.pan.value = pan; // which side
  gain.gain.value = 0.3; // not too loud
  osc.frequency.setValueAtTime(from, ctx.currentTime); // start pitch
  osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + seconds); // end pitch (the same for a plain tone)
  osc.connect(gain).connect(panner).connect(ctx.destination); // tone -> volume -> side -> speakers
  osc.start(); // play
  osc.stop(ctx.currentTime + seconds); // stop after the time
  osc.onended = () => ctx.close(); // free the engine
} // end of play

export default function SpeakerTest({ setAnswer }) { // the test screen
  const [a, setA] = useState({}); // the answers
  const set = (k) => (v) => setA((old) => ({ ...old, [k]: v === 'yes' })); // stores one yes or no
  useEffect(() => { if (['left', 'right', 'rattle'].every((k) => k in a)) setAnswer(a); }, [a, setAnswer]); // answer once all three are given

  return ( // what to draw
    <div> {/* the test */}
      <p>Unplug earphones and turn the volume up to about half.</p> {/* what to do */}
      <div className="choice"><button onClick={() => play(-1, 440, 440, 1.5)}>Play left</button><button onClick={() => play(1, 440, 440, 1.5)}>Play right</button><button onClick={() => play(0, 60, 8000, 6)}>Play sweep</button></div> {/* the three sounds */}
      <Choice label="Heard the left tone?" value={a.left === undefined ? undefined : a.left ? 'yes' : 'no'} options={YES_NO} onChange={set('left')} /> {/* left */}
      <Choice label="Heard the right tone?" value={a.right === undefined ? undefined : a.right ? 'yes' : 'no'} options={YES_NO} onChange={set('right')} /> {/* right */}
      <Choice label="Buzz or rattle during the sweep?" value={a.rattle === undefined ? undefined : a.rattle ? 'yes' : 'no'} options={YES_NO} onChange={set('rattle')} /> {/* rattle */}
    </div> // end of the test
  ); // end of what to draw
} // end of SpeakerTest
