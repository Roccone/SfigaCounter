# Arkham Sfiga Counter — notes for Claude

Phone web app (PWA) to count chaos tokens drawn in Arkham Horror: The Card Game, per player:
Elder Sign (star), Auto-fail (tentacle), Other. Private use by René and Marco.

- **Source of truth:** `PLAN.md` (scope, MVP, phases, design, decisions log) and `docs/spec.md` (idea spec).
  The Notion page "Arkham sfiga counter" (database "Idee & Progetti") mirrors them; update both when decisions change.
- **Language:** UI in Italian only. Code, comments and project files in English.
- **Stack:** plain HTML + CSS + JavaScript (ES modules). No framework, no build step, no npm.
  GitHub Pages serves the repo root as is. Target browser: Brave on Android (Chromium).
- **Data:** draws stored as an event log `{ playerId, token, at }` per scenario in `localStorage` (see PLAN.md §3).
- **Style:** see PLAN.md §6. UI colours only `#FAFAFA` (white) and `#FFBF00` (amber) on dark night tones
  (one exception: the gold cards for main actions, see PLAN.md §6);
  shared variables and components live in `css/theme.css`. `docs/style-preview.html` is the visual reference.
- **Tokens:** `assets/tokens.svg` is generated — edit `tools/build-tokens.py`, then run `python3 tools/build-tokens.py`.
  Load the sprite with `loadTokens()` from `js/tokens.js`; use `<svg class="token"><use href="#tok-elder"/></svg>`
  (`tok-elder`, `tok-tentacle`, `tok-other`).
- **Fonts:** bundled in `assets/fonts/`, declared in `css/fonts.css` (Arkhamic titles/tabs, Alegreya body, Teutonic numbers).
- **Offline:** `sw.js` lists every file the app needs: add new files there (and remove deleted ones), or offline use and
  updates break. Off on localhost; open `http://localhost:8918/?sw` to test it.
- **Icons:** `assets/icons/` is generated — edit `tools/build-icons.py`, then run it (needs Chrome on macOS).
- **Run locally:** `python3 -m http.server 8918` from the repo root (the sprite is fetched, so `file://` won't work).
- Keep the ArkhamCards credit and the "not affiliated with Fantasy Flight Games" disclaimer in the app and README.
- The user is learning: keep code small, readable and commented where it isn't obvious.
