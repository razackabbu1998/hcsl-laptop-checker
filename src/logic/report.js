// File: src/logic/report.js
// What it is for: gathers every check result into the final report: score, verdict, warnings, price and life left.
// Uses: src/logic/score.js, src/logic/flags.js, src/logic/price.js, src/logic/life.js, src/logic/performance.js.
// Used by: src/screens/Results.jsx and tests/report.test.js.

import { scoreParts, totalScore, verdict } from './score.js'; // the score out of 100 and the verdict
import { FLAGS, INVOICE_FLAGS } from './flags.js'; // what each red flag means
import { fairPrice } from './price.js'; // the fair-price formula
import { batteryLife, ssdLife, hddLife } from './life.js'; // remaining life estimates
import { performanceTier } from './performance.js'; // top tier, mid-range, low-end or out of date

const MS_PER_YEAR = 365.25 * 24 * 3600 * 1000; // milliseconds in a year, for working out the age

function infoOf(results, id) { // the extra details one check saved for the report
  return results.find((r) => r.id === id)?.info || {}; // empty object when the check didn't run
} // end of infoOf

function ageFrom(dateText, today) { // age in years from a date like "2022-05-10"
  const time = Date.parse(dateText); // turn the text into a time
  return Number.isFinite(time) ? Math.max(0, (today - time) / MS_PER_YEAR) : null; // null when the date is missing or wrong
} // end of ageFrom

export function buildReport(results, prices, today = Date.now()) { // makes the whole report from the results
  const parts = scoreParts(results); // points for each of the four parts
  const score = totalScore(parts); // score out of 100
  const flagNames = [...new Set(results.flatMap((r) => r.flags || []))]; // every red flag raised, once each
  const system = infoOf(results, 'system'); // processor, graphics, BIOS date and so on
  const deal = infoOf(results, 'priceDetails'); // what the buyer typed: prices, dates, bill, warranty
  const purchaseAge = ageFrom(deal.purchaseDate, today); // age from the bill or the warranty page
  const ageYears = purchaseAge ?? ageFrom(system.biosDate, today); // fall back to the BIOS date for a rough age
  const ageSource = purchaseAge !== null ? 'purchase' : ageYears !== null ? 'bios' : null; // where the age came from
  const ageMonths = ageYears === null ? null : Math.max(1, ageYears * 12); // age in months, at least 1 to avoid dividing by 0
  const battery = infoOf(results, 'battery'); // battery health
  const disk = infoOf(results, 'disk'); // disk type and wear
  const diskLife = disk.type === 'ssd' ? ssdLife(disk.percentUsed, ageMonths) : hddLife(disk.powerOnHours, ageMonths, disk.reallocated, disk.pending); // SSDs and hard disks wear differently
  const perf = performanceTier({ cpuName: system.cpuName, cores: system.cores, ghz: system.ghz, gpuNames: system.gpuNames }, prices.benchmarks); // how it compares with today's laptops
  const badlyWorn = results.some((r) => (r.id === 'battery' || r.id === 'disk') && r.status === 'fail'); // used by the 1 to 2 year price rule
  let price = null; // stays null if we can't work out a price
  let priceMissing = null; // the reason when we can't
  if (!deal.purchasePrice) priceMissing = 'Add the price from the bill or the launch price to get a fair price.'; // no starting price
  else if (purchaseAge === null) priceMissing = 'Add the purchase or manufacture date to get a fair price.'; // no age to price by
  else price = fairPrice({ // run the formula
    purchasePrice: deal.purchasePrice, // what it cost new
    ageYears: purchaseAge, // how old it is
    look: infoOf(results, 'body').look || 'fair', // outer look from the body check, Fair when skipped
    badlyWorn, // battery or disk badly worn
    tier: perf.tier, // performance level
    warranty: { active: Date.parse(deal.warrantyEnd) > today, coversFaults: !!deal.warrantyCoversFaults }, // warranty still running, and what it covers
    repairs: results.flatMap((r) => r.repairs || []), // every part a check said needs replacing
    parts: prices.parts, // the part prices from the price file
    askingPrice: deal.askingPrice, // the seller's asking price, if typed
  }); // end of the formula call
  return { // the finished report
    score, // out of 100, or null
    parts, // the four parts
    verdict: verdict(score, flagNames), // Good buy, Buy after fixes, Think twice or Walk away
    safety: flagNames.filter((f) => FLAGS[f]?.safety).map((f) => FLAGS[f].text), // the red safety box at the top
    warnings: flagNames.filter((f) => FLAGS[f]?.warning).map((f) => FLAGS[f].text), // amber warnings
    invoiceAdvice: flagNames.some((f) => INVOICE_FLAGS.includes(f)), // tell the buyer to ask for the original invoice
    price, // the price box, or null
    priceMissing, // why there is no price
    life: { battery: batteryLife(battery.healthPct, ageMonths), disk: diskLife }, // the life box
    ageYears, // how old the laptop is
    ageSource, // where the age came from
    tier: perf.tier, // performance level for the price box
    results, // every check, for the area-by-area list
  }; // end of the report
} // end of buildReport
