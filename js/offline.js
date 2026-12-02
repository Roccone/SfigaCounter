// Installs the service worker (sw.js): offline use and updates.
// On localhost it stays off, so edits show at once; open http://localhost:8918/?sw to test it.
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

async function install() {
  const registration = await navigator.serviceWorker.register("sw.js");
  // Compare with the server only now that the page has loaded, so one page never mixes old and new files
  const check = () => {
    registration.update().catch(() => { /* offline */ });   // is there a new sw.js?
    registration.active?.postMessage("check");              // are there new files?
  };
  check();
  // An installed app can stay open in the background for days
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
}

export function startOffline() {
  if (!("serviceWorker" in navigator)) return;
  if (isLocal && !location.search.includes("sw")) return;
  // New copy ready: css/screens.css then shows "Aggiorna" on Home
  navigator.serviceWorker.addEventListener("message", e => {
    if (e.data === "updated") document.body.classList.add("update-ready");
  });
  const start = () => install().catch(() => { /* not available: the app works online as before */ });
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
}
