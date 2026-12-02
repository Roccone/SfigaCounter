// Fake game for phase 3, in the data shape of PLAN.md §3. Phase 4 replaces it with saved games.
// Try the variants with the address: token.html?players=6&type=standalone&draws=0
const NAMES = ["René", "Marco", "Giocatore 3", "Giocatore 4", "Giocatore 5", "Giocatore 6"];

// "ootos" → draws, dealt to the players (the starting player shifts every round)
function makeDraws(letters, players) {
  const token = { s: "star", t: "tentacle", o: "other" };
  return [...letters].map((letter, i) => ({
    playerId: players[(i + Math.floor(i / players.length)) % players.length].id,
    token: token[letter],
    at: new Date(2026, 11, 1, 21, i).toISOString(),
  }));
}

export function makeFakeGame(search) {
  const params = new URLSearchParams(search);
  const count = Math.min(6, Math.max(1, parseInt(params.get("players"), 10) || 2));
  const type = params.get("type") === "standalone" ? "standalone" : "campaign";

  const players = NAMES.slice(0, count).map((name, i) => ({ id: `p_${i + 1}`, name }));
  const activePlayerIds = players.map(p => p.id);
  const letters = "ootosoootoosootoooootooooo";
  const drawn = params.has("draws") ? letters.slice(0, parseInt(params.get("draws"), 10) || 0) : letters;

  const scenario = (n, text) => ({
    id: `s_${n}`, name: `Scenario ${n}`, activePlayerIds, endedAt: null, draws: makeDraws(text, players),
  });

  return {
    id: "g_1", type, players,
    title: type === "campaign" ? "Il Ciclo di Dunwich" : "Scenario singolo",
    // The last scenario is the one being played
    scenarios: type === "campaign" ? [scenario(1, "ootoooosoootoootooootoooto"), scenario(2, drawn)] : [scenario(1, drawn)],
  };
}
