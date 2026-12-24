// File: src/checks/companyLock.js
// What it is for: whether the laptop is still joined to a company or school (domain, Azure AD or device management like Intune).
// Uses: the "locks" collector (scripts/ps/locks.ps1 runs dsregcmd /status and reads MDM enrolments).
// Used by: src/checks/index.js.

export default { // the check
  id: 'companyLock', // unique name
  title: 'Company or school lock', // shown to the buyer
  part: 'locks', // a lock check
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('locks'), // ask for the lock readings
  evaluate({ join, mdm }) { // turn the readings into a result
    const details = { azureAdJoined: join.azureAd, domainJoined: join.domain, enterpriseJoined: join.enterprise, workAccountAdded: join.workplace, management: mdm.join(', ') || 'none' }; // technical numbers
    if (join.azureAd || join.domain || join.enterprise || mdm.length) return { status: 'fail', summary: 'The laptop is joined to a company or school.', details, flags: ['companyLock'], fix: 'Ask the seller for proof they own it, and for the company to release it.' }; // a lock
    if (join.workplace) return { status: 'warn', summary: 'A work or school account has been added to Windows.', details, fix: 'Ask the seller to remove it in Settings > Accounts > Access work or school.' }; // an account, not a lock
    return { status: 'pass', summary: 'Not joined to any company or school.', details }; // fine
  }, // end of evaluate
}; // end of the check
