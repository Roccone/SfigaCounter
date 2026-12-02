// All the saved data: one JSON object in localStorage, in the shape of PLAN.md §3.
// Screens change `data` through these functions (or directly, for draws) and then call save().
const KEY = "sfiga-counter";

export const data = load();
let saved = true;                 // did the last save work?
const listeners = new Set();      // called after every save attempt, with true / false

function load() {
  let text = null;
  try {
    text = localStorage.getItem(KEY);
    const read = JSON.parse(text);
    if (Array.isArray(read?.games)) return read;
    if (text) throw new Error("Unexpected data shape");
  } catch {
    // Unreadable data: keep a copy, because the next save overwrites the original
    try { if (text) localStorage.setItem(`${KEY}-broken-${Date.now()}`, text); } catch { /* storage not available */ }
  }
  return { version: 1, games: [] };
}

// Write everything, then read it back: "saved" means it really is there.
export function save() {
  const text = JSON.stringify(data);
  try {
    localStorage.setItem(KEY, text);
    saved = localStorage.getItem(KEY) === text;
  } catch {
    saved = false;                // storage full or blocked
  }
  for (const listener of listeners) listener(saved);
  return saved;
}

export const isSaved = () => saved;

// Returns the function that stops listening
export function onSave(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Same app open in another tab: reload, so this tab can't overwrite newer data with old data
window.addEventListener("storage", e => { if (e.key === KEY && saved) location.reload(); });

// ---------- Find ----------

export const findGame = id => data.games.find(g => g.id === id);
export const findScenario = (game, id) => game?.scenarios.find(s => s.id === id);

// Most recently played first
export const recentGames = () => data.games.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));

// ---------- Create and change ----------

const newId = prefix => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const now = () => new Date().toISOString();

export function nextTitle(type) {
  const count = data.games.filter(g => g.type === type).length;
  return `${type === "campaign" ? "Campagna" : "Standalone"} ${count + 1}`;
}

// Campaigns start without scenarios; a standalone gets its only one here.
export function createGame(type, title, playerNames) {
  const game = {
    id: newId("g"), type, title,
    players: playerNames.map((name, i) => ({ id: `p_${i + 1}`, name })),
    createdAt: now(), updatedAt: now(), scenarios: [],
  };
  data.games.push(game);
  if (type === "standalone") addScenario(game, title);
  else save();
  return game;
}

// A new scenario starts with the players of the latest one
export function addScenario(game, name = `Scenario ${game.scenarios.length + 1}`) {
  const latest = game.scenarios.at(-1);
  const scenario = {
    id: newId("s"), name,
    activePlayerIds: latest ? [...latest.activePlayerIds] : game.players.map(p => p.id),
    endedAt: null, draws: [],
  };
  game.scenarios.push(scenario);
  saveGame(game);
  return scenario;
}

export function saveGame(game) {
  game.updatedAt = now();
  return save();
}

export function renameScenario(game, scenario, name) {
  scenario.name = name;
  if (game.type === "standalone") game.title = name;   // a standalone has one name only
  saveGame(game);
}

// A standalone left with no tokens drawn is not kept
export function dropEmptyStandalones() {
  const kept = data.games.filter(g => g.type !== "standalone" || g.scenarios.some(s => s.draws.length));
  if (kept.length === data.games.length) return;
  data.games = kept;
  save();
}
