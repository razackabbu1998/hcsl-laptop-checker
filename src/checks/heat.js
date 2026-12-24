// File: src/checks/heat.js
// What it is for: temperatures at rest and under load, and fan speed, read during the processor load test.
// Uses: the "cpuLoad" collector (same readings as src/checks/cpu.js; the app collects them once).
// Used by: src/checks/index.js. src/checks/stress.js uses heatResult() for the 10-minute test.

export function heatResult(load, label) { // judges temperatures and fans from a load test
  const temps = (load.samples || []).map((s) => s.cpuMax).filter((t) => t > 0); // processor temperatures during the load
  if (!temps.length) return { status: 'skipped', summary: "Not checked: this laptop's temperature sensors could not be read." }; // no sensors, so leave it out of the score
  const peak = Math.round(Math.max(...temps)); // hottest reading
  const rest = load.rest?.cpuMax ? Math.round(load.rest.cpuMax) : null; // reading before the load started
  const fanRpm = Math.max(0, ...(load.samples || []).flatMap((s) => s.fans || [])); // fastest fan reading (0 if none)
  const details = { restC: rest, peakC: peak, fanRpm: fanRpm || 'not reported', sensorSource: load.rest?.source }; // technical numbers
  const line = `${label}: ${rest ? `${rest}°C at rest, ` : ''}${peak}°C at full load.`; // the plain line
  const fansSeen = (load.samples || []).some((s) => s.fans?.length); // the laptop reports fan speeds at all
  if (fansSeen && fanRpm === 0 && peak >= 70) return { status: 'fail', summary: `${line} The fan did not spin.`, details, repairs: ['cooling'], fix: 'Replace the cooling fan.' }; // hot with a dead fan
  if (peak >= 95) return { status: 'fail', summary: `${line} That is too hot.`, details, repairs: ['cooling'], fix: 'Clean the fan and replace the thermal paste.' }; // dangerously hot
  if (peak >= 85) return { status: 'warn', summary: `${line} That is warm.`, details, repairs: ['cooling'], fix: 'Cleaning the fan and new thermal paste should help.' }; // warm
  return { status: 'pass', summary: line, details }; // fine
} // end of heatResult

export default { // the check
  id: 'heat', // unique name
  title: 'Heat and fans', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('cpuLoad'), // the same load test the processor check ran (collected once)
  evaluate: (load) => heatResult(load, 'Processor'), // judge the temperatures
}; // end of the check
