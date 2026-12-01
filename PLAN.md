# Arkham Sfiga Counter — PLAN

> Planning doc. Status: v1 final (2026-12-01): open questions closed, next phase Setup.
> Source of truth for the idea: Notion page "Arkham sfiga counter" (database "Idee & Progetti").

## 1. Goal and scope

**Goal:** a phone web app to count the chaos tokens drawn during Arkham Horror: The Card Game sessions, per player, so René and Marco can see (in percentages) whether they really are unlucky.

**In scope**
- Counting draws in three groups: Elder Sign (star), Auto-fail (tentacle), Other.
- Campaigns (many scenarios, played over many evenings) and standalone scenarios.
- 1 to 8 players, default 2 (René, Marco).
- Live stats while playing, and stats for past sessions afterwards.
- Everything saved automatically on the phone; backup via export/import file.

**Out of scope**
- Expected vs actual probabilities (it is a personal counter of what we draw, nothing more).
- Accounts, servers, sync between phones (sharing happens by sending the export file).
- Tracking individual "Other" tokens (skull, cultist, numbers…): "Other" is one group.

**Users:** René and Marco only. Private use, Italian UI.

## 2. MVP and "Later" list

### MVP (first version)
1. **Home:** New game, Continue, Export all, Import all.
2. **New game:** Campaign or Standalone.
3. **Players:** number with − / + (min 1, max 8, default 2); list of name pills below (default "René", "Marco", then "Giocatore 3, 4…"); tap a pill to edit (max 40 chars, max 2 lines; pills full width up to 400 px).
4. **Campaign screen:** editable title (default "Campagna 1", max 60 chars), "Nuovo scenario" button, list of scenarios (names "Scenario 1, 2…", editable the same way as the campaign title).
5. **Token screen** (top to bottom):
   - Totals: in a campaign, scenario card on the left, campaign card on the right; each shows the total in brackets, the % per token type and a thin stacked bar.
   - Selected player's name (title font), with more space above it.
   - One stacked progress bar below the name (a segment per token type, in the token colors) and the player's total in brackets next to it, e.g. `──── (15)`.
   - Three counters (star, tentacle, other): the **%** is the big number, the absolute count is small below it.
   - The three big tokens are the tap targets (+1), about 75 px, styled as physical tokens (edge, shadow, sheen; they sink when tapped). No separate +1 button.
   - **Annulla**: secondary button (thin border, slightly rounded, undo icon + "Annulla") below the tokens, with clear space above it. Removes the last tap overall, even if it belonged to another player; a short toast says what was undone (e.g. "Annullato: tentacolo di Marco").
   - **Draw history strip ("Sequenza"):** all players mixed in draw order, the player's initial under each token (selected player's initial bold yellow). Newest on the right, older ones move left; horizontally scrollable. It sits at the bottom of the free space, with a gap (~38 px) above the tabs so tab taps can't hit it.
   - Player tabs: up to 4 players, one tab each; with 5+ players, the first 3 tabs + a "+X" tab that opens a vertical dropdown to pick any of the others.
6. **Menu (hamburger):** End scenario, Statistics, Add player, Home.
7. **Statistics screen:**
   - Scope switch: Scenario / Campaign / All time.
   - On top the overall total; below, each player's % (star / tentacle / other) on their own draws, side by side (not one against the other); then "tot token".
   - Swipe left/right to move between sessions (previous / next). A session = one scenario played; a replayed scenario is a separate session.
8. **Continue:** list of campaigns and standalone scenarios, most recent first.
9. **Navigation:** back arrow top left; leaving a running game shows "Uscire dalla partita? Potrai riprenderla da Continua". Data always autosaves.
10. **Installable + offline** (PWA), so it opens like an app at the table, even without signal.

### Later
- Selective import (popup to tick campaigns/scenarios; replaces existing ones instead of duplicating). MVP: import everything, same IDs replace existing data.
- Managing replayed scenarios: see and delete the sessions of a campaign, grouped list of all scenarios.
- Fully polished gothic theme (MVP: clean dark theme with the right token symbols and colours).
- Sound/haptic feedback on tap.

## 3. Tech choices

