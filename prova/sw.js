/* Consiglio d'Istituto — rende la web app apribile anche senza rete.
   I dati non passano di qui: vanno a Supabase e restano nel telefono. */
const CACHE = "cdi-prova-2026.12.13-1555";
const FILES = ["./", "index.html", "style.css", "cdi.css", "scuola.css", "config.js", "dati.js", "app.js", "avvio.js", "logo.png", "qr-app.png",
  "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;   // Supabase: sempre in rete
  // prima la rete (versione aggiornata), senza rete la copia salvata; si salvano solo le risposte buone
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }
      return caches.match(e.request).then(c => c || r);
    })
    .catch(() => caches.match(e.request).then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
