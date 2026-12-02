# Arkham Sfiga Counter — PLAN

> Planning doc. Status: v1.1 (2026-12-02): app flow revised with René's Excalidraw board.
> Source of truth for the idea: Notion page "Arkham sfiga counter" (database "Idee & Progetti").

## 1. Goal and scope

**Goal:** a phone web app to count the chaos tokens drawn during Arkham Horror: The Card Game sessions, per player, so René and Marco can see (in percentages) whether they really are unlucky.

**In scope**
- Counting draws in three groups: Elder Sign (star), Auto-fail (tentacle), Other.
- Campaigns (many scenarios, played over many evenings) and standalone scenarios.
- 1 to 6 players, default 2 (René, Marco).
- Live stats while playing (the statistics screen for past sessions is in Later).
- Everything saved automatically on the phone; backup via export/import file.

**Out of scope**
- Expected vs actual probabilities (it is a personal counter of what we draw, nothing more).
- Accounts, servers, sync between phones (sharing happens by sending the export file).
- Tracking individual "Other" tokens (skull, cultist, numbers…): "Other" is one group.

**Users:** René and Marco only. Private use, Italian UI.

## 2. MVP and "Later" list

### MVP (first version)
1. **Home:** New game, Continue (Export all, Import all from phase 6). The only screen without a back arrow.
2. **Players** (after New game): number with − / + (min 1, max 6, default 2); scrollable list of name pills below (default "René", "Marco", then "Giocatore 3, 4, 5, 6"); tap a pill to edit (max 40 chars, max 2 lines; pills full width up to 400 px). "Continua" button.
3. **New game type:** Campaign or Standalone. Standalone goes straight to the token screen. Coming back from a standalone with tokens drawn, a text button "Continua →" at the bottom returns to it.
4. **New campaign:** editable title (default "Campagna 1", max 60 chars) and "Crea campagna", which creates "Scenario 1" automatically and opens the token screen.
   - Back without changing the title: nothing is created.
   - Back after changing the title: the campaign is saved with no scenarios and appears in Continue.
5. **Campaign page:** title, "Nuovo scenario" button, scrollable list of scenarios; tapping one reopens its token screen. Campaign title and scenario names are editable (default names "Scenario 1, 2…").
6. **Token screen** (top to bottom):
   - Header: back arrow, campaign name (campaigns only) and scenario name (tap to edit), save indicator, hamburger menu.
   - General stats (all players together): total in brackets, % per token type, thin stacked bar. In a campaign, scenario and campaign cards swipe horizontally, with page dots. In a standalone, only the scenario card.
   - Selected player's name (title font), with more space above it.
   - One stacked progress bar below the name (a segment per token type, in the token colors) and the player's total in brackets next to it, e.g. `──── (15)`.
   - Three counters (star, tentacle, other): the **%** is the big number, the absolute count is small below it.
   - The three big tokens are the tap targets (+1), about 75 px, styled as physical tokens (edge, shadow, sheen; they sink when tapped). No separate +1 button.
   - **Annulla**: secondary button (thin border, slightly rounded, undo icon + "Annulla") below the tokens, with clear space above it. Removes the last token overall, even if it belonged to another player; a short toast says what was undone (e.g. "Annullato: tentacolo di Marco"). It is the only undo.
   - **Draw history strip ("Sequenza"):** all players of the scenario mixed, in draw order, the player's initial under each token, plus the number if the name ends with one ("Giocatore 3" → G3) (selected player's initial bold yellow). Right-aligned; each new token is added on the left, older ones sit to its right. Full width within the page margins, no empty space reserved on the left; horizontally scrollable. It sits at the bottom of the free space, with a gap (~38 px) above the tabs so tab taps can't hit it.
   - Player tabs: up to 4 players, one tab each; with 5–6 players, the first 3 tabs + a "+X" tab that opens a vertical dropdown to pick any of the others.
   - **Player stats off** (switch in the menu, on by default): the player's stats are replaced by the scenario stats, shown bigger, and don't change with the selected tab. The top then shows only the campaign card, without swipe; in a standalone the top section is removed. No graph is shown twice. The selected tab still decides who gets the next token.
