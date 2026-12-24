// File: src/checks/windows.js
// What it is for: Windows edition, version and install date, and whether the laptop can run Windows 11.
// Uses: the "system" collector (Windows version) and the "software" collector (TPM and Secure Boot).
// Used by: src/checks/index.js. tests/checks.test.js tests cpuLikelyWin11().

export function cpuLikelyWin11(name = '') { // a rough guess at whether the processor is on Microsoft's Windows 11 list
  const intel = name.match(/i[3579]-(\d{3,5})/i); // Intel Core i3/i5/i7/i9 model number
  if (intel) { // it is an Intel Core
    const d = intel[1]; // the model digits, like 1135 or 8250
    const gen = d.length >= 4 && d.startsWith('1') ? Number(d.slice(0, 2)) : Number(d[0]); // 10th gen and later start with two digits (1135 is 11th gen)
    return gen >= 8; // 8th gen and newer are supported
  } // end of Intel
  if (/core\s*(ultra\s*)?[3579]\s*\d{3}/i.test(name)) return true; // newer Intel "Core Ultra 7 155H" or "Core 5 120U" names are all supported
  const ryzen = name.match(/ryzen\s*\d\s*(?:pro\s*)?(\d)\d{3}/i); // AMD Ryzen model number
  if (ryzen) return Number(ryzen[1]) >= 3; // Ryzen 3000 and newer are supported
  return null; // shortcut: other chips (Celeron, Pentium, Athlon) are not guessed; add them if buyers need it
} // end of cpuLikelyWin11

export default { // the check
  id: 'windows', // unique name
  title: 'Windows', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  async collect(api) { // needs two collectors
    const system = await api.collect('system'); // Windows version and processor
    const software = await api.collect('software'); // TPM and Secure Boot
    return { os: system.os, cpuName: system.cpu?.name, tpm: software.tpm, secureBoot: software.secureBoot }; // both together
  }, // end of collect
  evaluate({ os, cpuName, tpm, secureBoot }) { // turn the readings into a result
    const line = `${os.caption} (version ${os.version}), installed ${os.installDate}.`; // the plain line
    const details = { edition: os.caption, version: os.version, build: os.build, installed: os.installDate, tpm: tpm?.version || 'none', secureBoot }; // technical numbers
    if (/windows 11/i.test(os.caption)) return { status: 'pass', summary: line, details }; // already Windows 11
    const cpuOk = cpuLikelyWin11(cpuName); // is the processor on the list?
    const ready = tpm?.present && String(tpm.version || '').startsWith('2') && secureBoot !== null && cpuOk !== false; // TPM 2.0, UEFI Secure Boot support, and a supported processor
    if (ready) return { status: 'pass', summary: `${line} It can upgrade to Windows 11 for free.`, details }; // can upgrade
    return { status: 'warn', summary: `${line} It does not meet the Windows 11 requirements.`, details, fix: 'Windows 10 stopped getting free security updates in October 2025. Plan for a newer laptop or Linux.' }; // stuck on Windows 10
  }, // end of evaluate
}; // end of the check
