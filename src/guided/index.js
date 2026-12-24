// File: src/guided/index.js
// What it is for: maps each guided check's "component" name to its screen, so src/screens/Guided.jsx can show the right one.
//   Every screen gets the same props: { api, autoResults, answer, setAnswer }. setAnswer(undefined) means "not ready yet".
// Uses: every screen in src/guided/. Used by: src/screens/Guided.jsx.

import ChargerTest from './ChargerTest.jsx'; // charger
import DrainTest from './DrainTest.jsx'; // battery drain
import ScreenTest from './ScreenTest.jsx'; // screen
import KeyboardTest from './KeyboardTest.jsx'; // keyboard
import TouchpadTest from './TouchpadTest.jsx'; // touchpad
import PortsTest from './PortsTest.jsx'; // ports
import WebcamTest from './WebcamTest.jsx'; // webcam
import MicTest from './MicTest.jsx'; // microphone
import SpeakerTest from './SpeakerTest.jsx'; // speakers
import BodyCheck from './BodyCheck.jsx'; // body
import SerialCheck from './SerialCheck.jsx'; // serial number
import LocksCheck from './LocksCheck.jsx'; // locks the buyer confirms
import PriceDetails from './PriceDetails.jsx'; // price and warranty

export const SCREENS = { ChargerTest, DrainTest, ScreenTest, KeyboardTest, TouchpadTest, PortsTest, WebcamTest, MicTest, SpeakerTest, BodyCheck, SerialCheck, LocksCheck, PriceDetails }; // name -> screen
