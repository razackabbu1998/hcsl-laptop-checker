// File: src/guided/PriceDetails.jsx
// What it is for: the details the fair price needs: asking price, first price (bill or launch price), purchase date,
//   bill yes or no, and warranty. A button opens the maker's warranty page; another copies the serial to paste there.
// Uses: the system check's result (autoResults), the price file's launch prices, src/lib/api.js, src/guided/parts.jsx.
// Used by: src/guided/index.js for src/checks/priceDetails.js.

import { useEffect, useState } from 'react'; // React helpers
import { Choice, YES_NO } from './parts.jsx'; // answer buttons

export default function PriceDetails({ api, autoResults, setAnswer }) { // the test screen
  const sys = autoResults.find((r) => r.id === 'system')?.info || {}; // maker, model and serial
  const [f, setF] = useState({ askingPrice: '', purchasePrice: '', purchaseDate: '', hasBill: undefined, warrantyEnd: '', warrantyCoversFaults: false }); // the form
  const [launch, setLaunch] = useState(null); // a launch price from the price file, if the model is listed
  const set = (k) => (v) => setF((old) => ({ ...old, [k]: v })); // stores one field

  useEffect(() => { // look up the launch price for this model
    api.getPrices().then(({ data }) => { // the price file
      const hit = (data.launchPrices || []).find((l) => sys.model && sys.model.toLowerCase().includes(String(l.model).toLowerCase())); // shortcut: simple name match; upgrade when the list grows
      if (hit) setLaunch(hit); // offer it
    }).catch(() => {}); // no price file, no suggestion
  }, [api, sys.model]); // once per laptop

  useEffect(() => { // keep the answer up to date
    setAnswer({ ...f, askingPrice: Number(f.askingPrice) || null, purchasePrice: Number(f.purchasePrice) || null, hasBill: f.hasBill === undefined ? null : f.hasBill === 'yes' }); // numbers as numbers, blanks as null
  }, [f, setAnswer]); // whenever a field changes

  return ( // what to draw
    <div className="form"> {/* the form */}
      <label>Seller's asking price (₹) <input type="number" min="0" value={f.askingPrice} onChange={(e) => set('askingPrice')(e.target.value)} /></label> {/* asking price */}
      <label>Price when new, from the bill (₹) <input type="number" min="0" value={f.purchasePrice} onChange={(e) => set('purchasePrice')(e.target.value)} /></label> {/* first price */}
      {launch && !f.purchasePrice && <button onClick={() => set('purchasePrice')(String(launch.price))}>Use launch price ₹{launch.price.toLocaleString('en-IN')}</button>} {/* suggestion from the price file */}
      <label>Purchase date <input type="date" value={f.purchaseDate} onChange={(e) => set('purchaseDate')(e.target.value)} /></label> {/* age */}
      <Choice label="Does the seller have the bill?" value={f.hasBill} options={YES_NO} onChange={set('hasBill')} /> {/* bill */}
      <p>Warranty: open the maker's page and paste the serial number.</p> {/* how to find it */}
      <div className="choice"> {/* warranty helpers */}
        <button onClick={() => navigator.clipboard.writeText(sys.serial || '')}>Copy serial {sys.serial}</button> {/* copy the serial */}
        <button onClick={() => api.openWarranty(sys.maker)}>Open warranty page</button> {/* the maker's page in the browser */}
      </div> {/* end of the helpers */}
      <label>Warranty ends on (leave blank if none) <input type="date" value={f.warrantyEnd} onChange={(e) => set('warrantyEnd')(e.target.value)} /></label> {/* warranty end */}
      <label><input type="checkbox" checked={f.warrantyCoversFaults} onChange={(e) => set('warrantyCoversFaults')(e.target.checked)} /> The warranty covers the faults found (like the battery or screen)</label> {/* what it covers */}
    </div> // end of the form
  ); // end of what to draw
} // end of PriceDetails
