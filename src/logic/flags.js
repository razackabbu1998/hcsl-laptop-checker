// File: src/logic/flags.js
// What it is for: one list of every red flag a check can raise, with the words the report shows for it.
// Uses: nothing.
// Used by: src/logic/report.js (to sort flags into walk-away, safety and warning boxes) and the checks in src/checks/.

export const FLAGS = { // every flag name a check can return, mapped to how the report treats it
  biosPassword: { walkAway: true, text: 'The BIOS is locked with a password. Only the seller, or the maker with the bill, can remove it.' }, // a BIOS lock the buyer can't remove
  serialMismatch: { walkAway: true, text: 'The serial number inside the BIOS does not match the sticker under the laptop. Parts may be swapped or the laptop may be stolen.' }, // sticker and BIOS disagree
  companyLock: { walkAway: true, text: 'The laptop is still joined to a company or school, which can lock or wipe it remotely.' }, // domain, Azure AD or MDM join
  antiTheft: { walkAway: true, text: 'Anti-theft tracking (Absolute / Computrace) is switched on, so the owner can track and lock it.' }, // Computrace service running or seen in BIOS
  findMyDevice: { walkAway: true, text: "The seller's Find My Device is still on, so their account can lock this laptop." }, // seller can lock it from their Microsoft account
  swollenBattery: { safety: true, text: "The battery looks swollen. A swollen battery can catch fire. Don't charge this laptop, and replace the battery before you use it." }, // seen in the body check
  swellingRisk: { safety: true, text: "The battery is very worn and may swell. Check the base for bulging. If it bulges, don't charge the laptop and replace the battery before use." }, // battery readings very bad
  noBill: { warning: true, text: 'The seller has no bill for this laptop.' }, // no invoice, so ownership is unproven
  bitlockerNoKey: { warning: true, text: 'BitLocker disk lock is on and the seller has no recovery key. Ask the seller to turn BitLocker off before you pay.' }, // a later lockout could lose the disk
  remoteApps: { warning: true, text: 'Remote-access apps (like AnyDesk or TeamViewer) are installed. Remove them, or reset Windows, before you use the laptop.' }, // someone else could connect in
  amtPresent: { warning: true, text: 'Intel remote management (AMT) software is present. Ask the seller whether a company ever managed this laptop.' }, // only a hint, not proof of a lock
  kmsActivation: { warning: true, text: 'Windows is activated through a company key server (KMS). On a personal laptop this often means an unofficial activation.' }, // common sign of a cracked licence
}; // end of FLAGS

export const INVOICE_FLAGS = ['companyLock', 'antiTheft', 'serialMismatch', 'noBill']; // any of these makes the report tell the buyer to ask for the original invoice