- **Plain HTML + CSS + JavaScript (ES modules), no framework, no build step.** Small app, easy to read line by line while learning, GitHub Pages serves it as is.
- **Data model = event log of draws.** Each draw is `{ playerId, token, timestamp }` stored in its scenario. Counters, %, undo, history strip and all stats are computed from this list. Undo = remove the last entry.
- **Storage:** `localStorage` (data is tiny), one JSON object, saved after every change.
- **Backup:** Export downloads one `.json` file with everything (Web Share API on the phone when available, so it can go straight to Marco). Import reads a `.json` file.
- **PWA:** `manifest.json` + a small service worker for install and offline.
- **Token symbols:** SVG sprite `assets/tokens.svg`, generated by `tools/build-tokens.py` from the vector paths in `assets/tokens.json` of the public repo zzorba/ArkhamCards (same layering as their `ChaosToken.tsx`; colours tuned to the physical tokens). Fonts Arkhamic and Teutonic from the same repo. Credit ArkhamCards and add the usual disclaimer ("not affiliated with or endorsed by Fantasy Flight Games").
- **Target browser:** Brave on Android (Chromium). No iOS/Safari constraints.
- **Hosting:** public GitHub repo on René's account + GitHub Pages.

### Data shape (draft)

```json
{
  "version": 1,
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
3. **Token screen** — with fake data: counters, %, totals, undo + toast, history strip, player tabs (incl. "+X" dropdown).
4. **Flow + saving** — home → game type → players → campaign/scenarios → token screen; localStorage; Continue; back + exit modal; menu.
5. **Statistics** — scope switch, per-player %, tot token, swipe between sessions.
6. **Backup + PWA** — export/import, install, offline.
7. **Table test** — a real session with Marco; bugs go to "Da migliorare" in Notion.

## 5. Flows and screens

```
Home ── Nuova partita ──> Campagna | Standalone ──> Giocatori ──┬─> (Campagna) Schermata campagna ──> Nuovo scenario ──> Token
  │                                                             └─> (Standalone) Token
  ├── Continua ──> lista (più recente prima) ──> Campagna / Token
  └── Esporta / Importa
Token ── menu ──> Fine scenario | Statistiche | Aggiungi giocatore | Home
```

- Campaign: the player list stays for every new scenario of that campaign (players can be added later). Standalone: players apply to that scenario only.
- No "end campaign".

## 6. Design (style preview v0.3, 2026-12-01)

Reference implementation: `style-preview.html` (mock token screen, clickable).

**Colours**
- UI uses only **white `#FAFAFA`** and **amber `#FFBF00`** (accents, selected states, ornaments) on dark night tones (`#070b0f`, `#0e161d`, `#16222b`); muted text `#9aa3a8`. No beige in the UI.
- Token colours, matched to the physical tokens: tentacle red `#8E1C21` (disc gradient `#A4282B → #681015`), Elder Sign teal `#548B97` (gradient `#6AA0AA → #3B6B77`). Cream only inside the tokens, as printed.

**Fonts**
- Titles and tabs: **Arkhamic** (card titles). Body: **Alegreya** (Google Fonts, OFL). Big numbers: **Teutonic**.

**Tokens** (all circular SVGs)
- Star and tentacle: the ArkhamCards vector shapes, ~99% like the originals.
- Other: the numbered-token look (striped 8-point star, black diamond) with a white **X**.
- Big tokens look physical: coloured edge underneath, cast shadow, top-left sheen, press-down on tap.

**Background**
- Dark night scene, barely visible: storm clouds, a pale glow, treeline and rooftops with a steeple, a faint tendril in the sky. Original drawing, inspired by (not copied from) the reference image.

**Components**
- Stacked progress bar (star / tentacle / other) for the player and, thinner, in the totals cards.
- Secondary button: transparent, 1 px light border, 8 px radius, icon + label.
- Tabs: Arkhamic 24 px, vertically centred in a fixed-height tab; selected = amber + bold, with an amber bar above the tab (outside, half width); unselected = muted, normal weight.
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
- None. Closed on 2026-12-01 (see Decisions log).

## 9. Decisions log

- 2026-11-29 — "Other" is one group; undo = last tap overall; backup = export/import file; symbols from ArkhamCards; web app in Italian, private for R and M; 1–8 players; no expected vs actual; public repo + GitHub Pages; campaign and standalone game types.
- 2026-11-29 — Plain JS, no framework; draws stored as an event log; target Brave on Android.
- 2026-11-29 — Added: draw history strip, "+X" tab with dropdown for 5+ players, editable scenario names, statistics screen with swipe between sessions inside the MVP.
- 2026-11-29 — Moved to Later: selective import, management of replayed scenarios, polished theme.
- 2026-12-01 — Open questions closed: session = one scenario played; history strip shows all players mixed with initials; 5+ players = first 3 tabs + "+X"; default player order René, Marco.
- 2026-12-01 — Style set (preview v0.3): white + amber UI, token colours from the photos, ArkhamCards token shapes as SVG, Arkhamic/Alegreya/Teutonic fonts, tokens as physical tap targets, % first, single stacked bar with total, Annulla as secondary button, Sequenza newest on the right.
