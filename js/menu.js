// Menu of the token screen and "Cambia giocatori". The menu is a step of its own in the history,
// so back closes it, and back from "Cambia giocatori" returns to it.
import { make, makeButton, askYesNo } from "./dom.js";
import { go, back, goHome } from "./router.js";
import { makePage, makePlayerEditor, MAX_PLAYERS } from "./screens.js";
import * as store from "./store.js";

export function menu(root, gameId, scenarioId) {
  const game = store.findGame(gameId);
  const scenario = store.findScenario(game, scenarioId);
  if (!scenario) return false;
  const page = makePage(root, "Menu");

  const stats = makeButton("btn-primary switch", "Statistiche giocatore", () => {
    store.setPlayerStats(!store.playerStats());
    showStats();
  });
  stats.setAttribute("role", "switch");
  const showStats = () => { stats.ariaChecked = String(store.playerStats()); };
  showStats();

  const main = make("div", "list");
  main.append(
    makeButton("btn-primary", "Home", goHome),
    stats,
    makeButton("btn-primary", "Cambia giocatori", () => go(`cambia/${game.id}/${scenario.id}`)),
  );

  // Last and apart: they close or empty the scenario
  const restart = makeButton("btn-primary", "Ricomincia scenario", async () => {
    const question = `Ricominciare "${scenario.name}"? I token pescati in questo scenario vengono cancellati.`;
    if (!await askYesNo(question, "Sì", "No")) return;
    store.restartScenario(game, scenario);
    back();
  });
  restart.disabled = scenario.draws.length === 0;
  const end = makeButton("btn-gold", "Fine scenario", () => {
    store.endScenario(game, scenario);
    if (game.type === "campaign") back(2);   // menu > token > campaign page
    else goHome();
  });
  const last = make("div", "list menu-last");
  last.append(restart, end);

  page.append(main, last);
  return { guardSteps: 2 };   // one step back is the token screen: nothing is lost
}

export function changePlayers(root, gameId, scenarioId) {
  const game = store.findGame(gameId);
  const scenario = store.findScenario(game, scenarioId);
  if (!scenario) return false;
  const page = makePage(root, "Cambia giocatori");
  const removed = [];   // ids taken out here, latest last

  const isPlaying = player => scenario.activePlayerIds.includes(player.id);
  const takeOut = id => { removed.push(id); store.setPlaying(game, scenario, id, false); };
  // Out of this scenario: the latest removed, otherwise anyone else of the campaign
  const toBringBack = () => removed.at(-1) ?? game.players.find(p => !isPlaying(p))?.id;

  const editor = makePlayerEditor({
    list: () => game.players.filter(isPlaying).map(player => ({
      name: player.name,
      rename: text => { player.name = text; store.saveGame(game); },
      remove: () => { takeOut(player.id); showNewPlayer(); },
    })),
    add() {
      const id = toBringBack();
      if (id) { removed.pop(); store.setPlaying(game, scenario, id, true); }
      else store.addPlayer(game, scenario);
      showNewPlayer();
    },
    removeLast() { takeOut(scenario.activePlayerIds.at(-1)); showNewPlayer(); },
  });

  // "+" brings back who was removed. Someone new needs a button of their own: renaming
  // a returning player would give them that player's draws.
  const newPlayer = makeButton("btn-secondary", "Nuovo giocatore", () => {
    store.addPlayer(game, scenario);
    editor.render();
    showNewPlayer();
  });
  function showNewPlayer() {
    newPlayer.hidden = !toBringBack() || scenario.activePlayerIds.length >= MAX_PLAYERS;
  }
  showNewPlayer();
  page.append(...editor.nodes, newPlayer);
}
