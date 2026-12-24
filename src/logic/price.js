// File: src/logic/price.js
// What it is for: the fair-price formula from the plan: share of the purchase price by age, look and performance,
//   plus a warranty boost, minus the cost of replacing bad parts, shown as a range 5% either side.
// Uses: the parts list inside data/prices.json (passed in, not imported).
// Used by: src/logic/report.js and tests/price.test.js.

const LOOK_SHARES_2_TO_3 = { good: 70, fair: 60, poor: 50 }; // 2 to 3 years old: share by outer look
const LOOK_SHARES_OVER_3 = { good: 45, fair: 35, poor: 25 }; // over 3 years old: share by outer look
const FLOOR = 15; // the share never goes below 15%

function normalShare(ageYears, look, badlyWorn) { // the age rule for a mid-range laptop
  if (ageYears < 1) return 80; // under 1 year: 80%
  if (ageYears < 2) return badlyWorn ? 60 : 70; // 1 to 2 years: starts at 70%, lowest (60%) if the battery or disk is badly worn
  if (ageYears < 3) return LOOK_SHARES_2_TO_3[look]; // 2 to 3 years: by look
  const extraYears = Math.max(0, Math.floor(ageYears) - 3); // full years past year 3 (3.x is 0, 4.x is 1)
  return Math.max(FLOOR, LOOK_SHARES_OVER_3[look] - 5 * extraYears); // 5% less each extra year, never below 15%
} // end of normalShare

export function ageShare({ ageYears, look = 'fair', badlyWorn = false, tier = 'mid' }) { // the share of the purchase price this laptop keeps
  if (tier === 'outdated') return FLOOR; // an out-of-date processor takes the lowest price
  if (tier === 'top' && ageYears >= 2) { // top tier keeps the 2 to 3 year range, even at 5 years
    const extraYears = Math.max(0, Math.floor(ageYears) - 5); // past year 5 it starts to drop too (our choice; the plan stops at 5 years)
    return Math.max(FLOOR, LOOK_SHARES_2_TO_3[look] - 5 * extraYears); // 5% less each year after 5, never below 15%
  } // end of the top tier rule
  const share = normalShare(ageYears, look, badlyWorn); // the normal age rule
  return tier === 'low' ? Math.max(FLOOR, share - 10) : share; // low-end is 10% lower, never below 15%
} // end of ageShare

export function warrantyBoost({ active, coversFaults, hasFaults }) { // the extra value warranty adds, as a min and max %
  if (!active) return { min: 0, max: 0 }; // no warranty left, no boost
  if (hasFaults && coversFaults) return { min: 10, max: 20 }; // warranty covers the parts that are damaged or worn
  return { min: 5, max: 10 }; // warranty left but it covers nothing that's wrong
} // end of warrantyBoost

export function repairCost(repairKeys, parts) { // adds up the online price of each part that needs replacing
  const unique = [...new Set(repairKeys)].filter((k) => parts[k]); // each part once, and only parts the price file knows
  const items = unique.map((k) => ({ key: k, ...parts[k] })); // the name and price range of each part
  return { // the total range plus the list
    items, // shown line by line on the report
    min: items.reduce((sum, p) => sum + p.min, 0), // cheapest total
    max: items.reduce((sum, p) => sum + p.max, 0), // dearest total
  }; // end of the repair total
} // end of repairCost

const roundTo100 = (n) => Math.max(0, Math.round(n / 100) * 100); // rupees rounded to the nearest 100, never below 0

export function fairPrice(input) { // the whole fair-price formula
  const share = ageShare(input); // % of the purchase price kept by age, look and performance
  const value = (input.purchasePrice * share) / 100; // value before warranty and repairs
  const repairs = repairCost(input.repairs || [], input.parts); // what the bad parts cost to replace
  const boost = warrantyBoost({ ...input.warranty, hasFaults: repairs.items.length > 0 }); // the warranty bonus
  const boosted = value * (1 + (boost.min + boost.max) / 200); // value with the middle of the warranty boost
  const middle = boosted - (repairs.min + repairs.max) / 2; // minus the middle of the repair cost
  const result = { share, value: roundTo100(value), boost, repairs, low: roundTo100(middle * 0.95), high: roundTo100(middle * 1.05) }; // fair range 5% either side
  if (input.askingPrice) { // the buyer typed the seller's asking price
    result.askingAfterRepairs = { low: roundTo100(input.askingPrice - repairs.max), high: roundTo100(input.askingPrice - repairs.min) }; // what to offer if you start from the asking price
    result.askingVsFair = input.askingPrice > result.high ? 'above' : input.askingPrice < result.low ? 'below' : 'within'; // how the asking price compares
  } // end of the asking price part
  return result; // everything the price box on the report needs
} // end of fairPrice
