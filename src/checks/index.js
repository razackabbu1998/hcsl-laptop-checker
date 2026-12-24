// File: src/checks/index.js
// What it is for: the list of every check, in the order the app runs them. Add a new check here (see CONTRIBUTING.md).
// Uses: every check file in src/checks/.
// Used by: src/App.jsx (to run them) and tests/checks.test.js.

import system from './system.js'; // laptop details
import battery from './battery.js'; // battery wear
import disk from './disk.js'; // disk health
import memory from './memory.js'; // memory
import gpu from './gpu.js'; // graphics
import wifi from './wifi.js'; // Wi-Fi
import bluetooth from './bluetooth.js'; // Bluetooth
import windows from './windows.js'; // Windows version and Windows 11 support
import licence from './licence.js'; // Windows licence
import bios from './bios.js'; // BIOS and BIOS password
import companyLock from './companyLock.js'; // company or school lock
import antiTheft from './antiTheft.js'; // anti-theft tracking
import bitlocker from './bitlocker.js'; // BitLocker
import accounts from './accounts.js'; // seller accounts
import drivers from './drivers.js'; // driver errors
import crashes from './crashes.js'; // crash history
import updates from './updates.js'; // updates and space
import malware from './malware.js'; // Defender quick scan (takes a few minutes)
import cpu from './cpu.js'; // 3-minute processor load test
import heat from './heat.js'; // temperatures during that load test
import charger from './charger.js'; // charger (guided)
import drain from './drain.js'; // battery drain test (guided, finishes at the end)
import screen from './screen.js'; // screen (guided)
import keyboard from './keyboard.js'; // keyboard (guided)
import touchpad from './touchpad.js'; // touchpad (guided)
import ports from './ports.js'; // ports (guided)
import webcam from './webcam.js'; // webcam (guided)
import mic from './mic.js'; // microphone (guided)
import speakers from './speakers.js'; // speakers (guided)
import body from './body.js'; // body and outer look (guided)
import serial from './serial.js'; // serial number match (guided)
import locks from './locks.js'; // locks the buyer confirms (guided)
import priceDetails from './priceDetails.js'; // price and warranty details (guided)
import stress from './stress.js'; // optional 10-minute heat stress test

export const CHECKS = [system, battery, disk, memory, gpu, wifi, bluetooth, windows, licence, bios, companyLock, antiTheft, bitlocker, accounts, drivers, crashes, updates, malware, cpu, heat, charger, drain, screen, keyboard, touchpad, ports, webcam, mic, speakers, body, serial, locks, priceDetails, stress]; // every check, in running order

export const autoChecks = CHECKS.filter((c) => c.kind === 'auto'); // the automatic scan, quick ones first, the slow scan and load test last
export const guidedChecks = CHECKS.filter((c) => c.kind === 'guided'); // the step-by-step tests
export const stressCheck = stress; // the optional extra