7. **Menu (hamburger, token screen only):**
   - Home.
   - Player stats on/off.
   - Change players: the Players screen for this scenario; its back arrow returns to the menu. × takes out one player, − the last; + brings back a removed player (or adds a new one if nobody is out). "Nuovo giocatore" adds someone new while others are out.
   - Restart scenario: after a Yes/No confirmation, deletes all the draws of that scenario.
   - End scenario: no confirmation. Opens the campaign page (campaign) or Home (standalone). An ended scenario can still be continued.
   - Restart and End come last, apart from the rest.
8. **Continue:** the last game, large, on top; below, a scrollable list of campaigns and standalone scenarios, most recent first. Standalone opens the token screen as it was left; campaign opens the campaign page.
9. **Navigation:** back arrow on every screen except Home; it returns to the previous screen. From the token screen: campaign page (campaign), or the screen it was opened from: game type or Continue (standalone). A standalone left with no tokens drawn is not saved. No exit modal, except when saving has failed (see Saving).
10. **Saving:** automatic after every change. Small indicator at the top of the token screen: "Salvato" (muted), only after the data has been written and read back, or "Non salvato" (amber, warning icon) if saving failed: it retries at the next token and on tap, and leaving the token screen shows a warning.
11. **Installable + offline** (PWA), so it opens like an app at the table, even without signal.

### Later
- Statistics screen, reached from Home. Navigation to be decided. Earlier idea: scope switch Scenario / Campaign / All time, overall total on top, each player's % side by side, swipe between sessions (a session = one scenario played).
- Selective import (popup to tick campaigns/scenarios; replaces existing ones instead of duplicating). MVP: import everything, same IDs replace existing data.
- Managing replayed scenarios: see and delete the sessions of a campaign, grouped list of all scenarios.
- Fully polished gothic theme (MVP: clean dark theme with the right token symbols and colours).
- Sound/haptic feedback on tap.

## 3. Tech choices

- **Plain HTML + CSS + JavaScript (ES modules), no framework, no build step.** Small app, easy to read line by line while learning, GitHub Pages serves it as is.
- **Data model = event log of draws.** Each draw is `{ playerId, token, timestamp }` stored in its scenario. Counters, %, undo, history strip and all stats are computed from this list. Undo = remove the last entry.
- **Storage:** `localStorage` (data is tiny), one JSON object, saved after every change.
- **Backup:** Export downloads one `.json` file with everything (Web Share API on the phone when available, so it can go straight to Marco). Import reads a `.json` file.
- **PWA:** `manifest.json` + a small service worker (`sw.js`) for install and offline. It keeps a copy of every file; after each start it compares the copy with the server and replaces it as a whole if anything changed. Icons are generated by `tools/build-icons.py`.
- **Token symbols:** SVG sprite `assets/tokens.svg`, generated by `tools/build-tokens.py` from the vector paths in `assets/tokens.json` of the public repo zzorba/ArkhamCards (same layering as their `ChaosToken.tsx`; colours tuned to the physical tokens). Fonts Arkhamic and Teutonic from the same repo. Credit ArkhamCards and add the usual disclaimer ("not affiliated with or endorsed by Fantasy Flight Games").
- **Target browser:** Brave on Android (Chromium). No iOS/Safari constraints.
- **Hosting:** public GitHub repo on René's account + GitHub Pages.

### Data shape (draft)

```json
{
  "version": 1,
  "playerStats": true,
  "games": [
    {
      "id": "g_…",
      "type": "campaign | standalone",
      "title": "Campagna 1",
      "players": [{ "id": "p_1", "name": "René" }, { "id": "p_2", "name": "Marco" }],
      "createdAt": "…",
      "updatedAt": "…",
      "scenarios": [
        {
          "id": "s_…",
          "name": "Scenario 1",
          "activePlayerIds": ["p_1", "p_2"],
          "endedAt": null,
          "draws": [{ "playerId": "p_1", "token": "star | tentacle | other", "at": "…" }]
        }
      ]
    }
  ]
}
```

