// File: src/checks/keyboard.js
// What it is for: every key works, and the keyboard backlight.
// Uses: the screen src/guided/KeyboardTest.jsx (a keyboard map that lights each key as it is pressed).
// Used by: src/checks/index.js.

export default { // the check
  id: 'keyboard', // unique name
  title: 'Keyboard', // shown to the buyer
  part: 'screen', // counts in screen, keyboard and ports
  kind: 'guided', // the buyer presses every key
  component: 'KeyboardTest', // the screen in src/guided/
  evaluate({ missing = [], confirmedDead = false, backlight }) { // turn the test into a result
    const light = backlight === 'no' ? ' The keyboard backlight does not work.' : ''; // backlight problem
    const details = { keysNotSeen: missing, backlight }; // technical numbers
    if (confirmedDead && missing.length) return { status: 'fail', summary: `These keys don't work: ${missing.join(' ')}.${light}`, details, repairs: ['keyboard'], fix: 'Replace the keyboard.' }; // dead keys
    if (missing.length) return { status: 'warn', summary: `These keys were not tested: ${missing.join(' ')}.${light}`, details }; // some keys untested
    if (light) return { status: 'warn', summary: `Every key works.${light}`, details }; // keys fine, backlight not
    return { status: 'pass', summary: 'Every key works.', details }; // fine
  }, // end of evaluate
}; // end of the check
