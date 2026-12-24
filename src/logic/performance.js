// File: src/logic/performance.js
// What it is for: decides whether the laptop is top tier, mid-range, low-end or out of date compared with today's laptops.
// Uses: the benchmark lists inside data/prices.json (passed in, not imported).
// Used by: src/logic/report.js and tests/price.test.js.

const ORDER = ['outdated', 'low', 'mid', 'top']; // tiers from weakest to strongest, so we can pick the higher one

export function findScore(name, list = []) { // finds the benchmark score for a processor or graphics name
  const clean = String(name || '').toLowerCase().replace(/\((r|tm)\)/g, ''); // lower case and drop (R) and (TM)
  let best = null; // the best match so far
  for (const entry of list) { // look at every known chip
    const at = clean.indexOf(entry.name); // where the chip's short name appears in the full name
    const after = clean[at + entry.name.length] || ' '; // the letter right after the match
    if (at >= 0 && !/[a-z0-9]/.test(after)) { // a whole match, so "i5-1135g7" doesn't match "i5-1135g7x"
      if (!best || entry.name.length > best.name.length) best = entry; // the longest match is the most exact one
    } // end of the match check
  } // end of the loop over chips
  return best ? best.score : null; // the score, or null if the chip isn't on the list
} // end of findScore

export function tierFor(score, limits) { // turns a benchmark score into a tier
  if (score >= limits.top) return 'top'; // top 25% of today's laptops
  if (score <= limits.low) return 'low'; // bottom 25% of today's laptops
  return 'mid'; // everything in between
} // end of tierFor

export function performanceTier(chip, bench) { // works out the tier for this laptop
  const cpuScore = findScore(chip.cpuName, bench.cpu.list); // the processor's benchmark score
  let tier; // the answer we build up
  if (cpuScore !== null) tier = tierFor(cpuScore, bench.cpu); // known processor: use its score
  else if (chip.cores < bench.lowEnd.cores || chip.ghz < bench.lowEnd.ghz) tier = 'outdated'; // unknown and weaker than today's low-end: out of date
  else tier = 'mid'; // unknown but not weaker: treat as mid-range
  const gpuScores = (chip.gpuNames || []).map((g) => findScore(g, bench.gpu.list)).filter((s) => s !== null); // scores of any known graphics chips
  const gpuScore = gpuScores.length ? Math.max(...gpuScores) : null; // the strongest graphics chip
  if (gpuScore !== null && tier !== 'outdated') { // a strong graphics chip can lift the tier, but not rescue an out-of-date processor
    const gpuTier = tierFor(gpuScore, bench.gpu); // the graphics tier on its own
    if (ORDER.indexOf(gpuTier) > ORDER.indexOf(tier)) tier = gpuTier; // keep whichever tier is higher
  } // end of the graphics check
  return { tier, cpuScore, gpuScore }; // the tier and the scores behind it
} // end of performanceTier
