// Entry point: the list of screens and the first one.
import { start } from "./router.js";
import { loadTokens } from "./tokens.js";
import { home, players, type, title, campaign, continueGame } from "./screens.js";
import { tokenScreen } from "./token-screen.js";

start({ home, giocatori: players, tipo: type, titolo: title, campagna: campaign, continua: continueGame, token: tokenScreen });
loadTokens();
