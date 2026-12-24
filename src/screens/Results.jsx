// File: src/screens/Results.jsx
// What it is for: the results page, which is also the PDF report: verdict and score, safety and walk-away boxes, warnings,
//   fair price with the bargaining tip, life left, marks for each area, and every check's result and numbers.
// Uses: src/logic/report.js (buildReport), src/logic/score.js (PARTS), src/lib/format.js, src/lib/api.js, StatusIcon.jsx.
// Used by: src/App.jsx.

import { useMemo, useState } from 'react'; // React helpers
import { buildReport } from '../logic/report.js'; // turns results into the report
import { PARTS } from '../logic/score.js'; // the four scored parts
import { rupees } from '../lib/format.js'; // ₹ formatting
import { api } from '../lib/api.js'; // PDF saving
import StatusIcon from './StatusIcon.jsx'; // the coloured marks

const TIER_WORDS = { top: 'Top performer for its price today', mid: 'Mid-range by today\'s standards', low: 'Low-end by today\'s standards', outdated: 'Out of date for today\'s software' }; // performance level in plain words
const AREA_NAMES = { locks: 'Locks and ownership (not scored; a lock means Walk away)', null: 'Other details' }; // areas outside the four scored parts
const SOURCE_WORDS = { online: 'downloaded today', saved: 'last download', 'built-in': 'copy inside the app' }; // where the part prices came from

function Price({ report, prices }) { // the price box
  const p = report.price; // the price numbers, or null
  if (!p) return <div className="box"><h3>Fair price</h3><p>{report.priceMissing}</p></div>; // not enough details to price it
  return ( // the box
    <div className="box"> {/* one box */}
      <h3>Fair price: {rupees(p.low)} to {rupees(p.high)}</h3> {/* the answer */}
      <p>Worth about {p.share}% of its first price for its age and condition ({rupees(p.value)}). {TIER_WORDS[report.tier]}.</p> {/* how it was worked out */}
      {p.boost.max > 0 && <p>Warranty left adds {p.boost.min} to {p.boost.max}%.</p>} {/* the warranty bonus */}
      {p.repairs.items.length > 0 && ( // parts that need replacing
        <> {/* the repair part */}
          <p>Parts to replace (online part prices, {rupees(p.repairs.min)} to {rupees(p.repairs.max)} in all):</p> {/* the total */}
          <ul>{p.repairs.items.map((r) => <li key={r.key}>{r.name}: {rupees(r.min)} to {rupees(r.max)}</li>)}</ul> {/* one line each */}
          <p className="tip">Bargaining tip: ask the seller to replace these parts before you buy, or take their cost off the price.</p> {/* the plan's tip, no shop charges */}
        </> // end of the repair part
      )} {/* end of repairs */}
      {p.askingAfterRepairs && <p>The seller's asking price is <b>{{ above: 'above', below: 'below', within: 'within' }[p.askingVsFair]}</b> the fair range. Asking price minus repairs: {rupees(p.askingAfterRepairs.low)} to {rupees(p.askingAfterRepairs.high)}.</p>} {/* compared with what the seller wants */}
      <p className="muted">Part prices: {SOURCE_WORDS[prices.source]}, updated {prices.updated}.</p> {/* where prices came from */}
    </div> // end of the box
  ); // end of the box
} // end of Price

export default function Results({ results, prices, onRestart }) { // the results page
  const report = useMemo(() => prices && buildReport(results, prices.data, Date.now()), [results, prices]); // work it out once prices have loaded
  const [saving, setSaving] = useState(false); // true while the PDF saves
  const laptop = results.find((r) => r.id === 'system')?.summary || 'This laptop'; // the laptop's name
  const shown = results.filter((r) => r.id !== 'system'); // everything except the header line

  if (!report) return <section className="card"><h2>Loading part prices…</h2></section>; // prices still loading (only on a very slow start)
  async function save() { setSaving(true); await api.savePdf(); setSaving(false); } // save the PDF

  return ( // what to draw
    <section className="card report"> {/* the report card */}
      <p className="muted">HCSL report, {new Date().toLocaleDateString('en-IN')}</p> {/* date */}
      <h2>{laptop}</h2> {/* which laptop */}
      <div className={`verdict ${report.verdict.key}`}> {/* the big coloured verdict */}
        <span>{report.verdict.label}</span> {/* the verdict */}
        {report.score !== null && <span className="score">{report.score} / 100</span>} {/* the score */}
      </div> {/* end of the verdict */}

      {report.safety.length > 0 && <div className="box danger"><h3>Safety warning</h3>{report.safety.map((t) => <p key={t}>{t}</p>)}</div>} {/* red box first */}
      {report.verdict.reasons.length > 0 && <div className="box danger"><h3>Why walk away</h3><ul>{report.verdict.reasons.map((t) => <li key={t}>{t}</li>)}</ul></div>} {/* walk-away reasons */}
      {(report.warnings.length > 0 || report.invoiceAdvice) && ( // amber box
        <div className="box warn"><h3>Check with the seller</h3><ul> {/* the box */}
          {report.warnings.map((t) => <li key={t}>{t}</li>)} {/* each warning */}
          {report.invoiceAdvice && <li>Ask for the original invoice before you pay.</li>} {/* invoice advice */}
        </ul></div> // end of the box
      )} {/* end of warnings */}

      <Price report={report} prices={prices} /> {/* the price box */}

      <div className="box"> {/* the life box */}
        <h3>Life left (a guide, not a promise)</h3> {/* title */}
        <p>Battery: {report.life.battery?.text || 'not known'}. Disk: {report.life.disk?.text || 'not known'}.</p> {/* the estimates */}
        {report.ageSource === 'bios' && <p className="muted">Age guessed from the BIOS date, because no purchase date was given.</p>} {/* how sure we are */}
      </div> {/* end of the life box */}

      <h3>Marks by area</h3> {/* the four parts */}
      <table className="parts"><tbody>{Object.entries(report.parts).map(([k, p]) => <tr key={k}><td>{p.label}</td><td>{p.checked ? `${p.points} / ${p.max}` : 'Not checked'}</td></tr>)}</tbody></table> {/* one row each */}

      {[...Object.keys(PARTS), 'locks', null].map((part) => ( // each scored area, then locks, then the info-only checks
        <div key={part || 'other'}> {/* one area */}
          <h3>{AREA_NAMES[part] || PARTS[part]}</h3> {/* area name */}
          <ul className="list">{shown.filter((r) => r.part === part).map((r) => ( // the checks in this area
            <li key={r.id}><StatusIcon status={r.status} /> <b>{r.title}:</b> {r.summary}{r.fix && <span className="fix"> {r.fix}</span>}</li> // result and what to do
          ))}</ul> {/* end of the area's list */}
        </div> // end of the area
      ))} {/* end of the areas */}

      <h3>Technical numbers</h3> {/* for people who want the detail */}
      <table className="details"><tbody>{shown.filter((r) => r.details).map((r) => <tr key={r.id}><td>{r.title}</td><td>{Object.entries(r.details).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : typeof v === 'object' && v ? JSON.stringify(v) : v}`).join('; ')}</td></tr>)}</tbody></table> {/* one row per check */}

      <p className="muted">HCSL gives a guide from what the laptop reports and what you tested. It is not a guarantee. Free and open source.</p> {/* honest disclaimer */}
      <div className="buttons no-print"> {/* buttons, left out of the PDF */}
        <button onClick={onRestart}>Check another laptop</button> {/* start again */}
        <button className="primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save PDF report'}</button> {/* save the PDF */}
      </div> {/* end of the buttons */}
    </section> // end of the report card
  ); // end of what to draw
} // end of Results
