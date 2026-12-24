// File: src/guided/parts.jsx
// What it is for: small building blocks the test screens share: a row of answer buttons, and a list of tick boxes.
// Uses: nothing. Used by: the screens in src/guided/.

export function Choice({ label, value, options, onChange }) { // a question with a few answer buttons
  return ( // what to draw
    <div className="choice"> {/* one question */}
      <span>{label}</span> {/* the question */}
      {Object.entries(options).map(([key, text]) => ( // one button per answer
        <button key={key} className={value === key ? 'picked' : ''} aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button> // highlighted when picked
      ))} {/* end of the buttons */}
    </div> // end of the question
  ); // end of what to draw
} // end of Choice

export function Ticks({ items, picked, onChange }) { // a list of tick boxes; items is { key: { label } }
  const toggle = (key) => onChange(picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key]); // add or remove one tick
  return ( // what to draw
    <div className="ticks"> {/* the list */}
      {Object.entries(items).map(([key, item]) => ( // one box per item
        <label key={key}><input type="checkbox" checked={picked.includes(key)} onChange={() => toggle(key)} /> {item.label}</label> // the box and its words
      ))} {/* end of the boxes */}
    </div> // end of the list
  ); // end of what to draw
} // end of Ticks

export const YES_NO = { yes: 'Yes', no: 'No' }; // the most common answer pair