## 4. Phases (one chat per phase)

1. **Planning** — this doc. ✅ Done (2026-12-01).
2. **Setup** — new repo, CLAUDE.md / PLAN.md / README.md, GitHub Pages live with an empty page, token font loaded and visible.
3. **Token screen** — with fake data: counters, %, totals, undo + toast, history strip, player tabs (incl. "+X" dropdown). ✅ Done (2026-12-02).
4. **Flow + saving** — home → game type → players → campaign/scenarios → token screen; localStorage and save indicator; Continue; back; menu. ✅ Done (2026-12-02).
5. **PWA** — installable on phones, offline. Built and tested in the browser (2026-12-02); to publish and try on the phone.
6. **Backup** — export/import.
7. **Table test** — a real session with Marco; bugs go to "Da migliorare" in Notion.

## 5. Flows and screens

```
Home ── Nuova partita ──> Giocatori ──> Campagna | Standalone
  │        Campagna ────> Titolo ──> Crea campagna ──> Token (Scenario 1)
  │        Standalone ──> Token
  ├── Continua ──> Standalone ──> Token
  │            └─> Campagna ──> Pagina campagna ──> Nuovo scenario | scenario esistente ──> Token
  └── Esporta / Importa
Token ── menu ──> Home | Statistiche giocatore on/off | Cambia giocatori | Ricomincia scenario | Fine scenario
```

- Players are stored per scenario: continuing one always starts with its own players. A change applies to that scenario from then on.
- A new scenario in an existing campaign starts with the players of that campaign's most recent scenario.
- A removed player's draws still count in the scenario and campaign stats, never in another player's. Adding the player back restores them.
- No "end campaign".

## 6. Design (style preview v0.3, 2026-12-01)

Reference implementation: `docs/style-preview.html` (mock token screen, clickable).

**Colours**
- Except for the gold cards (see Components), UI uses only **white `#FAFAFA`** and **amber `#FFBF00`** (accents, selected states, ornaments) on dark night tones (`#070b0f`, `#0e161d`, `#16222b`); muted text `#9aa3a8`. No beige in the UI.
- Token colours, matched to the physical tokens: tentacle red `#8E1C21` (disc gradient `#A4282B → #681015`), Elder Sign teal `#548B97` (gradient `#6AA0AA → #3B6B77`). Cream only inside the tokens, as printed.

**Fonts**
- Titles and tabs: **Arkhamic** (card titles). Body: **Alegreya** (Google Fonts, OFL). Big numbers: **Teutonic**.

**Tokens** (all circular SVGs)
- Star and tentacle: the ArkhamCards vector shapes, ~99% like the originals.
- Other: the numbered-token look (striped 8-point star, black diamond) with a white **X**.
- Big tokens look physical: coloured edge underneath, cast shadow, top-left sheen, press-down on tap.

**Background**
- Dark forest photo (Unsplash), fitted to the full height with the sides cut, darkened so text stays readable: `assets/backdrop.jpg`. Replaces the drawn night scene.

**Components**
- Stacked progress bar (star / tentacle / other) for the player and, thinner, in the totals cards.
- Secondary button: transparent, 1 px light border, 8 px radius, icon + label.
- Tabs: Arkhamic 24 px, vertically centred in a fixed-height tab; selected = amber + bold, with an amber bar above the tab (outside, half width); unselected = muted, normal weight.
- Gold card (End scenario, Home "Continua", Players "Continua", "Campagna", "Crea campagna", last game in Continue): background gradient `#FFE08A → #EDB230`, night-blue text `#0e161d` in Arkhamic 24 px, double frame (night-blue border, gold outer ring, thin inner line), 8 px radius. The only gold elements: an exception to the white + amber rule.
- Ornaments: amber art nouveau divider, used sparingly.

**General**
- Mobile first; font scales with the device; pills max 400 px wide on big screens/foldables/PC.
- Credit ArkhamCards + "not affiliated with or endorsed by Fantasy Flight Games" disclaimer.

