// Navigation inside the single page. The browser history always mirrors the path from Home
// (e.g. Home > Continua > Campagna > Token), so the back arrow and Android's back do the same thing.
// Each history entry stores its depth: Home is 0.
import { askYesNo } from "./dom.js";
import { isSaved } from "./store.js";

let screens = {};
let current = null;      // { depth, leave, guardSteps }
let skipGuard = false;   // the user already chose to leave

// "#/token/g_1/s_2" → screens.token(root, "g_1", "s_2").
// A screen may return { leave, guardSteps }: leave() runs when it closes; guardSteps = going back this
// many steps or more means leaving the game, so warn if not saved (token screen 1, its menu 2).
// A screen that can't be shown (unknown id, lost draft) returns false: back to Home.
function show() {
  const [name, ...args] = location.hash.split("/").slice(1);
  const depth = history.state?.depth ?? 0;
  const root = document.getElementById("app");
  root.replaceChildren();
  const result = depth > 0 && screens[name] ? screens[name](root, ...args) : false;
  if (result === false) {
    root.replaceChildren();
    history.replaceState({ depth: 0 }, "", "#/");
    current = { depth: 0 };
    screens.home(root);
  } else {
    current = { depth, ...result };
  }
  window.scrollTo(0, 0);
}

function closeCurrent() {
  document.activeElement?.blur();   // a name being edited is kept
  current?.leave?.();
  current = null;
}

export function go(path) {
  const depth = current.depth + 1;
  closeCurrent();
  history.pushState({ depth }, "", `#/${path}`);
  show();
}

export const back = (steps = 1) => history.go(-steps);
export const goHome = () => back(current.depth);

// Forget the steps in between: the history becomes Home > path > path…
let pendingPaths = null;
export function openFromHome(...paths) {
  if (pendingPaths) return;   // double tap
  if (current.depth === 0) return pushAll(paths);
  pendingPaths = paths;
  history.go(-current.depth);   // asynchronous: onPopState goes on from here
}

function pushAll(paths) {
  closeCurrent();
  paths.forEach((path, i) => history.pushState({ depth: i + 1 }, "", `#/${path}`));
  show();
}

async function onPopState() {
  if (pendingPaths) {
    const paths = pendingPaths;
    pendingPaths = null;
    return pushAll(paths);
  }
  const depth = history.state?.depth ?? 0;
  const steps = current.depth - depth;   // how far back
  if (current.guardSteps && steps === 0) return;   // came back, see below
  if (steps >= current.guardSteps && !isSaved() && !skipGuard) {
    history.go(steps);          // stay here while asking
    if (document.querySelector("dialog.ask")) return;
    const leave = await askYesNo("Gli ultimi token non sono stati salvati. Se chiudi l'app vanno persi. Uscire lo stesso?", "Esci", "Resta");
    if (!leave) return;
    skipGuard = true;
    history.go(-steps);
    return;
  }
  skipGuard = false;
  closeCurrent();
  show();
}

export function start(allScreens) {
  screens = allScreens;
  window.addEventListener("popstate", onPopState);
  window.addEventListener("beforeunload", e => { if (!isSaved()) e.preventDefault(); });
  show();
}
