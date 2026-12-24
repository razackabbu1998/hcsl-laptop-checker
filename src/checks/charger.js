// File: src/checks/charger.js
// What it is for: the laptop charges when the charger is plugged in, and the charger's wattage where Windows reports it.
// Uses: the screen src/guided/ChargerTest.jsx, which reads the "power" collector (scripts/ps/power.ps1).
// Used by: src/checks/index.js.

export default { // the check
  id: 'charger', // unique name
  title: 'Charger', // shown to the buyer
  part: 'battery', // counts in the battery part
  kind: 'guided', // the buyer plugs and unplugs
  component: 'ChargerTest', // the screen in src/guided/
  evaluate(a) { // turn the buyer's test into a result
    const details = { seenOnCharger: a.plugged, charging: a.charging, seenOnBattery: a.unplugged, watts: a.watts || 'not reported' }; // technical numbers
    const watts = a.watts ? ` Charging at about ${a.watts} W.` : ''; // wattage when known
    if (!a.plugged) return { status: 'fail', summary: 'The laptop did not notice the charger.', details, repairs: ['charger'], fix: 'Try another charger. If that works, buy a new charger; if not, the charging port is faulty.' }; // charger or port dead
    if (!a.charging && !a.full) return { status: 'warn', summary: `Charger detected, but the battery is not charging.${watts}`, details, fix: 'The battery or the charger may be weak. Try another charger.' }; // plugged but not charging
    if (!a.unplugged) return { status: 'warn', summary: `Charges, but did not switch to battery when unplugged.${watts}`, details, fix: 'The battery may be dead; check the battery result.' }; // can't run on battery
    return { status: 'pass', summary: `Charges when plugged in and runs on battery when unplugged.${watts}`, details }; // fine
  }, // end of evaluate
}; // end of the check
