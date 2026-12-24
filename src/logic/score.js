// File: src/logic/score.js
// What it is for: turns the check results into the health score out of 100 and the verdict.
// Uses: src/logic/flags.js (to know which flags mean Walk away).
// Used by: src/logic/report.js and tests/score.test.js.

import { FLAGS } from './flags.js'; // the list of red flags and what each one means

export const PARTS = { // the four scored parts, 25 points each, as the plan sets them
  battery: 'Battery', // battery wear, drain test and charger
  disk: 'Hard disk or SSD', // disk health
  screen: 'Screen, keyboard and ports', // screen, keyboard, touchpad and ports
  system: 'Processor, memory and the rest', // everything else that can be scored
}; // end of PARTS

const POINTS_PER_PART = 25; // each part is worth 25 points, so four parts make 100
const STATUS_SCORE = { pass: 1, warn: 0.5, fail: 0 }; // a default score for each status when a check gives no exact score

export function checkScore(result) { // the 0 to 1 score of one check result
  if (typeof result.score === 'number') return result.score; // a check can give its own exact score, like battery health
  return STATUS_SCORE[result.status]; // otherwise use the default for its status (undefined for skipped or info)
} // end of checkScore

export function isCounted(result) { // true when a result should count towards the score
  return result.part in PARTS && result.status in STATUS_SCORE; // only scored parts, and only pass, warn or fail (skipped and errors are left out)
} // end of isCounted

export function scoreParts(results) { // works out the points for each of the four parts
  const parts = {}; // the answer, one entry per part
  for (const key of Object.keys(PARTS)) { // go through battery, disk, screen and system
    const counted = results.filter((r) => r.part === key && isCounted(r)); // the results in this part that count
    const weightSum = counted.reduce((sum, r) => sum + (r.weight ?? 1), 0); // total weight; most checks weigh 1
    const scoreSum = counted.reduce((sum, r) => sum + (r.weight ?? 1) * checkScore(r), 0); // weighted total of the scores
    parts[key] = { // store this part's numbers
      label: PARTS[key], // the plain name shown on the report
      checked: counted.length > 0, // false when every test in this part was skipped
      points: weightSum ? Math.round((POINTS_PER_PART * scoreSum) / weightSum) : 0, // points out of 25
      max: POINTS_PER_PART, // always 25
    }; // end of this part's entry
  } // end of the loop over parts
  return parts; // hand back all four parts
} // end of scoreParts

export function totalScore(parts) { // adds up the parts into a score out of 100
  const checked = Object.values(parts).filter((p) => p.checked); // a part with nothing checked is left out, never counted as a failure
  if (!checked.length) return null; // nothing was checked at all, so there is no score
  const points = checked.reduce((sum, p) => sum + p.points, 0); // points earned by the checked parts
  const max = checked.reduce((sum, p) => sum + p.max, 0); // points possible from the checked parts
  return Math.round((points / max) * 100); // scale to 100 so a skipped part doesn't drag the score down
} // end of totalScore

export function verdict(score, flagNames) { // picks the verdict from the score and the red flags
  const walkAway = flagNames.filter((f) => FLAGS[f]?.walkAway); // only theft signs and locks the buyer can't remove
  if (walkAway.length) return { key: 'walkAway', label: 'Walk away', reasons: walkAway.map((f) => FLAGS[f].text) }; // any one of them wins over the score
  if (score === null) return { key: 'unknown', label: 'Not enough checked', reasons: [] }; // no score to judge by
  if (score >= 80) return { key: 'good', label: 'Good buy', reasons: [] }; // 80 or more
  if (score >= 50) return { key: 'fixes', label: 'Buy after fixes', reasons: [] }; // 50 to 79
  return { key: 'thinkTwice', label: 'Think twice', reasons: [] }; // below 50
} // end of verdict
