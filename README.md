# Vazhikaatti (prototype)
Tamil and English voice guide that takes users from asking for a service to fixing a rejected application. KG HackForge, Problem Statement 10.

## Features
Voice or typed request, confirmation, keyword search, step highlighting with read-aloud, mock income certificate form, checks, read-back, sample rejection and recovery, draggable right-edge accessibility panel (`Aa`) and matching Vazhikaatti guide (`Vz`) with mutual-exclusion (never overlap), English to Tamil translation with read aloud (desktop Chrome 138+), Chrome extension v0.4.1.

## Technology
HTML, CSS, JavaScript, Web Speech API, localStorage, Chrome Manifest V3. Local Python server using `edge-tts` for online neural speech (no API key required for speech).

## Setup
- Install `edge-tts` (Python 3.9+, internet required):
  - Windows: `py -m pip install -U "edge-tts>=7.4.3"`
  - Or: `pip install -r requirements.txt`
- Website: run `py server.py` (or `python server.py`) inside this folder, then open http://localhost:8000 in Chrome. Speech uses `edge-tts`, which sends text to Microsoft over the internet. Local prototype/demo use only — use sample data only.
- Extension: open `chrome://extensions`, turn on Developer mode, remove any older Vazhikaatti copy, click Load unpacked, pick `extension/` (shows v0.4.1), then refresh your open tabs.
- Tests: `node tests/logic.test.js`

## Limits
Sample data only. Rejection reasons are examples. Not an official service. Read back intentionally uses the browser's device voice so typed form details are not sent online.

## Screenshots
Add to `docs/screenshots/`.

## Live link
TODO

## Team contributions
TODO: name and task for each member

## AI usage declaration
Claude & Gemini: ideation, code iterations, bug fixes, and documentation. TODO: list what the team reviewed, tested and changed.
