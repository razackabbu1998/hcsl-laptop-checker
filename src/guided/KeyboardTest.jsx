// File: src/guided/KeyboardTest.jsx
// What it is for: the keyboard test. The buyer presses every key; each key lights up on the drawing when Windows sees it.
// Uses: src/guided/parts.jsx. Used by: src/guided/index.js for src/checks/keyboard.js.

import { useEffect, useState } from 'react'; // React helpers
import { Choice } from './parts.jsx'; // answer buttons

const ROWS = [ // the keys to test, by their code (the same on every layout), with the label to draw
  [['Escape', 'Esc'], ['F1'], ['F2'], ['F3'], ['F4'], ['F5'], ['F6'], ['F7'], ['F8'], ['F9'], ['F10'], ['F11'], ['F12'], ['Delete', 'Del']], // top row
  [['Backquote', '`'], ['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'], ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'], ['Digit0', '0'], ['Minus', '-'], ['Equal', '='], ['Backspace', '⌫']], // number row
  [['Tab'], ['KeyQ', 'Q'], ['KeyW', 'W'], ['KeyE', 'E'], ['KeyR', 'R'], ['KeyT', 'T'], ['KeyY', 'Y'], ['KeyU', 'U'], ['KeyI', 'I'], ['KeyO', 'O'], ['KeyP', 'P'], ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\']], // top letters
  [['CapsLock', 'Caps'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], ['KeyF', 'F'], ['KeyG', 'G'], ['KeyH', 'H'], ['KeyJ', 'J'], ['KeyK', 'K'], ['KeyL', 'L'], ['Semicolon', ';'], ['Quote', "'"], ['Enter']], // middle letters
  [['ShiftLeft', 'Shift'], ['KeyZ', 'Z'], ['KeyX', 'X'], ['KeyC', 'C'], ['KeyV', 'V'], ['KeyB', 'B'], ['KeyN', 'N'], ['KeyM', 'M'], ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift']], // bottom letters
  [['ControlLeft', 'Ctrl'], ['MetaLeft', 'Win'], ['AltLeft', 'Alt'], ['Space', 'Space'], ['AltRight', 'Alt'], ['ControlRight', 'Ctrl'], ['ArrowLeft', '←'], ['ArrowUp', '↑'], ['ArrowDown', '↓'], ['ArrowRight', '→']], // bottom row
]; // end of ROWS
const ALL = ROWS.flat().map(([code]) => code); // every code we expect
const LABEL = Object.fromEntries(ROWS.flat().map(([code, label]) => [code, label || code])); // code -> label for the report

export default function KeyboardTest({ setAnswer }) { // the test screen
  const [pressed, setPressed] = useState([]); // codes seen so far
  const [dead, setDead] = useState(false); // the buyer says the missing keys really don't work
  const [backlight, setBacklight] = useState(undefined); // yes, no or none

  useEffect(() => { // listen to the keyboard
    const down = (e) => { e.preventDefault(); setPressed((p) => (p.includes(e.code) ? p : [...p, e.code])); }; // mark the key; preventDefault stops F11, Tab and the rest from doing their normal job
    window.addEventListener('keydown', down); // start listening
    return () => window.removeEventListener('keydown', down); // stop when the screen closes
  }, []); // once

  useEffect(() => { // keep the answer up to date
    const missing = ALL.filter((c) => !pressed.includes(c)).map((c) => LABEL[c]); // keys never seen
    if (pressed.length) setAnswer({ missing, confirmedDead: dead, backlight }); // answer once at least one key was pressed
  }, [pressed, dead, backlight, setAnswer]); // whenever something changes

  return ( // what to draw
    <div> {/* the test */}
      <p>Press every key once. Keys turn green when they work. The Windows key and Fn keys may open things; just come back.</p> {/* what to do */}
      <div className="keyboard">{ROWS.map((row, i) => <div key={i} className="krow">{row.map(([code, label]) => <span key={code} className={`key ${pressed.includes(code) ? 'ok' : ''} ${code === 'Space' ? 'wide' : ''}`}>{label || code}</span>)}</div>)}</div> {/* the drawing */}
      <label><input type="checkbox" checked={dead} onChange={(e) => setDead(e.target.checked)} /> I pressed the grey keys firmly and they don't work</label> {/* confirms real faults */}
      <Choice label="Keyboard backlight works?" value={backlight} options={{ yes: 'Yes', no: 'No', none: 'No backlight' }} onChange={setBacklight} /> {/* the backlight */}
    </div> // end of the test
  ); // end of what to draw
} // end of KeyboardTest
