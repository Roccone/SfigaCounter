// Entry point: the list of screens and the first one.
import { start } from "./router.js";
import { loadTokens } from "./tokens.js";
import { startOffline } from "./offline.js";
import { home, players, type, title, campaign, continueGame } from "./screens.js";
import { tokenScreen } from "./token-screen.js";
import { menu, changePlayers } from "./menu.js";

start({ home, giocatori: players, tipo: type, titolo: title, campagna: campaign, continua: continueGame, token: tokenScreen, menu, cambia: changePlayers });
loadTokens();
startOffline();
