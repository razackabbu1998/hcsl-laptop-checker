// File: src/checks/touchpad.js
// What it is for: touchpad movement, left and right clicks, two-finger scroll and drag.
// Uses: the screen src/guided/TouchpadTest.jsx (a small drawing and scroll area).
// Used by: src/checks/index.js.

export const TOUCHPAD_ACTIONS = { move: 'Move', click: 'Left click', rightClick: 'Right click', scroll: 'Two-finger scroll', drag: 'Drag' }; // what the test watches for

export default { // the check
  id: 'touchpad', // unique name
  title: 'Touchpad', // shown to the buyer
  part: 'screen', // counts in screen, keyboard and ports
  kind: 'guided', // the buyer uses the touchpad
  component: 'TouchpadTest', // the screen in src/guided/
  evaluate(seen) { // turn the test into a result
    const missing = Object.keys(TOUCHPAD_ACTIONS).filter((k) => !seen[k]); // actions the test never saw
    if (!missing.length) return { status: 'pass', summary: 'Movement, clicks, scroll and drag all work.' }; // fine
    const words = missing.map((k) => TOUCHPAD_ACTIONS[k]).join(', '); // in plain words
    if (!seen.move || !seen.click) return { status: 'fail', summary: `Not working: ${words}.`, repairs: ['touchpad'], fix: 'Check the touchpad driver first, then replace the touchpad.' }; // basic use broken
    return { status: 'warn', summary: `Not seen: ${words}.`, fix: "Install the touchpad driver from the maker's page." }; // gestures missing, often a driver
  }, // end of evaluate
}; // end of the check
