# Vazhikaatti: project status (give this and the zip to Claude to continue)
Instructions for Claude: continue from "Next". Do not add unlisted features. Work one part at a time, keep token use low, update this file and the zip after each part, and wait for the user's test before the next.

## Built
- Website (frontend/) and Chrome extension v0.4.1 (extension/): voice or typed request, guided highlight, read-aloud, form check, read-back, basic word-matching rejection recovery, teach a route, translation in 7 languages
- Fixed: guidance speech loop, Indian voice selection, translate before speaking (tested with simulated voices only)
- Accessibility panel redesigned: right edge, navy, no icons, draggable, Tamil wrapping fixed, CSS isolated from host websites

## Next
- [ ] Part 1 (part1e awaiting user test):
  - Speech uses edge-tts in server.py (MP3, no API key, no daily cap; needs internet; local prototype/demo use). Server voice is primary, device voice is the fallback. Read back still uses device voice for privacy (shows honest message if browser lacks the voice). Gemini key helper stays in server.py, unused until Parts 2 and 3.
  - Fixed server.py startup/TTS messaging (no API key warnings for speech), startup check if edge-tts is missing, emoji/control-char cleanup, Content-Type parsing, HTTP 403/timeout/NoAudioReceived error hints, chunked base64 in background.js, non-blocking AudioContext resume & safe stopAudio().
  - Fixed overlapping boxes: both Accessibility ("Aa") and Vazhikaatti ("Vz" / "வழி") start collapsed as matching stacked navy circles on the right edge, and opening one automatically collapses the other.
  - Both panels are draggable by their circle/header, clamped inside the viewport, with saved positions, matching solid navy-header rounded card design, CSS isolation, and balanced 3x2 grid with Tamil labels and clean wrapping.
- [ ] Part 2: AI route finding in Show me the way, for any website, re-planned after each click
- [ ] Part 3: AI rejection recovery, steps made from whatever error and form are on screen; hide personal details before sending
- [ ] Part 4: final test of everything, README and demo notes

## Rules
The key stays in the local server, never in the extension, chat or GitHub. Nothing is hard-coded to one website or error. The app never clicks or fills anything for the user. Sample data only.
