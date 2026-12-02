// Every screen except the token one. Each function fills `root` (see router.js).
import { $, make, makeButton, makeEditable } from "./dom.js";
import { go, back, openFromHome } from "./router.js";
import * as store from "./store.js";

const MAX_PLAYERS = 6, MAX_NAME = 40;
export const MAX_TITLE = 60;

// The game being created. Kept for this session only (so a reload on the token screen can still
// go back here): no game is saved before the last step.
const DRAFT_KEY = "sfiga-counter-draft";
let draft = null;
try {
  draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
  if (draft) draft.standaloneIds ??= [];   // draft kept by an older version
} catch { /* start without a draft */ }
function keepDraft() {
  try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* still in memory */ }
}
const newDraft = () => ({
  count: 2,
  names: ["René", "Marco", "Giocatore 3", "Giocatore 4", "Giocatore 5", "Giocatore 6"],
  standaloneIds: [],   // standalones started from this draft, to go back to the latest
});
const draftNames = () => draft.names.slice(0, draft.count);

// Page with the back arrow and a title
function makePage(root, heading) {
  const page = make("main", "page");
  const bar = make("header", "topbar");
  const arrow = makeButton("", "", back);
  arrow.ariaLabel = "Indietro";
  arrow.innerHTML = `<svg viewBox="0 0 24 24"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>`;
  bar.append(arrow);
  page.append(bar);
  if (heading) page.append(make("h1", "", heading));
  root.append(page);
  return page;
}

export function home(root) {
  store.dropEmptyStandalones();
  root.append($("home-template").content.cloneNode(true));
  $("new-game").addEventListener("click", () => { draft = newDraft(); keepDraft(); go("giocatori"); });
  $("continue").addEventListener("click", () => go("continua"));
  $("continue").disabled = store.data.games.length === 0;
}

// ---------- New game ----------

export function players(root) {
  if (!draft) return false;
  const page = makePage(root, "Giocatori");
  const minus = makeButton("step", "−", () => change(-1));
  const number = make("output", "number");
  const plus = makeButton("step", "+", () => change(1));
  minus.ariaLabel = "Un giocatore in meno";
  plus.ariaLabel = "Un giocatore in più";
  const stepper = make("div", "stepper");
  stepper.append(minus, number, plus);
  const list = make("div", "list");
  page.append(stepper, list, makeButton("btn-gold", "Continua", () => go("tipo")));

  function change(step) {
    draft.count += step;
    keepDraft();
    render();
  }
  function render() {
    number.textContent = draft.count;
    minus.disabled = draft.count === 1;
    plus.disabled = draft.count === MAX_PLAYERS;
    list.replaceChildren(...draftNames().map((name, i) => makeEditable({
      className: "pill", value: name, max: MAX_NAME, label: `Giocatore ${i + 1}`,
      onChange: text => { draft.names[i] = text; keepDraft(); },
    })));
  }
  render();
}

export function type(root) {
  if (!draft) return false;
  store.dropEmptyStandalones();   // came back from a standalone without drawing
  const page = makePage(root, "Tipo di partita");
  const list = make("div", "list");
  list.append(
    makeButton("btn-gold", "Campagna", () => go("titolo")),
    makeButton("btn-primary", "Standalone", e => {
      e.currentTarget.disabled = true;   // double tap
      const game = store.createGame("standalone", store.nextTitle("standalone"), draftNames());
      draft.standaloneIds.push(game.id);
      keepDraft();
      go(`token/${game.id}/${game.scenarios[0].id}`);
    }),
  );
  page.append(list);

  // Came back from a standalone with tokens drawn: a link to return to it
  // (empty ones are already gone, see above)
  const started = draft.standaloneIds.map(store.findGame).findLast(game => game);
  if (started) {
    const link = makeButton("text-link", "Continua", () => go(`token/${started.id}/${started.scenarios[0].id}`));
    link.ariaLabel = `Continua ${started.title}`;
    link.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`);
    page.append(link);
  }
}

export function title(root) {
  if (!draft) return false;
  const page = makePage(root, "Nuova campagna");
  const defaultTitle = store.nextTitle("campaign");
  let created = false;
  const input = make("input", "title-input");
  input.value = defaultTitle;
  input.maxLength = MAX_TITLE;
  input.ariaLabel = "Titolo della campagna";
  input.autocomplete = "off";
  input.enterKeyHint = "done";
  input.addEventListener("keydown", e => { if (e.key === "Enter") input.blur(); });
  const typed = () => input.value.trim() || defaultTitle;

  page.append(input, makeButton("btn-gold", "Crea campagna", () => {
    if (created) return;   // double tap
    created = true;
    const game = store.createGame("campaign", typed(), draftNames());
    const scenario = store.addScenario(game);
    openFromHome(`campagna/${game.id}`, `token/${game.id}/${scenario.id}`);
  }));

  // Back after changing the title: the campaign is kept, without scenarios
  return { leave() { if (!created && typed() !== defaultTitle) store.createGame("campaign", typed(), draftNames()); } };
}

// ---------- Saved games ----------

const drawn = n => `${n} token`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function campaign(root, gameId) {
  const game = store.findGame(gameId);
  if (game?.type !== "campaign") return false;
  const page = makePage(root);
  page.append(
    makeEditable({
      className: "heading", value: game.title, max: MAX_TITLE, label: "Titolo della campagna",
      onChange: text => { game.title = text; store.saveGame(game); },
    }),
    makeButton("btn-primary", "Nuovo scenario", () => {
      const scenario = store.addScenario(game);
      go(`token/${game.id}/${scenario.id}`);
    }),
  );
  const list = make("div", "list");
  for (const scenario of game.scenarios.toReversed()) {   // latest first
    const row = make("div", "row-card");
    const open = makeButton("open", drawn(scenario.draws.length), () => go(`token/${game.id}/${scenario.id}`));
    open.ariaLabel = `Apri ${scenario.name}`;
    row.append(makeEditable({
      className: "row-name", value: scenario.name, max: MAX_TITLE, label: "Nome dello scenario",
      onChange: text => { store.renameScenario(game, scenario, text); open.ariaLabel = `Apri ${text}`; },
    }), open);
    list.append(row);
  }
  page.append(list);
}

export function continueGame(root) {
  store.dropEmptyStandalones();
  const games = store.recentGames();
  if (!games.length) return false;
  const page = makePage(root, "Continua");
  const list = make("div", "list");
  games.forEach((game, i) => {
    const isCampaign = game.type === "campaign";
    const total = game.scenarios.reduce((sum, s) => sum + s.draws.length, 0);
    const card = makeButton(i === 0 ? "game-card latest btn-gold" : "game-card", "", () => {
      if (isCampaign) go(`campagna/${game.id}`);
      else go(`token/${game.id}/${game.scenarios[0].id}`);
    });
    const kind = isCampaign ? `Campagna · ${plural(game.scenarios.length, "scenario", "scenari")}` : "Standalone";
    if (i === 0) card.append(make("small", "label", "Ultima partita"));
    card.append(make("b", "", game.title), make("small", "", `${kind} · ${drawn(total)}`));
    list.append(card);
  });
  page.append(list);
}
