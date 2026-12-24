// File: src/main.jsx
// What it is for: starts React and draws the app into index.html.
// Uses: src/App.jsx, src/styles.css.
// Used by: index.html.

import { createRoot } from 'react-dom/client'; // React's way to draw into a page
import App from './App.jsx'; // the whole app
import './styles.css'; // the look of the app

createRoot(document.getElementById('root')).render(<App />); // draw the app into the #root box
