// File: src/lib/format.js
// What it is for: small helpers that turn numbers into the text people read (rupees, GB, percentages).
// Uses: nothing.
// Used by: the checks in src/checks/ and the screens in src/screens/.

export const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN'); // 17500 becomes ₹17,500, Indian style grouping
export const gb = (bytes) => (bytes / 1024 ** 3).toFixed(bytes >= 10 * 1024 ** 3 ? 0 : 1) + ' GB'; // bytes to GB, one decimal for small sizes
export const pct = (n) => Math.round(n) + '%'; // 78.4 becomes 78%
