# Arkham Sfiga Counter — Idea & Spec (draft v4)

> Status: idea phase complete, not yet planned. Created 2026-11-29, updated 2026-11-29.
> Next step: planning session (MVP vs later, phases, tech details) before any code.

## What it is

A personal phone web app to track, during our Arkham Horror: The Card Game
games, which chaos tokens each player draws, split into **Elder Sign (star)**,
**Auto-fail (tentacle)** and **Other**, and the percentage of each. It is a
pure counter based only on what we actually draw (no expected odds, no bag
composition). Private use: René and his friend Marco.

## Game types

- **Campaign**: contains several scenarios. The number of players is chosen
  when the campaign is created and stays the same for every new scenario of
  that campaign.
- **Standalone**: a single scenario; players are set just for it.
- A "game" (partita) = the scenario being played.
- We sometimes replay a scenario: each play is its own scenario entry, and old
  ones can be viewed and deleted (see Lists).

## Flow

1. **Home**: New game · Continue · Import (· Export)
2. **New game** → choose **Campaign** or **Standalone**
3. **Players screen**:
   - Player count: default 2, "−" button left of the number and "+" right of
     it; min 1, max 8.
   - Below the counter, the list of player name pills (see Players).
   - **Start**
4. a. **Campaign** → **Campaign screen** (see below) → New scenario →
      **Token screen**
   b. **Standalone** → **Token screen**

- **Back**: arrow top-left on every screen, goes back one step.
- Leaving a game in progress asks for confirmation ("Uscire dalla partita?
  Potrai riprenderla da Continua"). Data is always saved automatically, so no
  "save?" modal.

## Players

- Default list, in order: **René**, **Marco**, then **Giocatore 3, 4, 5…**
  as the count goes up.
- Each name is a **pill**; tapping it enters edit mode.
- Pill: max 2 lines of text, **max 40 characters**.
- Pill width: full width on a normal phone, capped at **max 400 px** (about
  half the width on a large/foldable phone or a PC).
- Font size scales with the device (CSS `clamp()`).
- Players can be added mid-game from the menu.

## Campaign screen

- Title at the top, default **"Campagna 1"** (numbered); tapping it enters
  edit mode. **Max 60 characters** (official campaign names are short, e.g.
  "The Path to Carcosa"; 60 leaves room for custom names).
- **New scenario** button.
- List of the campaign's previous scenarios, each one can be opened or
  deleted (e.g. a replayed scenario).
- Back arrow top-left → Home.
- No "End campaign": a new campaign is started from Home → New game.

## Token screen (top to bottom)

1. **Totals** (small) — in a campaign: **scenario total on the left,
   campaign total on the right** (count + % per token type). Standalone:
   scenario total only. Total number of tokens drawn in brackets.
2. **Selected player name** — title of the player whose tab is active.
3. **Per-type stats for the selected player** — small chart and/or numbers for
   Star, Tentacle, Other (count + %), with token symbols in the real token
   colours, and the player's total tokens in brackets.
4. **+1 buttons** — one under each indicator. Tapping adds one draw of that
   type to the selected player.
5. **Undo** — tertiary button; removes the **last tap overall** (whatever
   player), with a short message ("Annullato: tentacolo di Marco").
6. **Player tabs** — one per player, at the bottom.

## Hamburger menu (token screen)

- End scenario
- Go to home
- Add players
- Stats

## Lists

- **Continue**: list of campaigns and standalone scenarios, most recent first.
- Scenarios listed grouped by campaign (standalone ones apart); each scenario
  can be viewed and deleted (confirmation before deleting).

## Stats section

- Separate screen.
- Scope filter: scenario, campaign, all time.
- Layout: **total on top**, below it the **stats of each player**.
- Each player's stats are based on **their own draws**, shown as percentages
  side by side (e.g. Marco 22% tentacle, 3% star, 75% other vs René 12%
  tentacle, 24% star, 64% other). Not a head-to-head score.
- Under the stats: **total tokens drawn** for the selected scope.

## Backup (export / import)

- Data saved automatically on the phone.
- **Export**: one file (JSON) with all data, to send to another phone
  (WhatsApp, email…). Mainly for a new phone.
- **Import**: a popup lists campaigns and standalone scenarios in the file;
  select / deselect per campaign, per scenario, or all.
- If an imported campaign/scenario already exists on the phone, it is
  replaced (unique IDs), not duplicated.

## "Other" tokens

- One single bucket (numbers, skull, cultist, tablet, elder thing,
  bless/curse, frost all count as "Other").

## Visual style

- Theme: Arkham Horror: The Card Game — dark, gothic fantasy, its colours and
  symbols.
- Token symbols: from the public repo **zzorba/ArkhamCards** —
  `assets/tokens.ttf` + `assets/tokens.json` (icon font with the chaos token
  glyphs, IcoMoon format). Single-colour glyphs: the coloured token disc is
  recreated in CSS (coloured circle + glyph). The repo also has gothic fonts
  (e.g. `Teutonic.ttf`, `Arkhamic.ttf`) and `arkhamicons.ttf`.
- Token art is Fantasy Flight Games IP: fine for private use, don't publish
  the app as a public product.

## Tech (decided, details in planning)

- Web app installable on the phone (PWA): HTML, CSS, JavaScript, no framework.
- Data in the browser's local storage on each phone.
- App language: **Italian**.
- Public repo on the user's GitHub + **GitHub Pages** hosting.

## Notes / risks

- Merging data recorded on two phones in the same session is not supported:
  record each session on one phone only.
- Selective import is more work than "import all": candidate to split
  (import all in the MVP, selection later) during planning.
- With few draws, percentages swing a lot: the total tokens count gives
  context.
- Up to 8 player tabs with names up to 40 characters: tabs need a short form
  (see questions).

## Open questions

- Player tabs: show initials or a truncated name? Scroll horizontally with
  many players?
- Scenario names: default "Scenario 1, 2…", editable like the campaign title?

## Later (not MVP, to decide)

- Detailed breakdown of "Other" tokens.
- History chart across scenarios.
- Merge / sync between two phones.
