// File: src/checks/cpu.js
// What it is for: processor model, cores and speed, plus a 3-minute load test that looks for crashes and slowdown from heat.
// Uses: the "system" collector (model) and the "cpuLoad" collector (electron/stress.cjs runs the load).
// Used by: src/checks/index.js. src/checks/heat.js reads the same load readings.

export function slowdown(load) { // how much slower the processor got from the start of the load to the end, in %
  if (!load.firstRate) return 0; // no readings
  return Math.max(0, Math.round((1 - load.lastRate / load.firstRate) * 100)); // 0 means no slowdown
} // end of slowdown

export default { // the check
  id: 'cpu', // unique name
  title: 'Processor (CPU)', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  async collect(api) { // needs two collectors
    const system = await api.collect('system'); // processor name, cores and speed
    const load = await api.collect('cpuLoad'); // the 3-minute load test
    return { cpu: system.cpu, load }; // both together
  }, // end of collect
  evaluate({ cpu, load }) { // turn the readings into a result
    const drop = slowdown(load); // % slowdown under load
    const name = `${cpu?.name || 'Processor'} (${cpu?.cores} cores, ${cpu?.threads} threads)`; // the processor in plain words
    const details = { processor: cpu?.name, maxGHz: cpu?.maxMhz / 1000, loadSeconds: load.seconds, slowdownPct: drop }; // technical numbers
    if (load.crashed) return { status: 'fail', summary: `${name} crashed during the load test.`, details, fix: 'Crashes under load point to overheating or a hardware fault. Get it checked before buying.' }; // a crash is serious
    if (drop >= 50) return { status: 'fail', summary: `${name} slowed down by ${drop}% under load, a sign of heat trouble.`, details, repairs: ['cooling'], fix: 'Clean the fan and replace the thermal paste.' }; // big slowdown from heat
    if (drop >= 25) return { status: 'warn', summary: `${name} slowed down by ${drop}% under load.`, details, repairs: ['cooling'], fix: 'Cleaning the fan and new thermal paste usually fixes this.' }; // some slowdown
    return { status: 'pass', summary: `${name} ran the load test with no crash and no real slowdown.`, details }; // fine
  }, // end of evaluate
}; // end of the check
