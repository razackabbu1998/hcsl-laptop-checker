// File: src/checks/body.js
// What it is for: the body checklist (hinge, cracks, missing screws, bulging base, liquid marks, scratches, dents),
//   which also gives the outer look grade (Good, Fair or Poor) the price uses.
// Uses: the screen src/guided/BodyCheck.jsx (a tick-box list with pictures).
// Used by: src/checks/index.js; src/logic/report.js reads info.look for the price.

export const BODY_ISSUES = { // what the buyer can tick
  bulge: { label: 'The base bulges, or the touchpad is pushed up (swollen battery)', repair: 'battery' }, // a fire risk
  hinge: { label: 'A hinge is loose, stiff or broken', repair: 'hinge' }, // common on old laptops
  cracks: { label: 'Cracks in the body', repair: 'panel' }, // broken plastic or metal
  screws: { label: 'Screws are missing', repair: 'screws' }, // a sign it was opened
  liquid: { label: 'Liquid marks or rust', repair: null }, // a spill can cause faults later
  scratches: { label: 'Many scratches', repair: null }, // looks only
  dents: { label: 'Dents', repair: null }, // looks only
}; // end of BODY_ISSUES

const LOOK_ISSUES = ['scratches', 'dents', 'hinge', 'screws', 'cracks']; // the ticks that count towards the outer look grade

export function lookGrade(issues) { // Good, Fair or Poor from the ticks
  const count = issues.filter((i) => LOOK_ISSUES.includes(i)).length; // how many look problems
  return count === 0 ? 'good' : count <= 2 ? 'fair' : 'poor'; // none is Good, 1 or 2 is Fair, 3 or more is Poor
} // end of lookGrade

export default { // the check
  id: 'body', // unique name
  title: 'Body', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'guided', // the buyer looks and ticks
  component: 'BodyCheck', // the screen in src/guided/
  evaluate({ issues = [] }) { // turn the ticks into a result
    const look = lookGrade(issues); // the outer look grade for the price
    const info = { look }; // the price needs this
    const repairs = issues.map((i) => BODY_ISSUES[i].repair).filter(Boolean); // parts to replace
    const flags = issues.includes('bulge') ? ['swollenBattery'] : []; // a bulging base means a swollen battery
    const lookWord = { good: 'Good', fair: 'Fair', poor: 'Poor' }[look]; // the grade in words
    if (!issues.length) return { status: 'pass', summary: 'The body is in good shape. Outer look: Good.', info }; // fine
    const labels = issues.map((i) => BODY_ISSUES[i].label).join('; '); // the ticked problems in words
    const status = issues.includes('bulge') || issues.includes('liquid') ? 'fail' : 'warn'; // a swollen battery or liquid damage is serious
    return { status, summary: `${labels}. Outer look: ${lookWord}.`, info, repairs, flags, fix: issues.includes('liquid') ? 'Liquid damage can cause faults later. Ask the seller about it.' : undefined }; // the result
  }, // end of evaluate
}; // end of the check
