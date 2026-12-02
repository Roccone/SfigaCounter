// Token screen: the draws are the only data; after every change render() recomputes everything from them.
import { $, make, makeEditable } from "./dom.js";
import { go, back } from "./router.js";
import { MAX_TITLE } from "./screens.js";
import { findGame, findScenario, renameScenario, saveGame, playerStats, save, isSaved, onSave } from "./store.js";
import { TOKENS, tally, percent, initial } from "./stats.js";

const SYMBOL = { star: "tok-elder", tentacle: "tok-tentacle", other: "tok-other" };
const ITALIAN = { star: "stella", tentacle: "tentacolo", other: "altro" };
const TOAST_MS = 2500;
const LONG_TAB = 8, LONG_TITLE = 18;   // characters above which the name is written smaller

function makeToken(token) {
  const span = document.createElement("span");
  span.innerHTML = `<svg class="token" role="img" aria-label="${ITALIAN[token]}"><use href="#${SYMBOL[token]}"/></svg>`;
  return span.firstChild;
}

// Fill a stacked bar: one segment per token type drawn at least once
function fillBar(bar, counts) {
  bar.replaceChildren(...TOKENS.filter(t => counts[t] > 0).map(t => {
    const segment = make("i", t);
    segment.style.flexGrow = counts[t];
    return segment;
  }));
}

// Selected player per scenario, so it survives a visit to the menu
const selected = new Map();

