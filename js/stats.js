// Pure functions on draws: no page, no storage. A draw is { playerId, token, at }.
export const TOKENS = ["star", "tentacle", "other"];

// Count the draws: { star, tentacle, other, total }
export function tally(draws) {
  const counts = { star: 0, tentacle: 0, other: 0, total: draws.length };
  for (const draw of draws) counts[draw.token]++;
  return counts;
}

// Rounded percentage (0 when nothing has been drawn yet)
export function percent(n, total) {
  return total ? Math.round((n * 100) / total) : 0;
}

// Label under a token in Sequenza: the initial, plus the number in names like
// "Giocatore 3" (G3), otherwise four players would all be "G".
export function initial(name) {
  const number = name.match(/\d+$/)?.[0] ?? "";
  return [...name][0].toUpperCase() + number;
}
