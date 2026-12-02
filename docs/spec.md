# Arkham Sfiga Counter — Idea & Spec (draft v5)

> Created 2026-11-29, updated 2026-12-02 (flow revised with the Excalidraw board).
> Plan, phases and decisions log: see PLAN.md.

## What it is

A personal phone web app to track, during our Arkham Horror: The Card Game
games, which chaos tokens each player draws, split into **Elder Sign (star)**,
**Auto-fail (tentacle)** and **Other**, and the percentage of each. It is a
pure counter based only on what we actually draw (no expected odds, no bag
composition). Private use: René and his friend Marco.

## Game types

- **Campaign**: contains several scenarios.
- **Standalone**: a single scenario.
- Players are stored per scenario: continuing one starts with its own players;
  a new campaign scenario copies those of the campaign's latest scenario.
- A "game" (partita) = the scenario being played.
- We sometimes replay a scenario: each play is its own scenario entry, and old
  ones can be viewed and deleted (see Lists).

## Flow

1. **Home**: New game · Continue (Import / Export: phase 6)
2. **New game** → **Players screen**: count with − / + (default 2, min 1,
   max 6), scrollable list of name pills (see Players), **Continue**
3. Choose **Campaign** or **Standalone**
4. a. **Campaign** → editable title → Create campaign → **Token screen**
      ("Scenario 1" is created automatically). Back without changing the title
      creates nothing; back after changing it saves an empty campaign.
   b. **Standalone** → **Token screen**
5. **Continue** → standalone: Token screen as it was left; campaign: Campaign
   screen

- **Back**: arrow top-left on every screen except Home, to the previous screen.
  From the Token screen: Campaign screen, or the screen a standalone was opened
  from (game type or Continue). A standalone with no draws is not saved.
- No exit modal (only a warning if saving failed): data is saved automatically after every change. A small
  "Salvato" / "Non salvato" indicator at the top shows whether it worked.

## Players

- Default list, in order: **René**, **Marco**, then **Giocatore 3, 4, 5, 6** as
  the count goes up.
- Each name is a **pill**; tapping it enters edit mode.
- Pill: max 2 lines of text, **max 40 characters**.
- Pill width: full width on a normal phone, capped at **max 400 px** (about
  half the width on a large/foldable phone or a PC).
- Font size scales with the device (CSS `clamp()`).
- "Change players" in the menu changes that scenario's players from then on. A
  removed player's draws still count in the scenario and campaign stats, never
  in another player's; adding the player back restores them.

## Campaign screen

- Title at the top, default **"Campagna 1"** (numbered); tapping it enters
  edit mode. **Max 60 characters** (official campaign names are short, e.g.
  "The Path to Carcosa"; 60 leaves room for custom names).
- **New scenario** button.
- Scrollable list of the campaign's scenarios; tapping one reopens its counter.
  Names are editable. (Deleting sessions: Later.)
- Back arrow top-left → previous screen.
- No "End campaign": a new campaign is started from Home → New game.

## Token screen (top to bottom)

1. **General stats** (small, all players) — in a campaign, **scenario and
   campaign swipe horizontally**; standalone: scenario only. Total number of
   tokens drawn in brackets.
2. **Selected player name** — title of the player whose tab is active.
3. **Per-type stats for the selected player** — small chart and/or numbers for
   Star, Tentacle, Other (count + %), with token symbols in the real token
   colours, and the player's total tokens in brackets.
4. **Big tokens** — the tap targets; a tap adds one draw of that type to the
   selected player.
5. **Undo** ("Annulla", secondary button) — removes the **last token overall**
   (whatever player), with a short message ("Annullato: tentacolo di Marco").
6. **Sequence** — draws of all players of the scenario, initial below, plus the
   number if the name ends with one, e.g. G3 (selected player's in yellow). Right-aligned, newest on the left,
   full width within the page margins; horizontally scrollable.
7. **Player tabs** — at the bottom; with 5–6 players, first 3 + "+X".

With player stats off, the scenario stats replace the player's, bigger, and
don't change with the tab. The top then shows only the campaign stats
(campaign) or nothing (standalone).

## Hamburger menu (token screen)

- Home
- Player stats on / off (default on)
- Change players (× / − / + and "Nuovo giocatore"; back returns to the menu)
- Restart scenario (Yes/No confirmation; deletes that scenario's draws)
- End scenario (→ campaign screen, or Home if standalone; can be continued)

## Lists

- **Continue**: last game large on top, then campaigns and standalone
  scenarios, most recent first.
- Viewing and deleting replayed scenarios: Later.

## Stats section (Later, reached from Home; navigation to be decided)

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
- Up to 6 player tabs with names up to 40 characters: tabs need a short form
  (first 3 + "+X" with 5–6 players).

## Open questions

- See PLAN.md §8.

## Later (not MVP, to decide)

- Detailed breakdown of "Other" tokens.
- History chart across scenarios.
- Merge / sync between two phones.
