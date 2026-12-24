// File: src/logic/life.js
// What it is for: rough estimates of how long the battery and the disk have left.
// Uses: nothing.
// Used by: src/logic/report.js and tests/life.test.js.

const MAX_MONTHS = 60; // past 5 years we just say "more than 5 years", because the guess gets too rough

export function formatRange(months) { // turns a number of months into a rough range in plain words
  if (months === null || months === undefined) return null; // no estimate possible
  if (months <= 0) return { low: 0, high: 0, text: 'Needs replacing now' }; // already worn out
  if (months >= MAX_MONTHS) return { low: MAX_MONTHS, high: null, text: 'More than 5 years' }; // too far ahead to guess
  const low = Math.max(1, Math.round(months * 0.75)); // the low end, 25% under the middle guess
  const high = Math.round(months * 1.25); // the high end, 25% over the middle guess
  if (low >= 24) return { low, high, text: `About ${Math.round(low / 12)} to ${Math.round(high / 12)} years` }; // long ranges read better in years
  return { low, high, text: `About ${low} to ${high} months` }; // short ranges in months
} // end of formatRange

export function batteryLife(healthPct, ageMonths) { // months until the battery falls to 60% of its original size
  if (healthPct == null || !ageMonths) return null; // need both the health and the age
  if (healthPct <= 60) return formatRange(0); // already at or below 60%
  const wearPerMonth = (100 - healthPct) / ageMonths; // how fast it has worn so far, in % per month
  if (wearPerMonth <= 0) return formatRange(MAX_MONTHS); // no wear yet
  return formatRange((healthPct - 60) / wearPerMonth); // months left at the same wear rate
} // end of batteryLife

export function ssdLife(percentUsed, ageMonths) { // months until the SSD reaches 100% of its rated wear
  if (percentUsed == null || !ageMonths) return null; // need the wear % and the age
  if (percentUsed >= 100) return formatRange(0); // past its rated life
  if (percentUsed <= 0) return formatRange(MAX_MONTHS); // no measurable wear yet
  const wearPerMonth = percentUsed / ageMonths; // % of rated life used per month so far
  return formatRange((100 - percentUsed) / wearPerMonth); // months left at the same rate
} // end of ssdLife

const HDD_RATED_HOURS = 40000; // shortcut: a typical laptop hard disk lasts about 40,000 power-on hours; use the maker's figure when the price file gets one

export function hddLife(powerOnHours, ageMonths, reallocated = 0, pending = 0) { // months left for a spinning hard disk
  if (powerOnHours == null || !ageMonths) return null; // need the hours and the age
  if (pending > 0) return { low: 0, high: 6, text: 'Under 6 months, replace soon' }; // sectors waiting to fail mean the disk is failing now
  const hoursPerMonth = powerOnHours / ageMonths || 1; // how much the disk is used each month
  let months = (HDD_RATED_HOURS - powerOnHours) / hoursPerMonth; // months left at the same use
  if (reallocated > 0) months = months / 2; // bad sectors already swapped out: cut the estimate sharply
  return formatRange(months); // turn it into a rough range
} // end of hddLife
