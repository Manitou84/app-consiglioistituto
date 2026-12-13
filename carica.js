/* Consiglio d'Istituto — sceglie quale versione dell'app caricare.
   Versione di tutti: quella rilasciata dall'amministratore (tabella «rilasci» su Supabase).
   Versione di prova: sempre l'ultima pubblicata, solo per i test dell'amministratore. */
"use strict";
(function () {
  const C = window.CONFIG, PROVA = C.canale === "prova", BASE = PROVA ? "../v/" : "v/", OK = /^\d{4}\.\d{2}\.\d{2}-\d{4}$/;
  let fatto = false;
  function carica(ver) {
    if (fatto) return; fatto = true;
    window.CDI_VER = ver;   // l'app la confronta con l'ultima uscita per proporre l'aggiornamento
    const b = BASE + ver + "/";
    for (const f of ["style.css", "cdi.css", "scuola.css"]) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = b + f; document.head.appendChild(l); }
    const js = ["dati.js", "app.js", "avvio.js"];
    (function next(i) {
      if (i >= js.length) return;
      const s = document.createElement("script"); s.src = b + js[i];
      s.onload = () => next(i + 1);
      s.onerror = () => {   // versione non trovata (o senza rete e mai scaricata): si riparte da quella di base
        if (ver !== C.version) { try { localStorage.removeItem("cdi-ver"); } catch (e) { } location.reload(); }
        else document.getElementById("app").innerHTML = '<p class="boot">Non riesco ad aprire l’app: controlla la connessione e riprova.</p>';
      };
      document.body.appendChild(s);
    })(0);
  }
  if (PROVA) return carica(C.version);
  let memo = C.version; try { const m = localStorage.getItem("cdi-ver"); if (OK.test(m || "")) memo = m; } catch (e) { }
  const stop = setTimeout(() => carica(memo), 2500);   // rete lenta: si apre l'ultima versione già usata
  fetch(C.supabaseUrl + "/rest/v1/rilasci?select=versione&order=id.desc&limit=1", { headers: { apikey: C.supabaseKey }, cache: "no-store" })
    .then(r => r.ok ? r.json() : [])
    .then(r => { const v = r && r[0] && r[0].versione; if (OK.test(v || "")) { try { localStorage.setItem("cdi-ver", v); } catch (e) { } clearTimeout(stop); carica(v); } else { clearTimeout(stop); carica(memo); } })
    .catch(() => { clearTimeout(stop); carica(memo); });
})();
