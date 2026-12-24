// File: src/checks/disk.js
// What it is for: hard disk or SSD health: SMART status, power-on hours, bad sectors, SSD wear, data written and read speed.
// Uses: the "disk" collector (smartctl from smartmontools, plus scripts/ps/disk.ps1).
// Used by: src/checks/index.js; src/logic/report.js reads info for the disk life estimate.

import { gb } from '../lib/format.js'; // shows sizes in GB

function readSmart(smart) { // pulls the numbers we need out of smartctl's JSON
  if (!smart) return {}; // smartctl didn't run
  const nvme = smart.nvme_smart_health_information_log; // NVMe SSDs keep their health here
  const attr = (id) => smart.ata_smart_attributes?.table?.find((a) => a.id === id)?.raw?.value ?? 0; // SATA disks keep numbered attributes
  return { // the readings
    passed: smart.smart_status?.passed, // the disk's own pass or fail
    powerOnHours: smart.power_on_time?.hours, // hours it has been running
    percentUsed: nvme?.percentage_used, // NVMe wear % (100 means its rated life is used up)
    writtenTB: nvme ? (nvme.data_units_written * 512000) / 1e12 : null, // NVMe data written, in TB (one unit is 512,000 bytes)
    mediaErrors: nvme?.media_errors ?? 0, // NVMe errors reading data
    criticalWarning: nvme?.critical_warning ?? 0, // NVMe warning bits (0 means fine)
    reallocated: attr(5), // SATA sectors already swapped out for spares
    pending: attr(197), // SATA sectors waiting to be swapped (a failing disk)
    uncorrectable: attr(198), // SATA sectors that could not be read
    isSsd: !!nvme || smart.rotation_rate === 0, // NVMe, or a SATA disk that doesn't spin
  }; // end of the readings
} // end of readSmart

export default { // the check
  id: 'disk', // unique name
  title: 'Hard disk or SSD', // shown to the buyer
  part: 'disk', // counts in the disk part
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('disk'), // ask for the disk readings
  evaluate(raw) { // turn the readings into a result
    const s = readSmart(raw.smart); // smartctl numbers
    const type = s.isSsd || raw.mediaType === 'SSD' ? 'ssd' : 'hdd'; // SSD or spinning disk
    const percentUsed = s.percentUsed ?? raw.reliability?.wear ?? null; // wear from smartctl, or from Windows when smartctl can't read it
    const powerOnHours = s.powerOnHours ?? raw.reliability?.powerOnHours ?? null; // hours from smartctl, or from Windows
    const info = { type, percentUsed, powerOnHours, reallocated: s.reallocated || 0, pending: (s.pending || 0) + (s.uncorrectable || 0) }; // what the life estimate needs
    const details = { model: raw.model, size: raw.sizeBytes ? gb(raw.sizeBytes) : null, type, health: raw.health, powerOnHours, wearPct: percentUsed, writtenTB: s.writtenTB?.toFixed(1), reallocated: s.reallocated, pending: s.pending, readSpeed: raw.readMBs ? `${Math.round(raw.readMBs)} MB/s` : null }; // technical numbers
    const name = type === 'ssd' ? 'SSD' : 'hard disk'; // the word used in the report
    const fail = s.passed === false || s.criticalWarning > 0 || s.mediaErrors > 0 || info.pending > 0 || s.reallocated > 50 || percentUsed >= 90 || raw.health === 'Unhealthy'; // signs of a failing disk
    if (fail) return { status: 'fail', summary: `The ${name} is failing or worn out.`, info, details, repairs: ['ssd'], fix: 'Replace it with a new SSD and copy nothing important onto the old one.' }; // replace it
    const warn = s.reallocated > 0 || percentUsed >= 70 || (type === 'hdd' && powerOnHours > 30000) || raw.health === 'Warning'; // early signs of wear
    if (warn) return { status: 'warn', summary: `The ${name} works but shows wear.`, info, details, fix: 'Keep backups. Plan to replace it with an SSD.' }; // worn but working
    const slowHdd = type === 'hdd' ? ' A hard disk is much slower than an SSD; an SSD upgrade makes the laptop feel faster.' : ''; // a helpful tip for old disks
    return { status: 'pass', summary: `The ${name} is healthy.${slowHdd}`, info, details }; // healthy
  }, // end of evaluate
}; // end of the check