## 7. Language

- UI in Italian only. Project files in English.

## 8. Risks and open questions

**Risks**
- Token font: ArkhamCards has no LICENSE file and the symbols belong to FFG. Accepted as low risk (fan tools like ArkhamDB/ArkhamCards have used them for years); credit + disclaimer in README and in the app.
- Losing data: only on the phone. Mitigation: installable PWA + export. Brave's "forget me when I close this site" setting must stay off for the app.

**Open questions**
- None.

## 9. Decisions log

- 2026-11-29 — "Other" is one group; undo = last tap overall; backup = export/import file; symbols from ArkhamCards; web app in Italian, private for R and M; 1–8 players; no expected vs actual; public repo + GitHub Pages; campaign and standalone game types.
- 2026-11-29 — Plain JS, no framework; draws stored as an event log; target Brave on Android.
- 2026-11-29 — Added: draw history strip, "+X" tab with dropdown for 5+ players, editable scenario names, statistics screen with swipe between sessions inside the MVP.
- 2026-11-29 — Moved to Later: selective import, management of replayed scenarios, polished theme.
- 2026-12-01 — Open questions closed: session = one scenario played; history strip shows all players mixed with initials; 5+ players = first 3 tabs + "+X"; default player order René, Marco.
- 2026-12-01 — Style set (preview v0.3): white + amber UI, token colours from the photos, ArkhamCards token shapes as SVG, Arkhamic/Alegreya/Teutonic fonts, tokens as physical tap targets, % first, single stacked bar with total, Annulla as secondary button, Sequenza newest on the right.
- 2026-12-02 — Flow revised: Players before game type; max 6 players; new campaign creates Scenario 1 and opens the token screen; swipeable scenario/campaign stats; player stats switch; new menu; players stored per scenario; Sequenza newest on the left; no exit modal, save indicator instead; statistics screen moved to Later (from Home).
- 2026-12-02 — Back from the token screen goes to campaign page / Home; an empty standalone is not saved; new scenario copies the latest scenario's players; warning on leaving only when "Non salvato".
- 2026-12-02 — End scenario button: gold card style (option C of the preview).
- 2026-12-02 — Sequenza labels keep the number of names ending with one ("Giocatore 3" → G3).
- 2026-12-02 — Sequenza uses the full width (page margins kept): the 2–3 tokens of empty space on the left are dropped.
- 2026-12-02 — Phase 4: one page with addresses like `#/token/…`, so unsaved draws survive moving between screens; the browser history mirrors the path from Home, so the arrow and Android's back do the same thing.
- 2026-12-02 — Standalone default name "Standalone 1, 2…", editable. Renaming a player applies to the whole game. − removes the last player, + brings them back; a × on each pill only in "Cambia giocatori". Stats switch: one setting for the whole app. Ended scenario: end date stored, "Concluso" in lists, cleared by the next draw.
- 2026-12-02 — Back from a standalone goes to the previous screen (game type or Continue), with or without draws; supersedes "back goes to Home". Gold card style extended to the main actions and the last game. Export/import moved to phase 6, removed from Home until then; phase 5 = installable app; table test = phase 7.
- 2026-12-02 — Background: forest photo instead of the drawn night scene.
- 2026-12-02 — Gold cards more vivid (`#FFE08A → #EDB230`); a disabled one is silver (`#6A7177 → #535A60`).
- 2026-12-02 — Players screen: name buttons with 8 px corners like the other buttons; number, names and "Continua" as three spaced groups. Game type: "Continua →" returns to the standalone just left.
- 2026-12-02 — Menu is a full screen. Change players: "Nuovo giocatore" button, because renaming a returning player would hand over their draws. With player stats off, the title above the stats is "Scenario".
- 2026-12-02 — Phase 5: the app always starts from its offline copy; updates download in the background, with no version number to bump, and Home shows "Nuova versione pronta: aggiorna" (or the next start uses it). App icon: one token, half star and half tentacle, with an amber ring on night. Service worker off on localhost unless `?sw` is in the address.
