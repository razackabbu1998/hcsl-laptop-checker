// File: src/lib/renderTest.js
// What it is for: a short graphics test: draws spinning triangles with WebGL for 3 seconds and counts the frames.
// Uses: the browser's WebGL, built into Electron.
// Used by: src/checks/gpu.js.

export function renderTest(ms = 3000) { // returns a promise of { ok, fps, renderer }
  return new Promise((resolve) => { // finish when the drawing time is up
    const canvas = document.createElement('canvas'); // an off-page drawing surface
    canvas.width = 640; // big enough to give the chip some work
    canvas.height = 480; // same
    const gl = canvas.getContext('webgl'); // ask for 3D drawing
    if (!gl) return resolve({ ok: false, fps: 0, renderer: null }); // no WebGL means drivers are missing or broken
    const info = gl.getExtension('WEBGL_debug_renderer_info'); // lets us read the chip name WebGL is using
    const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null; // the chip name
    let frames = 0; // frames drawn so far
    const start = performance.now(); // when the test began
    function frame(now) { // draws one frame
      gl.clearColor(Math.sin(now / 300) / 2 + 0.5, 0.3, 0.6, 1); // a changing colour so each frame is real work
      gl.clear(gl.COLOR_BUFFER_BIT); // fill the surface
      frames++; // count it
      if (now - start < ms) requestAnimationFrame(frame); // keep going until time is up
      else resolve({ ok: true, fps: Math.round((frames * 1000) / (now - start)), renderer }); // frames per second
    } // end of frame
    requestAnimationFrame(frame); // start drawing
  }); // end of the promise
} // end of renderTest
