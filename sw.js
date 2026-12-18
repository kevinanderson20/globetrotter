// Globetrotter offline support: keeps a copy of every tab (World, USA, Earth, Math, Games, Elements, Chess, Cars) on the device.
// Pages open instantly from the saved copy, and a fresh copy is fetched in the background for next time.
// The app checks version.json and offers "tap to update" when a newer version is online.
const CACHE = "globetrotter-v39";
// The offline Bible, the study notes and the chess engine live in their own cache, so app updates don't make you download them again.
const DATA = "globetrotter-data-v1";
const isData = url => /\/verses\/(bible|data)\//.test(url.pathname) || /\/chess\/(engine|data)\//.test(url.pathname) || /\/cars\/(img|3d\/vendor)\//.test(url.pathname);
const CORE = ["./", "./usa/", "./earth/", "./math/", "./games/", "./elements/", "./chess/", "./cars/", "./verses/", "./games/geo.json?v=2", "./games/flags.json?v=1", "./games/states.json?v=1", "./games/cities.json?v=1", "./earth/earth-day.jpg", "./map-hi.json", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./cars/3d/truck.html", "./cars/3d/truck.js", "./cars/3d/engine.html", "./cars/3d/engine.js", "./cars/3d/brakes.html", "./cars/3d/brakes.js", "./cars/3d/drivetrain.html", "./cars/3d/drivetrain.js", "./cars/3d/suspension.html", "./cars/3d/suspension.js", "./cars/3d/cooling.html", "./cars/3d/cooling.js", "./cars/3d/electrical.html", "./cars/3d/electrical.js", "./cars/3d/rig.js", "./cars/3d/rig.css", "./cars/3d/parts.js"];
// The 3D library for the Cars animations (big, never changes) goes in the data cache once.
const VENDOR = ["./cars/3d/vendor/three.min.js", "./cars/3d/vendor/OrbitControls.js", "./cars/3d/vendor/RoundedBoxGeometry.js", "./cars/3d/vendor/RoomEnvironment.js", "./cars/3d/vendor/RGBELoader.js", "./cars/3d/vendor/SimplexNoise.js", "./cars/3d/vendor/CopyShader.js", "./cars/3d/vendor/SSAOShader.js", "./cars/3d/vendor/FXAAShader.js", "./cars/3d/vendor/GammaCorrectionShader.js", "./cars/3d/vendor/EffectComposer.js", "./cars/3d/vendor/ShaderPass.js", "./cars/3d/vendor/SSAOPass.js", "./cars/3d/vendor/warehouse.hdr"];

self.addEventListener("install", e => {
  e.waitUntil(Promise.all([caches.open(CACHE).then(c => c.addAll(CORE)), caches.open(DATA).then(async c => { for (const u of VENDOR) if (!(await c.match(u))) await c.add(u); })]).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k !== DATA) await caches.delete(k);
    await self.clients.claim();
    for (const c of await self.clients.matchAll()) c.postMessage("cached");
  })());
});

// "/globetrotter/usa/index.html" and "/globetrotter/usa/" are the same page
function pageKey(u) { const url = new URL(u); url.search = ""; url.hash = ""; url.pathname = url.pathname.replace(/index\.html$/, ""); return url.href; }

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.endsWith("/version.json") || url.searchParams.has("fresh")) return;   // always straight from the network

  // Pages: serve the saved copy right away, refresh it in the background.
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE), key = pageKey(req.url);
      const hit = await cache.match(key);
      const net = fetch(req, {cache: "no-store"}).then(res => { if (res.ok) cache.put(key, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      try { return await net; }
      catch (err) { return (await cache.match(new URL("./", self.registration.scope).href)) || Response.error(); }
    })());
    return;
  }

  // Bible text and study notes: from the device once saved (they don't change), the network only the first time.
  if (url.origin === self.location.origin && isData(url)) {
    e.respondWith((async () => {
      const cache = await caches.open(DATA);
      const hit = await cache.match(req);   // file names carry ?v=, so a rebuilt file is fetched fresh
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) await cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  // Everything else (fonts, the detailed map, icons): saved copy first, refreshed in the background.
  if (url.origin === self.location.origin || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })());
  }
});
