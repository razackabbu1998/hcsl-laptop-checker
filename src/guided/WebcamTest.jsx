// File: src/guided/WebcamTest.jsx
// What it is for: the webcam test. It shows the camera picture and asks whether it is clear. Nothing is recorded or saved.
// Uses: the browser camera (getUserMedia), src/guided/parts.jsx. Used by: src/guided/index.js for src/checks/webcam.js.

import { useEffect, useRef, useState } from 'react'; // React helpers
import { Choice, YES_NO } from './parts.jsx'; // answer buttons

export default function WebcamTest({ setAnswer }) { // the test screen
  const video = useRef(null); // the picture box
  const [size, setSize] = useState(null); // the camera's resolution, or false when there's no camera
  const [clear, setClear] = useState(undefined); // the buyer's yes or no

  useEffect(() => { // open the camera
    let stream; // the camera stream, closed at the end
    navigator.mediaDevices.getUserMedia({ video: true }).then((s) => { // ask for the camera
      stream = s; // keep it to close later
      video.current.srcObject = s; // show it
      const { width, height } = s.getVideoTracks()[0].getSettings(); // its resolution
      setSize({ width, height }); // remember it
    }).catch(() => { setSize(false); setAnswer({ found: false }); }); // no camera, or it's switched off
    return () => stream?.getTracks().forEach((t) => t.stop()); // turn the camera off when the screen closes
  }, [setAnswer]); // once

  return ( // what to draw
    <div> {/* the test */}
      <video ref={video} autoPlay muted playsInline className="camera" /> {/* the live picture */}
      {size === false && <p className="warn-text">No camera picture. Check for a camera switch, a shutter or an Fn key, then come back to this test.</p>} {/* no camera */}
      {size && <Choice label={`Picture (${size.width} x ${size.height}) is clear?`} value={clear} options={YES_NO} onChange={(v) => { setClear(v); setAnswer({ found: true, ...size, clear: v === 'yes' }); }} />} {/* is it clear */}
    </div> // end of the test
  ); // end of what to draw
} // end of WebcamTest
