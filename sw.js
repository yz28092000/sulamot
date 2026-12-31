/* סולמאות – service worker for the installed app (Android / Google Play).
   Same-site files: network first, with a saved copy for when there is no connection.
   Other sites (the server, fonts, voices) are never touched here. */
var CACHE = "slm-v1";
var CORE = ["./", "./index.html", "./config.js", "./three.min.js", "./film3d.js", "./room3d.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u;
  if (r.method !== "GET") return;
  try { u = new URL(r.url); } catch (x) { return; }
  if (u.origin !== self.location.origin) return;
  if (/\.mp4$/.test(u.pathname)) return; /* films are asked for in parts and are too big to keep */
  var nav = r.mode === "navigate";
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok && res.type === "basic") { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(nav ? "./index.html" : r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(nav ? "./index.html" : r).then(function (m) {
      return m || caches.match("./index.html").then(function (h) { return h || new Response("אין חיבור לאינטרנט. מנסים שוב כשהחיבור חוזר.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }); });
    });
  }));
});
