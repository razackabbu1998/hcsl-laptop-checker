// File: electron/memtest.cjs
// What it is for: a quick memory test: fills a 256 MB block with known patterns and reads them back.
//   It only tests the memory Windows hands to the app, so it is a quick check, not a full test
//   (the full test is Windows Memory Diagnostic, which needs a restart).
// Uses: nothing.
// Used by: electron/collectors.cjs ("memory").

function quickMemoryTest(megabytes = 256) { // returns { testedMB, errors }
  const words = (megabytes * 1024 * 1024) / 4; // number of 4-byte slots in the block
  const block = new Uint32Array(words); // ask Windows for the memory
  let errors = 0; // slots that read back wrong
  for (const pattern of [0x55555555, 0xaaaaaaaa, 0x00000000, 0xffffffff]) { // alternating bits, then all off, then all on
    block.fill(pattern); // write the pattern everywhere
    for (let i = 0; i < words; i++) if (block[i] !== pattern >>> 0) errors++; // read it back and count mistakes
  } // end of the pattern loop
  for (let i = 0; i < words; i++) block[i] = i; // write each slot's own address, to catch slots that echo each other
  for (let i = 0; i < words; i++) if (block[i] !== i) errors++; // read the addresses back
  return { testedMB: megabytes, errors }; // the result
} // end of quickMemoryTest

module.exports = { quickMemoryTest }; // what other files may use
