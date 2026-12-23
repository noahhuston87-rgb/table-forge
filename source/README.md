# Game source

This is the readable source of the game page. `node build.js` turns it into `dist/table-forge/`
(a single `index.html` plus icons and the PDF reader). Copy that folder's contents into `../app/` to ship it.

| File | What it is |
|---|---|
| `src/core.js` | Game rules (no screen code): dice, D&D 5e maths for 2014 and 2024, attacks against AC, damage, movement, permissions, who-sees-what, Homebrewery and SRD parsing, safe markdown |
| `src/app.js` | Screens, map, chat, character sheet, hosting/joining (peer-to-peer) |
| `src/features.js` | Looks (120 presets and custom pieces), music and sound, journal, macros and toggles, damage, library (core rules, homebrew, books, quick reference), attacks, monster library |
| `src/style.css` | The look (all colours, fonts, frames and patterns come from the chosen look) |
| `src/vendor/` | pdf.js (Apache-2.0) for the book reader |

Tests (need Node; the browser ones need Playwright + Chrome):
`node test/core.test.js`, then serve `dist/table-forge` on port 8123 and run `node test/multiplayer.js`, `node test/announce.js`, `node test/vault.js`, `node test/fog.js`, `node test/skills.js` `node test/tokens.js` (token maker, map setup and Roll20 import) `node test/notes.js` (note windows and saving) `node test/speed.js` `node test/network.js` (lost updates, dead links, resending; uses fast timings) and `node test/users.js` `node test/roll20export.js` (the Roll20 exporter on a stand-in Roll20 page) `node test/extras.js` (spell areas, effects, drawing, encounters, loot, whispers, auras, height, backups) `node test/smooth.js` (box select, group move, nudges, waypoints, Space-pan) and `node test/mapbar.js` (map bar, moving players, layers, hover card, undo, map settings, hex grids, line-up).
