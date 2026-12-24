// File: src/screens/StatusIcon.jsx
// What it is for: the small coloured mark next to each result (pass, warn, fail, skipped, error, info).
// Uses: nothing. Used by: AutoScan.jsx and Results.jsx.

const MARKS = { pass: '✓', warn: '!', fail: '✕', skipped: '–', error: '?', info: 'i' }; // one symbol per status

export default function StatusIcon({ status }) { // the mark
  return <span className={`mark ${status}`} aria-label={status}>{MARKS[status] || '?'}</span>; // coloured by styles.css; the label is read by screen readers
} // end of StatusIcon
