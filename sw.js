// Service worker: keeps a copy of the app on the phone, so it opens without signal.
// The app always starts from the copy; after it has loaded, the copy is compared with the server and, if
// anything changed, replaced as a whole. The next start uses the new one: no version number to bump.
// Games are in localStorage, which a service worker cannot even reach.

// Every file the app needs. A new file must be added here, or it won't work offline.
const FILES = [
  "./", "index.html", "manifest.json",
  "css/fonts.css", "css/screens.css", "css/theme.css", "css/token-screen.css",
  "js/app.js", "js/dom.js", "js/menu.js", "js/offline.js", "js/router.js", "js/screens.js",
  "js/stats.js", "js/store.js", "js/token-screen.js", "js/tokens.js",
  "assets/tokens.svg", "assets/backdrop.jpg",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/maskable-512.png",
  "assets/fonts/Alegreya-Bold.ttf", "assets/fonts/Alegreya-Italic.ttf", "assets/fonts/Alegreya-Medium.ttf",
  "assets/fonts/Alegreya-Regular.ttf", "assets/fonts/Arkhamic.ttf", "assets/fonts/Teutonic.ttf",
];
const PREFIX = "sfiga-counter-";   // other sites on the same github.io address have caches too: touch only ours

const ourCaches = async () => (await caches.keys()).filter(name => name.startsWith(PREFIX));
const findCopy = request => caches.match(request, { ignoreSearch: true, ignoreVary: true });

async function sameBytes(a, b) {
  const [x, y] = (await Promise.all([a.arrayBuffer(), b.arrayBuffer()])).map(buffer => new Uint8Array(buffer));
  return x.length === y.length && x.every((byte, i) => byte === y[i]);
}

// Download everything; if something differs from the copy, store a new copy and drop the old one.
// Any error (no signal, file missing) stops here and the old copy stays as it was.
async function refresh() {
  const responses = await Promise.all(FILES.map(async file => {
    // "no-cache": ask the server every time. Unchanged files are answered with a short "304 Not Modified".
    const response = await fetch(file, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${file}: ${response.status}`);
    return response;
  }));
  const same = await Promise.all(FILES.map(async (file, i) => {
    const copy = await findCopy(file);
    return Boolean(copy) && sameBytes(copy, responses[i].clone());
  }));
  if (same.every(Boolean)) return;

  const old = await ourCaches();
  const cache = await caches.open(PREFIX + Date.now());
  await Promise.all(FILES.map((file, i) => cache.put(file, responses[i])));
  // Files are looked up in the oldest cache first, so the new copy takes over only now.
  // Newest first: a copy left half written by a crash goes away before the complete one.
  for (const name of old.reverse()) await caches.delete(name);

  if (old.length === 0) return;   // first install: not an update
  for (const page of await self.clients.matchAll({ includeUncontrolled: true })) page.postMessage("updated");
}

// The lock keeps two refreshes (e.g. old and new service worker) from deleting each other's copy
const refreshAlone = () => navigator.locks.request("sfiga-counter-refresh", refresh);

self.addEventListener("install", e => {
  self.skipWaiting();   // a new sw.js takes over straight away
  e.waitUntil(refreshAlone());
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// js/offline.js asks for a check when the app has loaded or comes back to the front
self.addEventListener("message", e => {
  if (e.data === "check") e.waitUntil(refreshAlone().catch(() => { /* offline: try again next time */ }));
});

// Answer from the copy; anything else (e.g. docs/) goes to the network
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(findCopy(e.request).then(copy => copy ?? fetch(e.request)));
});
