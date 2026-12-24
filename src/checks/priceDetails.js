// File: src/checks/priceDetails.js
// What it is for: the facts the price needs that only the buyer can give: asking price, purchase or launch price,
//   purchase date, whether there is a bill, and the warranty from the maker's page.
// Uses: the screen src/guided/PriceDetails.jsx.
// Used by: src/checks/index.js; src/logic/report.js reads its info for the fair price.

export default { // the check
  id: 'priceDetails', // unique name
  title: 'Price and warranty details', // shown to the buyer
  part: null, // info only, never scored
  kind: 'guided', // the buyer types the details
  component: 'PriceDetails', // the screen in src/guided/
  evaluate(a) { // turn the answers into a result
    const flags = a.hasBill === false ? ['noBill'] : []; // no bill raises a warning
    const warranty = Date.parse(a.warrantyEnd) > Date.now() ? `under warranty until ${a.warrantyEnd}` : 'no warranty left'; // warranty in words
    return { status: 'info', summary: `Bought ${a.purchaseDate || 'on an unknown date'}, ${warranty}, ${a.hasBill ? 'bill available' : 'no bill'}.`, flags, info: a }; // the facts for the price
  }, // end of evaluate
}; // end of the check