export function tokenScreen(root, gameId, scenarioId) {
  const game = findGame(gameId);
  const scenario = findScenario(game, scenarioId);
  if (!scenario) return false;
  const isCampaign = game.type === "campaign";
  const findPlayer = id => game.players.find(p => p.id === id);
  const players = scenario.activePlayerIds.map(findPlayer);
  const remembered = selected.get(scenario.id);
  let selectedId = scenario.activePlayerIds.includes(remembered) ? remembered : players[0].id;
  const statsOn = playerStats();   // off: the scenario's stats take the player's place
  root.append($("token-template").content.cloneNode(true));

  // Listeners on the whole document must go away with the screen
  const listening = new AbortController();
  const { signal } = listening;

  // ---------- Built once ----------

  function buildHeader() {
    $("back").addEventListener("click", () => back());
    $("menu").addEventListener("click", () => go(`menu/${game.id}/${scenario.id}`));
    const name = makeEditable({
      className: "scenario-name", value: scenario.name, max: MAX_TITLE, label: "Nome dello scenario",
      onChange: text => renameScenario(game, scenario, text),
    });
    $("where").prepend(...(isCampaign ? [game.title] : []), name);
    $("save-state").addEventListener("click", () => { if (!isSaved()) save(); });   // tap to retry
  }

  // Cards to swipe. Each one knows how to get its own draws.
  const cards = [];
  if (statsOn) cards.push({ label: "Scenario", draws: () => scenario.draws });   // no graph is shown twice
  if (isCampaign) cards.push({ label: "Campagna", draws: () => game.scenarios.flatMap(s => s.draws) });

  function buildCards() {
    if (!cards.length) $("general").remove();
    for (const card of cards) {
      card.node = make("div", "card");
      $("cards").append(card.node);
    }
    if (cards.length < 2) return;   // nothing to swipe, no dots

    const box = $("cards");
    const step = () => cards[1].node.offsetLeft - cards[0].node.offsetLeft;
    cards.forEach((card, i) => {
      const dot = make("button");
      dot.type = "button";
      dot.ariaLabel = `Mostra ${card.label}`;
      dot.addEventListener("click", () => box.scrollTo({ left: i * step(), behavior: "smooth" }));
      $("dots").append(dot);
    });
    const updateDots = () => {
      const page = Math.round(box.scrollLeft / step());
      [...$("dots").children].forEach((dot, i) => { dot.ariaCurrent = String(i === page); });
    };
    box.addEventListener("scroll", updateDots, { passive: true });
    updateDots();
  }

  function renderSaveState() {
    const ok = isSaved();
    $("save-state").textContent = ok ? "Salvato" : "⚠ Non salvato";
    $("save-state").classList.toggle("failed", !ok);
  }

  // ---------- Player tabs ----------

  const MAX_TABS = 4;   // more players than this: first 3 tabs + "+X"
  const tabPlayers = players.length > MAX_TABS ? players.slice(0, 3) : players;
  const morePlayers = players.slice(tabPlayers.length);

  function makePlayerButton(player, className) {
    const button = make("button", className);
    button.type = "button";
    button.dataset.player = player.id;
    button.append(make("span", "", player.name));
    button.addEventListener("click", () => {
      selectedId = player.id;
      selected.set(scenario.id, player.id);
      showMore(false);
      render();
    });
    return button;
  }

  function buildTabs() {
    for (const player of tabPlayers) {
      $("tabs").append(makePlayerButton(player, player.name.length > LONG_TAB ? "tab long" : "tab"));
    }
    if (!morePlayers.length) return;

    const moreTab = make("button", "tab");
    moreTab.id = "more-tab";
    moreTab.type = "button";
    moreTab.ariaLabel = "Altri giocatori";
    moreTab.append(make("span", "", `+${morePlayers.length}`));
    moreTab.addEventListener("click", () => showMore($("more").hidden));

    const list = make("div", "more");
    list.id = "more";
    list.append(...morePlayers.map(p => makePlayerButton(p, "")));
    $("tabs").append(moreTab, list);
    showMore(false);

    // Close with a tap elsewhere or Esc
    document.addEventListener("click", e => { if (!$("tabs").contains(e.target)) showMore(false); }, { signal });
    document.addEventListener("keydown", e => { if (e.key === "Escape") showMore(false); }, { signal });
  }

  function showMore(open) {
    if (!morePlayers.length) return;
    $("more").hidden = !open;
    $("more-tab").ariaExpanded = String(open);
  }

  // ---------- Redrawn after every change ----------

  function renderCards() {
    for (const card of cards) {
      const counts = tally(card.draws());
      const mini = make("div", "mini");
      for (const t of TOKENS) {
        const item = make("span");
        item.append(makeToken(t), `${percent(counts[t], counts.total)}%`);
        mini.append(item);
      }
      const bar = make("div", "split");
      fillBar(bar, counts);
      card.node.replaceChildren(make("h2", "", `${card.label} (${counts.total})`), mini, bar);
    }
  }

  function renderPlayer() {
    const name = statsOn ? findPlayer(selectedId).name : "Scenario";
    const counts = tally(statsOn ? scenario.draws.filter(d => d.playerId === selectedId) : scenario.draws);
    $("player-name").textContent = name;
    $("player-name").classList.toggle("long", name.length > LONG_TITLE);
    $("player-total").textContent = `(${counts.total})`;
    fillBar($("player-bar"), counts);
    for (const counter of document.querySelectorAll(".counter")) {
      const t = counter.dataset.token;
      counter.querySelector(".pct").textContent = `${percent(counts[t], counts.total)}%`;
      counter.querySelector(".n").textContent = counts[t];
    }
  }

  function renderStrip() {
    // toReversed(): newest first, so it is the leftmost
    $("strip").replaceChildren(...scenario.draws.toReversed().map(d => {
      const item = make("div");
      item.append(makeToken(d.token), make("small", d.playerId === selectedId ? "me" : "", initial(findPlayer(d.playerId).name)));
      return item;
    }));
  }

  function renderTabs() {
    for (const button of document.querySelectorAll("[data-player]")) {
      button.ariaPressed = String(button.dataset.player === selectedId);
    }
    if (morePlayers.length) $("more-tab").ariaPressed = String(morePlayers.some(p => p.id === selectedId));
  }

  function render() {
    renderCards();
    renderPlayer();
    renderStrip();
    renderTabs();
    $("undo").disabled = scenario.draws.length === 0;
  }

  // ---------- Actions ----------

  function addDraw(token) {
    scenario.draws.push({ playerId: selectedId, token, at: new Date().toISOString() });
    scenario.endedAt = null;   // an ended scenario goes on
    saveGame(game);
    hideToast();   // the old message is no longer about the last token
    render();
    $("strip").scrollLeft = 0;   // show the newest
  }

  function undo() {
    const removed = scenario.draws.pop();   // last token overall, whoever drew it
    if (!removed) return;
    saveGame(game);
    render();
    $("strip").scrollLeft = 0;
    showToast(`Annullato: ${ITALIAN[removed.token]} di ${findPlayer(removed.playerId).name}`);
  }

  let toastTimer;
  function showToast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);   // a new undo restarts the countdown
    toastTimer = setTimeout(hideToast, TOAST_MS);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    $("toast").classList.remove("show");
  }

  // ---------- Start ----------

  $("player").classList.toggle("scenario-stats", !statsOn);
  buildHeader();
  buildCards();
  buildTabs();
  for (const counter of document.querySelectorAll(".counter")) {
    counter.querySelector(".tap").addEventListener("click", () => addDraw(counter.dataset.token));
  }
  $("undo").addEventListener("click", undo);
  renderSaveState();
  const stopListening = onSave(renderSaveState);
  render();

  return {
    guardSteps: 1,   // warn before leaving if the last save failed
    leave() {
      clearTimeout(toastTimer);
      stopListening();
      listening.abort();
    },
  };
}
