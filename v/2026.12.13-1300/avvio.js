/* Avvio della web app e funzionamento senza rete (service worker). */
"use strict";
start();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
