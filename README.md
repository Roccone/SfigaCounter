# Arkham Sfiga Counter

If you play Arkham Horror: The Card Game and feel the auto-fail token comes out far more often than it
"should", this app lets you keep count and see whether lady fortune is at least fair.

A small phone web app: every time a player draws a chaos token, one tap records it as **Elder Sign**,
**Auto-fail** or **Other**. It shows counts and percentages per player, per scenario and per campaign.
UI in Italian.

**Status:** in development — phase 2 (setup). See [PLAN.md](PLAN.md) for the plan and
[docs/style-preview.html](docs/style-preview.html) for the visual style.

## Run locally

```bash
python3 -m http.server 8918
```

Then open <http://localhost:8918>.

## Credits

- Chaos token shapes (`assets/tokens.json` paths) and the Arkhamic, Teutonic and Alegreya fonts come from
  [ArkhamCards](https://github.com/zzorba/ArkhamCards) (zzorba). Alegreya is under the SIL Open Font License.
- Arkham Horror: The Card Game and its symbols are © Fantasy Flight Games. This is an unofficial fan tool,
  not affiliated with or endorsed by Fantasy Flight Games.
