// File: src/checks/screen.js
// What it is for: dead or stuck pixels, backlight bleed, brightness, flicker and cracks.
// Uses: the screen src/guided/ScreenTest.jsx (full-screen colour pages).
// Used by: src/checks/index.js.

export const SCREEN_ISSUES = { // what the buyer can tick, and how bad each is
  crack: { label: 'Cracks or lines on the screen', status: 'fail' }, // needs a new panel
  flicker: { label: 'The picture flickers', status: 'fail' }, // panel or cable fault
  manyPixels: { label: 'More than 3 dead or stuck pixels', status: 'fail' }, // too many to live with
  fewPixels: { label: '1 to 3 dead or stuck pixels', status: 'warn' }, // annoying but usable
  bleed: { label: 'Light leaking at the edges on the black page', status: 'warn' }, // backlight bleed
  brightness: { label: 'Brightness does not change', status: 'warn' }, // driver or backlight problem
}; // end of SCREEN_ISSUES

export default { // the check
  id: 'screen', // unique name
  title: 'Screen', // shown to the buyer
  part: 'screen', // counts in screen, keyboard and ports
  kind: 'guided', // the buyer looks at colour pages
  component: 'ScreenTest', // the screen in src/guided/
  evaluate({ issues = [] }) { // turn the buyer's ticks into a result
    if (!issues.length) return { status: 'pass', summary: 'No dead pixels, bleed, flicker or cracks seen.' }; // fine
    const labels = issues.map((i) => SCREEN_ISSUES[i].label).join('; '); // the ticked problems in words
    const bad = issues.some((i) => SCREEN_ISSUES[i].status === 'fail'); // any problem that needs a new screen
    if (bad) return { status: 'fail', summary: labels + '.', repairs: ['screen'], fix: 'Replace the screen panel.', details: { issues } }; // new screen
    return { status: 'warn', summary: labels + '.', fix: 'Usable, but worth a lower price.', details: { issues } }; // small problems
  }, // end of evaluate
}; // end of the check
