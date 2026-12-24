// File: src/guided/MicTest.jsx
// What it is for: the microphone test. It shows a level bar, records 4 seconds and plays them back. Nothing is saved.
// Uses: the browser microphone (getUserMedia, Web Audio, MediaRecorder), src/guided/parts.jsx. Used by: src/guided/index.js.

import { useEffect, useRef, useState } from 'react'; // React helpers
import { Choice, YES_NO } from './parts.jsx'; // answer buttons

export default function MicTest({ setAnswer }) { // the test screen
  const [level, setLevel] = useState(0); // current loudness, 0 to 1
  const [found, setFound] = useState(null); // is there a microphone
  const [state, setState] = useState('idle'); // idle, recording or played
  const [heard, setHeard] = useState(undefined); // the buyer's yes or no
  const peak = useRef(0); // loudest level heard
  const stream = useRef(null); // the microphone stream

  useEffect(() => { // open the microphone and start the level bar
    let ctx, raf; // the audio engine and the animation timer
    navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => { // ask for the microphone
      stream.current = s; // keep it
      setFound(true); // there is one
      ctx = new AudioContext(); // the audio engine
      const analyser = ctx.createAnalyser(); // measures loudness
      ctx.createMediaStreamSource(s).connect(analyser); // feed the microphone in
      const data = new Uint8Array(analyser.fftSize); // room for the samples
      const tick = () => { // runs every frame
        analyser.getByteTimeDomainData(data); // read the samples
        const v = Math.max(...data.map((x) => Math.abs(x - 128))) / 128; // loudest sample, 0 to 1
        peak.current = Math.max(peak.current, v); // remember the loudest
        setLevel(v); // move the bar
        raf = requestAnimationFrame(tick); // next frame
      }; // end of tick
      tick(); // start
    }).catch(() => { setFound(false); setAnswer({ found: false }); }); // no microphone
    return () => { cancelAnimationFrame(raf); ctx?.close(); stream.current?.getTracks().forEach((t) => t.stop()); }; // close everything when the screen closes
  }, [setAnswer]); // once

  function record() { // record 4 seconds and play them back
    const rec = new MediaRecorder(stream.current); // the recorder
    const chunks = []; // recorded pieces
    rec.ondataavailable = (e) => chunks.push(e.data); // collect them
    rec.onstop = () => { new Audio(URL.createObjectURL(new Blob(chunks))).play(); setState('played'); }; // play back from memory, never saved
    rec.start(); // start recording
    setState('recording'); // show it
    setTimeout(() => rec.stop(), 4000); // stop after 4 seconds
  } // end of record

  if (found === false) return <p className="warn-text">No microphone found.</p>; // nothing to test
  return ( // what to draw
    <div> {/* the test */}
      <p>Speak normally. The bar should move.</p> {/* what to do */}
      <div className="meter"><div style={{ width: `${Math.round(level * 100)}%` }} /></div> {/* the level bar */}
      <button onClick={record} disabled={!found || state === 'recording'}>{state === 'recording' ? 'Recording…' : 'Record 4 seconds and play back'}</button> {/* playback test */}
      {state === 'played' && <Choice label="Did you hear yourself clearly?" value={heard} options={YES_NO} onChange={(v) => { setHeard(v); setAnswer({ found: true, peak: peak.current, heard: v === 'yes' }); }} />} {/* the answer */}
    </div> // end of the test
  ); // end of what to draw
} // end of MicTest
