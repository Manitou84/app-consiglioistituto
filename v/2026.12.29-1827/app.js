/* ==========================================================================
   Consiglio d'Istituto — interfaccia del programma per Mac
   Stessa grafica di Finanze di Famiglia (temi Casa/Classico, colori Notte/Salvia/Vivace,
   menu a dock in basso). Parla con Python (api.py) tramite pywebview.
   ========================================================================== */
"use strict";

const APP_TITLE = "Consiglio d’Istituto";
// combinazioni di colori: la scelta vale per la persona su questo dispositivo
const TEMI = [
  { id: "lavagna", n: "Lavagna", d: "verde e girasole", side: "#1F4D3F", on: "#F2A922", bg: "#FBF6EC", acc: "#C9441F" },
  { id: "mare", n: "Mare", d: "blu notte e acqua", side: "#173F5F", on: "#5CC8D7", bg: "#F3F7FB", acc: "#1E5A82" },
  { id: "lavanda", n: "Lavanda", d: "viola e rosa", side: "#3E2F63", on: "#F4A8C0", bg: "#F8F5FB", acc: "#5B4391" },
  { id: "terracotta", n: "Terracotta", d: "mattone e albicocca", side: "#7A3420", on: "#F6C26B", bg: "#FBF4EE", acc: "#9C4426" },
  { id: "grafite", n: "Grafite", d: "grigio e lime", side: "#2A2F36", on: "#A8E063", bg: "#F5F6F7", acc: "#3B4652" },
];
function applyTema(id) {
  const t = TEMI.find(x => x.id === id) ? id : "lavagna";
  if (t === "lavagna") delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = t;
  try { localStorage.setItem("cdi-tema", t); } catch (e) { }
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = TEMI.find(x => x.id === t).side;
  return t;
}
try { applyTema(localStorage.getItem("cdi-tema") || "lavagna"); } catch (e) { }
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const MESI_BREVI = MESI.map(m => m.slice(0, 3));
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const GG = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
const TIPO_LABEL = { attivita: "Attività", riunione: "Riunione", scadenza: "Scadenza" };
const STATO_LABEL = { da_fare: "Da fare", fatto: "Fatto" };
const STATO_BADGE = { da_fare: "muted", fatto: "ok" };
const statoDi = a => a.stato === "fatto" ? "fatto" : "da_fare";   // «in corso» non c'è più: i dati vecchi valgono «da fare»
const ROOM_COLORS = ["#2457C5", "#C2570C", "#1E7A46", "#7A4FB8", "#B4235A", "#0E7C86", "#8A6D0B", "#5C6470"];
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

const SEC_ICONS = {
  condividi: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/>',
  puntini: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  aiuto: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17.2v.1"/>',
  idea: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  documenti: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M3.5 10.5h17"/>',
  home: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  attivita: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  riepilogo: '<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>',
  stanze: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
  persone: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.2 5 2.6 5 5.8"/>',
  impostazioni: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
};
const SECTIONS = [
  { id: "home", label: "Le mie attività", short: "Mie", icon: "home", tabs: [["home", "Le mie attività"]] },
  { id: "calendario", label: "Agenda", short: "Agenda", icon: "calendario", tabs: [["calendario", "Mese"], ["agenda", "Elenco"], ["riunioni", "Riunioni"], ["varie", "Da portare in CdI"], ["documenti", "Documenti"]] },
  { id: "attivita", label: "Attività", short: "Attività", icon: "attivita", tabs: [["attivita", "Attività"]] },
  { id: "riepilogo", label: "Riepilogo", short: "Riepilogo", icon: "riepilogo", tabs: [["riepilogo", "Riepilogo"]] },
  { id: "stanze", label: "Stanze", short: "Stanze", icon: "stanze", tabs: [["stanze", "Stanze"]] },
  { id: "impostazioni", label: "Impostazioni", short: "Menu", icon: "impostazioni", tabs: [
    ["impostazioni", "Impostazioni", [["impostazioni", "Account"], ["aspetto", "Colori"], ["appinfo", "App"]]],
    ["consiglio", "Info CdI", [["consiglio", "Consiglio"], ["ruoli", "Ruoli"], ["plessi", "Plessi"]]],
    ["guida", "Guida"],
    ["utenti", "Gestione", [["utenti", "Utenti"], ["statistiche", "Statistiche"], ["idee", "Novità"], ["testi", "Testi"], ["sviluppo", "Sviluppo"], ["copia", "Backup"]]]] },
];
const ADMIN_TABS = ["utenti", "statistiche", "idee", "copia", "testi", "sviluppo", "menu-admin"];
// Menu come nell'app del ping pong (telefono e Mac): una pagina a voci, e dentro le pagine con «‹ Menu» al posto delle pillole
{ const imp = SECTIONS.find(g => g.id === "impostazioni"); imp.label = "Menu"; imp.short = "Menu";
  imp.tabs.unshift(["menu", "Menu"], ["menu-cdi", "Il Consiglio"], ["menu-admin", "Amministratore"]); }
// App da telefono (web): menu raggruppato — Mie · Documenti · Agenda · Gruppo · Menu. Sul Mac resta com'è.
if (window.WEBAPI) {
  const cal = SECTIONS.find(g => g.id === "calendario"); cal.tabs = cal.tabs.filter(t => t[0] !== "documenti");
  const i = SECTIONS.findIndex(g => g.id === "attivita");
  SECTIONS.splice(i, 3,
    { id: "lavori", label: "Gruppo", short: "Gruppo", icon: "attivita", tabs: [["attivita", "Attività"], ["riepilogo", "Riepilogo"], ["stanze", "Stanze"]] });
  SECTIONS.splice(SECTIONS.findIndex(g => g.id === "calendario"), 0,   // Documenti prima di Agenda
    { id: "documenti", label: "Documenti", short: "Documenti", icon: "documenti", tabs: [["documenti", "Archivio"]] });
}
const sectionOf = v => SECTIONS.find(g => g.tabs.some(t => t[0] === v || (t[2] || []).some(x => x[0] === v))) || SECTIONS[0];
const gruppoDi = (sec, v) => sec.tabs.find(t => t[0] === v && !t[2]) || sec.tabs.find(t => (t[2] || []).some(x => x[0] === v)) || sec.tabs.find(t => t[0] === v);
const ROOM_VIEWS = ["calendario", "agenda", "riunioni", "attivita", "riepilogo"];   // qui conta la stanza scelta in alto
const MONTH_VIEWS = ["calendario"];

/* ---------- utilità ---------- */
// iniziali sui cerchi colorati: se il colore della persona è chiaro (succede soprattutto col tema notturno) il testo diventa scuro
function coloreAv(el) {
  const m = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g); if (!m) return;
  const [r, g, b] = m.map(Number), f = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); };
  const L = .2126 * f(r) + .7152 * f(g) + .0722 * f(b);
  el.style.color = (1.05 / (L + .05)) < 3.2 ? "#14201B" : "";
}
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) {
  if (n.classList.contains("av")) coloreAv(n); n.querySelectorAll && n.querySelectorAll(".av").forEach(coloreAv); } })
  .observe(document.documentElement, { childList: true, subtree: true });
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => document.querySelectorAll(".av").forEach(coloreAv)); } catch (e) {}
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoOf(new Date());
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoOf(d); };
const thisMonth = () => today().slice(0, 7);
const shiftMonth = (m, delta) => { const [y, mm] = m.split("-").map(Number); const i = y * 12 + mm - 1 + delta; return `${Math.floor(i / 12)}-${pad(i % 12 + 1)}`; };
const monthName = m => { const [y, mm] = m.split("-").map(Number); return `${MESI[mm - 1]} ${y}`; };
const shortDate = iso => { if (!iso) return ""; const d = new Date(iso.slice(0, 10) + "T12:00:00"); return `${GIORNI[d.getDay()].slice(0, 3)} ${d.getDate()} ${MESI_BREVI[d.getMonth()]}`; };
const longDate = iso => { const d = new Date(iso + "T12:00:00"); return `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`; };
const relDay = iso => { if (!iso) return ""; const t = today(); if (iso === t) return "oggi"; if (iso === addDays(t, 1)) return "domani"; if (iso === addDays(t, -1)) return "ieri"; return shortDate(iso); };
const timeAgo = ts => { const d = new Date(ts), day = isoOf(d), hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return day === today() ? `oggi ${hm}` : day === addDays(today(), -1) ? `ieri ${hm}` : `${d.getDate()} ${MESI_BREVI[d.getMonth()]}`; };
let toastTimer;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600); }

/* ---------- collegamento a Python ---------- */
let api;
function bridge() {
  if (window.WEBAPI) return window.WEBAPI;            // web app (telefono, tablet, PC): dati.js
  if (window.pywebview && window.pywebview.api) return window.pywebview.api;
  // anteprima nel browser (preview.py): stesse funzioni via HTTP
  return new Proxy({}, { get: (_, name) => (...args) => fetch("/api/" + name, { method: "POST", body: JSON.stringify(args) }).then(r => r.json()) });
}

/* ---------- stato ---------- */
const S = { view: "home", month: thisMonth(), room: "", data: null, status: null, actFilter: "aperte" };
try { S.room = localStorage.getItem("cdi-stanza") || ""; } catch (e) { }
function applyTheme() { document.body.className = "scuola"; }
const isAdmin = () => S.status && S.status.is_admin;
// Modalità sviluppatore: la stessa web app pubblicata anche in /prova/, solo per l'amministratore.
// Le modifiche nuove vanno prima lì; passano a tutti solo quando l'amministratore ha finito i test.
const CANALE = (window.CONFIG && window.CONFIG.canale) || "", PROVA = CANALE === "prova";
const APP_URL = "https://manitou84.github.io/app-consiglioistituto/";
const me = () => S.data && S.data.me;
const members = () => (S.data && S.data.members) || [];
const activeMembers = () => members().filter(m => m.stato === "attivo");
const memberById = id => members().find(m => m.id === id);
const memberName = id => { const m = memberById(id); return m ? m.nome : "—"; };
const rooms = () => (S.data && S.data.rooms) || [];
const roomById = id => rooms().find(r => r.id === id);
const openRooms = () => rooms().filter(r => !r.archiviata);
const nomeBreve = () => { const n = String((S.status && S.status.nome) || "").trim().split(/\s+/)[0]; return n || "Mie"; };
const writeRooms = () => openRooms().filter(r => r.mia || isAdmin());   // tutti vedono tutto, si scrive solo nelle proprie stanze
const puoScrivere = room => !!(room && !room.archiviata && (room.mia || isAdmin()));
const initials = n => (n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
function av(id, big) { const m = memberById(id); if (!m) return ""; return `<span class="av${big ? " lg" : ""}" style="background:${m.colore || "#5C6470"}" title="${esc(m.nome)}">${esc(initials(m.nome))}</span>`; }
function rtag(id) { const r = roomById(id); if (!r) return ""; return `<span class="rtag" style="background:${r.colore}22"><i class="rdot" style="background:${r.colore}"></i>${esc(r.nome)}</span>`; }
const roomActs = () => (S.data ? S.data.activities : []).filter(a => !S.room || a.stanza_id === S.room);
const fupsOf = id => (S.data ? S.data.followups : []).filter(f => f.attivita_id === id);
const isLate = a => a.tipo !== "riunione" && a.stato !== "fatto" && a.giorno && a.giorno < today();

/* ==========================================================================
   Accesso: collegamento a Supabase, accesso, primo accesso, codici
   ========================================================================== */
function loginBox(inner) {
  applyTheme();
  $("#app").innerHTML = `<div class="login"><form class="card" id="login-form"><img class="logo" src="logo.png" alt="">${inner}</form></div>`;
}

function renderSetup(msg) {
  loginBox(`<h1>${APP_TITLE}</h1>
    <p class="muted">Primo avvio: collega il programma al database Supabase del gruppo. Indirizzo e chiave li trovi in Supabase › Project Settings › Data API e API Keys.</p>
    <label class="f"><span>Indirizzo del progetto</span><input type="url" id="c-url" placeholder="https://xxxx.supabase.co" required></label>
    <label class="f"><span>Chiave «publishable» (sb_publishable_…)</span><input type="text" id="c-key" required spellcheck="false"></label>
    <p class="err" id="l-err">${esc(msg || "")}</p>
    <button class="btn primary" style="width:100%;margin-top:8px" id="l-btn">Collega</button>
    <p class="hint" style="margin-top:12px">Questa chiave è pubblica per definizione: da sola non apre nessun dato, servono email e password di un membro del gruppo.</p>`);
  $("#c-url").focus();
  $("#login-form").onsubmit = async e => { e.preventDefault();
    const b = $("#l-btn"); b.disabled = true; b.textContent = "Collegamento…";
    const r = await api.configure($("#c-url").value, $("#c-key").value);
    if (r.error) { b.disabled = false; b.textContent = "Collega"; $("#l-err").textContent = r.error; return; }
    S.status = await api.status(); renderLogin("", "", "Collegato a Supabase. Ora accedi.");
  };
}

function renderLogin(msg, email, info) {
  loginBox(`<h1>${APP_TITLE}</h1>
    <p class="muted">${esc(info || "Area riservata al gruppo di lavoro. Accesso solo su invito.")}</p>
    <label class="f"><span>Nome utente</span><input type="text" id="l-email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="nome.cognome" required value="${esc(email || "")}"></label>
    <label class="f"><span>Password</span><input type="password" id="l-pass" autocomplete="current-password" required></label>
    <p class="err" id="l-err">${esc(msg || "")}</p>
    <button class="btn primary" style="width:100%;margin-top:8px" id="l-btn">Accedi</button>
    <div class="lk"><button type="button" class="btn link" id="l-first">Primo accesso? Scegli la tua password</button>
      <button type="button" class="btn link" id="l-forgot">Password dimenticata?</button></div>
    <p class="hint" style="margin-top:14px">La tua password è personale: viene salvata cifrata e nessuno, nemmeno l'amministratore, può vederla.</p>`);
  (email ? $("#l-pass") : $("#l-email")).focus();
  $("#l-forgot").onclick = () => renderForgot($("#l-email").value);
  $("#l-first").onclick = () => renderFirst($("#l-email").value);
  $("#login-form").onsubmit = async e => { e.preventDefault();
    const b = $("#l-btn"); b.disabled = true; b.textContent = "Accesso e primo scaricamento dati…";
    const r = await api.login($("#l-email").value, $("#l-pass").value);
    if (r.error) { b.disabled = false; b.textContent = "Accedi"; $("#l-err").textContent = r.error; return; }
    S.status = r; await enterApp();
  };
}

/* ---------- Face ID / impronta / Touch ID ---------- */
function renderLock(msg) {
  const st = S.status;
  loginBox(`<h1>${APP_TITLE}</h1>
    <p class="muted">Ciao${st.nome ? " " + esc(st.nome.split(" ")[0]) : ""}! Sblocca per entrare.</p>
    <button type="button" class="btn primary bio-btn" id="b-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2v2M17 3h2a2 2 0 0 1 2 2v2M7 21H5a2 2 0 0 1-2-2v-2M17 21h2a2 2 0 0 0 2-2v-2"/><path d="M9 9v1M15 9v1M12 9v4h-1M9 16c1.6 1.3 4.4 1.3 6 0"/></svg>
      Sblocca con ${esc(st.bio_name || "Face ID")}</button>
    <p class="err" id="l-err">${esc(msg || "")}</p>
    <div class="lk"><button type="button" class="btn link" id="b-pw">Entra con la password</button></div>`);
  $("#login-form").onsubmit = e => e.preventDefault();
  $("#b-go").onclick = async () => {    // dal tocco sul pulsante: iPhone chiede Face ID solo così
    const b = $("#b-go"); b.disabled = true;
    const r = await api.bio_unlock(); b.disabled = false;
    if (r.error) return $("#l-err").textContent = r.error;
    S.status = r; enterApp();
  };
  $("#b-pw").onclick = () => renderLogin("", st.utente);
  if (!st.web) setTimeout(() => { const b = $("#b-go"); if (b && !b.disabled) b.click(); }, 350);     // sul Mac Touch ID si può chiedere subito
}
async function offerBio() {
  let b; try { b = await api.bio_status(); } catch (e) { return; }
  const key = "bio-proposto:" + (S.status.utente || "");
  if (!b || !b.available || b.enabled || await api.ui_get(key)) return;
  await api.ui_set(key, 1);
  modal(`<h2>Entrare più in fretta?</h2>
    <p class="hint">Puoi aprire l'app con <b>${esc(b.name)}</b> invece di scrivere la password ogni volta. La password resta valida e la puoi sempre usare.</p>
    <div class="mact"><button class="btn" id="bo-no">Non ora</button><button class="btn primary" id="bo-si">Attiva ${esc(b.name)}</button></div>`);
  $("#bo-no").onclick = closeModal;
  $("#bo-si").onclick = async () => { const r = await api.bio_enable(); closeModal(); toast(r.error || `${b.name} attivo`); };
}

function renderFirst(email, msg) {
  loginBox(`<h1>Primo accesso</h1>
    <p class="muted">Sei stato invitato? Scrivi il nome utente e il codice di attivazione che ti ha mandato l'amministratore, poi scegli la tua password personale.</p>
    <label class="f"><span>Nome utente</span><input type="text" id="l-email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="nome.cognome" required value="${esc(email || "")}"></label>
    <label class="f"><span>Codice di attivazione</span><input type="text" id="l-code" class="codebox" placeholder="K7P2-M9QX" maxlength="12" autocomplete="off" spellcheck="false" required></label>
    <label class="f"><span>La tua password (almeno 10 caratteri)</span><input type="password" id="l-pass" autocomplete="new-password" required></label>
    <label class="f"><span>Ripeti la password</span><input type="password" id="l-pass2" autocomplete="new-password" required></label>
    <p class="err" id="l-err">${esc(msg || "")}</p>
    <button class="btn primary" style="width:100%;margin-top:8px" id="l-btn">Crea la password</button>
    <div class="lk"><button type="button" class="btn link" id="l-back">Ho già un account: accedi</button></div>
    <p class="hint" style="margin-top:14px">La password la conosci solo tu: l'amministratore non può vederla né recuperarla.</p>`);
  $("#l-back").onclick = () => renderLogin("", $("#l-email").value);
  $("#login-form").onsubmit = async e => { e.preventDefault();
    const fail = m => { b.disabled = false; b.textContent = "Crea la password"; $("#l-err").textContent = m; };
    const b = $("#l-btn");
    if ($("#l-pass").value !== $("#l-pass2").value) return fail("Le due password non coincidono");
    b.disabled = true; b.textContent = "Creazione dell'account…";
    const r = await api.signup($("#l-email").value, $("#l-pass").value, $("#l-code").value);
    if (r.error) return fail(r.error);
    if (r.confirm_email) return renderLogin("", $("#l-email").value, "Account creato, ma Supabase chiede ancora la conferma via email: l'amministratore deve spegnere «Confirm email» in Supabase (Authentication › Sign In / Providers › Email), poi accedi qui.");
    S.status = r; await enterApp();
  };
}

/* ---------- Face ID / impronta / Touch ID ---------- */
function renderLock(msg) {
  const st = S.status, nome = st.nome ? esc(st.nome.split(" ")[0]) : "", bio = esc(st.bio_name || "Face ID");
  applyTheme && applyTheme();
  $("#app").innerHTML = `<div class="lockscr"><div class="lk-in">
      <img class="lk-logo" src="logo.png" alt="">
      <p class="lk-app">Consiglio d’Istituto</p>
      <h1 class="lk-hi">${nome ? "Ciao " + nome : "Bentornato"}</h1>
      <button type="button" class="lk-face" id="b-go" aria-label="Sblocca con ${bio}">
        ${/impronta|touch id/i.test(st.bio_name || "") ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 7a8 8 0 0 1 1.1 5v1a6 6 0 0 0 .8 3"/><path d="M8 11a4 4 0 0 1 8 0v1a10.05 10.05 0 0 0 2 6"/><path d="M12 11v2a14 14 0 0 0 2.5 8"/><path d="M8 15a18 18 0 0 0 1.8 6"/><path d="M4.9 19a22 22 0 0 1-.9-7v-1a8 8 0 0 1 12-6.95"/></svg>`
          : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2v2M17 3h2a2 2 0 0 1 2 2v2M7 21H5a2 2 0 0 1-2-2v-2M17 21h2a2 2 0 0 0 2-2v-2"/><path d="M9 9v1M15 9v1M12 9v4h-1M9 16c1.6 1.3 4.4 1.3 6 0"/></svg>`}</button>
      <p class="lk-tip" id="lk-tip">Tocca per sbloccare con ${bio}</p>
      <p class="lk-err" id="l-err">${esc(msg || "")}</p>
    </div>
    <button type="button" class="lk-pw" id="b-pw">Usa la password</button></div>`;
  $("#b-go").onclick = async () => {    // dal tocco sul pulsante: iPhone chiede Face ID solo così
    const b = $("#b-go"); b.disabled = true; b.classList.add("wait"); $("#lk-tip").textContent = "Riconoscimento in corso…";
    const r = await api.bio_unlock(); b.disabled = false; b.classList.remove("wait");
    if (r.error) { $("#lk-tip").textContent = `Tocca per riprovare con ${st.bio_name || "Face ID"}`; return $("#l-err").textContent = r.error; }
    S.status = r; enterApp();
  };
  $("#b-pw").onclick = () => renderLogin("", st.utente);
  if (!st.web) setTimeout(() => { const b = $("#b-go"); if (b && !b.disabled) b.click(); }, 350);     // sul Mac Touch ID si chiede subito
}
// Mac: finestra nascosta o ridotta a icona per più di un minuto (o Mac in stop) → con Touch ID attivo si richiude
let NASCOSTA_DA = 0;
document.addEventListener("visibilitychange", async () => {
  if (!S.status || S.status.web || !S.data) return;
  if (document.visibilityState === "hidden") { NASCOSTA_DA = Date.now(); return; }
  if (!NASCOSTA_DA || Date.now() - NASCOSTA_DA < 60000) return;
  NASCOSTA_DA = 0;
  try { const r = await api.bio_relock(); if (r && r.locked) { S.status = await api.status(); S.data = null; closeModal(); renderLock(); } } catch (e) { }
});
// tornando sull'app dopo un po' (con Face ID attivo) si richiude: mostra subito la schermata di blocco
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible" || !S.status || !S.status.web || !S.data) return;
  try { const st = await api.status(); if (st && st.bio_locked) { S.status = st; S.data = null; closeModal(); renderLock(); } } catch (e) { }
});
async function offerBio() {
  let b; try { b = await api.bio_status(); } catch (e) { return; }
  const key = "bio-proposto:" + (S.status.utente || "");
  if (!b || !b.available || b.enabled || await api.ui_get(key)) return;
  await api.ui_set(key, 1);
  modal(`<h2>Entrare più in fretta?</h2>
    <p class="hint">Puoi aprire l'app con <b>${esc(b.name)}</b> invece di scrivere la password ogni volta. La password resta valida e la puoi sempre usare.</p>
    <div class="mact"><button class="btn" id="bo-no">Non ora</button><button class="btn primary" id="bo-si">Attiva ${esc(b.name)}</button></div>`);
  $("#bo-no").onclick = closeModal;
  $("#bo-si").onclick = async () => { const r = await api.bio_enable(); closeModal(); toast(r.error || `${b.name} attivo`); };
}

function renderForgot(email, msg) {
  loginBox(`<h1>Nuova password</h1>
    <p class="muted">Chiedi all'amministratore un codice per una nuova password (te lo manda su WhatsApp), poi scrivilo qui e scegli la nuova password. La vecchia nessuno può vederla, nemmeno l'amministratore.</p>
    <label class="f"><span>Nome utente</span><input type="text" id="l-email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="nome.cognome" required value="${esc(email || "")}"></label>
    <label class="f"><span>Codice</span><input type="text" id="l-code" class="codebox" placeholder="K7P2-M9QX" maxlength="12" autocomplete="off" spellcheck="false" required></label>
    <label class="f"><span>Nuova password (almeno 10 caratteri)</span><input type="password" id="l-pass" autocomplete="new-password" required></label>
    <label class="f"><span>Ripeti la nuova password</span><input type="password" id="l-pass2" autocomplete="new-password" required></label>
    <p class="err" id="l-err">${esc(msg || "")}</p>
    <button class="btn primary" style="width:100%;margin-top:8px" id="l-btn">Salva ed entra</button>
    <div class="lk"><button type="button" class="btn link" id="l-back">Torna all'accesso</button></div>`);
  (email ? $("#l-code") : $("#l-email")).focus();
  $("#l-back").onclick = () => renderLogin("", $("#l-email").value);
  $("#login-form").onsubmit = async e => { e.preventDefault();
    const b = $("#l-btn"); b.disabled = true;
    const fail = m => { b.disabled = false; b.textContent = "Salva ed entra"; $("#l-err").textContent = m; };
    if ($("#l-pass").value !== $("#l-pass2").value) return fail("Le due password non coincidono");
    b.textContent = "Salvataggio…";
    const r = await api.reset_with_admin_code($("#l-email").value, $("#l-code").value, $("#l-pass").value);
    if (r.error) return fail(r.error);
    S.status = r; toast("Password cambiata"); enterApp();
  };
}

/* ==========================================================================
   Struttura (identica a Finanze: dock in basso, menu laterale o classico)
   ========================================================================== */
function navBtn(g) {
  return `<button class="nav" data-sec="${g.id}" title="${g.label}"><svg viewBox="0 0 24 24" aria-hidden="true">${SEC_ICONS[g.icon]}</svg><span class="lf">${g.label}</span><span class="ls">${g.short || g.label}</span><i class="nbadge" data-sbadge="${g.id}"></i></button>`;
}

// Struttura unica: contenuto a sinistra, menu sempre aperto sulla destra (con le stanze come filtro)
function renderShell() {
  applyTheme();
  $("#app").innerHTML = `
    <div class="shell scuola">
      <main class="main">
        <header class="top">
          <img class="tlogo" src="logo.png" alt="${APP_TITLE}">
          <div class="ctitle"><div class="hello"><span id="today-l"></span> · <b id="hh"></b></div>
            <div class="title-row"><h1 id="title"></h1><span class="roomchip" id="roomchip" hidden></span></div>
            <select class="room-m" id="room-m" aria-label="Stanza"></select>
            <nav class="subtabs" id="subtabs"></nav></div>
          <div class="ctools"><button class="iconbtn aiutobtn" id="helpbtn" title="Aiuto: come si usa questa pagina" aria-label="Aiuto"><b aria-hidden="true">?</b></button><button class="iconbtn ideabtn" id="ideabtn" title="Cassetto delle idee" aria-label="Cassetto delle idee"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg></button><div class="monthnav" id="monthnav">
            <button class="iconbtn" id="m-prev" title="Mese precedente" aria-label="Mese precedente">‹</button>
            <b id="m-label"></b>
            <button class="iconbtn" id="m-next" title="Mese successivo" aria-label="Mese successivo">›</button></div></div>
        </header>
        <section class="content" id="view"></section>
      </main>
      <aside class="rside" aria-label="Menu">
        <div class="rbrand"><b>${APP_TITLE}<small>Gruppo di lavoro</small></b></div>
        <nav id="nav">${SECTIONS.filter(g => g.id !== "impostazioni").map(navBtn).join("")}</nav>
        <div class="rlabel">Stanze</div>
        <div id="rrooms"></div>
        <div class="grow"></div>
        ${navBtn(SECTIONS.find(g => g.id === "impostazioni"))}
        <div class="rfoot"><button class="pill" id="pill" title="Sincronizza ora"><i></i><span></span></button>
          <div class="me"><div class="avatar" id="who"></div><div><b id="me-n"></b><small id="me-e"></small></div></div></div>
      </aside>
      <button class="fab" id="fab" hidden><b>+</b> Nuova attività</button>
    </div>`;
  bindShell();
}
function setRoom(id) {
  S.room = id || ""; try { localStorage.setItem("cdi-stanza", S.room); } catch (e) { }
  if (S.room && !ROOM_VIEWS.includes(S.view)) goView("riepilogo"); else renderView();
}
function renderRooms() {
  const box = $("#rrooms"); if (!box) return;
  box.innerHTML = `<button class="rroom${S.room ? "" : " on"}" data-room=""><i class="rdot" style="background:#fff"></i><span>Tutte le stanze</span></button>` +
    openRooms().map(r => `<button class="rroom${r.id === S.room ? " on" : ""}" data-room="${r.id}" title="${esc(r.nome)}"><i class="rdot" style="background:${r.colore}"></i><span>${esc(r.nome)}</span></button>`).join("");
  $$("[data-room]", box).forEach(b => b.onclick = () => setRoom(b.dataset.room));
}

function greeting() {
  const h = new Date().getHours(), n = ((S.status && S.status.nome) || "").split(" ")[0];
  return (h < 13 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera") + (n ? ", " + n : "");
}
function goView(v) { if (v === "regolamento") v = "ruoli"; S.view = v; S.lastTab = S.lastTab || {}; S.lastTab[sectionOf(v).id] = v; pageEnter(); renderView(); for (const m of [$("#cmain"), $(".main"), $("#view")]) if (m) m.scrollTop = 0; }

function bindShell() {
  $("#ideabtn").onclick = () => isAdmin() ? goView("idee") : openIdeas();
  $$(".nav[data-sec]").forEach(b => b.onclick = () => { const g = SECTIONS.find(x => x.id === b.dataset.sec);
    if (MENU_LISTA && g.id === "impostazioni" && sectionOf(S.view).id === "impostazioni") return goView("menu");
    goView((S.lastTab || {})[g.id] || g.tabs[0][0]); });
  $("#m-prev").onclick = () => { S.month = shiftMonth(S.month, -1); renderView(); };
  $("#m-next").onclick = () => { S.month = shiftMonth(S.month, 1); renderView(); };
  $("#m-label").ondblclick = () => { S.month = thisMonth(); renderView(); };
  $("#pill").onclick = syncNow;
  $("#helpbtn").onclick = openHelp;
  $("#fab").onclick = () => openActivityForm(null, {});
  $("#room-m").onchange = e => setRoom(e.target.value);
}

/* ---------- aiuto di ogni sezione ---------- */
const HELP = {
  home: { t: "Le mie attività", h: `<p>Tutto quello che tocca a te, da tutte le stanze di cui fai parte.</p>
    <ol><li><b>Scadute, questa settimana, prossime</b>: le attività e i follow-up assegnati a te, in ordine di data. Il colore indica la stanza.</li>
      <li>Spunta il quadratino per segnare un follow-up come fatto; tocca la riga per aprire l'attività con i commenti.</li>
      <li><b>Prossime riunioni</b>: gli incontri in calendario nelle tue stanze.</li></ol>` },
  calendario: { t: "Calendario", h: `<p>Il mese di tutte le stanze (o di quella scelta).</p>
    <ol><li>Tocca un giorno vuoto per aggiungere un'attività, una riunione o una scadenza in quella data.</li>
      <li>Tocca una voce per aprirla. Le voci barrate sono fatte.</li>
      <li>Con le frecce cambi mese; doppio clic sul nome del mese torna a oggi. «Elenco» mostra le prossime settimane una dopo l’altra.</li></ol>` },
  agenda: { t: "Elenco", h: `<p>Le prossime 8 settimane in elenco, giorno per giorno.</p>` },
  attivita: { t: "Attività", h: `<p>Tutte le attività della stanza scelta: chi se ne occupa, entro quando, quanti follow-up sono fatti, quanti commenti.</p>
    <ol><li><b>+ Nuova attività</b>: titolo, stanza, tipo (attività, riunione, scadenza), giorno e responsabile.</li>
      <li>Nella finestra dell'attività cambi lo stato, aggiungi follow-up (piccoli passi, ognuno con chi e quando) e scrivi commenti.</li>
      <li>L'attività la può eliminare solo chi l'ha creata o l'amministratore.</li></ol>` },
  riepilogo: { t: "Riepilogo", h: `<p>A che punto siamo nella stanza scelta (o in tutte): cosa è fatto, in corso, da fare e in ritardo, l'avanzamento di ciascuno e le prossime scadenze.</p>
    <p class="hint">Conta il lavoro di tutte le stanze: tutti vedono tutto, così il gruppo resta allineato.</p>` },
  documenti: { t: "Documenti", h: `<p>L’archivio dei PDF del Consiglio sulla linea del tempo, mese per mese.</p>
    <ol><li><b>Carica PDF</b>: scegli uno o più file; l’app legge il testo e propone titolo, tipo, data, protocollo e tag. Controlla, scegli chi lo vede e salva.</li>
      <li>Se il PDF è una <b>convocazione</b>, dopo il salvataggio l’app propone di inserire la riunione in Agenda, con l’ordine del giorno e il PDF collegato.</li>
      <li><b>Niente doppioni</b>: se lo stesso PDF è già nell’archivio (anche risalvato o caricato da un altro), l’app te lo dice e non lo carica.</li>
      <li>Cerca una parola (anche dentro il testo dei PDF) o tocca un tag per filtrare.</li>
      <li>Tocca un documento per aprirlo. Se appartiene a una riunione (convocazione, integrazione, verbale) puoi andare dritto alla riunione in Agenda; se è un verbale, l’app ne ricava anche le delibere.</li>
      <li>I dati di un PDF li correggono chi l’ha caricato e l’amministratore, toccando il documento e poi «Modifica i dati del documento».</li></ol>` },
  varie: { t: "Da portare in CdI", h: `<p>Il canovaccio degli argomenti da portare al prossimo Consiglio d’Istituto.</p>
    <ol><li>È un blocco appunti comune: tutti possono aggiungere un argomento, correggerlo, riordinarlo o toglierlo.</li>
      <li>Quando si carica la convocazione del Consiglio, l’elenco si collega da solo a quella seduta (lo vedi anche dentro la riunione).</li>
      <li><b>Esporta PDF</b>: un foglio da stampare con gli argomenti e lo spazio per gli appunti della seduta.</li>
      <li>Dopo il consiglio gli argomenti finiscono nell’archivio sotto la data della seduta, e l’elenco riparte vuoto per il consiglio successivo.</li></ol>` },
  ruoli: { t: "Ruoli", h: `<p>«Ruoli» riassume ruoli e regole del Consiglio (Presidente, Segretario, Giunta, consiglieri…) con gli articoli di riferimento: toccandone uno si apre il testo originale. «Regolamento (fonte)» ha il PDF in vigore da aprire o scaricare (l’amministratore lo sostituisce quando ne esce uno nuovo) e il Regolamento del Consiglio di Istituto dell’IC di San Martino di Lupari, approvato il 23 gennaio 2021 con delibera n. 16: puoi cercare una parola, aprire gli articoli uno a uno, copiare il riferimento di un articolo con la sua fonte e aprire il PDF originale.</p>` },
  plessi: { t: "Guida ai plessi", h: `<p>Chi è il riferimento di cosa in ogni plesso: referente, sicurezza, mensa e così via.</p>
    <ol><li>Scegli l’anno scolastico in alto: ogni anno ha la sua guida.</li>
      <li>L’amministratore aggiunge e corregge i plessi; a settembre «Prepara…» copia l’anno prima, così si cambia solo quello che è cambiato.</li>
      <li><b>Esporta PDF</b> per stamparla o mandarla.</li></ol>` },
  aspetto: { t: "Colori", h: `<p>Scegli la combinazione di colori che preferisci. Vale per te su questo dispositivo; di sera, con la modalità scura, l’app usa la versione scura dello stesso colore.</p>` },
  appinfo: { t: "App", h: `<p>Come usare l’app anche su tablet o PC, rivedere la guida e le novità, sincronizzare a mano e controllare la versione.</p>` },
  consiglio: { t: "Consiglio d’Istituto", h: `<p>Chi fa parte del Consiglio d’Istituto: il Dirigente (membro di diritto), 8 genitori, 8 docenti e 2 del personale ATA.</p>
    <ol><li>In alto le cariche: presidente, vicepresidente, segretario, giunta, organo di garanzia, GLI.</li>
      <li>«In attesa di approvazione» vuol dire che la carica è stata proposta ma non ancora votata in seduta.</li>
      <li>La pagina la aggiorna solo l’amministratore.</li></ol>` },
  guida: { t: "Guida", h: `<p>Le domande più comuni su come si usa l’app, con risposte brevi. Tocca una domanda per aprirla.</p>` },
  testi: { t: "Testi", h: `<p>Solo per l’amministratore: il modello del messaggio di invito al Consiglio che si inoltra ai genitori. Le parole tra graffe ({numero}, {data}, {ora}, {luogo}, {odg}) si riempiono da sole con i dati della convocazione.</p>` },
  copia: { t: "Copia di sicurezza", h: `<p>Solo per l’amministratore: scarica in un file zip tutti i dati e i PDF dell’app. Le password non ci sono mai.</p>` },
  stanze: { t: "Stanze", h: `<p>Ogni tema ha il suo spazio. Nella <b>Generale</b> scrive tutto il gruppo; nelle altre scrivono i loro membri. Leggere, invece, possono tutti.</p>
    <ol><li>Le stanze le crea l'amministratore, che sceglie chi ne fa parte e può archiviarle quando il tema è chiuso (lo storico resta).</li>
      <li>Chi non fa parte di una stanza la vede in sola lettura: non può aggiungere attività, commenti o follow-up.</li></ol>` },
  impostazioni: { t: "Profilo e programma", h: `<p>La tua password, l'aspetto del programma, la sincronizzazione e gli aggiornamenti.</p>
    <ol><li><b>Aggiorna programma…</b>: scegli lo zip nuovo (consiglio-istituto-mac.zip), il programma si aggiorna, mostra la barra di avanzamento e si riapre da solo.</li>
      <li><b>Aiuto</b> in fondo (solo amministratore): come collegare il database la prima volta.</li></ol>` },
  sviluppo: { t: "Sviluppo", h: `<p>Solo per l'amministratore. Le funzioni nuove vanno prima nella versione di prova: la apri da qui e la provi. Gli altri utenti non ricevono niente finché, dal Mac, non tocchi «Applica modifiche a tutti gli utenti»; subito dopo scegli le novità da annunciare. Dal Mac puoi anche rimettere una versione precedente.</p>` },
  idee: { t: "Idee e novità", h: `<p>Solo per l'amministratore.</p>
    <ol><li>Le <b>idee ricevute</b> arrivano dalla lampadina in alto. Cambia lo stato e scrivi una risposta: la vede solo chi l’ha mandata.</li>
      <li>Nelle <b>novità del prossimo aggiornamento</b> l’app elenca da sola le modifiche fatte; ci finiscono anche le idee che segni come <b>«Sviluppata»</b> e le novità che aggiungi a mano.</li>
      <li>Spunta «Notifica» su quelle da far vedere a tutti e ritocca il testo se serve. Le modifiche che riguardano solo te sono già spente.</li>
      <li>Resta tutto in bozza e non lo vede nessuno. Con <b>«Anteprima»</b> vedi la schermata come apparirà; con <b>«Approva e pubblica»</b> le voci spuntate compaiono a tutti, una volta, alla prossima apertura dell’app. Le altre si archiviano in silenzio e non vengono più proposte. Le idee collegate diventano «Fatta!» con la tua risposta.</li></ol>` },
  utenti: { t: "Utenti", h: `<p>Solo per l'amministratore. Le password non si vedono mai: si può solo creare un codice da mandare alla persona.</p>
    <ol><li><b>Crea utente</b>: nome e cognome. Il programma crea il nome utente (nome.cognome) e il codice di attivazione, con un messaggio pronto: copialo o premi «Invia su WhatsApp». La persona fa il «Primo accesso» con nome utente, codice e la sua password.</li>
      <li><b>Consiglieri genitori</b>: i genitori eletti nel Consiglio (da Menu › Il Consiglio › Chi siamo); gli account si creano solo per loro. «Crea account» prepara l’account con nome e cognome già scritti; se c’è già un account con quel nome puoi collegarlo. «Dimissioni…» registra un <b>subentro</b> (entra il primo dei non eletti, poi puoi creargli l’account) o un’<b>eliminazione</b>, e chiude l’account di chi esce.</li>
      <li><b>Invia credenziali</b> (su ogni utente): manda di nuovo i dati per entrare. A chi non ha ancora fatto il primo accesso va un nuovo codice di attivazione; a chi è già attivo puoi mandare solo nome utente e link, oppure un codice per una nuova password. Dal telefono si apre la condivisione, dal Mac WhatsApp.</li>
      <li><b>Codice nuova password</b>: per chi ha dimenticato la password. Le mandi il messaggio, lei tocca «Password dimenticata?» e ne sceglie una nuova. Tu non la vedi mai.</li>
      <li>I codici valgono 7 giorni e si usano una volta sola. Si vedono solo quando li crei: se si perdono, se ne crea uno nuovo.</li>
      <li><b>Chiudi profilo</b>: perde subito l'accesso; le sue cose aperte passano a chi scegli; commenti e storico restano. Si può riaprire.</li></ol>` },
};
function openHelp() {
  const h = HELP[S.view]; if (!h) return goView("guida");   // pagina senza aiuto proprio: si apre la Guida
  modal(`<h2>${h.t}</h2><div class="help-modal">${h.h}</div><div class="actions"><div class="grow"></div><button type="button" class="btn primary" id="hp-ok">Ho capito</button></div>`);
  $("#mform").style.width = "580px"; $("#hp-ok").onclick = closeModal;
}

/* ---------- dati e stato ---------- */
async function refresh() {
  S.data = await api.load();
  S.status = S.data.status;
  if (S.status.bio_locked) { S.data = null; return renderLock(); }
  if (!S.status.logged_in) { S.data = null; return renderLogin(S.status.closed ? "Il tuo profilo è stato chiuso dall'amministratore." : ""); }
  if (S.room && !roomById(S.room)) S.room = "";
  renderView();
}
function renderStatus() {
  const st = S.status; if (!st || !$("#pill")) return;
  { const io = memberById(S.data && S.data.me); const top = io ? ruoliDi(io).find(k => ["presidente", "vicepresidente", "segretario"].includes(k)) : null;
    disegnaRuolo(top); }
  $("#who").textContent = initials(st.nome || st.email); $("#me-n").textContent = st.nome || ""; $("#me-e").textContent = st.utente || "";
  const pill = $("#pill"); pill.className = "pill"; let text;
  if (st.syncing) { pill.classList.add("busy"); text = "Sincronizzazione…"; }
  else if (st.error === "offline") { pill.classList.add("wait"); text = "Offline" + (st.pending ? ` · ${st.pending} da inviare` : ""); }
  else if (st.error) { pill.classList.add("bad"); text = "Errore di sincronizzazione"; pill.title = st.error; }
  else if (st.pending) { pill.classList.add("wait"); text = `${st.pending} da inviare`; }
  else if (st.last_sync) { const d = new Date(st.last_sync); text = `Sincronizzato alle ${pad(d.getHours())}:${pad(d.getMinutes())}`; pill.title = "Sincronizza ora"; }
  else text = "Mai sincronizzato";
  $("span", pill).textContent = text;
}
async function syncNow() {
  S.status = { ...S.status, syncing: true }; renderStatus();
  S.status = await api.sync_now();
  if (!S.status.logged_in) return refresh();
  if (S.status.error && S.status.error !== "offline") toast(S.status.error);
  else if (S.status.error === "offline") toast("Nessuna connessione: le modifiche restano in attesa");
  else toast("Dati aggiornati");
  await refresh();
}

function myOpenCount() {
  if (!S.data) return 0; const t7 = addDays(today(), 7);
  const a = S.data.activities.filter(x => x.assegnata_a === me() && x.stato !== "fatto" && x.tipo === "attivita" && x.giorno && x.giorno <= t7).length;
  const f = S.data.followups.filter(x => x.assegnato_a === me() && !x.fatto && x.scadenza && x.scadenza <= t7).length;
  return a + f;
}

function renderView() {
  if (!S.data) return;
  if (ADMIN_TABS.includes(S.view) && !isAdmin()) S.view = "impostazioni";
  const sec = sectionOf(S.view);
  S.lastTab = S.lastTab || {}; S.lastTab[sec.id] = S.view;
  $$(".nav[data-sec]").forEach(b => b.classList.toggle("on", b.dataset.sec === sec.id));
  { const hb = $('.nav[data-sec="home"] .ls'); if (hb) hb.textContent = nomeBreve(); }
  { const g0 = gruppoDi(sec, S.view); $("#title").textContent = sec.id === "home" ? greeting() : MENU_LISTA && sec.id === "impostazioni" ? (MENU_TITOLI[S.view] || "Menu") : sec.id === "impostazioni" && g0 ? g0[1] : sec.label; }
  menuIndietro(sec);
  if ($("#today-l")) { const t = new Date(); $("#today-l").textContent = `${GIORNI[t.getDay()].replace(/^./, c => c.toUpperCase())} ${t.getDate()} ${MESI[t.getMonth()]}`; }
  $("#monthnav").style.display = MONTH_VIEWS.includes(S.view) ? "" : "none";
  { const ct = $(".ctools"); if (ct) ct.classList.toggle("senza-mese", !MONTH_VIEWS.includes(S.view)); }   // come :has(), anche per i browser vecchi
  const rc = $("#roomchip"), cur = roomById(S.room);
  rc.hidden = !(cur && ROOM_VIEWS.includes(S.view));
  if (cur) { rc.innerHTML = `<i class="rdot" style="background:${cur.colore}"></i>${esc(cur.nome)}<button type="button" title="Tutte le stanze" aria-label="Togli il filtro">×</button>`; $("button", rc).onclick = () => setRoom(""); }
  renderRooms();
  const rm = $("#room-m");
  rm.hidden = !ROOM_VIEWS.includes(S.view);
  rm.innerHTML = `<option value="">Tutte le stanze</option>` + openRooms().map(r => `<option value="${r.id}"${r.id === S.room ? " selected" : ""}>${esc(r.nome)}</option>`).join("");
  const tabs = sec.tabs.filter(([k]) => !ADMIN_TABS.includes(k) || isAdmin());
  const grp = gruppoDi(sec, S.view), figli = grp && grp[2] ? grp[2].filter(([k]) => !ADMIN_TABS.includes(k) || isAdmin()) : [];
  S.lastSub = S.lastSub || {}; if (grp && grp[2]) S.lastSub[grp[0]] = S.view;
  const senzaPillole = MENU_LISTA && sec.id === "impostazioni";
  $("#subtabs").innerHTML = !senzaPillole && tabs.length > 1 ? tabs.map(([k, label]) => `<button data-tab="${k}" class="${grp && k === grp[0] ? "on" : ""}">${label}</button>`).join("") : "";
  $$("#subtabs [data-tab]").forEach(b => b.onclick = () => goView((S.lastSub || {})[b.dataset.tab] || b.dataset.tab));
  let sub2 = $("#subtabs2"); if (!sub2) { $("#subtabs").insertAdjacentHTML("afterend", `<nav class="subtabs2" id="subtabs2"></nav>`); sub2 = $("#subtabs2"); }
  sub2.innerHTML = !senzaPillole && figli.length > 1 ? figli.map(([k, label]) => `<button data-tab2="${k}" class="${k === S.view ? "on" : ""}">${label}</button>`).join("") : "";
  $$("#subtabs2 [data-tab2]").forEach(b => b.onclick = () => goView(b.dataset.tab2));
  const n = myOpenCount();
  $$("[data-sbadge]").forEach(b => { const v = b.dataset.sbadge === "home" ? n : 0; b.textContent = v || ""; b.hidden = !v; });
  $("#m-label").textContent = monthName(S.month);
  if ($("#fab")) $("#fab").hidden = !(writeRooms().length && (TEL ? ["calendario", "agenda", "attivita"] : ["home", "calendario", "agenda", "attivita"]).includes(S.view));
  renderStatus();
  ({ home: viewHome, calendario: viewCalendario, agenda: viewAgenda, riunioni: viewRiunioni, documenti: viewDocumenti, attivita: viewAttivita, riepilogo: viewRiepilogo, stanze: viewStanze, impostazioni: viewImpostazioni, menu: viewMenu, "menu-cdi": viewMenuCdi, "menu-admin": viewMenuAdmin, utenti: viewUtenti, statistiche: viewStatistiche, idee: viewIdee, ruoli: viewRegolamento, varie: viewVarie, plessi: viewPlessi, aspetto: viewImpostazioni, appinfo: viewImpostazioni, copia: viewCopia, guida: viewGuida, consiglio: viewConsiglio, testi: viewTesti, sviluppo: viewSviluppo })[S.view]();
}
/* iPhone (app sulla Home): all'avvio, dopo la tastiera o al ritorno nell'app lo schermo può restare più corto e la barra più in alto,
   finché la pagina non scorre. Un minuscolo scorrimento e ritorno lo rimette a posto (lo stesso rimedio dell'app del ping pong). */
function TEL_PRESTO() { return !!window.WEBAPI && "ontouchstart" in window; }
function assesta() {
  if (!TEL) return;
  const y = window.scrollY;
  const su = () => { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    if (Math.abs(window.scrollY - y) > 2) return;
    window.scrollTo(0, y + 1); requestAnimationFrame(() => window.scrollTo(0, y)); };
  requestAnimationFrame(su); setTimeout(su, 250); setTimeout(su, 800);
}
// rimedio di riserva: se lo scorrimento non basta e l'iPhone lascia lo schermo più corto (393×852 ma visibile 793),
// la barra e la pagina si allungano della differenza, così arrivano comunque in fondo
function misuraVuoto() {
  if (!TEL) return;
  const a = document.activeElement, tastiera = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  const home = navigator.standalone || matchMedia("(display-mode: standalone)").matches, verticale = innerHeight > innerWidth;
  const h = window.visualViewport ? visualViewport.height : innerHeight;
  const vuoto = home && verticale && !tastiera ? Math.max(0, Math.round(screen.height - Math.max(innerHeight, h))) : 0;
  document.documentElement.style.setProperty("--ios-vuoto", (vuoto > 10 && vuoto < 120 ? vuoto : 0) + "px");
}
window.addEventListener("resize", misuraVuoto);
if (window.visualViewport) visualViewport.addEventListener("resize", misuraVuoto);
document.addEventListener("focusin", () => setTimeout(misuraVuoto, 50));
document.addEventListener("focusout", () => setTimeout(misuraVuoto, 200));
window.addEventListener("pageshow", () => { misuraVuoto(); setTimeout(misuraVuoto, 900); });
// iPhone: niente ingrandimento con due dita (il doppio tocco lo blocca «touch-action: manipulation» nel CSS)
if (TEL_PRESTO()) document.addEventListener("gesturestart", e => e.preventDefault());
window.addEventListener("pageshow", assesta);
window.addEventListener("load", assesta);
window.addEventListener("orientationchange", () => setTimeout(assesta, 300));
document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(assesta, 100); });
document.addEventListener("focusout", e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && setTimeout(() => { const a = document.activeElement; if (!a || !/INPUT|TEXTAREA|SELECT/.test(a.tagName)) assesta(); }, 150));
if (window.visualViewport) visualViewport.addEventListener("resize", () => { const a = document.activeElement; if (!a || !/INPUT|TEXTAREA|SELECT/.test(a.tagName)) assesta(); });

/* ==========================================================================
   Menu a voci (telefono): come la pagina «Gilda» dell'app del ping pong
   ========================================================================== */
const MENU_LISTA = true;
const MENU_CDI = MENU_LISTA ? "Menu › Il Consiglio" : "Menu › Info CdI", MENU_TESTI = MENU_LISTA ? "Menu › Amministratore › Testi" : "Menu › Gestione › Testi";
const MENU_TITOLI = { menu: "Menu", "menu-cdi": "Il Consiglio", "menu-admin": "Amministratore", impostazioni: "Il mio account", aspetto: "Aspetto",
  consiglio: "Chi siamo", ruoli: "Ruoli e regolamento", plessi: "Plessi", guida: "Guida all’app", appinfo: window.WEBAPI ? "Sul telefono" : "L’app", utenti: "Consiglieri e account", statistiche: "Statistiche",
  idee: "Novità da comunicare", testi: "Testi", sviluppo: "Sviluppatore", copia: "Backup" };
const MENU_PADRE = { consiglio: "menu-cdi", ruoli: "menu-cdi", plessi: "menu-cdi", utenti: "menu-admin", statistiche: "menu-admin", idee: "menu-admin", testi: "menu-admin", copia: "menu-admin" };
// nelle pagine dentro il Menu, al posto della riga con data e ruolo: «‹ Menu» (o la pagina da cui si arriva)
function menuIndietro(sec) {
  const h = $(".hello"); if (!h) return;
  let b = $("#menu-back"); const dentro = MENU_LISTA && sec.id === "impostazioni" && S.view !== "menu";
  if (!dentro) { if (b) b.hidden = true; h.hidden = false; return; }
  if (!b) { h.insertAdjacentHTML("beforebegin", `<button type="button" class="menu-back" id="menu-back"></button>`); b = $("#menu-back"); }
  const padre = MENU_PADRE[S.view] || "menu";
  b.textContent = "‹ " + MENU_TITOLI[padre]; b.hidden = false; h.hidden = true; b.onclick = () => goView(padre);
}
const voceMenu = (k, ico, tit, sotto, extra) => `<div class="mrow" role="button" tabindex="0" data-mv="${k}"><span class="mpos" aria-hidden="true">${ico}</span><span class="mn"><b>${tit}</b><em>${sotto}</em></span>${extra || ""}<b class="mchev" aria-hidden="true">›</b></div>`;
function legaMenu(azioni) {
  $$("[data-mv]").forEach(el => { const go = () => { const k = el.dataset.mv; if (azioni && azioni[k]) azioni[k](); else goView(k); };
    el.onclick = go; el.onkeydown = e => { if (e.key === "Enter") go(); }; });
}
function viewMenu() {
  const io = memberById(me()), nI = members().filter(m => m.stato === "invitato").length;
  const vm = /^(\d{4})\.(\d{2})\.(\d{2})/.exec(window.CDI_VER || (window.CONFIG && window.CONFIG.version) || ""), ver = vm ? `${+vm[3]} ${MESI[+vm[2] - 1]}` : "";
  $("#view").innerHTML = `<div class="card mcard">
      ${voceMenu("impostazioni", "👤", "Il mio account", `${esc(io ? io.nome : "")} · password${S.status && S.status.bio ? ", " + (S.status.bio_name || "Face ID") : ""}`)}
      ${voceMenu("menu-cdi", "🏛️", "Il Consiglio", "Chi siamo, ruoli, regolamento, plessi")}
      ${voceMenu("aspetto", "🎨", "Aspetto", "Colori e tema notturno")}
      ${isAdmin() ? voceMenu("menu-admin", "👑", "Amministratore", "Consiglieri, inviti, testi, statistiche", nI ? `<span class="mbadge">${nI} ${nI === 1 ? "invito" : "inviti"}</span>` : "") : ""}
      ${isAdmin() ? voceMenu("sviluppo", "🛠️", "Sviluppatore", REL ? (REL.da ? "Hai modifiche che gli utenti non hanno" : "Gli utenti hanno la tua versione") : "Versioni e rilasci", REL && REL.da ? `<span class="mbadge ar">da rilasciare</span>` : "") : ""}
      ${voceMenu("idee-cassetto", "💡", "Cassetto delle idee", isAdmin() ? "Le idee e i problemi segnalati" : "Proponi un’idea o segnala un problema")}
      ${voceMenu("guida", "📖", "Guida all’app", "Guida, domande frequenti e novità")}
    </div>
    <div class="card mcard"><h3>L’app</h3>${window.WEBAPI ? voceMenu("appinfo", "📱", "Sul telefono", `Mettila nella schermata Home${ver ? " · versione del " + esc(ver) : ""}`)
      : voceMenu("appinfo", "💻", "L’app sul Mac", "Versione, aggiornamenti, sincronizzazione")}</div>
    <button type="button" class="btn mesci" id="m-esci">Esci da questo ${window.WEBAPI ? "telefono" : "Mac"}</button>
    ${isAdmin() && TEL ? `<p class="hint misure" id="m-misure"></p>` : ""}`;
  if ($("#m-misure")) setTimeout(() => {   // misure dello schermo, per capire dove sta la barra su ogni telefono (solo amministratore)
    const pr = document.createElement("div"); pr.style.cssText = "position:fixed;left:0;top:0;width:1px;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none";
    document.body.appendChild(pr); const cs = getComputedStyle(pr), sT = parseFloat(cs.paddingTop) || 0, sB = parseFloat(cs.paddingBottom) || 0; pr.remove();
    const b = $(".rside"), r = b ? b.getBoundingClientRect() : null, vv = window.visualViewport;
    $("#m-misure").textContent = `Misure: schermo ${screen.width}×${screen.height} · finestra ${innerWidth}×${innerHeight}${vv ? " · visibile " + Math.round(vv.height) : ""} · html ${document.documentElement.clientHeight} · zone sicure ${sT}/${sB} · barra: ${r ? Math.round(innerHeight - r.bottom) + " px dal fondo, alta " + Math.round(r.height) : "—"} · Home ${navigator.standalone ? "sì" : matchMedia("(display-mode: standalone)").matches ? "sì (standalone)" : "no"} · recupero ${getComputedStyle(document.documentElement).getPropertyValue("--ios-vuoto").trim() || "0px"}`;
  }, 300);
  legaMenu({ "idee-cassetto": () => isAdmin() ? goView("idee") : openIdeas() });
  $("#m-esci").onclick = async () => {
    let r = await api.logout(false);
    if (r.confirm) { if (!confirm(`Ci sono ${r.confirm} modifiche non ancora inviate: uscendo andranno perse. Esci comunque?`)) return; r = await api.logout(true); }
    S.data = null; renderLogin("", S.status.utente, "Sei uscito. I dati restano al sicuro e tornano al prossimo accesso.");
  };
}
function viewMenuCdi() {
  $("#view").innerHTML = `<div class="card mcard">
    ${voceMenu("consiglio", "👥", "Chi siamo", "Composizione del Consiglio e della Giunta")}
    ${voceMenu("ruoli", "⚖️", "Ruoli e regolamento", "Chi fa cosa · il regolamento in PDF")}
    ${voceMenu("plessi", "🏫", "Plessi", "Le scuole, i referenti e i contatti")}</div>`;
  legaMenu();
}
function viewMenuAdmin() {
  const ms = members(), nI = ms.filter(m => m.stato === "invitato").length, nG = ms.filter(m => m.stato !== "chiuso").length;
  $("#view").innerHTML = `<div class="card mcard">
    ${voceMenu("utenti", "🧑‍🤝‍🧑", "Consiglieri e account", `${nG} persone · crea account, credenziali, dimissioni`, nI ? `<span class="mbadge">${nI} ${nI === 1 ? "invito" : "inviti"}</span>` : "")}
    ${voceMenu("idee", "📣", "Novità da comunicare", "Scegli cosa far vedere agli utenti")}
    ${voceMenu("testi", "✏️", "Testi", "Invito WhatsApp per i genitori")}
    ${voceMenu("statistiche", "📊", "Statistiche", "Utilizzo del gruppo e giorni di utilizzo per utente")}
    ${voceMenu("copia", "💾", "Backup", "Scarica una copia di tutti i dati")}</div>
    <p class="hint" style="margin:0 6px">Solo tu vedi questa pagina. Gli aggiornamenti si rilasciano da «Sviluppatore», con il tasto che c’è solo sul Mac.</p>`;
  legaMenu();
}


/* ==========================================================================
   Le mie attività
   ========================================================================== */
const miaStanza = id => { const r = roomById(id); return !!(r && (r.mia || r.generale)); };
function myItems() {
  const d = S.data, mine = [];
  d.activities.filter(a => a.assegnata_a === me() && a.stato !== "fatto" && a.tipo !== "riunione")
    .filter(a => miaStanza(a.stanza_id)).forEach(a => mine.push({ kind: "a", id: a.id, act: a, title: a.titolo, day: a.giorno, room: a.stanza_id, sub: TIPO_LABEL[a.tipo] }));
  d.followups.filter(f => f.assegnato_a === me() && !f.fatto && miaStanza(f.stanza_id)).forEach(f => { const a = d.activities.find(x => x.id === f.attivita_id); if (!a) return;
    mine.push({ kind: "f", id: f.id, act: a, title: f.testo, day: f.scadenza, room: f.stanza_id, sub: "Follow-up di «" + a.titolo + "»" }); });
  return mine.sort((x, y) => (x.day || "9999").localeCompare(y.day || "9999"));
}
function myRow(x) {
  const late = x.day && x.day < today();
  return `<div class="my-it" data-open="${x.act.id}">
    ${x.kind === "f" ? `<button type="button" class="chk" data-fu="${x.id}" title="Segna come fatto" aria-label="Segna come fatto"></button>` : `<button type="button" class="chk" data-done="${x.id}" title="Segna l'attività come fatta" aria-label="Segna come fatta"></button>`}
    <div class="b"><span class="t">${esc(x.title)}</span>
      <span class="s">${rtag(x.room)}${x.day ? `<span class="${late ? "late" : ""}">${late ? "scaduta " : ""}${relDay(x.day)}</span>` : `<span>senza data</span>`}<span>${esc(x.sub)}</span></span></div></div>`;
}
function bindMyRows(after) {
  $$("[data-open]").forEach(el => el.onclick = e => { if (e.target.closest(".chk")) return; const a = S.data.activities.find(x => x.id === el.dataset.open); if (a) openActivity(a); });
  $$("[data-fu]").forEach(b => b.onclick = async e => { e.stopPropagation(); b.classList.add("on"); b.innerHTML = CHECK; await api.toggle_followup(b.dataset.fu); toast("Follow-up fatto"); await refresh(); if (after) after(); });
  $$("[data-done]").forEach(b => b.onclick = async e => { e.stopPropagation(); b.classList.add("on"); b.innerHTML = CHECK; await api.set_activity_state(b.dataset.done, "fatto"); toast("Attività fatta"); await refresh(); if (after) after(); });
}

function viewHome() {
  setTimeout(riquadroCdi, 0);
  const d = S.data, t = today(), t7 = addDays(t, 7);
  const items = myItems();
  const late = items.filter(x => x.day && x.day < t), week = items.filter(x => x.day && x.day >= t && x.day <= t7), later = items.filter(x => !x.day || x.day > t7);
  const meetings = d.activities.filter(a => a.tipo === "riunione" && a.giorno && a.giorno >= t && miaStanza(a.stanza_id) && rnStato(a) === "programma").slice(0, 5);
  const doneMine = d.activities.filter(a => a.assegnata_a === me() && a.stato === "fatto" && a.completata_il).sort((a, b) => b.completata_il.localeCompare(a.completata_il)).slice(0, 4);
  const next = meetings[0];
  const grp = (title, xs, cls) => xs.length ? `<div class="my-grp ${cls || ""}">${title} · ${xs.length}</div>${xs.map(myRow).join("")}` : "";
  $("#view").innerHTML = `
    <div class="card hn-fatto" id="h-fatto"></div>
    ${promemoriaVerbali()}
    ${cardWa()}
    <section class="hn-kpis">
      <button class="card hn-saldo" data-go="attivita"><span class="lbl">Da fare per me</span><span class="big num">${items.length}</span>
        <span class="note"><span class="chipy ${late.length ? "neg" : ""}">${late.length ? late.length + " in ritardo" : "niente in ritardo"}</span>in tutte le tue stanze</span></button>
      <button class="card" data-go="attivita"><span class="lbl">Questa settimana</span><span class="big num">${week.length}</span><span class="note">entro ${shortDate(t7)}</span></button>
      <button class="card" data-go="agenda"><span class="lbl">Prossima riunione</span><span class="big" style="font-size:22px">${next ? esc(relDay(next.giorno)) : "—"}</span><span class="note">${next ? esc(next.titolo) + (next.ora ? " · " + esc(next.ora) : "") : "nessuna in calendario"}</span></button>
      <button class="card" data-go="stanze"><span class="lbl">Le tue stanze</span><span class="big num">${openRooms().filter(r => r.mia).length}</span><span class="note">${openRooms().filter(r => r.mia).map(r => esc(r.nome)).slice(0, 3).join(", ")}</span></button>
    </section>
    <div class="card hn-cdi" id="h-cdi" hidden></div>
    <section class="hn-row">
      <div class="card"><div class="hn-head"><h2>Le mie cose da fare</h2>${openRooms().length ? `<button class="btn" id="h-new">+ Nuova attività</button>` : ""}</div>
        ${items.length ? `<div class="my-list">${grp("Scadute", late, "late")}${grp("Questa settimana", week)}${grp("Più avanti", later)}</div>` : `<p class="hn-empty">Niente assegnato a te: tutto in ordine.</p>`}</div>
      <div class="card"><h2>Prossime riunioni</h2>
        ${meetings.length ? meetings.map(a => { const dd = new Date(a.giorno + "T12:00:00");
          return `<div class="hn-due clickable" data-open="${a.id}"><div class="d"><b>${dd.getDate()}</b><span>${MESI_BREVI[dd.getMonth()]}</span></div><span class="n">${esc(a.titolo)}<br><small class="muted">${a.ora ? esc(a.ora) + " · " : ""}${esc((roomById(a.stanza_id) || {}).nome || "")}</small></span></div>`; }).join("")
          : `<p class="hn-empty">Nessuna riunione in calendario.</p>`}
        <h2 style="margin-top:20px">Fatte da te di recente</h2>
        ${doneMine.length ? doneMine.map(a => `<div class="hn-due clickable" data-open="${a.id}"><div class="d" style="color:var(--in)">${CHECK.replace("<svg", '<svg width="20" height="20" style="stroke:currentColor;fill:none;stroke-width:2.5"')}</div><span class="n">${esc(a.titolo)}<br><small class="muted">${relDay(a.completata_il)}</small></span></div>`).join("")
          : `<p class="hn-empty">Ancora niente.</p>`}</div>
    </section>`;
  disegnaFatto(); legaWa();
  $$("[data-pmv]").forEach(b => b.onclick = () => {
    const l = S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && (p => p && !p.approvato)(parseOdg(a.odg).pdf));
    if (l.length < 2) { const a = S.data.activities.find(x => x.id === b.dataset.pmv); if (a) openActivity(a); return; }
    modal(`<h2>Verbali da approvare</h2>${l.map(a => { const d = prossimaSedutaDopo(a); return `<button type="button" class="btn pmv-r" data-pmr="${a.id}">${esc(a.titolo)} · ${esc(shortDate(a.giorno))}<small>${d ? (d.giorno <= today() ? "seduta successiva il " + esc(shortDate(d.giorno)) + ": da segnare approvato" : "si approva il " + esc(shortDate(d.giorno))) : "prossima seduta non ancora in Agenda"}</small></button>`; }).join("")}
      <div class="actions"><div class="grow"></div><button type="button" class="btn link" id="pmr-no">Chiudi</button></div>`);
    $("#mform").style.width = "460px"; $("#pmr-no").onclick = closeModal;
    $$("[data-pmr]").forEach(x => x.onclick = () => { const a = S.data.activities.find(z => z.id === x.dataset.pmr); closeModal(); if (a) setTimeout(() => openActivity(a), 120); }); });
  if (DOCS.list === null && !DOCS.caricando) { DOCS.caricando = true; api.docs("").then(r => { DOCS.caricando = false; if (!r.error && DOCS.list === null) { DOCS.list = r.docs || []; if (S.view === "home") disegnaFatto(); } }); }
  $$("#view [data-go]").forEach(b => b.onclick = () => goView(b.dataset.go));
  if ($("#h-new")) $("#h-new").onclick = () => openActivityForm(null, { assegnata_a: me() });
  bindMyRows();
}
/* ---------- «Cosa è stato fatto»: le ultime novità nelle stanze di cui fai parte ---------- */
let FATTO_TUTTO = false, VISTO_PRIMA = null, FATTO_APERTO = false;
// l'ultima volta che hai aperto l'app (si ricorda su questo telefono): le cose successive sono «nuove»
function vistoPrima() {
  if (VISTO_PRIMA !== null) return VISTO_PRIMA;
  const k = "cdi-visto-" + me(); let v = "";
  try { v = localStorage.getItem(k) || ""; localStorage.setItem(k, new Date().toISOString()); } catch (e) { }
  return (VISTO_PRIMA = v);
}
function eventiFatti(giorni) {
  const d = S.data, lim = addDays(today(), -giorni), out = [], att = id => d.activities.find(a => a.id === id);
  const chi = id => (memberName(id) || "Qualcuno").split(" ")[0];
  const fa = (id, v, senza) => !id ? senza : id === me() ? `Hai ${v}` : `<b>${esc(chi(id))}</b> ha ${v}`;
  const quando = x => String(x || "").slice(0, 10);
  for (const a of d.activities) {
    if (a.deleted_at || !miaStanza(a.stanza_id)) continue;
    if (a.tipo !== "riunione" && a.stato === "fatto" && a.completata_il && a.completata_il >= lim)
      out.push({ g: a.completata_il, ico: "✅", t: `${fa(a.assegnata_a, "completato", "Completata")} «${esc(a.titolo)}»`, room: a.stanza_id, open: a.id, da: a.assegnata_a });
    if (a.tipo === "riunione") { const o = parseOdg(a.odg);
      if (a.giorno && a.giorno >= lim && a.giorno < today() && !o.annullata) {
        const dec = o.punti.filter(p => p.d).length;
        out.push({ g: a.giorno, ico: "🏛️", t: `Si è tenuta la riunione «${esc(a.titolo)}»${dec ? ` · ${dec} ${dec === 1 ? "decisione" : "decisioni"}` : ""}`, room: a.stanza_id, open: a.id }); }
      if (o.pdf && o.pdf.data && o.pdf.data >= lim) out.push({ g: o.pdf.data, ico: "📄", t: `È pronto il verbale di «${esc(a.titolo)}»`, room: a.stanza_id, open: a.id });
    }
  }
  for (const f of d.followups) {
    if (!f.fatto || !f.updated_at || quando(f.updated_at) < lim || !miaStanza(f.stanza_id)) continue; const a = att(f.attivita_id); if (!a) continue;
    out.push({ g: quando(f.updated_at), ico: "☑️", t: `${fa(f.assegnato_a, "chiuso", "Chiuso")} il follow-up «${esc(f.testo)}» di «${esc(a.titolo)}»`, room: f.stanza_id, open: a.id, da: f.assegnato_a });
  }
  for (const c of (d.commenti || [])) {
    if (quando(c.creato_il) < lim || !miaStanza(c.stanza_id)) continue; const a = att(c.attivita_id); if (!a || a.deleted_at) continue;
    out.push({ g: quando(c.creato_il), ord: c.creato_il, ico: "💬", t: `${fa(c.autore, "commentato", "Commento su")} «${esc(a.titolo)}»: <span class="muted">“${esc(c.testo)}”</span>`, room: c.stanza_id, open: a.id, da: c.autore });
  }
  for (const x of (DOCS.list || [])) {
    if (!x.creato_il || quando(x.creato_il) < lim || !miaStanza(x.stanza_id)) continue;
    out.push({ g: quando(x.creato_il), ord: x.creato_il, ico: "📎", t: `${fa(x.caricato_da, "caricato", "Nuovo documento:")} ${esc((x.tipo || "documento").toLowerCase())} «${esc(x.titolo)}»`, room: x.stanza_id, doc: x.id, da: x.caricato_da });
  }
  return out.sort((x, y) => (y.g + (y.ord || "")).localeCompare(x.g + (x.ord || "")));
}
function disegnaFatto() {
  const box = $("#h-fatto"); if (!box) return;
  const visto = vistoPrima(), nuovo = e => !!visto && e.da !== me() && (e.ord ? e.ord > visto : e.g > visto.slice(0, 10));   // quello che hai fatto tu non è una novità
  const tutti = eventiFatti(30); tutti.forEach(e => e.nuovo = nuovo(e));
  const nN = tutti.filter(e => e.nuovo).length;
  // chiuso il «Mostra tutto»: se ci sono novità si vedono solo quelle, altrimenti le ultime 4
  const l = FATTO_TUTTO ? tutti : nN ? tutti.filter(e => e.nuovo).slice(0, 8) : tutti.slice(0, 4), t = today(), ieri = addDays(t, -1);
  const etich = g => g === t ? "Oggi" : g === ieri ? "Ieri" : (() => { const q = new Date(g + "T12:00:00"); return `${GIORNI[q.getDay()].replace(/^./, c => c.toUpperCase())} ${q.getDate()} ${MESI[q.getMonth()]}`; })();
  let ult = "", h = "";
  for (const e of l) { if (e.g !== ult) { h += `<div class="ff-g">${esc(etich(e.g))}</div>`; ult = e.g; }
    h += `<div class="ff-i clickable${e.nuovo ? " nuovo" : ""}" ${e.open ? `data-ffa="${e.open}"` : `data-ffd="${e.doc}"`}><span class="ff-ico" aria-hidden="true">${e.ico}</span><span class="ff-t">${e.t}${rtag(e.room)}</span></div>`; }
  // banner chiuso: una riga con le novità e l'ultima cosa successa; si apre toccandolo
  const primo = tutti.find(e => e.nuovo) || tutti[0], anteprima = primo ? primo.t.replace(/<[^>]+>/g, "") : "";
  box.classList.toggle("aperto", FATTO_APERTO); box.classList.toggle("con-nuove", nN > 0);
  box.innerHTML = `<button type="button" class="ff-banner" id="ff-ban" aria-expanded="${FATTO_APERTO}">
      <span class="ff-bico" aria-hidden="true">${nN ? "🔔" : "🗂️"}</span>
      <span class="ff-btxt"><b>Cosa è stato fatto</b><span>${nN ? `${nN === 1 ? "1 novità" : nN + " novità"} dall’ultima volta` : tutti.length ? "ultimi 30 giorni, nelle tue stanze" : "niente di nuovo negli ultimi 30 giorni"}${!FATTO_APERTO && anteprima ? ` · ${esc(anteprima)}` : ""}</span></span>
      ${nN ? `<span class="ff-nuove">${nN}</span>` : ""}<span class="ff-fr" aria-hidden="true">›</span></button>
    ${FATTO_APERTO ? `<div class="ff-corpo">${l.length ? h : `<p class="hn-empty">Negli ultimi 30 giorni non è successo niente nelle tue stanze.</p>`}
    ${tutti.length > l.length || FATTO_TUTTO ? `<button type="button" class="btn link" id="ff-piu">${FATTO_TUTTO ? "Mostra meno" : `Mostra tutto (${tutti.length})`}</button>` : ""}</div>` : ""}`;
  $("#ff-ban").onclick = () => { FATTO_APERTO = !FATTO_APERTO; disegnaFatto(); };
  $$("[data-ffa]", box).forEach(el => el.onclick = () => { const a = S.data.activities.find(x => x.id === el.dataset.ffa); if (a) openActivity(a); });
  $$("[data-ffd]", box).forEach(el => el.onclick = () => goView("documenti"));
  if ($("#ff-piu")) $("#ff-piu").onclick = () => { FATTO_TUTTO = !FATTO_TUTTO; disegnaFatto(); };
}


/* ==========================================================================
   Calendario e agenda
   ========================================================================== */
function viewCalendario() {
  const [y, m] = S.month.split("-").map(Number);
  const first = new Date(y, m - 1, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const acts = roomActs().filter(a => a.giorno);
  const t = today();
  let cells = "";
  const lead = (first.getDay() + 6) % 7, nDays = new Date(y, m, 0).getDate(), total = Math.ceil((lead + nDays) / 7) * 7;
  for (let i = 0; i < total; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const iso = isoOf(d), out = d.getMonth() !== m - 1;
    const evs = acts.filter(a => a.giorno === iso);
    cells += `<div class="cal-d${out ? " out" : ""}${iso === t ? " today" : ""}${evs.length ? " has" : ""}" data-day="${iso}"><span class="n">${d.getDate()}</span>
      ${evs.slice(0, 3).map(a => { const r = roomById(a.stanza_id) || { colore: "#5C6470" };
        return `<button type="button" class="cal-e t-${a.tipo}${(a.stato === "fatto" && a.tipo !== "riunione") || (a.tipo === "riunione" && parseOdg(a.odg).annullata) ? " done" : ""}" data-ev="${a.id}" style="--rc:${r.colore}" title="${esc(a.titolo)}">${a.ora ? esc(a.ora) + " " : ""}${esc(a.titolo)}</button>`; }).join("")}
      ${evs.length > 3 ? `<span class="cal-more">+${evs.length - 3} altre</span>` : ""}</div>`;
  }
  $("#view").innerHTML = `<div class="cal"><div class="cal-h">${GG.map(g => `<div>${g}</div>`).join("")}</div><div class="cal-g">${cells}</div></div>
    <div class="cal-leg"><span><i class="t-riunione"></i>Riunione</span><span><i class="t-scadenza"></i>Scadenza</span><span><i class="t-attivita"></i>Attività</span><span><i class="done"></i>Fatta</span></div>
    <p class="hint" style="margin-top:8px">Tocca un giorno per aggiungere un'attività in quella data. ${S.room ? "" : "Stai vedendo tutte le stanze."}</p>`;
  $$("[data-ev]").forEach(b => b.onclick = e => { if (window.matchMedia("(max-width: 820px)").matches) return; e.stopPropagation(); const a = S.data.activities.find(x => x.id === b.dataset.ev); if (a) openActivity(a); });
  const narrow = window.matchMedia("(max-width: 820px)").matches;
  $$("[data-day]").forEach(c => c.onclick = () => {
    // sul telefono le voci sono righine: toccando un giorno con impegni si apre l'agenda da quel giorno
    if (narrow && c.querySelector("[data-ev]")) { S.agendaFrom = c.dataset.day; return goView("agenda"); }
    if (openRooms().length) openActivityForm(null, { giorno: c.dataset.day }); });
  $$(".cal-more").forEach(x => x.onclick = e => { e.stopPropagation(); const day = x.closest("[data-day]").dataset.day; S.agendaFrom = day; goView("agenda"); });
}

function viewAgenda() {
  const from = S.agendaFrom || today(); S.agendaFrom = null;
  const to = addDays(from, 56);
  const acts = roomActs().filter(a => a.giorno && a.giorno >= from && a.giorno <= to);
  const days = [...new Set(acts.map(a => a.giorno))].sort();
  const undated = roomActs().filter(a => !a.giorno && a.stato !== "fatto");
  $("#view").innerHTML = `<div class="card">${days.length ? days.map(day => { const dd = new Date(day + "T12:00:00");
      return `<div class="agenda-day"><div class="d"><b>${dd.getDate()}</b><span>${GIORNI[dd.getDay()].slice(0, 3)} ${MESI_BREVI[dd.getMonth()]}</span></div>
        <div class="items">${acts.filter(a => a.giorno === day).map(actLine).join("")}</div></div>`; }).join("")
    : `<p class="hn-empty">Niente in calendario nelle prossime 8 settimane${S.room ? " in questa stanza" : ""}.</p>`}</div>
    ${undated.length ? `<div class="card" style="margin-top:16px"><h2>Senza data</h2><div class="my-list">${undated.map(actLine).join("")}</div></div>` : ""}`;
  $$("[data-open]").forEach(el => el.onclick = () => { const a = S.data.activities.find(x => x.id === el.dataset.open); if (a) openActivity(a); });
}
function actLine(a) {
  const f = fupsOf(a.id), done = f.filter(x => x.fatto).length;
  return `<div class="my-it" data-open="${a.id}"><div class="b"><span class="t">${a.ora ? esc(a.ora) + " · " : ""}${esc(a.titolo)}</span>
    <span class="s"><span class="tipo">${TIPO_LABEL[a.tipo]}</span>${a.tipo !== "riunione" ? `<span class="badge ${STATO_BADGE[statoDi(a)]}">${STATO_LABEL[statoDi(a)]}</span>` : ""}
    ${a.assegnata_a ? `<span>${esc(memberName(a.assegnata_a))}</span>` : ""}${f.length ? `<span>${done}/${f.length} follow-up</span>` : ""}${a.n_comm ? `<span>${a.n_comm} commenti</span>` : ""}</span></div></div>`;
}

/* ==========================================================================
   Attività
   ========================================================================== */
function viewAttivita() {
  const all = roomActs().filter(a => a.tipo !== "riunione" || S.actFilter !== "aperte");
  const list = all.filter(a => S.actFilter === "tutte" ? true : S.actFilter === "fatte" ? (a.tipo === "riunione" ? rnStato(a) !== "programma" : a.stato === "fatto") : a.tipo === "riunione" ? rnStato(a) === "programma" : a.stato !== "fatto");
  list.sort((a, b) => S.actFilter === "fatte" ? (b.completata_il || "").localeCompare(a.completata_il || "") : (a.giorno || "9999").localeCompare(b.giorno || "9999"));
  $("#view").innerHTML = `
    <div class="toolbar2"><div class="seg" id="af-seg"><button type="button" data-f="aperte">Aperte</button><button type="button" data-f="fatte">Fatte</button><button type="button" data-f="tutte">Tutte</button></div>
      <span class="muted">${list.length} ${list.length === 1 ? "voce" : "voci"}</span><div class="grow"></div>
      ${openRooms().length ? `<button class="btn primary" id="a-new">+ Nuova attività</button>` : ""}</div>
    ${list.length ? `<div class="act-list">${list.map(a => { const f = fupsOf(a.id), done = f.filter(x => x.fatto).length;
      return `<button type="button" class="card act-card" data-open="${a.id}">
        <div class="atop"><span class="tipo">${TIPO_LABEL[a.tipo]}</span>${rtag(a.stanza_id)}${a.tipo !== "riunione" ? `<span class="badge ${STATO_BADGE[statoDi(a)]}">${STATO_LABEL[statoDi(a)]}</span>` : ""}</div>
        <h3>${esc(a.titolo)}</h3>
        <div class="meta">${a.assegnata_a ? `${av(a.assegnata_a)}<span>${esc(memberName(a.assegnata_a))}</span>` : `<span>Nessun responsabile</span>`}
          ${a.giorno ? `<span class="${isLate(a) ? "out" : ""}">${isLate(a) ? "scaduta " : ""}${relDay(a.giorno)}${a.ora ? " · " + esc(a.ora) : ""}</span>` : ""}${a.n_comm ? `<span>${a.n_comm} ${a.n_comm === 1 ? "commento" : "commenti"}</span>` : ""}</div>
        ${f.length ? `<div class="prog" title="${done} di ${f.length} follow-up fatti"><div style="width:${Math.round(done / f.length * 100)}%"></div></div><span class="muted" style="font-size:12px">${done} di ${f.length} follow-up fatti</span>` : ""}
      </button>`; }).join("")}</div>`
    : `<div class="card"><p class="hn-empty">${S.actFilter === "fatte" ? "Nessuna attività fatta" : "Nessuna attività aperta"}${S.room ? " in questa stanza" : ""}.</p></div>`}`;
  $$("#af-seg button").forEach(b => { b.classList.toggle("on", b.dataset.f === S.actFilter); b.onclick = () => { S.actFilter = b.dataset.f; viewAttivita(); }; });
  if ($("#a-new")) $("#a-new").onclick = () => openActivityForm(null, {});
  $$("[data-open]").forEach(el => el.onclick = () => { const a = S.data.activities.find(x => x.id === el.dataset.open); if (a) openActivity(a); });
}

/* ---------- finestra modale ---------- */
function modal(html) {
  closeModal();
  const o = document.createElement("div"); o.className = "overlay"; o.id = "overlay";
  o.innerHTML = `<form class="modal" id="mform">${html}</form>`;
  o.onmousedown = e => { if (e.target === o) closeModal(); };
  document.body.appendChild(o); return o;
}
function closeModal() { $("#overlay")?.remove(); }
const memberOptions = (sel, roomId, emptyLabel = "Nessuno") => {
  const r = roomById(roomId); const ids = r ? r.membri : activeMembers().map(m => m.id);
  return `<option value="">${emptyLabel}</option>` + activeMembers().filter(m => ids.includes(m.id) || m.id === sel).map(m => `<option value="${m.id}"${m.id === sel ? " selected" : ""}>${esc(m.nome)}${m.id === me() ? " (io)" : ""}</option>`).join("");
};

function openActivityForm(a, preset) {
  const x = a || Object.assign({ tipo: "attivita", stato: "da_fare", stanza_id: (puoScrivere(roomById(S.room)) && S.room) || (writeRooms().find(r => r.generale) || writeRooms()[0] || {}).id }, preset || {});
  modal(`<h2>${a ? "Modifica" : "Nuova"} ${a ? TIPO_LABEL[x.tipo].toLowerCase() : "attività"}</h2>
    <div class="f"><span>Tipo</span><div class="seg" id="t-seg">${Object.entries(TIPO_LABEL).map(([k, l]) => `<button type="button" data-t="${k}">${l}</button>`).join("")}</div></div>
    <label class="f"><span>Titolo</span><input type="text" id="a-tit" value="${esc(x.titolo || "")}" maxlength="200" required></label>
    <div class="row2"><label class="f"><span>Stanza</span><select id="a-room">${writeRooms().map(r => `<option value="${r.id}"${r.id === x.stanza_id ? " selected" : ""}>${esc(r.nome)}</option>`).join("")}</select></label>
      <label class="f" id="a-who-f"><span>Responsabile</span><select id="a-who">${memberOptions(x.assegnata_a, x.stanza_id)}</select></label></div>
    <div class="row2"><label class="f"><span id="a-day-l">Entro il</span><input type="date" id="a-day" value="${esc(x.giorno || "")}"></label>
      <label class="f" id="a-ora-f"><span>Ora</span><input type="time" id="a-ora" value="${esc(x.ora || "")}"></label>
      <div class="f" id="a-st-f"><span>Stato</span><div class="seg" id="s-seg">${Object.entries(STATO_LABEL).map(([k, l]) => `<button type="button" data-s="${k}">${l}</button>`).join("")}</div></div></div>
    <div id="odg-f" class="odg-f"><div class="odg-h"><span>Ordine del giorno</span><small id="odg-tot"></small></div>
      <div id="odg-list"></div>
      <div class="odg-btns"><button type="button" class="btn" id="odg-add">+ Aggiungi punto</button><button type="button" class="btn link" id="odg-std">Inserisci i punti fissi</button></div></div>
    <label class="f"><span id="a-desc-l">Descrizione (facoltativa)</span><textarea id="a-desc" rows="3">${esc(x.descrizione || "")}</textarea></label>
    <p class="err" id="a-err"></p>
    <div class="actions">${a ? `<button type="button" class="btn danger" id="a-del">Elimina</button>` : ""}<div class="grow"></div><button type="button" class="btn" id="a-no">Annulla</button><button class="btn primary">Salva</button></div>`);
  $("#mform").style.width = "620px";
  let tipo = x.tipo, stato = statoDi(x);
  let odg = parseOdg(x.odg).punti; const presenti = parseOdg(x.odg).presenti, pdfVb = parseOdg(x.odg).pdf;
  const drawOdg = () => {
    const opts = sel => memberOptions(sel, $("#a-room").value, "Relatore");
    $("#odg-list").innerHTML = odg.map((p, i) => `<div class="odg-r" data-i="${i}"><b class="odg-n">${i + 1}</b>
      <input type="text" class="odg-t" value="${esc(p.t)}" maxlength="200" placeholder="Punto da discutere" aria-label="Punto ${i + 1}">
      <select class="odg-chi" aria-label="Relatore">${opts(p.chi)}</select>
      <label class="odg-min"><input type="number" min="0" max="480" step="5" value="${p.min || ""}" placeholder="min" aria-label="Minuti"><span>min</span></label>
      <span class="odg-mv"><button type="button" data-up="${i}" aria-label="Sposta su"${i ? "" : " disabled"}>↑</button><button type="button" data-dn="${i}" aria-label="Sposta giù"${i < odg.length - 1 ? "" : " disabled"}>↓</button><button type="button" data-rm="${i}" aria-label="Togli">×</button></span></div>`).join("")
      || `<p class="hint" style="margin:4px 0">Nessun punto ancora: aggiungi gli argomenti da discutere.</p>`;
    const read = () => { odg = readOdg(); };
    $$("#odg-list input, #odg-list select").forEach(el => el.oninput = el.onchange = () => { read(); odgTotal(); });
    $$("[data-up]").forEach(b => b.onclick = () => { read(); const i = +b.dataset.up; [odg[i - 1], odg[i]] = [odg[i], odg[i - 1]]; drawOdg(); });
    $$("[data-dn]").forEach(b => b.onclick = () => { read(); const i = +b.dataset.dn; [odg[i + 1], odg[i]] = [odg[i], odg[i + 1]]; drawOdg(); });
    $$("[data-rm]").forEach(b => b.onclick = () => { read(); odg.splice(+b.dataset.rm, 1); drawOdg(); });
    odgTotal();
  };
  const odgTotal = () => { const m = odg.reduce((a, p) => a + (p.min || 0), 0), end = endTime($("#a-ora").value, m);
    $("#odg-tot").textContent = m ? `durata prevista ${durata(m)}${end ? ` · fine verso le ${end}` : ""}` : ""; };
  // rilegge i punti dal modulo tenendo le decisioni già scritte nel verbale
  const readOdg = () => $$("#odg-list .odg-r").map(r => ({ ...(odg[+r.dataset.i] || {}), t: $(".odg-t", r).value, chi: $(".odg-chi", r).value || null, min: parseInt($(".odg-min input", r).value, 10) || 0 }));
  $("#odg-add").onclick = () => { odg = readOdg();
    // il nuovo punto va prima di «Varie ed eventuali», che resta sempre in fondo
    const last = odg.length && /^varie/i.test(odg[odg.length - 1].t.trim()) ? odg.length - 1 : odg.length;
    odg.splice(last, 0, { t: "", chi: null, min: 15 }); drawOdg(); $$("#odg-list .odg-t")[last].focus(); };
  $("#odg-std").onclick = () => { odg = readOdg().filter(p => p.t.trim());
    const have = new Set(odg.map(p => p.t.toLowerCase()));
    if (!have.has(ODG_FISSI[0].t.toLowerCase())) odg.unshift({ ...ODG_FISSI[0] });
    if (!have.has(ODG_FISSI[1].t.toLowerCase())) odg.splice(1, 0, { ...ODG_FISSI[1] });
    if (!have.has(ODG_FISSI[2].t.toLowerCase())) odg.push({ ...ODG_FISSI[2] });
    drawOdg(); };
  $("#a-ora").addEventListener("input", () => odgTotal());
  const sync = () => {
    $$("#t-seg button").forEach(b => b.classList.toggle("on", b.dataset.t === tipo));
    $$("#s-seg button").forEach(b => b.classList.toggle("on", b.dataset.s === stato));
    $("#a-ora-f").hidden = tipo !== "riunione"; $("#a-st-f").hidden = tipo === "riunione"; $("#a-who-f").hidden = tipo === "riunione";
    $("#a-day-l").textContent = tipo === "attivita" ? "Entro il (facoltativo)" : "Giorno";
    $("#odg-f").hidden = tipo !== "riunione"; $("#mform").style.width = tipo === "riunione" ? "760px" : "620px";
    $("#a-desc-l").textContent = tipo === "riunione" ? "Note (luogo, link della videochiamata…)" : "Descrizione (facoltativa)";
    if (tipo === "riunione" && !odg.length && !a) { odg = ODG_FISSI.slice(0, 1).concat([{ t: "", chi: null, min: 20 }], ODG_FISSI.slice(2)).map(p => ({ ...p })); drawOdg(); }
  };
  $$("#t-seg button").forEach(b => b.onclick = () => { tipo = b.dataset.t; sync(); });
  $$("#s-seg button").forEach(b => b.onclick = () => { stato = b.dataset.s; sync(); });
  $("#a-room").onchange = () => { $("#a-who").innerHTML = memberOptions($("#a-who").value, $("#a-room").value); odg = readOdg(); drawOdg(); };
  drawOdg(); sync(); $("#a-tit").focus();
  $("#a-no").onclick = () => a ? openActivity(a) : closeModal();
  if ($("#a-del")) $("#a-del").onclick = async () => {
    if (!confirm("Eliminare questa voce con i suoi follow-up e commenti?")) return;
    const r = await api.delete_activity(a.id); if (r.error) return $("#a-err").textContent = r.error;
    closeModal(); toast("Eliminata"); refresh();
  };
  $("#mform").onsubmit = async e => { e.preventDefault();
    const r = await api.save_activity({ id: a && a.id, tipo, stato, titolo: $("#a-tit").value, stanza_id: $("#a-room").value,
      assegnata_a: tipo === "riunione" ? null : $("#a-who").value, giorno: $("#a-day").value, ora: $("#a-ora").value, descrizione: $("#a-desc").value,
      odg: tipo === "riunione" ? { punti: readOdg().filter(p => p.t.trim()), presenti, pdf: pdfVb, annullata: parseOdg(x.odg).annullata, conv: parseOdg(x.odg).conv, numero: parseOdg(x.odg).numero, integr: parseOdg(x.odg).integr, wa: parseOdg(x.odg).wa } : null });
    if (r.error) return $("#a-err").textContent = r.error;
    toast("Salvato"); await refresh();
    const saved = S.data.activities.find(z => z.id === r.id); if (saved) openActivity(saved); else closeModal();
  };
}


/* ---------- ordine del giorno delle riunioni ---------- */
const ODG_FISSI = [
  { t: "Approvazione del verbale della riunione precedente", chi: null, min: 5 },
  { t: "Comunicazioni", chi: null, min: 10 },
  { t: "Varie ed eventuali", chi: null, min: 10 },
];
function parseOdg(v) {
  let x; try { x = typeof v === "string" ? JSON.parse(v) : v; } catch (e) { x = null; }
  if (Array.isArray(x)) x = { punti: x };
  x = x && typeof x === "object" ? x : {};
  return { punti: (Array.isArray(x.punti) ? x.punti : []).filter(p => p && p.t), presenti: Array.isArray(x.presenti) ? x.presenti : [], pdf: x.pdf && (x.pdf.path || x.pdf.doc) ? x.pdf : null, annullata: x.annullata === true, conv: x.conv || null, numero: Number.isInteger(x.numero) ? x.numero : null, integr: Array.isArray(x.integr) ? x.integr : [], wa: x.wa && typeof x.wa === "object" && x.wa.testo ? x.wa : null };
}
// stato di una riunione: deciso a mano (svolta/annullata) oppure dalla data
const rnStato = a => parseOdg(a.odg).annullata ? "annullata" : a.stato === "fatto" || (a.giorno || "9999") < today() ? "svolta" : "programma";
const RN_STATI = { programma: "In programma", svolta: "Svolta", annullata: "Annullata" };
const durata = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) + " min" : ""}` : `${m} min`;
function endTime(ora, mins) { const mm = /^(\d{1,2}):(\d{2})/.exec(ora || ""); if (!mm || !mins) return ""; const t = (+mm[1]) * 60 + (+mm[2]) + mins; return `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`; }
const hasVerbale = a => { const o = parseOdg(a.odg); return o.presenti.length > 0 || o.punti.some(p => p.d); };
function odgHtml(a) {
  const o = parseOdg(a.odg), p = o.punti, tot = p.reduce((s, x) => s + (x.min || 0), 0), end = endTime(a.ora, tot);
  const room = roomById(a.stanza_id), canWrite = puoScrivere(room), vb = hasVerbale(a);
  if (!p.length) return canWrite ? `<div class="ad-sec">Ordine del giorno</div><p class="hint" style="margin:0 0 6px">Ancora da preparare. <button type="button" class="btn link" id="odg-add-btn">Scrivi l'ordine del giorno</button></p>` : "";
  return `<div class="ad-sec">${vb ? "Ordine del giorno e verbale" : "Ordine del giorno"}${tot ? ` · ${durata(tot)}${end ? `, fine verso le ${end}` : ""}` : ""}</div>
    ${o.presenti.length ? `<p class="vb-pres"><b>Presenti:</b> ${o.presenti.map(id => esc(memberName(id))).join(", ")}</p>` : ""}
    <ol class="odg-v">${p.map(x => `<li><span class="odg-vt">${esc(x.t)}</span>${x.agg ? ` <span class="odg-agg">integrazione</span>` : ""}<span class="odg-vm">${x.chi ? esc(memberName(x.chi)) : ""}${x.chi && x.min ? " · " : ""}${x.min ? x.min + " min" : ""}</span>
      ${x.d ? `<div class="odg-d"><b>Deciso:</b> ${esc(x.d)}</div>` : ""}</li>`).join("")}</ol>
    <div class="odg-share">${canWrite ? `<button type="button" class="btn primary" id="vb-edit">${vb ? "Modifica il verbale" : "Scrivi il verbale"}</button>` : ""}
      <button type="button" class="btn" id="odg-copy">Copia</button><button type="button" class="btn" id="odg-wa">Invia su WhatsApp</button></div>`;
}
function odgText(a) {
  const o = parseOdg(a.odg), p = o.punti, tot = p.reduce((s, x) => s + (x.min || 0), 0), end = endTime(a.ora, tot), room = roomById(a.stanza_id), vb = hasVerbale(a);
  const head = [`*${vb ? "Verbale · " : ""}${a.titolo}*`, `📅 ${a.giorno ? longDate(a.giorno).replace(/^./, c => c.toUpperCase()) : ""}${a.ora ? ` alle ${a.ora}` : ""}${end && !vb ? ` (fine verso le ${end})` : ""}`];
  if (room && !room.generale) head.push(`📁 ${room.nome}`);
  if (a.descrizione) head.push(`📍 ${a.descrizione}`);
  if (o.presenti.length) head.push(`👥 Presenti: ${o.presenti.map(memberName).join(", ")}`);
  return [...head, "", "*Ordine del giorno*", ...p.map((x, i) => `${i + 1}. ${x.t}${x.chi ? ` (${memberName(x.chi)})` : ""}${x.min && !vb ? ` · ${x.min} min` : ""}${x.d ? `\n   ✅ ${x.d}` : ""}`)].join("\n");
}
function openVerbale(a) {
  const o = parseOdg(a.odg), room = roomById(a.stanza_id);
  const ids = room ? room.membri : activeMembers().map(m => m.id);
  const pres = new Set(o.presenti);
  modal(`<h2>Verbale · ${esc(a.titolo)}</h2>
    <p class="hint" style="margin-top:-4px">${a.giorno ? esc(longDate(a.giorno)) : ""}${a.ora ? " · " + esc(a.ora) : ""}. Scrivi per ogni punto cosa si è deciso: lo vedono tutti i membri della stanza.</p>
    <div class="ad-sec">Presenti</div>
    <div class="vb-chips">${activeMembers().filter(m => ids.includes(m.id) || pres.has(m.id)).map(m => `<label class="vb-chip"><input type="checkbox" value="${m.id}"${pres.has(m.id) ? " checked" : ""}><span>${esc(m.nome)}</span></label>`).join("")}</div>
    <div class="ad-sec">Ordine del giorno</div>
    ${o.punti.map((x, i) => `<div class="vb-p"><div class="vb-t"><b>${i + 1}.</b> ${esc(x.t)}${x.chi ? ` <small>· ${esc(memberName(x.chi))}</small>` : ""}</div>
      <textarea class="vb-d" data-i="${i}" rows="2" maxlength="2000" placeholder="Cosa si è deciso (chi fa cosa, entro quando…)">${esc(x.d || "")}</textarea></div>`).join("")}
    <p class="hint">Le cose da fare decise in riunione puoi aggiungerle anche come follow-up, così finiscono nelle attività di chi se ne occupa.</p>
    <p class="err" id="vb-err"></p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="vb-no">Annulla</button><button class="btn primary">Salva il verbale</button></div>`);
  $("#mform").style.width = "700px";
  $("#vb-no").onclick = () => openActivity(a);
  $("#mform").onsubmit = async e => { e.preventDefault();
    const punti = o.punti.map((x, i) => ({ ...x, d: $(`.vb-d[data-i="${i}"]`).value }));
    const presenti = $$(".vb-chip input:checked").map(c => c.value);
    const r = await api.save_minutes(a.id, { punti, presenti, pdf: o.pdf, annullata: o.annullata, conv: o.conv, numero: o.numero, integr: o.integr, wa: o.wa }); if (r.error) return $("#vb-err").textContent = r.error;
    toast("Verbale salvato"); await refresh(); const n = S.data.activities.find(z => z.id === a.id); if (n) openActivity(n); else closeModal(); };
}

/* ---------- convocazione del Consiglio d'Istituto: dal testo del PDF a riunioni con ordine del giorno ---------- */
function parseConvocazione(txt) {
  const MESI_L = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  const T = String(txt || "").replace(/\r/g, "").replace(/[ \t]+/g, " ");
  const lines = T.split("\n").map(l => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const p2 = n => String(n).padStart(2, "0");
  // giorno: il primo «18 dicembre 2026» del testo (le date in cifre di solito sono quelle del protocollo)
  let giorno = "";
  const dm = new RegExp(`(\\d{1,2})\\s*[°º]?\\s+(${MESI_L.join("|")})\\s+(\\d{4})`, "i").exec(T);
  if (dm) giorno = `${dm[3]}-${p2(MESI_L.indexOf(dm[2].toLowerCase()) + 1)}-${p2(dm[1])}`;
  else { const dn = /giorno\s+(?:[a-zì]+\s+)?(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/i.exec(T); if (dn) giorno = `${dn[3]}-${p2(dn[2])}-${p2(dn[1])}`; }
  // luogo
  let luogo = ""; const lm = /presso\s+(?:la |il |lo |l[’'] ?|i |gli |le )?([^\n]+)/i.exec(T);
  if (lm) luogo = lm[1].split(/\s+(?:articolat[ao]|alle ore|dalle ore|con il seguente|per discutere)\b/i)[0].replace(/[,;:.]+$/, "").trim();
  if (luogo) luogo = luogo.charAt(0).toUpperCase() + luogo.slice(1);
  // protocollo
  let prot = ""; const pm = /PROTOCOLLO\s*-\s*0*(\d+)\s*-\s*(\d{2}\/\d{2}\/\d{4})/i.exec(T) || /Prot(?:ocollo)?\.?\s*(?:n\.?|n°)?\s*(\d{2,})(?:\/[A-Za-z0-9.]+)?[^\n\d]{0,30}(\d{1,2}\/\d{1,2}\/\d{4})/i.exec(T);
  if (pm) prot = `prot. ${pm[1]} del ${pm[2]}`;
  const ore = s => { const m = /(\d{1,2})[.:,](\d{2})/.exec(s || ""); return m ? `${p2(m[1])}:${m[2]}` : ""; };
  const STOP = /^(\d\s*[ªa°º]?\s*parte\b|cordial|distinti|saluti|il dirigente|la dirigente|il presidente|la presidente|firmato|documento firmato|si ricorda|si invita|si prega|la presente|in attesa|f\.to|pdic\d|ai sensi del codice)/i;
  const marks = []; lines.forEach((l, i) => { if (/ordine del giorno|o\.\s?d\.\s?g\./i.test(l)) marks.push(i); });
  const sedute = [];
  marks.forEach((k, si) => {
    const from = si ? marks[si - 1] + 1 : 0, head = lines.slice(from, k + 1);
    const headTxt = head.join("\n");
    const tl = [...head].reverse().find(l => /\bparte\b|\bseduta\b|\bsessione\b|\badunanza\b/i.test(l)) || "";
    let titolo = ""; const tm = /(seduta|sessione|adunanza)\s+([a-zà-ù' ]+?)(?=\s*[(\-–,:]|\s+(?:dalle|alle|ore|presiedut|per|del|il|la|in|nel|giorno|con)\b|$)/i.exec(tl);
    if (tm) titolo = (tm[1] + " " + tm[2]).trim();
    const dalle = /dalle\s+ore\s+(\d{1,2}[.:,]\d{2})(?:\s+alle\s+ore\s+(\d{1,2}[.:,]\d{2}))?/i.exec(headTxt);
    const alle = /\b(?:alle|ore)\s+(?:ore\s+)?(\d{1,2}[.:,]\d{2})/i.exec(headTxt);
    const pres = /presiedut[ao]\s+(?:dal(?:la)?|da)\s+(.+?)(?=\s*\(|,|\s+con il|\s+e con|$)/im.exec(headTxt);
    // punti
    const punti = []; let cur = null;
    const first = lines[k].split(/ordine del giorno|o\.\s?d\.\s?g\./i).pop().replace(/^[\s:.-]+/, "");
    const rest = (first ? [first] : []).concat(lines.slice(k + 1, si + 1 < marks.length ? marks[si + 1] : lines.length));
    for (const raw of rest) {
      if (STOP.test(raw) || (si + 1 < marks.length && /\bparte\b|\bseduta\b/i.test(raw) && /ore\s+\d/i.test(raw))) break;
      const l = raw.replace(/^[•●▪–\-*·]+\s*/, "");
      const nm = /^(\d{1,2}|[a-z])\s*[.)°]\s*(.+)/i.exec(l);
      if (nm && (/\d/.test(nm[1]) || nm[1].length === 1)) { cur = { t: nm[2] }; punti.push(cur); }
      else if (/^varie(\s+ed\s+eventuali)?\b/i.test(l)) { cur = { t: "Varie ed eventuali" }; punti.push(cur); }
      else if (cur) cur.t += (/[-–]$/.test(cur.t) && !/\s[-–]$/.test(cur.t) ? "" : " ") + l;
      else if (punti.length === 0 && l.length > 3 && !/^(il |la |lo )?(dirigente|consiglio)/i.test(l)) { cur = { t: l }; punti.push(cur); }
    }
    const pulisci = s => s.replace(/\s+/g, " ").replace(/\s*[;.,]+\s*$/, "").trim();
    const items = punti.map(p => pulisci(p.t)).map(t => t.charAt(0).toUpperCase() + t.slice(1)).filter(t => t.length > 1).map(t => t.length > 200 ? t.slice(0, 197).replace(/\s+\S*$/, "") + "…" : t);
    if (!items.length) return;
    sedute.push({ titolo: titolo ? titolo.charAt(0).toUpperCase() + titolo.slice(1).toLowerCase() : "", ora: ore(dalle ? dalle[1] : alle && alle[1]), fine: ore(dalle && dalle[2]), presiede: pres ? pres[1].replace(/\s+/g, " ").trim() : "", punti: items });
  });
  if (!sedute.length) return { giorno, luogo, prot, sedute: [] };
  const oraGen = ore((/\b(?:alle|ore)\s+(?:ore\s+)?(\d{1,2}[.:,]\d{2})/i.exec(T) || [])[1]);
  sedute.forEach((s, i) => { if (!s.ora) s.ora = oraGen; if (!s.titolo) s.titolo = sedute.length > 1 ? `Seduta ${i + 1}` : "Seduta"; });
  return { giorno, luogo, prot, sedute };
}

async function importConvocazione() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/pdf,.pdf";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    toast("Leggo la convocazione…");
    const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = ko; r.readAsDataURL(f); });
    const r = await api.pdf_text(b64);
    if (r.error) return toast(r.error);
    if (isIntegrazione(r.text)) { const ig = parseIntegrazione(r.text);
      if (ig.punti.length) return previewIntegrazione(ig, { b64, testo: r.text, nome: f.name }); }
    const c = parseConvocazione(r.text);
    if (!c.sedute.length) return toast("Non ho trovato l'ordine del giorno nel PDF: inserisci la riunione a mano");
    previewConvocazione(c, { b64, testo: r.text, nome: f.name });
  };
  inp.click();
}
function previewConvocazione(c, file) {
  // stanza proposta: per chi non è amministratore la prima stanza (non Generale) di cui fa parte, cioè il suo organo
  const rooms = writeRooms(), gen = (isAdmin() ? null : rooms.find(r => !r.generale)) || rooms.find(r => r.generale) || rooms[0];
  const dup = s => S.data.activities.find(a => a.tipo === "riunione" && a.giorno === c.giorno && (a.ora || "") === s.ora);
  const desc = s => [c.luogo, s.ora && s.fine ? `dalle ${s.ora} alle ${s.fine}` : "", s.presiede ? `presiede ${s.presiede.replace(/^(il|la)\s+/i, "")}` : "", c.prot ? `convocazione ${c.prot}` : ""].filter(Boolean).join(" · ");
  modal(`<h2>Convocazione importata</h2>
    <p class="hint" style="margin-top:-4px">Controlla e correggi: ${c.sedute.length > 1 ? `ho trovato <b>${c.sedute.length} sedute</b>, diventano ${c.sedute.length} riunioni` : "diventa una riunione"} con l'ordine del giorno già scritto.</p>
    ${c.sedute.map((s, i) => { const d = dup(s); return `<div class="cv-s" data-i="${i}">
      <label class="cv-on"><input type="checkbox" class="cv-ok"${d ? "" : " checked"}> <b>Crea questa riunione</b></label>
      ${d ? `<p class="cv-dup">C'è già «${esc(d.titolo)}» il ${esc(shortDate(c.giorno))} alle ${esc(s.ora)}: per non doppiarla è deselezionata.</p>` : ""}
      <label class="f"><span>Titolo</span><input type="text" class="cv-t" maxlength="200" value="${esc("Consiglio d’Istituto · " + s.titolo)}"></label>
      <div class="row2"><label class="f"><span>Giorno</span><input type="date" class="cv-g" value="${esc(c.giorno)}"></label>
        <label class="f"><span>Ora</span><input type="time" class="cv-o" value="${esc(s.ora)}"></label></div>
      <label class="f"><span>Stanza</span><select class="cv-r">${rooms.map(r => `<option value="${r.id}"${gen && r.id === gen.id ? " selected" : ""}>${esc(r.nome)}</option>`).join("")}</select></label>
      <label class="f"><span>Note (luogo, orario, chi presiede)</span><input type="text" class="cv-d" maxlength="1000" value="${esc(desc(s))}"></label>
      <label class="f"><span>Ordine del giorno · un punto per riga</span><textarea class="cv-p" rows="${Math.min(12, s.punti.length + 1)}">${esc(s.punti.join("\n"))}</textarea></label></div>`; }).join("")}
    <p class="err" id="cv-err"></p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="cv-no">Annulla</button><button class="btn primary">Crea le riunioni</button></div>`);
  $("#mform").style.width = "720px";
  $("#cv-no").onclick = closeModal;
  $("#mform").onsubmit = async e => { e.preventDefault();
    const todo = $$(".cv-s").filter(el => $(".cv-ok", el).checked);
    if (!todo.length) return $("#cv-err").textContent = "Seleziona almeno una riunione";
    let convId = null, convNota = "";
    if (file && file.docId) { convId = file.docId; convNota = " · collegata al PDF in Documenti"; }
    else if (file) {   // la convocazione finisce anche in Documenti (una volta sola)
      const ex = await api.docs(""), lista = ex.docs || [];
      const meta = analizzaDocumento(file.testo, file.nome, []); meta.tipo = "Convocazione";
      const dp = await api.doc_doppione(file.b64, file.testo);   // stesso PDF già caricato (da chiunque): si collega quello
      const dup = (dp.doppione && dp.doppione.id && { id: dp.doppione.id }) || lista.find(d => meta.prot && d.prot === meta.prot && d.tipo === "Convocazione");
      if (dup) { convId = dup.id; convNota = " · convocazione già in archivio"; }
      else { const gen = $(".cv-r", todo[0]).value;
        const up = await api.doc_upload(file.b64, { ...meta, stanza_id: gen, testo: file.testo, nome_file: file.nome });
        if (up.error) convNota = " · PDF non archiviato: " + up.error; else { convId = up.id; convNota = " · convocazione salvata in Documenti"; DOCS.list = null; } }
    }
    // numero del Consiglio: dalla convocazione (es. «XXVIII seduta»), altrimenti il successivo dell'ultimo noto
    const numConv = numeroDaTesto(file && file.testo), numMax = Math.max(0, ...S.data.activities.map(x => parseOdg(x.odg).numero || 0));
    const numero = numConv || (numMax ? numMax + 1 : null);
    const fatte = [];
    for (const el of todo) {
      const punti = $(".cv-p", el).value.split("\n").map(t => t.trim()).filter(Boolean).slice(0, 30).map(t => ({ t: t.slice(0, 200), chi: null, min: 0 }));
      const giorno = $(".cv-g", el).value;
      const r = await api.save_activity({ tipo: "riunione", stato: "da_fare", titolo: $(".cv-t", el).value, stanza_id: $(".cv-r", el).value,
        giorno, ora: $(".cv-o", el).value, descrizione: $(".cv-d", el).value, assegnata_a: null, odg: { punti, presenti: [], conv: convId, numero } });
      if (r.error) return $("#cv-err").textContent = r.error;
      fatte.push({ id: r.id, giorno, varie: punti.some(p => /varie/i.test(p.t)) });
    }
    // il blocco appunti «Varie ed eventuali» si aggancia alla seduta che le prevede (o all'ultima creata)
    const dest = fatte.filter(f => f.varie).pop() || fatte[fatte.length - 1];
    let agganciate = false;
    if (dest && dest.id) { const rv = await api.varie_collega(dest.id, dest.giorno); agganciate = !rv.error; }
    closeModal(); toast((todo.length > 1 ? `${todo.length} riunioni create` : "Riunione creata") + (agganciate ? " · Da portare in CdI collegato" : "") + convNota); VARIE = null;
    await refresh(); if (S.view === "riunioni") viewRiunioni();
  };
}

/* ---------- integrazione dell'ordine del giorno: aggiorna la riunione che c'è già ---------- */
const isIntegrazione = t => /integrazion[ei]\b[^\n]{0,80}(ordine del giorno|o\.\s?d\.\s?g\.?|odg)|(ordine del giorno|o\.\s?d\.\s?g\.?|odg)[^\n]{0,80}\b(integrat|integrazion)|punt[oi]\s+aggiuntiv/i.test(String(t || ""));
function parseIntegrazione(txt) {
  const MESI_L = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  const T = String(txt || "").replace(/\r/g, "").replace(/[ \t]+/g, " "), p2 = n => String(n).padStart(2, "0");
  const lines = T.split("\n").map(l => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  // tutte le date del testo: la riunione giusta è quella che in Agenda cade in uno di questi giorni
  const date = [], re = new RegExp(`(\\d{1,2})\\s*[°º]?\\s+(${MESI_L.join("|")})\\s+(\\d{4})`, "gi"); let m;
  while ((m = re.exec(T))) date.push(`${m[3]}-${p2(MESI_L.indexOf(m[2].toLowerCase()) + 1)}-${p2(m[1])}`);
  const re2 = /\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/g; while ((m = re2.exec(T))) date.push(`${m[3]}-${p2(m[2])}-${p2(m[1])}`);
  let prot = ""; const pm = /PROTOCOLLO\s*-\s*0*(\d+)\s*-\s*(\d{2}\/\d{2}\/\d{4})/i.exec(T) || /Prot(?:ocollo)?\.?\s*(?:n\.?|n°)?\s*(\d{2,})(?:\/[A-Za-z0-9.]+)?[^\n\d]{0,30}(\d{1,2}\/\d{1,2}\/\d{4})/i.exec(T);
  if (pm) prot = `prot. ${pm[1]} del ${pm[2]}`;
  const STOP = /^(cordial|distinti|saluti|il dirigente|la dirigente|il presidente|la presidente|firmato|documento firmato|si ricorda|si invita|si prega|si confermano|rest(a|ano) invariat|invariat|la presente|in attesa|f\.to|pdic\d|ai sensi del codice)/i;
  const start = Math.max(0, lines.findIndex(l => /ordine del giorno|o\.\s?d\.\s?g\.|\bodg\b|punt[oi]\s+aggiuntiv|seguent[ei]\s+(punt|argoment)/i.test(l)));
  const punti = []; let cur = null;
  for (const raw of lines.slice(start + 1)) {
    if (STOP.test(raw)) break;
    const l = raw.replace(/^[•●▪–\-*·]+\s*/, "");
    const nm = /^(?:punto\s*(?:n\.?\s*)?)?(\d{1,2}|[a-z])\s*(?:bis|ter)?\s*[.)°:\-–]\s*(.+)/i.exec(l);
    if (nm) { cur = { t: nm[2] }; punti.push(cur); }
    else if (/^varie(\s+ed\s+eventuali)?\b/i.test(l)) { cur = null; }
    else if (cur && !/[.;]$/.test(cur.t)) cur.t += (/[-–]$/.test(cur.t) && !/\s[-–]$/.test(cur.t) ? "" : " ") + l;
    else if (cur) cur = null;
  }
  // nessun elenco numerato: il punto è scritto dopo i due punti («…con il seguente punto: …»)
  if (!punti.length) { const k = lines.findIndex(l => /seguent[ei]\s+(punt|argoment)[^:]*:/i.test(l));
    if (k >= 0) { const dopo = lines[k].split(/:\s*/).slice(1).join(": ").trim(); let t = dopo;
      for (const l of lines.slice(k + 1, k + 4)) { if (STOP.test(l) || (t && /[.;]$/.test(t))) break; t += (t ? " " : "") + l; }
      if (t) punti.push({ t }); } }
  const pulisci = s => s.replace(/\s+/g, " ").replace(/\s*[;.,]+\s*$/, "").replace(/^["«“]|["»”]$/g, "").trim();
  return { date: [...new Set(date)], prot, punti: punti.map(p => pulisci(p.t)).filter(t => t.length > 2).map(t => (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 200)) };
}
const normPunto = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
function stessoPunto(a, b) {
  const x = normPunto(a), y = normPunto(b); if (!x || !y) return false; if (x === y || x.includes(y) || y.includes(x)) return true;
  const wx = new Set(x.split(" ").filter(w => w.length > 3)), wy = y.split(" ").filter(w => w.length > 3); if (!wx.size || !wy.length) return false;
  return wy.filter(w => wx.has(w)).length / Math.max(wx.size, wy.length) >= 0.7;
}
function previewIntegrazione(ig, file) {
  const t = today(), mie = new Set(writeRooms().map(r => r.id));
  const riu = S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && !parseOdg(a.odg).annullata && mie.has(a.stanza_id))
    .sort((x, y) => (x.giorno + (x.ora || "")).localeCompare(y.giorno + (y.ora || "")));
  // la riunione: quella di una data citata nel PDF (la prima futura), altrimenti il prossimo Consiglio d'Istituto
  const perData = riu.filter(a => ig.date.includes(a.giorno)), futureData = perData.filter(a => a.giorno >= t);
  const cdi = riu.filter(a => a.giorno >= t && /consiglio d.istituto/i.test(a.titolo || ""));
  const scelte = [...new Set([...perData, ...riu.filter(a => a.giorno >= t)])];
  let target = (futureData.length ? futureData : perData).slice(-1)[0] || cdi[0] || scelte[0];
  // più sedute lo stesso giorno: quella con «Varie ed eventuali» (di solito l'ultima)
  if (target) { const stesso = riu.filter(a => a.giorno === target.giorno); target = stesso.filter(a => parseOdg(a.odg).punti.some(p => /^varie/i.test(p.t))).pop() || stesso.pop() || target; }
  if (!target) { modal(`<h2>Integrazione dell'ordine del giorno</h2>
      <p>Ho letto il PDF ma in Agenda non trovo una riunione in programma da aggiornare${writeRooms().length ? "" : " in una stanza dove puoi scrivere"}.</p>
      <p class="hint">Inserisci prima la riunione (dalla convocazione), poi carica di nuovo l’integrazione.${file && file.docId ? " Il PDF è comunque salvato in Documenti." : ""}</p>
      <div class="actions"><div class="grow"></div><button type="button" class="btn primary" id="ig-ok">Ho capito</button></div>`);
    $("#mform").style.width = "480px"; $("#ig-ok").onclick = closeModal; return; }
  const etich = a => `${a.titolo} · ${shortDate(a.giorno)}${a.ora ? " " + a.ora : ""}`;
  modal(`<h2>Integrazione dell'ordine del giorno</h2>
    <p class="hint" style="margin-top:-4px">Il PDF aggiunge punti a una riunione già in Agenda. Controlla: i punti nuovi vanno prima di «Varie ed eventuali», quelli che c’erano già restano come sono (relatori, minuti e verbale compresi).</p>
    <label class="f"><span>Riunione da aggiornare</span><select id="ig-r">${scelte.map(a => `<option value="${a.id}"${a.id === target.id ? " selected" : ""}>${esc(etich(a))}</option>`).join("")}</select></label>
    <div class="ad-sec">Punti dell'integrazione</div><div id="ig-p"></div>
    <div class="ad-sec">Ordine del giorno aggiornato</div><ol class="odg-v" id="ig-v"></ol>
    <p class="err" id="ig-err"></p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="ig-no">Annulla</button><button class="btn primary">Aggiorna la riunione</button></div>`);
  $("#mform").style.width = "640px"; $("#ig-no").onclick = closeModal;
  const nuovi = ig.punti.map(t => ({ t, on: true }));
  const riunione = () => S.data.activities.find(a => a.id === $("#ig-r").value);
  const calcola = () => {
    const o = parseOdg(riunione().odg), punti = o.punti.map(p => ({ ...p }));
    const add = nuovi.filter(n => n.on && n.t.trim() && !punti.some(p => stessoPunto(p.t, n.t))).map(n => ({ t: n.t.trim().slice(0, 200), chi: null, min: 0, agg: true }));
    let k = punti.length; while (k > 0 && /^varie/i.test(punti[k - 1].t.trim())) k--;
    punti.splice(k, 0, ...add); return { o, punti: punti.slice(0, 30), add };
  };
  const draw = () => {
    const o = parseOdg(riunione().odg);
    $("#ig-p").innerHTML = nuovi.map((n, i) => { const gia = o.punti.find(p => stessoPunto(p.t, n.t));
      return `<div class="ig-row"><label class="ig-on"><input type="checkbox" data-ion="${i}"${n.on ? " checked" : ""}${gia ? " disabled" : ""}></label>
        <input type="text" class="ig-t" data-it="${i}" maxlength="200" value="${esc(n.t)}" aria-label="Punto ${i + 1}"${gia ? " disabled" : ""}>
        ${gia ? `<small class="ig-gia">C’è già: «${esc(gia.t)}»</small>` : ""}</div>`; }).join("");
    const { punti } = calcola();
    $("#ig-v").innerHTML = punti.map(p => `<li${p.agg ? ' class="ig-new"' : ""}><span class="odg-vt">${esc(p.t)}</span>${p.agg ? ` <span class="odg-agg">integrazione</span>` : ""}</li>`).join("");
    $$("[data-ion]").forEach(c => c.onchange = () => { nuovi[+c.dataset.ion].on = c.checked; draw(); });
    $$("[data-it]").forEach(x => x.onchange = () => { nuovi[+x.dataset.it].t = x.value; draw(); });
  };
  $("#ig-r").onchange = draw; draw();
  $("#mform").onsubmit = async e => { e.preventDefault();
    $$("[data-it]").forEach(x => { nuovi[+x.dataset.it].t = x.value; });
    const a = riunione(), { o, punti, add } = calcola();
    if (!add.length) return $("#ig-err").textContent = "Non c’è nessun punto nuovo da aggiungere";
    // il PDF dell'integrazione: già in Documenti oppure si archivia ora (una volta sola)
    let docId = file && file.docId, nota = "";
    if (!docId && file) {
      const dp = await api.doc_doppione(file.b64, file.testo);
      if (dp.doppione && dp.doppione.id) docId = dp.doppione.id;
      else { const meta = analizzaDocumento(file.testo, file.nome, []); meta.tipo = "Convocazione";
        if (!/integrazion/i.test(meta.titolo || "")) meta.titolo = "Integrazione ordine del giorno" + (a.giorno ? " · " + shortDate(a.giorno) : "");
        const up = await api.doc_upload(file.b64, { ...meta, stanza_id: a.stanza_id, testo: file.testo, nome_file: file.nome });
        if (up.error) nota = " · PDF non archiviato: " + up.error; else { docId = up.id; nota = " · PDF salvato in Documenti"; DOCS.list = null; } }
    }
    const integr = [...new Set([...(o.integr || []), ...(docId && docId !== o.conv ? [docId] : [])])].slice(0, 10);
    const r = await api.save_minutes(a.id, { punti, presenti: o.presenti, pdf: o.pdf, annullata: o.annullata, conv: o.conv, numero: o.numero, integr, wa: o.wa });
    if (r.error) return $("#ig-err").textContent = r.error;
    closeModal(); toast(`${add.length === 1 ? "Aggiunto 1 punto" : `Aggiunti ${add.length} punti`} all’ordine del giorno${nota}`);
    await refresh(); const n = S.data.activities.find(z => z.id === a.id); if (n) openActivity(n);
  };
}

/* ---------- verbale ↔ Documenti ↔ convocazione: il verbale sta anche in archivio, e se ne leggono le delibere punto per punto ---------- */
const MESI_LUNGHI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
function dateNelTesto(T) {
  const out = [], p2 = n => String(n).padStart(2, "0"); let m;
  const re = new RegExp(`(\\d{1,2})\\s*[°º]?\\s+(${MESI_LUNGHI.join("|")})\\s+(\\d{4})`, "gi");
  while ((m = re.exec(T))) out.push(`${m[3]}-${p2(MESI_LUNGHI.indexOf(m[2].toLowerCase()) + 1)}-${p2(m[1])}`);
  const re2 = /\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/g; while ((m = re2.exec(T))) out.push(`${m[3]}-${p2(m[2])}-${p2(m[1])}`);
  return [...new Set(out)];
}
// il testo del verbale: da Documenti se è già lì, altrimenti dal PDF caricato nella riunione
async function testoVerbale(a) {
  const f = parseOdg(a.odg).pdf || {};
  if (f.doc) { const r = await api.doc_testo(f.doc); if (!r.error && (r.testo || "").trim()) return { testo: r.testo }; }
  const b = await api.verbale_b64(a.id); if (b.error) return b;
  const t = await api.pdf_text(b.b64); if (t.error || !(t.text || "").trim()) return { error: "Non riesco a leggere il testo del verbale (forse è una scansione)" };
  return { testo: t.text };
}
// archivia in Documenti il verbale caricato nella riunione (una volta sola) e lo collega
// controllo al caricamento: il verbale è già stato approvato? se no resta «da approvare» e scatta il promemoria
function chiediApprovazione(a) {
  return new Promise(ok => {
    modal(`<h2>Il verbale è già approvato?</h2>
      <p>Il verbale di <b>${esc(a.titolo)}</b> (${esc(shortDate(a.giorno))}) si approva nella seduta successiva del Consiglio.</p>
      <p class="hint">Se non è ancora approvato resta segnato «Da approvare»: si vede solo tra i consiglieri, il messaggio WhatsApp con le delibere resta «a titolo puramente informativo» e dopo la prossima riunione ti ricordo di segnarlo come approvato.</p>
      <label class="f" id="ca-dw" hidden><span>Approvato il</span><input type="date" id="ca-d" value="${esc((prossimaSedutaDopo(a) || {}).giorno || today())}"></label>
      <div class="actions"><button type="button" class="btn" id="ca-no">No, è da approvare</button><div class="grow"></div><button type="button" class="btn primary" id="ca-si">Sì, è approvato</button></div>`);
    $("#mform").style.width = "500px";
    $("#ca-no").onclick = () => { closeModal(); ok(null); };
    $("#ca-si").onclick = () => { if ($("#ca-dw").hidden) { $("#ca-dw").hidden = false; $("#ca-si").textContent = "Conferma"; return; }
      const d = $("#ca-d").value; if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return; closeModal(); ok(d); };
  });
}
async function archiviaVerbale(a, b64, nome, testo) {
  const dp = await api.doc_doppione(b64, testo);
  let id = dp.doppione && dp.doppione.id, nota = "";
  if (!id) {
    const meta = analizzaDocumento(testo || "", nome, []);
    meta.tipo = "Verbale"; meta.data_doc = a.giorno || meta.data_doc;
    meta.titolo = `Verbale · ${a.titolo}${a.giorno ? " del " + shortDate(a.giorno) : ""}`.slice(0, 300);
    const up = await api.doc_upload(b64, { ...meta, stanza_id: a.stanza_id, testo: testo || "", nome_file: nome });
    if (up.error) return { nota: " · non archiviato in Documenti: " + up.error };
    id = up.id; nota = " · anche in Documenti"; DOCS.list = null;
  }
  const r = await api.verbale_collega(a.id, id, nome, 0); if (r.error) return { nota: " · " + r.error };
  return { docId: id, nota };
}
async function archiviaDaRiunione(a) {
  const b = await api.verbale_b64(a.id); if (b.error) return b;
  const t = await api.pdf_text(b.b64);
  return archiviaVerbale(a, b.b64, b.nome, t.error ? "" : t.text);
}
// un verbale caricato in Documenti: a quale riunione appartiene?
function proponiVerbale(v) {
  const giorni = dateNelTesto(v.testo || ""), oggi = today();
  const riu = S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && a.giorno <= oggi && !parseOdg(a.odg).annullata)
    .sort((x, y) => (y.giorno + (y.ora || "")).localeCompare(x.giorno + (x.ora || "")));
  const cand = riu.filter(a => giorni.includes(a.giorno)), sc = a => { const p = parseOdg(a.odg).punti; return p.length ? leggiDelibere(v.testo || "", p).righe.filter(x => x.trovato).length / p.length : 0; };
  const giusta = cand.map(a => ({ a, s: sc(a) + (/consiglio d.istituto/i.test(a.titolo || "") ? .01 : 0) + (parseOdg(a.odg).pdf ? -.5 : 0) })).sort((x, y) => y.s - x.s).map(x => x.a)[0] || null;
  const scelte = [...new Set([giusta, ...riu].filter(Boolean))].slice(0, 25);
  if (!scelte.length) return;
  const eti = a => { const p = parseOdg(a.odg).pdf; return `${a.titolo} · ${shortDate(a.giorno)}${p && p.doc === v.id ? " (già collegato)" : p ? " (ha già un verbale)" : ""}`; };
  modal(`<h2>È un verbale</h2>
    <p>Lo collego alla sua riunione? Così si apre dalla scheda della seduta e ne leggo le delibere punto per punto.</p>
    <label class="f"><span>Riunione${giusta ? "" : " (non ho trovato la data nel testo: scegli tu)"}</span><select id="pv-r">${scelte.map(a => `<option value="${a.id}"${giusta && a.id === giusta.id ? " selected" : ""}>${esc(eti(a))}</option>`).join("")}</select></label>
    <div class="actions"><button type="button" class="btn" id="pv-no">No, grazie</button><div class="grow"></div><button type="button" class="btn primary" id="pv-si">Collega e leggi le delibere</button></div>`);
  $("#mform").style.width = "520px"; $("#pv-no").onclick = closeModal;
  $("#pv-si").onclick = async () => {
    const a = S.data.activities.find(z => z.id === $("#pv-r").value), r = await api.verbale_collega(a.id, v.id, v.nome, v.kb);
    if (r.error) return toast(r.error);
    closeModal(); await refresh();
    { const ap = await chiediApprovazione(S.data.activities.find(z => z.id === a.id) || a); if (ap) { await segnaApprovato(a, ap); await refresh(); } }
    const n = S.data.activities.find(z => z.id === a.id) || a;
    if ((v.testo || "").trim()) openDelibere(n, v.testo); else { toast("Verbale collegato: il testo non si legge, scrivi tu le delibere"); openActivity(n); }
  };
}
// legge il verbale e, per ogni punto dell'ordine del giorno della convocazione, trova la delibera e l'esito del voto
const ORDINALI = ["primo", "secondo", "terzo", "quarto", "quinto", "sesto", "settimo", "ottavo", "nono", "decimo", "undicesimo", "dodicesimo", "tredicesimo", "quattordicesimo", "quindicesimo"];
function leggiDelibere(testo, punti) {
  const T = String(testo || "").replace(/\r/g, "").replace(/[ \t]+/g, " ");
  const lines = T.split("\n").map(l => l.trim()).filter(Boolean)
    .filter(l => !/^verbale del .{0,80}pag\.?\s*\d+$/i.test(l) && !/registro protocollo/i.test(l));
  const n = punti.length, avvisi = [];
  // salta l'elenco dell'ordine del giorno scritto all'inizio del verbale: le sezioni vere vengono dopo
  let da = 0; const odgI = lines.findIndex((l, i) => /ordine del\s+giorno|o\.\s?d\.\s?g\.?/i.test(l + " " + (lines[i + 1] || "")));
  if (odgI >= 0) { let k = odgI, visti = 0;
    for (let i = odgI; i < Math.min(lines.length, odgI + 4 * n + 6); i++) { const m = /^(\d{1,2})\s*[.)°\-–:]/.exec(lines[i]); if (m && +m[1] === visti + 1) { visti++; k = i; } if (visti >= n) break; }
    if (visti >= Math.min(2, n)) da = k + 1; }
  const parole = t => normPunto(t).split(" ").filter(w => w.length > 3);
  const somiglia = (riga, t) => { const w = parole(t); if (!w.length) return 0; const r = " " + normPunto(riga) + " "; return w.filter(x => r.includes(" " + x + " ")).length / w.length; };
  const testa = (riga, k) => {
    const nk = k + 1, l = riga.toLowerCase();
    if (new RegExp(`^(punto\\s*(n\\.?\\s*)?)?${nk}\\s*([.)°:\\-–]|\\s+(all.?)?\\s*o\\.?\\s?d\\.?\\s?g)`, "i").test(riga)) return 2;
    if (new RegExp(`\\bpunto\\s*(n\\.?|n°|numero)?\\s*${nk}\\b`, "i").test(l)) return 2;
    if (ORDINALI[k] && new RegExp(`\\b${ORDINALI[k]}\\s+punto\\b`, "i").test(l)) return 2;
    return 0;
  };
  // inizio di ogni sezione: numero del punto (meglio se il titolo somiglia), altrimenti il titolo
  const inizio = []; let dopo = da;
  for (let k = 0; k < n; k++) {
    let best = -1, bs = 0;
    for (let i = dopo; i < lines.length; i++) {
      const simile = somiglia(lines[i], punti[k].t) >= .6 || (lines[i].length < 60 && somiglia(lines[i] + " " + (lines[i + 1] || ""), punti[k].t) >= .6);
      const sc = testa(lines[i], k) + (simile ? 1.5 : 0);
      if (sc > bs) { bs = sc; best = i; if (sc >= 3) break; }
      if (best >= 0 && i > best + 40) break;
    }
    inizio.push(bs >= 1.5 ? best : -1); if (bs >= 1.5) dopo = best + 1;
  }
  const FINE = /^(esauriti|esaurita la discussione|non essendovi altr|la seduta (è|viene) tolta|alle ore \d.*(tolta|chiusa)|il segretario\b|la segretaria\b|letto,? approvato)/i;
  const righe = punti.map((p, k) => {
    const s = inizio[k]; if (s < 0) return { t: p.t, d: p.d || "", trovato: false };
    const nxt = inizio.slice(k + 1).find(x => x > s); let e = nxt == null || nxt < 0 ? lines.length : nxt;
    for (let i = s + 1; i < e; i++) if (FINE.test(lines[i])) { e = i; break; }
    const sez = lines.slice(s, e).join(" ").replace(/\s+/g, " ");
    const dn = /delibera(?:zione)?\s*(?:n\.?|n°|nr\.?|numero)\s*(\d{1,4})/i.exec(sez);
    const fav = /(\d{1,2})\s*(?:voti\s*)?favorevol/i.exec(sez), con = /(\d{1,2})\s*(?:voti\s*)?contrar/i.exec(sez), ast = /(\d{1,2})\s*astenut/i.exec(sez);
    let esito = "";
    if (/respint|non (viene )?approvat|non approva/i.test(sez)) esito = "respinto";
    else if (/unanimit/i.test(sez)) esito = "approvato all’unanimità";
    else if (/a maggioranza|maggioranza dei/i.test(sez) || fav) esito = "approvato a maggioranza";
    else if (/approva|approvat|delibera/i.test(sez) && dn) esito = "approvato";
    else if (/prend[eo] atto|presa d.atto/i.test(sez)) esito = "presa d’atto";
    const voti = [fav && `${fav[1]} ${+fav[1] === 1 ? "favorevole" : "favorevoli"}`, con && `${con[1]} ${+con[1] === 1 ? "contrario" : "contrari"}`, ast && `${ast[1]} ${+ast[1] === 1 ? "astenuto" : "astenuti"}`].filter(Boolean).join(", ");
    // la decisione. Formato scolastico «DELIBERA … 1. DI APPROVARE …; 2. DI AUTORIZZARE …»: si riassumono le voci
    const corta = (t, max) => { t = t.replace(/\s+/g, " ").trim().replace(/[;,.:]+$/, ""); if (t.length <= max) return t; const c = t.slice(0, max); const k = Math.max(c.lastIndexOf(","), c.lastIndexOf(" (")); return (k > max * .55 ? c.slice(0, k) : c.replace(/\s+\S*$/, "")) + "…"; };
    let cosa = "";
    const dPos = sez.search(/\bDELIBERA\b(?!\s*(n\.?|n°|nr))/);
    if (dPos >= 0) {
      const dopoD = sez.slice(dPos).replace(/ESITO DELLA VOTAZIONE[\s\S]*$/i, "");
      const voci = [...dopoD.matchAll(/(?:^|\s)\d\s*[.)]\s*DI\s+([A-ZÀ-Ý]+(?:\s*\/\s*[A-ZÀ-Ý]+)?(?:\s+(?:L[’']|IL|LA|LO|GLI|LE|I)?\s*[A-ZÀ-Ý]{4,})?)\s*,?\s+([\s\S]*?)(?=\s\d\s*[.)]\s*DI\s|$)/g)];
      if (voci.length) { const v = voci[0], verbo = v[1].toLowerCase().replace(/\s*\/\s*/g, "/");
        const testoV = v[2].replace(/^[’']\s*/, "").replace(/,?\s*ai sensi[^;]*?\bn\.\s*\d+\/\d{4},?\s*/gi, " ").replace(/^ai sensi [^,;]*,\s*/i, "").replace(/,?\s*ai sensi [^,;]*(?=[,;]|$)/gi, "")
          .replace(/\s*\([^)]*\d{3,}[^)]*\)/g, "").replace(/,?\s*(?:secondo|di cui|come da)?\s*(?:le indicazioni[^,;]*?)?\s*(?:della\s+)?nota\s+[A-Z]*\s*prot\.?[^,;]*/gi, "");
        cosa = corta(verbo + " " + testoV, 230); }
      else { const m = /DELIBERA\s+(?:all[’']unanimit[àa][^,]*,|a maggioranza[^,]*,)?\s*([\s\S]{20,400})/.exec(dopoD); if (m) cosa = corta(m[1], 220); }
    }
    if (!cosa && (dn || esito)) { // altrimenti la frase «Il Consiglio … approva/delibera …»
      const frasi = sez.split(/(?<=[.;])\s+(?=[A-ZÀ-Ý])/);
      cosa = frasi.find(f => /\b(il consiglio|il c\.?\s?d\.?\s?i\.?|il cdi)\b[^.]{0,80}\b(approva|delibera|adotta|esprime|autorizza|nomina|elegge|individua|conferma|stabilisce|ratifica|prende atto)/i.test(f)) || "";
      cosa = cosa.replace(/^delibera(zione)?\s*(n\.?|n°|nr\.?|numero)?\s*\d{1,4}\s*[:.\-–]?\s*/i, "").trim();
      if (cosa.length > 260) cosa = corta(cosa, 257);
    }
    if (!cosa && !dn) { // punto senza delibera (es. varie ed eventuali): la prima informazione data
      const corpo = lines.slice(s + 1, e).join(" ").replace(/\s+/g, " ").trim();
      const f1 = corpo.split(/(?<=[.;:])\s+(?=[A-ZÀ-Ý•])/).find(f => f.length > 40 && somiglia(f, p.t) < .6 && !/^(•|n\.\s*voti|votanti|esito)/i.test(f)) || ""; if (f1) cosa = corta(f1.replace(/,?\s*con\s+nota\s+[A-Z]*\s*prot\.?\s*n\.?\s*[\d/.]+\s*(del\s+[\d/]+)?,?/gi, "").replace(/\s*\([^)]*\d{3,}[^)]*\)/g, "").replace(/,\s*ai sensi[^.;]*$/i, ""), 230);
    }
    const testa2 = esito ? esito.charAt(0).toUpperCase() + esito.slice(1) + (voti && !/unanimit/.test(esito) && !/favorevol/i.test(cosa) ? ` (${voti})` : "") : dn ? "Deliberato" : "Informativa, nessuna delibera";
    const d = `${testa2}${dn ? ` (delibera n. ${dn[1]})` : ""}${cosa ? (dn || esito ? ": " : ". ") + cosa.replace(/[.;]\s*$/, "") + (/…$/.test(cosa) ? "" : ".") : "."}`.trim();
    return { t: p.t, d, trovato: true, delibera: dn ? +dn[1] : null };
  });
  const nonTrovati = righe.filter(r => !r.trovato).length;
  if (nonTrovati) avvisi.push(nonTrovati === n ? "Nel verbale non ritrovo i punti dell’ordine del giorno: scrivi tu le delibere o controlla di aver scelto il verbale giusto." : `${nonTrovati === 1 ? "Un punto" : nonTrovati + " punti"} della convocazione non ${nonTrovati === 1 ? "lo ritrovo" : "li ritrovo"} nel verbale: controllali.`);
  return { righe, avvisi, giorni: dateNelTesto(T) };
}
function openDelibere(a, testo) {
  const o = parseOdg(a.odg);
  if (!o.punti.length) { toast("La riunione non ha l’ordine del giorno: inseriscilo (dalla convocazione) e riprova"); return openActivity(a); }
  const L = leggiDelibere(testo, o.punti);
  if (a.giorno && L.giorni.length && !L.giorni.includes(a.giorno)) L.avvisi.unshift(`Nel verbale non trovo la data della seduta (${shortDate(a.giorno)}): forse è il verbale di un’altra riunione.`);
  modal(`<h2>Delibere dal verbale</h2>
    <p class="hint" style="margin-top:-4px">${esc(a.titolo)} · ${esc(shortDate(a.giorno))}. Ho messo a confronto l’ordine del giorno della convocazione con il verbale: controlla e correggi, poi salvo le decisioni nella riunione e preparo il messaggio WhatsApp.</p>
    ${L.avvisi.map(x => `<p class="del-avv">${esc(x)}</p>`).join("")}
    <div id="del-l">${L.righe.map((r, i) => `<div class="del-r${r.trovato ? "" : " no"}"><div class="del-t"><span class="del-n">${i + 1}</span><b>${esc(r.t)}</b>${r.trovato ? "" : `<span class="del-x">non trovato nel verbale</span>`}</div>
      <textarea data-dd="${i}" rows="2" maxlength="2000" placeholder="Cosa è stato deciso" aria-label="Decisione sul punto ${i + 1}">${esc(r.d || o.punti[i].d || "")}</textarea></div>`).join("")}</div>
    <p class="err" id="del-err"></p>
    <div class="actions"><button type="button" class="btn" id="del-no">Annulla</button><div class="grow"></div><button class="btn primary">Salva e prepara il messaggio</button></div>`);
  $("#mform").style.width = "680px"; $("#del-no").onclick = closeModal;
  $$("#del-l textarea").forEach(t => { const fit = () => { t.style.height = "auto"; t.style.height = Math.min(220, t.scrollHeight + 2) + "px"; }; t.oninput = fit; setTimeout(fit, 0); });
  $("#mform").onsubmit = async e => { e.preventDefault();
    const fresh = parseOdg((S.data.activities.find(z => z.id === a.id) || a).odg);
    const punti = fresh.punti.map((p, i) => { const el = $(`[data-dd="${i}"]`); const d = el ? el.value.trim().slice(0, 2000) : p.d; const q = { ...p }; if (d) q.d = d; else delete q.d; return q; });
    const r = await api.save_minutes(a.id, { punti, presenti: fresh.presenti, pdf: fresh.pdf, annullata: fresh.annullata, conv: fresh.conv, numero: fresh.numero, integr: fresh.integr, wa: fresh.wa });
    if (r.error) return $("#del-err").textContent = r.error;
    await refresh(); const fresco = S.data.activities.find(z => z.id === a.id) || a;
    // tra i punti c'è «Approvazione del verbale della seduta precedente», approvato? si propone di segnare quei verbali come approvati
    const pv = punti.find(p => /approvazion\w*\s+(del\s+)?verbal/i.test(p.t) && /^approvat/i.test(p.d || "")), da = pv ? verbaliDaApprovare(fresco) : [];
    if (da.length && confirm(`Il punto «${pv.t}» risulta approvato.\nSegno come approvato il verbale di ${da.map(x => x.titolo).join(" e ")} (${shortDate(da[0].giorno)})?`)) {
      for (const x of da) await segnaApprovato(x, fresco.giorno); await refresh(); toast("Verbale della seduta precedente segnato come approvato"); }
    const dopo = S.data.activities.find(z => z.id === a.id) || fresco;
    openMsgDelibere(dopo);
  };
}
async function segnaApprovato(a, data) {
  const fr = S.data.activities.find(z => z.id === a.id) || a, o = parseOdg(fr.odg); if (!o.pdf) return { error: "Nessun verbale" };
  const pdf = { ...o.pdf }; if (data) pdf.approvato = data; else delete pdf.approvato;
  return api.save_minutes(fr.id, { punti: o.punti, presenti: o.presenti, pdf, annullata: o.annullata, conv: o.conv, numero: o.numero, integr: o.integr, wa: o.wa });
}
const ilCdi = a => /consiglio d.istituto/i.test(a.titolo || "");
// promemoria: verbali «da approvare». Prima della seduta successiva: metterne l'approvazione all'ordine del giorno; dopo: segnarli come approvati
function promemoriaVerbali() {
  // una sola riga compatta; toccandola si apre la riunione (o l'elenco, se sono più verbali)
  if (!isAdmin()) return "";
  const t = today();
  const vb = S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && (p => p && !p.approvato)(parseOdg(a.odg).pdf))
    .sort((x, y) => (x.giorno + (x.ora || "")).localeCompare(y.giorno + (y.ora || "")));
  if (!vb.length) return "";
  const urg = vb.filter(a => { const d = prossimaSedutaDopo(a); return d && d.giorno <= t; });
  const n = urg.length || vb.length, dopo = prossimaSedutaDopo(vb[0]);
  const txt = urg.length ? `${n === 1 ? "1 verbale" : n + " verbali"} da segnare come approvat${n === 1 ? "o" : "i"}`
    : `${n === 1 ? "1 verbale" : n + " verbali"} da approvare${dopo ? " il " + shortDate(dopo.giorno) : " nella prossima seduta"}`;
  return `<button type="button" class="pmv${urg.length ? " urg" : ""}" id="pmv" data-pmv="${(urg[0] || vb[0]).id}" data-n="${n}"><span aria-hidden="true">${urg.length ? "⏰" : "📝"}</span><span class="pmv-t">${esc(txt)}</span><span class="pmv-fr" aria-hidden="true">›</span></button>`;
}
// la prima seduta dello stesso organo dopo questa (è lì che si approva il verbale)
function prossimaSedutaDopo(a) {
  return S.data.activities.filter(x => x.tipo === "riunione" && !x.deleted_at && !parseOdg(x.odg).annullata && x.giorno > a.giorno && x.stanza_id === a.stanza_id && ilCdi(x) === ilCdi(a))
    .sort((x, y) => (x.giorno + (x.ora || "")).localeCompare(y.giorno + (y.ora || "")))[0] || null;
}
// i verbali ancora provvisori della seduta precedente (tutte le parti dello stesso giorno)
function verbaliDaApprovare(a) {
  const prima = S.data.activities.filter(x => x.tipo === "riunione" && !x.deleted_at && x.giorno < a.giorno && x.stanza_id === a.stanza_id && ilCdi(x) === ilCdi(a) && !parseOdg(x.odg).annullata)
    .sort((x, y) => y.giorno.localeCompare(x.giorno));
  const g = prima[0] && prima[0].giorno; if (!g) return [];
  return prima.filter(x => x.giorno === g && (p => p && !p.approvato)(parseOdg(x.odg).pdf));
}
// il messaggio WhatsApp è un riassunto breve e informale: niente numeri di delibera né articoli, tono umano
const PARTICIPI = { approvare: "approvato", ratificare: "ratificato", autorizzare: "autorizzato", concedere: "concesso", confermare: "confermato", deliberare: "deliberato",
  adottare: "adottato", nominare: "nominato", eleggere: "eletto", esprimere: "espresso", stabilire: "stabilito", recepire: "recepito", aderire: "aderito", individuare: "individuato",
  accogliere: "accolto", accettare: "accettato", respingere: "respinto", dare: "dato", prendere: "preso", rinviare: "rinviato", integrare: "integrato", istituire: "istituito", assegnare: "assegnato" };
const participio = v => PARTICIPI[v] || (/are$/.test(v) ? v.replace(/are$/, "ato") : /ire$/.test(v) ? v.replace(/ire$/, "ito") : /ere$/.test(v) ? v.replace(/ere$/, "uto") : v);
function frase(t, max) {   // taglia alla prima pausa naturale dopo l'essenziale, senza puntini
  t = t.replace(/\s+/g, " ").trim().replace(/[…]+$/, "").replace(/[;,:.\s]+$/, "");
  t = t.replace(/\s*,?\s*in linea di principio( e)?/gi, "").replace(/\s*,?\s*per quanto di (sua |propria )?competenza( del Consiglio( d[i’'] ?Istituto)?)?\s*,?/gi, " ").replace(/\s{2,}/g, " ").replace(/ ,/g, ",");
  if (t.length > 110) { const re = /, | per | secondo | in coerenza | ai fini | nel rispetto /g; let m; while ((m = re.exec(t))) { if (m.index >= 45) { t = t.slice(0, m.index); break; } } }
  if (t.length > max) { const c = t.slice(0, max); const k = Math.max(c.lastIndexOf(", "), c.lastIndexOf(" per "), c.lastIndexOf(" (")); t = (k > max * .45 ? c.slice(0, k) : c.replace(/\s+\S*$/, "")).replace(/[;,:\s]+$/, ""); }
  t = t.replace(/\s*\([^)]*$/, "");
  return t + ".";
}
const piuSemplice = t => t.replace(/dell[’']Istituto Comprensivo di San Martino di Lupari/gi, "del nostro Istituto").replace(/l[’']Istituto Comprensivo di San Martino di Lupari/gi, "il nostro Istituto")
  .replace(/\s*\(n\.[^)]*\)?/g, "").replace(/\s+/g, " ").trim();
function umano(d) {
  if (!d) return "";
  const m = /^(Approvato all['’]unanimità|Approvato a maggioranza|Approvato|Respinto|Presa d['’]atto|Deliberato|Informativa, nessuna delibera)[^:.]*?(?:\(delibera n\. \d+\))?\s*[:.]\s*([\s\S]*)$/i.exec(d.trim());
  if (!m) return frase(piuSemplice(d.replace(/\s*\(?delibera n\.\s*\d+\)?/gi, "")), 170);
  const es = m[1].toLowerCase(), resto = (m[2] || "").trim();
  const modo = /unanimit/.test(es) ? " all’unanimità" : /maggioranza/.test(es) ? " a maggioranza" : "";
  const v = /^([a-zà-ù]+(?:\/[a-zà-ù]+)?)\s+([\s\S]*)$/i.exec(resto);
  if (/^informativa/.test(es)) {
    if (!resto) return "Solo un aggiornamento, nessuna decisione.";
    return frase(piuSemplice(resto).replace(/^Il Dirigente scolastico informa i presenti che/i, "Il Dirigente ci ha informato che").replace(/^Il Dirigente scolastico (illustra|comunica|riferisce)/i, "Il Dirigente ha $1"), 170);
  }
  if (/^respinto/.test(es)) return resto ? frase("Il Consiglio non ha approvato la proposta: " + piuSemplice(resto).replace(/^[a-zà-ù]+\s+/i, ""), 150) : "La proposta non è passata.";
  if (/^presa/.test(es)) return resto ? frase("Il Consiglio ha preso atto: " + piuSemplice(resto), 150) : "Il Consiglio ne ha preso atto.";
  if (v && PARTICIPI[v[1].split("/")[0].toLowerCase()] !== undefined || (v && /(are|ere|ire)$/i.test(v[1].split("/")[0])))
    return frase(`Il Consiglio ha ${participio(v[1].split("/")[0].toLowerCase())}${modo} ${piuSemplice(v[2])}`, 160);
  return resto ? frase(`Approvato${modo}: ${piuSemplice(resto)}`, 160) : `Approvato${modo}.`;
}
/* ---------- sedute di nomine (insediamento): nel messaggio una lista di chi è stato eletto per cosa ---------- */
const NOMINE_RE = /elezion|elegge|designazion|individuazion|nomin|rinnovo|insediament|surroga/i;
const sedutaDiNomine = x => { const p = parseOdg(x.odg).punti; return p.length > 0 && p.filter(q => NOMINE_RE.test(q.t)).length >= p.length * 0.6; };
const senzaAccenti = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function leggiNomine(testo) {
  let t = String(testo || "").replace(/\r/g, "").split("\n")
    .filter(r => !/^\s*Verbale del .*pag\.\s*\d+\s*$/i.test(r) && !/REGISTRO PROTOCOLLO/i.test(r)).join("\n");
  // chi fa parte del Consiglio: dall'appello («1. Michelazzo Giorgio …»)
  const STOP = new Set(["dirigente", "genitori", "genitore", "docenti", "docente", "personale", "ata", "x", "esce", "entra"]), PART = new Set(["de", "di", "da", "del", "della", "dal", "dalla", "la", "lo", "li", "van", "von", "dei", "degli"]);
  const membri = [];
  for (const r of t.split("\n")) {
    const m = /^\s*\d{1,2}\s*[.)]\s+(.+)$/.exec(r); if (!m) continue;
    const tok = []; for (const w of m[1].split(/\s+/)) { if (!/^[A-ZÀ-Ý][A-Za-zÀ-ÿ’']+$/.test(w) || STOP.has(w.toLowerCase())) break; tok.push(w); }
    if (tok.length < 2 || tok.length > 4) continue;
    const nc = PART.has(tok[0].toLowerCase()) ? 2 : 1, cognome = tok.slice(0, nc).join(" "), nome = tok.slice(nc).join(" ");
    if (nome && !membri.some(x => x.cognome === cognome && x.nome === nome)) membri.push({ cognome, nome, vedi: `${nome} ${cognome}` });
  }
  if (membri.length < 3) return null;
  const triennio = (/triennio\s+(\d{4}\s*\/\s*\d{4})/i.exec(t) || [])[1];
  // un pezzo per punto: «Punto n. 2 - Elezione del Presidente …»
  const pezzi = []; const re = /Punto\s+n\.?\s*(\d+)\s*[-–—:]\s*([^\n]+)/gi; let m, prec = null;
  while ((m = re.exec(t))) { if (prec) prec.testo = t.slice(prec.da, m.index); prec = { titolo: m[2].trim(), da: m.index + m[0].length }; pezzi.push(prec); }
  if (prec) prec.testo = t.slice(prec.da);
  const ruolo = tit => (tit = tit.replace(/\s*\(.*$/, ""), /segretari/i.test(tit) ? ["Segretario verbalizzante", 1] : /vice\s*-?\s*presidente/i.test(tit) ? ["Vicepresidente", 1] : /presidente/i.test(tit) ? ["Presidente", 1]
    : /giunta/i.test(tit) ? ["Giunta Esecutiva", 9] : /organo di garanzia/i.test(tit) ? ["Organo di Garanzia", 9] : /\bGLI\b|inclusione/i.test(tit) ? ["Rappresentante dei genitori nel GLI", 1]
    : /comitato (per la |di )?valutazione/i.test(tit) ? ["Comitato di Valutazione", 9] : NOMINE_RE.test(tit) && !/insediament/i.test(tit) ? [tit.replace(/^(elezione|designazione|individuazione|nomina|rinnovo)\s+(del(la|l’|l'|lo)?|dei|degli|delle)?\s*/i, "").replace(/;$/, "").trim(), 9] : null);
  const out = [];
  for (const p of pezzi) {
    const r = ruolo(p.titolo); if (!r) continue;
    let zona = p.testo.split(/Esauriti i punti|dichiara chiusa la seduta|Di quanto sopra viene redatto/i)[0];
    const cerca = zona => {
      const z = senzaAccenti(zona).replace(/\s+/g, " "), trovati = [];
      for (const x of membri) {
        const c = senzaAccenti(x.cognome), n3 = senzaAccenti(x.nome).slice(0, 3); let i = -1, d = 0;
        while ((i = z.indexOf(c, d)) >= 0) { d = i + c.length; if (z.slice(Math.max(0, i - 30), i + c.length + 30).includes(n3)) { trovati.push({ x, i }); break; } }
      }
      return { z, trovati: trovati.sort((a, b) => a.i - b.i) };
    };
    let z, trovati;
    const k = zona.lastIndexOf("DELIBERA");
    if (k >= 0) ({ z, trovati } = cerca(zona.slice(k + 8)));
    else {   // senza delibera (es. il Segretario, designato dal Presidente): la prima frase che designa qualcuno
      const prot = zona.replace(/\s+/g, " ").replace(/\b(sig|sigg|sig\.ra|sig\.ri|prof|prof\.ssa|ins|ins\.te|dott|dott\.ssa|artt?|n|c|comma|D\.Lgs|D\.P\.R|L)\.\s/gi, x => x.replace(/\.\s$/, ".\u00a0"));
      trovati = [];
      for (const f of prot.split(/(?<=[.;])\s+(?=[A-ZÀ-Ý])/)) if (/designa|prende atto|elett|eleg|individua|nominat/i.test(f) && !/scrutator/i.test(f)) { const q = cerca(f); if (q.trovati.length) { ({ z, trovati } = q); break; } }
    }
    if (!trovati.length) continue;
    const scelti = trovati.slice(0, r[1]);
    let nomi;
    if (scelti.length > 1) {   // raggruppati per componente, se il verbale la indica («per la componente Genitori: …»)
      const comp = q => { const pre = z.slice(0, q.i), mm = [...pre.matchAll(/componente\s+(genitori|docenti|personale ata|ata)/g)].pop(); return mm ? (mm[1] === "genitori" ? "genitori" : mm[1] === "docenti" ? "docenti" : "ATA") : ""; };
      const gr = []; for (const q of scelti) { const c = comp(q), g = gr.find(y => y.c === c); g ? g.n.push(q.x.vedi) : gr.push({ c, n: [q.x.vedi] }); }
      const lista = n => n.length > 1 ? n.slice(0, -1).join(", ") + " e " + n[n.length - 1] : n[0];
      nomi = gr.map(g => lista(g.n) + (g.c && gr.length > 1 ? ` (${g.c})` : "")).join(", ");
    } else nomi = scelti[0].x.vedi;
    out.push({ ruolo: r[0], nomi });
  }
  if (!out.length) return null;
  return { triennio, righe: out, testo: (triennio ? `Si è insediato il nuovo Consiglio per il triennio ${triennio.replace(/\s/g, "")}. ` : "") + "Ecco chi ricoprirà i vari incarichi:\n" + out.map(o => `• *${o.ruolo}*: ${o.nomi}`).join("\n") };
}
// sedute dello stesso organo nello stesso giorno (es. insediamento 17–18 e ordinaria 18–19): un solo messaggio
function seduteGemelle(a) {
  return S.data.activities.filter(x => x.id !== a.id && x.tipo === "riunione" && !x.deleted_at && x.giorno === a.giorno && x.stanza_id === a.stanza_id
    && ilCdi(x) === ilCdi(a) && !parseOdg(x.odg).annullata && parseOdg(x.odg).punti.length);
}
const perOra = (x, y) => (x.ora || "").localeCompare(y.ora || "");
function nomeSeduta(x, tutte) {
  const t = x.titolo || "";
  const n = /insediament/i.test(t) ? "Seduta di insediamento" : /straordinari/i.test(t) ? "Seduta straordinaria" : ilCdi(x) && tutte.some(y => y !== x && /insediament/i.test(y.titolo || "")) ? "Seduta ordinaria" : ilCdi(x) && /ordinari/i.test(t) ? "Seduta ordinaria" : t.replace(/^consiglio d.istituto\s*[–\-·:]?\s*/i, "") || "Seduta";
  return n + (x.ora ? ` · ore ${x.ora.slice(0, 5)}` : "");
}
// due righe di spiegazione per le sigle che i genitori non sono tenuti a conoscere (si possono togliere al passo 1)
const SPIEGAZIONI = [
  [/\bKA1\d0\b|erasmus/i, "Erasmus+ è il programma europeo che finanzia esperienze di studio e formazione all’estero. Entrando nel consorzio coordinato dall’Ufficio Scolastico Regionale del Veneto, la nostra scuola può partecipare a progetti di mobilità, formazione e scambio con altre scuole, anche senza un accreditamento tutto suo."],
  [/programma annuale/i, "Il Programma Annuale è, in pratica, il bilancio della scuola per l’anno: entrate, spese e progetti finanziati."],
];
const spiegazione = t => { const x = SPIEGAZIONI.find(([re]) => re.test(t || "")); return x ? "💡 " + x[1] : ""; };
function testoMsgDelibere(a, gruppo) {
  const tutte = (gruppo && gruppo.length ? gruppo : [a]).slice().sort(perOra);   // il nome viene dalla seduta da cui si prepara il messaggio
  const o = parseOdg(a.odg), d = new Date(a.giorno + "T12:00:00");
  const quando = a.giorno ? `${GIORNI[d.getDay()].toLowerCase()} ${d.getDate()} ${MESI[d.getMonth()]}` : "";
  const nome = /consiglio d.istituto/i.test(a.titolo || "") ? "Consiglio d’Istituto" : a.titolo;
  const corto = t => { t = String(t).replace(/\s*\((codice|cod\.|cup|cig)[^)]*\)/gi, "").replace(/\s*[–\-]\s*(esame e\s+)?(delibera|approvazione)\s*$/i, "").replace(/\s{2,}/g, " ").trim();
    const parti = t.split(/\s+[–—]\s+/); t = piuSemplice(parti[0].length > 25 ? parti[0] : t);
    if (t.length > 70) { const re = / per | da parte | promoss[oa] | relativ[oa] | finalizzat[oa] /g; let m; while ((m = re.exec(t))) { if (m.index >= 30) { t = t.slice(0, m.index); break; } } }
    return t.replace(/\s*\([^)]*$/, "").trim(); };
  const cosa = /consiglio d.istituto/i.test(a.titolo || "") ? `il *${nome}${quando ? " di " + quando : ""}*` : `la ${/^riunione/i.test(nome) ? "" : "riunione "}*${nome}*${quando ? " di " + quando : ""}`;
  const come = `${/^il /.test(cosa) ? "com’è andato" : "com’è andata"} ${cosa}`;
  return { come, cosa, sedute: tutte.map(x => x.id),
    apertura: WA_APERTURA.replace("{riunione}", come),
    sezioni: tutte.length > 1 ? tutte.map(x => nomeSeduta(x, tutte)) : [],
    punti: tutte.flatMap((x, si) => parseOdg(x.odg).punti.map(p => ({ s: si, t: corto(p.t), d: [umano(p.d), spiegazione(p.t + " " + (p.d || ""))].filter(Boolean).join("\n") }))),
    chiusa: WA_CHIUSURA };
}
// apertura e chiusura modificate restano per i prossimi messaggi (salvate nei testi, valgono su Mac e telefono);
// nome e data della riunione nell'apertura si aggiornano da soli: si salvano come {riunione} / {seduta}
const WA_APERTURA = "Ciao a tutti! 👋\nVi lascio un breve riassunto, a titolo puramente informativo, di {riunione}:";
const WA_CHIUSURA = "Per i dettagli fa fede il verbale ufficiale. Se avete domande, i rappresentanti dei genitori restano a disposizione. 😊";
async function testiWa() {
  const [a, c] = await Promise.all([api.testo_get("wa_apertura"), api.testo_get("wa_chiusura")]);
  const ok = r => r && !r.error && r.testo && r.testo !== "-" ? r.testo : null;
  return { apertura: ok(a), chiusa: ok(c) };
}
function applicaTestiWa(m, t) {
  if (t.apertura) m.apertura = t.apertura.replace(/\{riunione\}/g, m.come).replace(/\{seduta\}/g, m.cosa.replace(/^(il|la) /, ""));
  if (t.chiusa) m.chiusa = t.chiusa;
  m.personalizzati = !!(t.apertura || t.chiusa);
  return m;
}
async function salvaTestiWa(m) {
  let ap = m.apertura.trim(); const ch = m.chiusa.trim();
  if (ap.includes(m.come)) ap = ap.split(m.come).join("{riunione}");
  else if (ap.includes(m.cosa.replace(/^(il|la) /, ""))) ap = ap.split(m.cosa.replace(/^(il|la) /, "")).join("{seduta}");
  const base = WA_APERTURA, salvaUno = async (k, v, def, vecchio) => {
    const nuovo = v === def ? "-" : v;
    if (nuovo === (vecchio || "-") || !v) return;
    const r = await api.testo_set(k, nuovo); if (r && r.error) toast(r.error);
  };
  m.personalizzati = ap !== base || ch !== WA_CHIUSURA;
  const t = await testiWa();
  await salvaUno("wa_apertura", ap, base, t.apertura);
  await salvaUno("wa_chiusura", ch, WA_CHIUSURA, t.chiusa);
}
function componiMsg(m) {
  const riga = (p, i) => `${i + 1}. *${p.t.trim()}*${p.d.trim() ? "\n" + p.d.trim() : ""}`, pieni = xs => xs.filter(p => (p.t || p.d || "").trim());
  const lista = si => m.liste && m.liste[si] != null ? String(m.liste[si]).trim() : null;
  const corpo = m.sezioni && m.sezioni.length > 1
    ? m.sezioni.map((h, si) => { const l = lista(si); if (l !== null) return l ? `▪️ *${h.trim()}*\n${l}` : "";
        const xs = pieni(m.punti.filter(p => (p.s || 0) === si)); return xs.length ? `▪️ *${h.trim()}*\n\n${xs.map(riga).join("\n\n")}` : ""; }).filter(Boolean).join("\n\n")
    : lista(0) !== null ? lista(0) : pieni(m.punti).map(riga).join("\n\n");
  return [m.apertura.trim(), corpo, m.chiusa.trim()].filter(Boolean).join("\n\n");
}
// doppio passaggio: 1) l'app propone il testo punto per punto e si modifica ogni punto; 2) anteprima del messaggio finale, da copiare o inviare
async function openMsgDelibere(a, bozza, originali, unisci) {
  const gem = seduteGemelle(a); if (unisci === undefined) unisci = gem.length > 0;
  let m = bozza;
  if (!m) {
    const gruppo = (unisci ? [a, ...gem] : [a]).slice().sort(perOra);
    m = applicaTestiWa(testoMsgDelibere(a, gruppo), originali ? {} : await testiWa());
    // sedute di nomine con il verbale caricato: al posto dei punti, la lista di chi è stato eletto per cosa
    m.liste = await Promise.all(gruppo.map(async x => { if (!sedutaDiNomine(x) || !parseOdg(x.odg).pdf) return null;
      const r = await testoVerbale(x); const n = r && !r.error ? leggiNomine(r.testo) : null; return n ? n.testo : null; }));
  }
  const haLista = si => m.liste && m.liste[si] != null;
  const num = []; m.punti.forEach((p, i) => num[i] = m.punti.slice(0, i).filter(q => (q.s || 0) === (p.s || 0)).length + 1);
  const unite = (m.sezioni || []).length > 1;
  modal(`<h2>Messaggio WhatsApp</h2>
    <p class="hint" style="margin-top:-4px"><b>Passo 1 di 2</b> · Ecco cosa propone l’app, punto per punto. Correggi o accorcia quello che vuoi.</p>
    ${gem.length ? `<label class="mw-uni"><input type="checkbox" id="mw-uni" ${unite ? "checked" : ""}> <span>Un solo messaggio anche per ${gem.sort(perOra).map(x => `<b>${esc(x.titolo)}</b>${x.ora ? " delle " + esc(x.ora.slice(0, 5)) : ""}`).join(", ")} (stesso giorno)</span></label>` : ""}
    <label class="mw-l">Apertura</label><textarea id="mw-ap" rows="2" class="mw-t">${esc(m.apertura)}</textarea>
    ${m.punti.map((p, i) => { const si = p.s || 0, primo = i === 0 || (m.punti[i - 1].s || 0) !== si;
      const testa = `${unite && primo ? `<label class="mw-l mw-sez">Titolo della seduta</label><textarea id="mw-s${si}" rows="1" class="mw-t mw-ti">${esc(m.sezioni[si])}</textarea>` : ""}`;
      if (haLista(si)) return primo ? testa + `<label class="mw-l">Chi è stato eletto (dal verbale)</label><textarea id="mw-li${si}" rows="6" class="mw-t">${esc(m.liste[si])}</textarea>` : "";
      return testa + `<div class="mw-p"><div class="mw-n">${num[i]}</div><div class="mw-c">
      <textarea id="mw-t${i}" rows="1" class="mw-t mw-ti" aria-label="Titolo del punto ${i + 1}">${esc(p.t)}</textarea>
      <textarea id="mw-d${i}" rows="3" class="mw-t" placeholder="Cosa è stato deciso (se lo lasci vuoto resta solo il titolo)" aria-label="Cosa è stato deciso al punto ${i + 1}">${esc(p.d)}</textarea></div></div>`; }).join("")}
    <label class="mw-l">Chiusura</label><textarea id="mw-ch" rows="2" class="mw-t">${esc(m.chiusa)}</textarea>
    <p class="hint">Per togliere un punto dal messaggio, svuota titolo e testo. Apertura e chiusura, se le cambi, restano così anche per i prossimi messaggi: nome e data della riunione si aggiornano da soli.${m.personalizzati ? ` <button type="button" class="btn link" id="mw-orig">Torna ai testi originali</button>` : ""}</p>
    <div class="actions"><button type="button" class="btn" id="mw-x">Chiudi</button><div class="grow"></div><button type="button" class="btn link" id="mw-rif">Riproponi il testo</button><button type="button" class="btn primary" id="mw-ok">Avanti: anteprima</button></div>`);
  $("#mform").style.width = "600px";
  const leggi = () => ({ come: m.come, cosa: m.cosa, sedute: m.sedute, personalizzati: m.personalizzati, apertura: $("#mw-ap").value, chiusa: $("#mw-ch").value,
    sezioni: (m.sezioni || []).map((h, si) => $("#mw-s" + si) ? $("#mw-s" + si).value : h),
    liste: (m.liste || []).map((l, si) => l == null ? null : $("#mw-li" + si) ? $("#mw-li" + si).value : l),
    punti: m.punti.map((p, i) => ({ s: p.s || 0, t: $("#mw-t" + i) ? $("#mw-t" + i).value : p.t, d: $("#mw-d" + i) ? $("#mw-d" + i).value : p.d })) });
  if ($("#mw-uni")) $("#mw-uni").onchange = e => openMsgDelibere(a, null, false, e.target.checked);
  if ($("#mw-orig")) $("#mw-orig").onclick = async () => {
    await Promise.all([api.testo_set("wa_apertura", "-"), api.testo_set("wa_chiusura", "-")]);
    const x = leggi(), o = testoMsgDelibere(a, unite ? [a, ...gem] : [a]); x.apertura = o.apertura; x.chiusa = o.chiusa; x.personalizzati = false;
    toast("Apertura e chiusura tornate come all’inizio"); openMsgDelibere(a, x);
  };
  const cresci = t => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
  document.querySelectorAll("#mform .mw-t").forEach(t => { cresci(t); t.addEventListener("input", () => cresci(t)); });
  $("#mw-x").onclick = () => { closeModal(); openActivity(a); };
  $("#mw-rif").onclick = () => openMsgDelibere(a, null, false, unite);
  $("#mw-ok").onclick = async () => { const x = leggi(); await salvaTestiWa(x); anteprimaMsg(a, x); };
}
function anteprimaMsg(a, m) {
  modal(`<h2>Messaggio WhatsApp</h2>
    <p class="hint" style="margin-top:-4px"><b>Passo 2 di 2</b> · Ecco il messaggio come lo riceveranno. Puoi ancora ritoccarlo qui.</p>
    <textarea id="md-t" rows="16" style="width:100%">${esc(componiMsg(m))}</textarea>
    <p class="hint">Confermando, il messaggio va nella dashboard dei membri della stanza: lo possono leggere e ritoccare, e chi lo manda su WhatsApp lo segna come inviato. Fino ad allora resta lì.</p>
    <div class="actions"><button type="button" class="btn" id="md-ind">‹ Indietro</button><div class="grow"></div><button type="button" class="btn" id="md-copia">Copia</button><button type="button" class="btn primary" id="md-ok">Conferma e metti in dashboard</button></div>`);
  $("#mform").style.width = "600px";
  $("#md-ind").onclick = () => openMsgDelibere(a, m, false, (m.sezioni || []).length > 1);
  $("#md-ok").onclick = async () => {
    const testo = $("#md-t").value.trim(); if (!testo) return toast("Il messaggio è vuoto");
    const con = (m.sedute || []).filter(id => id !== a.id);
    const r = await salvaWa(a, { testo, da: me(), il: new Date().toISOString(), ...(con.length ? { con } : {}) }); if (r && r.error) return toast(r.error);
    closeModal(); toast("Messaggio nella dashboard: da lì si manda su WhatsApp"); goView("home");
  };
  $("#md-copia").onclick = async () => { try { await navigator.clipboard.writeText($("#md-t").value); toast("Messaggio copiato"); } catch (e) { $("#md-t").select(); document.execCommand && document.execCommand("copy"); toast("Messaggio copiato"); } };
}
/* ---------- messaggio WhatsApp in dashboard: visibile ai membri della stanza, finché qualcuno non lo invia ---------- */
async function salvaWa(a, wa) {
  const fresh = S.data.activities.find(x => x.id === a.id) || a, o = parseOdg(fresh.odg);
  const r = await api.save_minutes(a.id, { punti: o.punti, presenti: o.presenti, pdf: o.pdf, annullata: o.annullata, conv: o.conv, numero: o.numero, integr: o.integr, wa });
  if (!r.error) await refresh(); return r;
}
const waDaInviare = () => S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && miaStanza(a.stanza_id) && (w => w && !w.inviato)(parseOdg(a.odg).wa))
  .sort((x, y) => (y.giorno || "").localeCompare(x.giorno || ""));
const nomeDi = id => id === me() ? "te" : ((memberById(id) || {}).nome || "qualcuno").split(" ")[0];
function cardWa() {
  return waDaInviare().map(a => { const w = parseOdg(a.odg).wa;
    const chi = `preparato da ${esc(nomeDi(w.da))}${w.il ? " " + esc(relDay(w.il.slice(0, 10))) : ""}${w.mod && w.mod !== w.da ? ` · ritoccato da ${esc(nomeDi(w.mod))}` : ""}`;
    return `<div class="card wa-card" data-wa="${a.id}"><div class="wa-h"><span class="wa-ic" aria-hidden="true">💬</span><div class="wa-ti"><b>Messaggio WhatsApp da inviare</b><small>${esc(a.titolo)}${(w.con || []).length ? ` + ${w.con.length === 1 ? "un’altra seduta" : w.con.length + " sedute"}` : ""}${a.giorno ? " · " + esc(shortDate(a.giorno)) : ""} · ${chi}</small></div></div>
      <div class="wa-txt">${esc(w.testo)}</div><button type="button" class="btn link wa-piu">Mostra tutto</button>
      <div class="wa-az"><button type="button" class="btn" data-wa-mod="${a.id}">Modifica</button><div class="grow"></div><button type="button" class="btn primary" data-wa-inv="${a.id}">Invia su WhatsApp</button></div></div>`; }).join("");
}
function legaWa() {
  $$(".wa-card .wa-piu").forEach(b => b.onclick = () => { const c = b.closest(".wa-card"); c.classList.toggle("aperta"); b.textContent = c.classList.contains("aperta") ? "Mostra meno" : "Mostra tutto"; });
  $$("[data-wa-mod]").forEach(b => b.onclick = () => modificaWa(S.data.activities.find(x => x.id === b.dataset.waMod)));
  $$("[data-wa-inv]").forEach(b => b.onclick = () => inviaWa(S.data.activities.find(x => x.id === b.dataset.waInv)));
}
function modificaWa(a, daRiunione) {
  const w = parseOdg(a.odg).wa; if (!w) return;
  modal(`<h2>Messaggio WhatsApp</h2><p class="hint" style="margin-top:-4px">${esc(a.titolo)} · lo vedono e lo possono ritoccare i membri della stanza, finché non viene inviato.</p>
    <textarea id="wm-t" rows="16" style="width:100%">${esc(w.testo)}</textarea>
    <div class="actions"><button type="button" class="btn" id="wm-no">Annulla</button>${isAdmin() && parseOdg(a.odg).punti.length ? `<button type="button" class="btn link" id="wm-rif">Rifallo dai punti</button>` : ""}<div class="grow"></div><button type="button" class="btn primary" id="wm-ok">Salva</button></div>`);
  $("#mform").style.width = "600px";
  $("#wm-no").onclick = () => { closeModal(); if (daRiunione) openActivity(a); };
  if ($("#wm-rif")) $("#wm-rif").onclick = () => openMsgDelibere(a);
  $("#wm-ok").onclick = async () => { const t = $("#wm-t").value.trim(); if (!t) return toast("Il messaggio è vuoto");
    const r = await salvaWa(a, { ...w, testo: t, mod: me(), mod_il: new Date().toISOString() }); if (r && r.error) return toast(r.error);
    closeModal(); toast("Messaggio aggiornato per tutti"); if (daRiunione) openActivity(S.data.activities.find(x => x.id === a.id) || a); };
}
async function inviaWa(a) {
  const w = parseOdg(a.odg).wa; if (!w) return;
  const r = await inviaWhatsApp(w.testo); if (r && r.error) return toast(r.error);
  modal(`<h2>L’hai inviato?</h2><p>Se il messaggio è partito, segnalo come inviato: sparisce dalla dashboard di tutti. Se non l’hai mandato, resta lì.</p>
    <div class="actions"><button type="button" class="btn" id="wi-no">Non ancora</button><div class="grow"></div><button type="button" class="btn primary" id="wi-si">Sì, è stato inviato</button></div>`);
  $("#wi-no").onclick = closeModal;
  $("#wi-si").onclick = async () => { const x = await salvaWa(a, { ...w, inviato: new Date().toISOString(), inviato_da: me() }); if (x && x.error) return toast(x.error);
    closeModal(); toast("Segnato come inviato"); if (S.view === "home") viewHome(); };
}


/* ---------- verbale ufficiale in PDF allegato alla riunione ---------- */
// riassunto delle delibere punto per punto, nel blocco del verbale (si prepara con «Delibere dal verbale»)
function riassuntoDelibere(a) {
  const o = parseOdg(a.odg), con = o.punti.filter(p => p.d);
  if (!o.punti.length) return "";
  if (!con.length) return isAdmin()
    ? `<div class="del-vuoto"><b>Riassunto delle delibere</b><span>Non è ancora stato preparato: l’app lo ricava dal verbale, punto per punto.</span><button type="button" class="btn primary" id="del-prep">Prepara il riassunto</button></div>`
    : `<div class="del-vuoto"><b>Riassunto delle delibere</b><span>Non è ancora stato preparato.</span></div>`;
  return `<div class="del-ries"><div class="ad-sec">Riassunto delle delibere</div><ol>${o.punti.map(p => `<li><b>${esc(p.t)}</b><span>${p.d ? esc(p.d) : `<i class="muted">nessuna decisione scritta</i>`}</span></li>`).join("")}</ol></div>`;
}
// il messaggio unico di più sedute sta nella seduta da cui è stato preparato; le altre lo ritrovano con «con»
function waDi(a) {
  const w = parseOdg(a.odg).wa; if (w) return { a, w };
  const x = S.data.activities.find(y => y.tipo === "riunione" && !y.deleted_at && (v => v && Array.isArray(v.con) && v.con.includes(a.id))(parseOdg(y.odg).wa));
  return x ? { a: x, w: parseOdg(x.odg).wa } : null;
}
function statoWa(a) {
  const q = waDi(a); if (!q) return ""; const w = q.w;
  return w.inviato ? `<div class="wa-st ok">✓ Messaggio WhatsApp inviato ${esc(relDay(w.inviato.slice(0, 10)))} da ${esc(nomeDi(w.inviato_da))}</div>`
    : `<div class="wa-st">💬 Messaggio WhatsApp in dashboard, da inviare</div>`;
}
function pdfHtml(a) {
  const f = parseOdg(a.odg).pdf;
  if (f) return `<div class="ad-sec">Verbale in PDF</div><div class="pdf-row"><span class="pdf-ic">PDF</span>
    <div class="pdf-i"><b>${esc(f.nome)}</b><small>${f.data ? "caricato il " + esc(shortDate(f.data)) : ""}${f.kb ? ` · ${f.kb > 1024 ? (f.kb / 1024).toFixed(1) + " MB" : f.kb + " KB"}` : ""}</small></div>
    <div class="pdf-tasti"><button type="button" class="btn primary" id="pdf-open">Apri</button>${isAdmin() ? `<button type="button" class="btn" id="pdf-up">Sostituisci</button><button type="button" class="btn link" id="pdf-rm">Togli</button>` : ""}</div></div>
    <div class="vb-stato ${f.approvato ? "ok" : "prov"}">${f.approvato ? `✓ Approvato dal Consiglio il ${esc(shortDate(f.approvato))}` : "Da approvare · non diffondere fuori dal Consiglio: si approva nella seduta successiva"}
      ${isAdmin() ? `<button type="button" class="btn link" id="pdf-appr">${f.approvato ? "Segna da approvare" : "Segna come approvato"}</button>` : ""}</div>
    ${statoWa(a)}
    ${isAdmin() ? `<div class="pdf-azioni"><button type="button" class="btn" id="pdf-del">Delibere dal verbale</button><button type="button" class="btn" id="pdf-wa">${(q => q && !q.w.inviato)(waDi(a)) ? "Modifica il messaggio WhatsApp" : "Messaggio WhatsApp"}</button>
      ${f.doc ? `<span class="hint">È anche in Documenti</span>` : f.path ? `<button type="button" class="btn link" id="pdf-arch">Metti anche in Documenti</button>` : ""}</div>` : ""}
    ${riassuntoDelibere(a)}`;
  return isAdmin() ? `<div class="ad-sec">Verbale in PDF</div><p class="hint" style="margin:0 0 8px">Hai il verbale ufficiale della seduta? Caricalo qui: lo potranno aprire tutti i membri della stanza.
    <button type="button" class="btn" id="pdf-up" style="margin-left:6px">Carica il verbale (PDF)</button></p>` : "";
}
async function openVerbalePdf(a) {
  const w = S.status.web ? window.open("", "_blank") : null;      // aperta subito, dal tocco: i browser bloccano le finestre aperte dopo
  const r = await api.verbale_link(a.id);
  if (r.error) { if (w) w.close(); return toast(r.error); }
  if (w) w.location.href = r.url; else if (!r.opened) window.open(r.url, "_blank");
}
function uploadVerbalePdf(a) {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/pdf,.pdf";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (f.size > 20 * 1024 * 1024) return toast("Il PDF è troppo grande (massimo 20 MB)");
    toast("Carico il verbale…");
    const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = ko; r.readAsDataURL(f); });
    const r = await api.verbale_upload(a.id, b64, f.name);
    if (r.error) return toast(r.error);
    const t = await api.pdf_text(b64), testo = t.error ? "" : t.text;
    await refresh();
    const ar = await archiviaVerbale(S.data.activities.find(z => z.id === a.id) || a, b64, f.name, testo);
    toast("Verbale caricato" + (ar.nota || "")); await refresh();
    { const ap = await chiediApprovazione(S.data.activities.find(z => z.id === a.id) || a); if (ap) { await segnaApprovato(a, ap); await refresh(); } }
    const n = S.data.activities.find(z => z.id === a.id) || a;
    if (testo) openDelibere(n, testo); else openActivity(n);
  };
  inp.click();
}


/* ==========================================================================
   Archivio documenti: PDF ordinati per anno e mese, con tag e ricerca nel testo
   ========================================================================== */
const DOC_TIPI = ["Convocazione", "Verbale", "Delibera", "Circolare", "Avviso", "Comunicazione", "Regolamento", "Bilancio", "Modulo", "Documento"];
const DOC_TAG_AUTO = [
  [/\bPTOF\b|piano triennale dell.offerta/i, "PTOF"], [/programma annuale/i, "Programma annuale"], [/conto consuntivo|bilancio|variazion[ei] di bilancio/i, "Bilancio"],
  [/uscit[ae] didattic|viagg[io] d.istruzione|\bgit[ae]\b/i, "Uscite e gite"], [/\bmensa\b|refezione/i, "Mensa"], [/erasmus|\bKA1\d\d\b/i, "Erasmus+"],
  [/inclusione|\bGLI\b|\bPEI\b|disabilit/i, "Inclusione"], [/sicurezza|evacuazione|\bRSPP\b/i, "Sicurezza"], [/calendario scolastico/i, "Calendario scolastico"],
  [/regolamento/i, "Regolamento"], [/elezion[ei]/i, "Elezioni"], [/giunta esecutiva/i, "Giunta"], [/organo di garanzia/i, "Organo di garanzia"],
  [/contributo volontario/i, "Contributo volontario"], [/centro estivo|attivit[aà] estive/i, "Estate"], [/concessione.{0,40}locali|uso dei locali/i, "Uso dei locali"],
  [/insediamento/i, "Insediamento"], [/orario/i, "Orario"], [/\bPON\b|\bPNRR\b|\bFSE\b/i, "Fondi PNRR/PON"], [/consiglio d.istituto|consiglio di istituto/i, "Consiglio d’Istituto"],
];
function analizzaDocumento(text, nomeFile, tagNoti) {
  const T = String(text || "").replace(/\r/g, "").replace(/[ \t]+/g, " ");
  const lines = T.split("\n").map(l => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const p2 = n => String(n).padStart(2, "0"), MESI_L = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  // oggetto (titolo)
  let titolo = "";
  const oi = lines.findIndex(l => /^oggetto\s*[:.\-–]/i.test(l));
  if (oi >= 0) { titolo = lines[oi].replace(/^oggetto\s*[:.\-–]\s*/i, ""); for (let i = oi + 1; i < Math.min(lines.length, oi + 3) && titolo.length < 160; i++) { if (/^(il|la|si|ai|alle|agli|al |con |visto|vista|premesso|gentil|egreg|spett)/i.test(lines[i])) break; titolo += " " + lines[i]; } }
  if (!titolo) { const v = lines.slice(0, 8).find(l => /^verbale\b/i.test(l) && l.length < 160); if (v) titolo = v; }   // «VERBALE N. 2 DEL CONSIGLIO D'ISTITUTO»
  if (!titolo) titolo = (lines.find(l => l.length > 12 && l.length < 140 && !/istituto|ministero|via |tel\.?|e-?mail|pec|codice|c\.f\.|www\.|protocollo|scuola (primaria|secondaria|dell)|^prot/i.test(l)) || "");
  if (!titolo) titolo = String(nomeFile || "Documento").replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
  titolo = titolo.replace(/\s+/g, " ").replace(/[;.,]\s*$/, "").trim().slice(0, 300);
  // tipo
  const head = (titolo + " " + lines.slice(0, 25).join(" ")).toLowerCase();
  const tipoDa = x => /verbale/.test(x) ? "Verbale" : /convoca/.test(x) ? "Convocazione" : /delibera/.test(x) ? "Delibera" : /circolare/.test(x) ? "Circolare"
    : /avviso/.test(x) ? "Avviso" : /regolamento/.test(x) ? "Regolamento" : /programma annuale|conto consuntivo|bilancio/.test(x) ? "Bilancio" : /modulo|modello|autorizzazione/.test(x) ? "Modulo" : /comunicazion/.test(x) ? "Comunicazione" : "";
  const tipo = tipoDa(titolo.toLowerCase()) || tipoDa(head) || "Documento";
  // data del documento: quella del protocollo, poi «luogo, gg/mm/aaaa», poi la prima data scritta per esteso
  let data_doc = "";
  const pr = /PROTOCOLLO\s*-\s*0*\d+\s*-\s*(\d{2})\/(\d{2})\/(\d{4})/i.exec(T) || /[A-Za-zÀ-ú'’ ]{3,40},\s*(?:l[ìi]\s*)?(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(T) || /\bdel\s+(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/i.exec(T);
  if (pr) data_doc = `${pr[3]}-${p2(pr[2])}-${p2(pr[1])}`;
  else { const dm = new RegExp(`(\\d{1,2})\\s*[°º]?\\s+(${MESI_L.join("|")})\\s+(\\d{4})`, "i").exec(T); if (dm) data_doc = `${dm[3]}-${p2(MESI_L.indexOf(dm[2].toLowerCase()) + 1)}-${p2(dm[1])}`; }
  if (!data_doc) data_doc = today();
  let prot = ""; const pm = /PROTOCOLLO\s*-\s*0*(\d+)\s*-\s*(\d{2}\/\d{2}\/\d{4})/i.exec(T) || /Prot(?:ocollo)?\.?\s*(?:n\.?|n°)?\s*(\d{2,})(?:\/[A-Za-z0-9.]+)?/i.exec(T);
  if (pm) prot = pm[1];
  // tag proposti: parole chiave note + tag già usati nell'archivio che compaiono nel testo
  // punteggio: conta quante volte compare; se è nel titolo vale molto di più. Solo i più pertinenti (max 4)
  const score = {}, conta = (re, txt) => (txt.match(new RegExp(re.source, "gi")) || []).length;
  for (const [re, t] of DOC_TAG_AUTO) { const sc = conta(re, titolo) * 10 + conta(re, T); if (sc) score[t] = Math.max(score[t] || 0, sc); }
  for (const t of tagNoti || []) { if (t.length < 3) continue; const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const sc = conta(re, titolo) * 10 + conta(re, T); if (sc) score[t] = Math.max(score[t] || 0, sc + 1); }
  const tags = Object.entries(score).filter(([, sc]) => sc >= 2).sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 4);
  return { titolo, tipo, data_doc, prot, tags };
}
const parseTags = v => { try { const x = typeof v === "string" ? JSON.parse(v) : v; return Array.isArray(x) ? x : []; } catch (e) { return []; } };
let DOCS = { list: null, q: "", tags: [], tipo: "" };
async function viewDocumenti(reload = true) {
  if (reload || !DOCS.list) {
    if (!DOCS.list) $("#view").innerHTML = `<div class="card"><p class="muted">Carico l’archivio…</p></div>`;
    const r = await api.docs(DOCS.q);
    if (S.view !== "documenti") return;
    if (r.error) { $("#view").innerHTML = `<div class="card"><p class="err">${esc(r.error)}</p></div>`; return; }
    DOCS.list = r.docs || [];
  }
  const allTags = [...new Set(DOCS.list.flatMap(d => parseTags(d.tags)))].sort((a, b) => a.localeCompare(b, "it"));
  const tipi = [...new Set(DOCS.list.map(d => d.tipo))];
  const roomOk = d => !S.room || d.stanza_id === S.room;
  const vis = DOCS.list.filter(d => roomOk(d) && (!DOCS.tipo || d.tipo === DOCS.tipo) && DOCS.tags.every(t => parseTags(d.tags).includes(t)));
  // anno › mese
  const gruppi = {};
  for (const d of vis) { const [y, m] = d.data_doc.split("-"); ((gruppi[y] = gruppi[y] || {})[m] = gruppi[y][m] || []).push(d); }
  const anni = Object.keys(gruppi).sort().reverse();
  const riga = d => { const dt = new Date(d.data_doc + "T12:00:00"), tg = parseTags(d.tags);
    return `<div class="doc"><button type="button" class="doc-main" data-dopen="${d.id}"><span class="doc-d"><b>${dt.getDate()}</b><span>${MESI_BREVI[dt.getMonth()]}</span></span>
      <span class="doc-b"><span class="doc-t"><span class="dtipo t-${esc(d.tipo.toLowerCase())}">${esc(d.tipo)}</span><b>${esc(d.titolo)}</b></span>
      <span class="doc-m">${chipRiunione(d.id)}${rtag(d.stanza_id)}${d.prot ? `<span>prot. ${esc(d.prot)}</span>` : ""}${d.caricato_da ? `<span>da ${esc(memberName(d.caricato_da))}</span>` : ""}${d.kb ? `<span>${d.kb > 1024 ? (d.kb / 1024).toFixed(1) + " MB" : d.kb + " KB"}</span>` : ""}
        ${tg.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</span></span></button>
      ${isAdmin() || d.caricato_da === me() ? `<button type="button" class="btn link" data-dedit="${d.id}">Modifica</button>` : ""}</div>`; };
  $("#view").innerHTML = `
    <div class="doc-top"><input type="search" id="doc-q" placeholder="Cerca nei documenti, anche dentro il testo…" value="${esc(DOCS.q)}" aria-label="Cerca nei documenti">
      ${writeRooms().length ? `<button type="button" class="btn primary" id="doc-up"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 18v-6M9 15l3-3 3 3"/></svg>Carica PDF</button>` : ""}</div>
    ${allTags.length || tipi.length > 1 ? `<div class="doc-filters">
      ${tipi.length > 1 ? `<select id="doc-tipo" aria-label="Tipo"><option value="">Tutti i tipi</option>${tipi.map(t => `<option${t === DOCS.tipo ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>` : ""}
      ${allTags.map(t => `<button type="button" class="tag tagf${DOCS.tags.includes(t) ? " on" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}
      ${DOCS.tags.length || DOCS.tipo ? `<button type="button" class="btn link" id="doc-clear">Togli i filtri</button>` : ""}</div>` : ""}
    ${(() => { const n = isAdmin() ? verbaliFuori().length : 0; return n ? `<div class="card doc-arch"><p>${n === 1 ? "Il verbale di una riunione non è" : `I verbali di ${n} riunioni non sono`} ancora in Documenti.</p><button type="button" class="btn primary" id="doc-arch">Mettili in Documenti</button></div>` : ""; })()}
    ${vis.length ? timelineHtml(vis.map(d => ({ data: d.data_doc, titolo: d.titolo, tipo: "doc-" + d.tipo.toLowerCase(), open: `data-dopen="${d.id}"`,
        sotto: `<span class="dtipo t-${esc(d.tipo.toLowerCase())}">${esc(d.tipo)}</span>${chipRiunione(d.id)}${rtag(d.stanza_id)}${parseTags(d.tags).map(t => `<span class="tag">${esc(t)}</span>`).join("")}` }))) : ""}
    ${vis.length ? "" : anni.map(y => `<div class="doc-y"><h2>${y}</h2>${Object.keys(gruppi[y]).sort().reverse().map(m => `<div class="card doc-mon"><h3>${MESI[+m - 1]} ${y} <small>${gruppi[y][m].length}</small></h3>${gruppi[y][m].map(riga).join("")}</div>`).join("")}</div>`).join("")
      || `<div class="card"><p class="muted" style="margin:0">${DOCS.list.length ? "Nessun documento con questi filtri." : DOCS.q ? "Nessun documento trovato." : writeRooms().length ? "L’archivio è vuoto: carica il primo PDF con «Carica PDF»." : "L’archivio è ancora vuoto: i documenti li carica l’amministratore."}</p></div>`}`;
  let tmr; const inp = $("#doc-q");
  inp.oninput = () => { clearTimeout(tmr); tmr = setTimeout(async () => { DOCS.q = inp.value; const pos = inp.selectionStart; await viewDocumenti(true); const n = $("#doc-q"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 350); };
  if ($("#doc-up")) $("#doc-up").onclick = caricaDocumenti;
  if ($("#doc-arch")) $("#doc-arch").onclick = async () => { const l = verbaliFuori(); let ok = 0, ko = 0;
    for (const [i, a] of l.entries()) { toast(`Archivio i verbali… ${i + 1} di ${l.length}`); const r = await archiviaDaRiunione(a); if (r.error || !r.docId) ko++; else ok++; }
    await refresh(); DOCS.list = null; toast(ko ? `Archiviati ${ok}, non riusciti ${ko}` : `Archiviati ${ok === 1 ? "1 verbale" : ok + " verbali"} in Documenti`); viewDocumenti(true); };
  $$("#doc-vista [data-v]").forEach(b => b.onclick = () => { DOCS.tl = b.dataset.v === "1"; viewDocumenti(false); });
  if ($("#doc-tipo")) $("#doc-tipo").onchange = e => { DOCS.tipo = e.target.value; viewDocumenti(false); };
  if ($("#doc-clear")) $("#doc-clear").onclick = () => { DOCS.tags = []; DOCS.tipo = ""; viewDocumenti(false); };
  $$("[data-tag]").forEach(b => b.onclick = () => { const t = b.dataset.tag; DOCS.tags = DOCS.tags.includes(t) ? DOCS.tags.filter(x => x !== t) : [...DOCS.tags, t]; viewDocumenti(false); });
  $$("[data-dopen]").forEach(b => b.onclick = async () => { const id = b.dataset.dopen, d = (DOCS.list || []).find(x => x.id === id) || {};
    let l = riunioniDelDoc(id);
    if (!l.length && /convocazione|verbale|delibera/i.test(d.tipo || "")) { toast("Cerco la riunione…"); l = await riunioniDalTesto(d); }
    const puo = isAdmin() || d.caricato_da === me();
    if (!l.length && !puo) return apriDoc(id);
    // il documento appartiene a una o più riunioni (es. una convocazione con due sedute): si sceglie dove andare
    const eti = x => { const q = new Date(x.a.giorno + "T12:00:00"); return `${esc(x.a.titolo)} · ${esc(GIORNI[q.getDay()])} ${q.getDate()} ${esc(MESI[q.getMonth()])}${x.a.ora ? " · " + esc(x.a.ora) : ""}`; };
    modal(`<h2>${esc(d.titolo || "Documento")}</h2>
      <p class="hint" style="margin-top:-4px">${[d.tipo && esc(d.tipo), d.data_doc && esc(shortDate(d.data_doc)), d.prot && "prot. " + esc(d.prot), d.caricato_da && "caricato da " + esc(memberName(d.caricato_da))].filter(Boolean).join(" · ")}</p>
      ${l.length ? `<p class="hint" style="margin:-2px 0 6px">${l.length > 1 ? `Vale per ${l.length} riunioni: scegli dove andare.` : `${esc(l[0].ruolo)} della riunione:`}${l[0].dalTesto ? " Le ho trovate dalle date scritte nel PDF." : ""}</p>` : ""}
      <div class="doc-scelta">${l.map((x, i) => `<button type="button" class="btn${i ? "" : " primary"}" data-dsr="${i}">Vai a: ${eti(x)}</button>`).join("")}
        <button type="button" class="btn${l.length ? "" : " primary"}" id="ds-pdf">Apri il PDF</button>
        ${puo ? `<button type="button" class="btn link" id="ds-mod">Modifica i dati del documento</button>` : ""}</div>
      <div class="actions"><div class="grow"></div><button type="button" class="btn link" id="ds-no">Chiudi</button></div>`);
    $("#mform").style.width = "480px"; $("#ds-no").onclick = closeModal;
    $("#ds-pdf").onclick = () => { closeModal(); apriDoc(id); };
    if ($("#ds-mod")) $("#ds-mod").onclick = () => { closeModal(); schedaDocumento(null, d); };
    $$("[data-dsr]").forEach(bt => bt.onclick = () => { const x = l[+bt.dataset.dsr]; closeModal(); goView("riunioni"); setTimeout(() => openActivity(x.a), 150); }); });
  $$("[data-dedit]").forEach(b => b.onclick = () => schedaDocumento(null, DOCS.list.find(d => d.id === b.dataset.dedit)));
}
// apre il PDF di un documento (la finestra si apre subito, dal tocco: i browser bloccano quelle aperte dopo)
async function apriDoc(id) { const w = S.status.web ? window.open("", "_blank") : null;
  const r = await api.doc_link(id); if (r.error) { if (w) w.close(); return toast(r.error); } if (w) w.location.href = r.url; else if (!r.opened) window.open(r.url, "_blank"); }
// le riunioni con il verbale in PDF che non è ancora in Documenti (caricati prima che le due cose fossero collegate)
const verbaliFuori = () => (S.data.activities || []).filter(a => a.tipo === "riunione" && !a.deleted_at && (p => p && p.path && !p.doc)(parseOdg(a.odg).pdf));
// la riunione in Agenda a cui appartiene un documento: convocazione, integrazione dell'OdG o verbale
function riunioniDelDoc(id) {
  const out = [];
  for (const a of (S.data.activities || [])) { if (a.tipo !== "riunione" || a.deleted_at) continue; const o = parseOdg(a.odg);
    if (o.pdf && o.pdf.doc === id) out.push({ a, ruolo: "Verbale" });
    else if (o.conv === id) out.push({ a, ruolo: "Convocazione" });
    else if ((o.integr || []).includes(id)) out.push({ a, ruolo: "Integrazione dell’ordine del giorno" }); }
  return out.sort((x, y) => (x.a.giorno + (x.a.ora || "")).localeCompare(y.a.giorno + (y.a.ora || "")));
}
const riunioneDelDoc = id => riunioniDelDoc(id)[0] || null;
// documento non collegato: si cercano nel testo le date delle riunioni (convocazioni e verbali caricati prima del collegamento)
async function riunioniDalTesto(d) {
  if (!d || !/convocazione|verbale|delibera/i.test(d.tipo || "")) return [];
  const r = await api.doc_testo(d.id); if (r.error || !(r.testo || "").trim()) return [];
  const giorni = dateNelTesto(r.testo);
  let l = (S.data.activities || []).filter(a => a.tipo === "riunione" && !a.deleted_at && giorni.includes(a.giorno));
  if (/verbale/i.test(d.tipo) && l.length > 1) {   // più sedute lo stesso giorno: prima quella i cui punti si ritrovano nel verbale
    const sc = a => { const p = parseOdg(a.odg).punti; return p.length ? leggiDelibere(r.testo, p).righe.filter(x => x.trovato).length / p.length : 0; };
    l = l.map(a => ({ a, s: sc(a) })).sort((x, y) => y.s - x.s).map(x => x.a);
  }
  return l.map(a => ({ a, ruolo: d.tipo, dalTesto: true }));
}
const chipRiunione = id => { const l = riunioniDelDoc(id); if (!l.length) return "";
  const vb = l.find(x => x.ruolo === "Verbale"), prov = vb && !parseOdg(vb.a.odg).pdf.approvato ? `<span class="vb-prov">da approvare</span>` : ""; const d = new Date(l[0].a.giorno + "T12:00:00");
  return `${prov}<span class="doc-riu" title="${esc(l[0].ruolo)} di: ${esc(l.map(x => x.a.titolo).join(", "))}">↗ ${l.length > 1 ? l.length + " riunioni" : "riunione"} del ${d.getDate()} ${MESI_BREVI[d.getMonth()]}</span>`; };
function proponiRiunione({ c, file, nome }) {
  const d = new Date(c.giorno + "T12:00:00"), quando = c.giorno ? `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}` : "";
  const gia = c.sedute.every(s => S.data.activities.some(a => a.tipo === "riunione" && !a.deleted_at && a.giorno === c.giorno && (a.ora || "") === s.ora));
  modal(`<h2>È una convocazione</h2>
    <p><b>${esc(nome)}</b> convoca ${c.sedute.length > 1 ? `${c.sedute.length} sedute` : "una seduta"}${quando ? ` per <b>${esc(quando)}</b>` : ""}${c.sedute[0] && c.sedute[0].ora ? ` alle ${esc(c.sedute[0].ora)}` : ""}.</p>
    <p class="hint">${gia ? "In Agenda c’è già una riunione a quell’ora: puoi collegarla comunque controllando la scheda." : "Vuoi inserire la riunione in Agenda, con l’ordine del giorno già scritto e il PDF collegato?"}</p>
    <div class="actions"><button type="button" class="btn" id="pr-no">No, grazie</button><div class="grow"></div><button type="button" class="btn primary" id="pr-si">Inserisci in Agenda</button></div>`);
  $("#mform").style.width = "480px";
  $("#pr-no").onclick = closeModal;
  $("#pr-si").onclick = () => { closeModal(); previewConvocazione(c, file); };
}
function caricaDocumenti() {
  let convDaProporre = null;
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/pdf,.pdf"; inp.multiple = true;
  inp.onchange = async () => {
    const files = [...(inp.files || [])]; if (!files.length) return;
    for (const f of files) {
      if (f.size > 30 * 1024 * 1024) { toast(`${f.name}: troppo grande (massimo 30 MB)`); continue; }
      toast(`Leggo ${f.name}…`);
      const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = ko; r.readAsDataURL(f); });
      const t = await api.pdf_text(b64);
      const testo = t.error ? "" : t.text;
      const dp = await api.doc_doppione(b64, testo);
      if (dp.doppione) { await avvisoDoppione(f.name, dp.doppione); continue; }
      const noti = [...new Set((DOCS.list || []).flatMap(d => parseTags(d.tags)))];
      const meta = analizzaDocumento(testo, f.name, noti);
      const ok = await schedaDocumento({ b64, nome_file: f.name, testo, avviso: t.error ? "Non sono riuscito a leggere il testo (forse è una scansione): compila tu i dati." : "" }, meta);
      if (!ok) break;
      // un verbale caricato dall'amministratore: si propone di collegarlo alla sua riunione e di leggerne le delibere
      if (ok.id && ok.tipo === "Verbale" && isAdmin() && !convDaProporre) { convDaProporre = { verbale: { id: ok.id, testo, nome: f.name, kb: Math.round(f.size / 1024) } }; continue; }
      // integrazione dell'ordine del giorno: si propone di aggiornare la riunione che c'è già
      if (ok.id && testo && !convDaProporre && isIntegrazione(testo)) {
        const ig = parseIntegrazione(testo);
        if (ig.punti.length) { convDaProporre = { integr: ig, file: { docId: ok.id, testo, nome: f.name } }; continue; }
      }
      // una convocazione: si propone di mettere la riunione in Agenda (se non c'è già)
      if (ok.id && ok.tipo === "Convocazione" && testo && !convDaProporre) {
        const c = parseConvocazione(testo);
        if (c.sedute.length && !S.data.activities.some(a => a.tipo === "riunione" && !a.deleted_at && parseOdg(a.odg).conv === ok.id))
          convDaProporre = { c, file: { docId: ok.id, testo, nome: f.name }, nome: f.name };
      }
    }
    DOCS.list = null; if (S.view === "documenti") viewDocumenti(true);
    if (convDaProporre && convDaProporre.verbale) proponiVerbale(convDaProporre.verbale);
    else if (convDaProporre && convDaProporre.integr) previewIntegrazione(convDaProporre.integr, convDaProporre.file);
    else if (convDaProporre) proponiRiunione(convDaProporre);
  };
  inp.click();
}
// scheda del documento: nuovo (file) o modifica (d esistente). Restituisce una Promise: true salvato, false annullato
// lo stesso PDF c'è già: si dice quale e non si carica
function avvisoDoppione(nome, d) {
  return new Promise(resolve => {
    const quando = d.creato_il ? new Date(d.creato_il).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) : "";
    modal(`<h2>Questo PDF c’è già</h2>
      <p><b>${esc(nome)}</b> è già nell’archivio come <b>«${esc(d.titolo)}»</b>${d.caricato_da ? `, caricato da ${esc(d.caricato_da)}` : ""}${quando ? ` il ${esc(quando)}` : ""}.</p>
      <p class="hint">Per evitare doppioni non lo carico di nuovo. Lo trovi in Documenti: cerca il titolo o una parola del testo.</p>
      <div class="actions"><div class="grow"></div><button type="button" class="btn primary" id="dp-ok">Ho capito</button></div>`);
    $("#mform").style.width = "480px";
    $("#dp-ok").onclick = () => { closeModal(); resolve(); };
  });
}
function schedaDocumento(file, d) {
  return new Promise(resolve => {
    const rooms = (file ? writeRooms() : (S.data.rooms || [])).filter(r => !r.archiviata), gen = rooms.find(r => r.generale) || rooms[0];
    let tags = parseTags(d.tags);
    const noti = [...new Set((DOCS.list || []).flatMap(x => parseTags(x.tags)).concat(DOC_TAG_AUTO.map(x => x[1])))].sort((a, b) => a.localeCompare(b, "it"));
    modal(`<h2>${file ? "Nuovo documento" : "Modifica documento"}</h2>
      ${file ? `<p class="hint" style="margin-top:-4px">${esc(file.nome_file)} · ho compilato i dati leggendo il PDF: controllali.</p>` : ""}
      ${file && file.avviso ? `<p class="cv-dup">${esc(file.avviso)}</p>` : ""}
      <label class="f"><span>Titolo</span><input type="text" id="dc-t" maxlength="300" value="${esc(d.titolo || "")}"></label>
      <div class="row2"><label class="f"><span>Tipo</span><select id="dc-tipo">${DOC_TIPI.map(t => `<option${t === d.tipo ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label class="f"><span>Data del documento</span><input type="date" id="dc-d" value="${esc(d.data_doc || today())}"></label></div>
      <div class="row2"><label class="f"><span>Protocollo (facoltativo)</span><input type="text" id="dc-p" maxlength="80" value="${esc(d.prot || "")}"></label>
        ${file ? `<label class="f"><span>Chi lo vede</span><select id="dc-r">${rooms.map(r => `<option value="${r.id}"${gen && r.id === gen.id ? " selected" : ""}>${r.generale ? "Tutti (Generale)" : "Stanza " + esc(r.nome)}</option>`).join("")}</select></label>` : `<div></div>`}</div>
      <div class="f"><span>Tag</span><div class="tag-ed" id="dc-tags"></div>
        <input type="text" id="dc-ti" list="dc-tl" maxlength="40" placeholder="Scrivi un tag e premi Invio"><datalist id="dc-tl">${noti.map(t => `<option value="${esc(t)}">`).join("")}</datalist></div>
      <p class="err" id="dc-err"></p>
      <div class="actions">${file ? "" : `<button type="button" class="btn danger" id="dc-del">Elimina</button>`}<div class="grow"></div>
        <button type="button" class="btn" id="dc-no">${file ? "Salta" : "Annulla"}</button><button class="btn primary">${file ? "Salva nell’archivio" : "Salva"}</button></div>`);
    $("#mform").style.width = "640px";
    const draw = () => { $("#dc-tags").innerHTML = tags.map((t, i) => `<span class="tag on">${esc(t)}<button type="button" data-rm="${i}" aria-label="Togli ${esc(t)}">×</button></span>`).join("") || `<span class="muted" style="font-size:13px">Nessun tag</span>`;
      $$("#dc-tags [data-rm]").forEach(b => b.onclick = () => { tags.splice(+b.dataset.rm, 1); draw(); }); };
    const add = v => { v = String(v || "").replace(/,/g, " ").trim().slice(0, 40); if (v && !tags.some(t => t.toLowerCase() === v.toLowerCase())) tags.push(v); $("#dc-ti").value = ""; draw(); };
    $("#dc-ti").onkeydown = e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add($("#dc-ti").value); } };
    $("#dc-ti").onchange = () => { if (noti.includes($("#dc-ti").value)) add($("#dc-ti").value); };
    draw();
    $("#dc-no").onclick = () => { closeModal(); resolve(!!file); };   // «Salta» passa al file successivo
    if ($("#dc-del")) $("#dc-del").onclick = async () => { if (!confirm("Eliminare questo documento dall’archivio? Il PDF verrà cancellato.")) return;
      const r = await api.doc_delete(d.id); if (r.error) return $("#dc-err").textContent = r.error; closeModal(); toast("Documento eliminato"); DOCS.list = null; viewDocumenti(true); resolve(true); };
    $("#mform").onsubmit = async e => { e.preventDefault(); if ($("#dc-ti").value.trim()) add($("#dc-ti").value);
      const meta = { titolo: $("#dc-t").value, tipo: $("#dc-tipo").value, data_doc: $("#dc-d").value, prot: $("#dc-p").value, tags };
      if (file) {   // doppioni: stesso protocollo, oppure stesso titolo e stessa data, oppure stesso file
        const norm = x => String(x || "").toLowerCase().replace(/\s+/g, " ").trim();
        const dup = (DOCS.list || []).find(x => (meta.prot && norm(x.prot) === norm(meta.prot)) || (norm(x.titolo) === norm(meta.titolo) && x.data_doc === meta.data_doc)
          || (x.nome_file && x.nome_file === file.nome_file && Math.abs((x.kb || 0) - Math.round(file.b64.length * 3 / 4 / 1024)) <= 1));
        if (dup && !confirm(`Sembra già in archivio:\n«${dup.titolo}» del ${dup.data_doc.split("-").reverse().join("/")}${dup.prot ? " (prot. " + dup.prot + ")" : ""}.\n\nVuoi caricarlo lo stesso?`)) return;
      }
      const b = $("#mform button.primary"); b.disabled = true; b.textContent = file ? "Carico…" : "Salvo…";
      const r = file ? await api.doc_upload(file.b64, { ...meta, stanza_id: $("#dc-r").value, testo: file.testo, nome_file: file.nome_file }) : await api.doc_update(d.id, meta);
      if (r.error) { b.disabled = false; b.textContent = "Riprova"; return $("#dc-err").textContent = r.error; }
      const stanza = $("#dc-r") ? $("#dc-r").value : null;
      closeModal(); toast(file ? "Documento archiviato" : "Salvato"); if (!file) { DOCS.list = null; viewDocumenti(true); }
      resolve(file ? { id: r.id, tipo: meta.tipo, stanza_id: stanza } : true); };
  });
}


/* ==========================================================================
   Stampa in PDF: una pagina pulita, A4, che si stampa o si salva come PDF
   ========================================================================== */
function printDoc(titolo, sotto, corpo) {
  const html = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>${esc(titolo)}</title><style>
    @page{size:A4;margin:18mm 22mm}*{box-sizing:border-box}body{font:11.5pt/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#1E2A26;margin:0}
    header{border-bottom:3px solid #1F4D3F;padding-bottom:8px;margin-bottom:16px}header small{color:#5C6B65;font-weight:600;letter-spacing:.06em;text-transform:uppercase;font-size:8.5pt}
    h1{font-size:19pt;margin:2px 0 2px;color:#1F4D3F}header p{margin:0;color:#5C6B65}h2{font-size:13pt;color:#1F4D3F;margin:18px 0 6px;border-bottom:1px solid #E2D8C3;padding-bottom:3px}
    h3{font-size:11.5pt;margin:12px 0 4px}ol,ul{margin:4px 0 8px;padding-left:20px}li{margin:3px 0}.m{color:#5C6B65;font-size:9.5pt}.box{border:1px solid #E2D8C3;border-radius:8px;padding:8px 12px;margin:8px 0;break-inside:avoid}
    .kpi{display:flex;gap:10px;margin:6px 0 4px}.kpi div{flex:1;border:1px solid #E2D8C3;border-radius:8px;padding:8px 10px}.kpi b{display:block;font-size:17pt;color:#C9441F}
    table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:5px 6px;border-bottom:1px solid #EEE6D6;vertical-align:top}th{font-size:9pt;color:#5C6B65;text-transform:uppercase;letter-spacing:.04em}
    .riga{height:22px;border-bottom:1px dotted #B9AE97}footer{margin-top:22px;color:#8A968F;font-size:8.5pt;border-top:1px solid #E2D8C3;padding-top:6px}
  </style></head><body><header><small>Consiglio d’Istituto · IC San Martino di Lupari</small><h1>${esc(titolo)}</h1>${sotto ? `<p>${esc(sotto)}</p>` : ""}</header>
  ${corpo}<footer>Preparato con l’app Consiglio d’Istituto il ${new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}.</footer></body></html>`;
  if (S.status && S.status.web) return anteprimaStampa(html, titolo, sotto);
  const r = api.print_html(html, titolo);
  if (r && r.then) r.then(x => x && x.error && toast(x.error)); else if (r && r.error) toast(r.error);
}

/* ==========================================================================
   Anteprima di stampa nell'app (telefono e web): Chiudi, Condividi (PDF vero), Stampa
   ========================================================================== */
function anteprimaStampa(html, titolo, sotto) {
  const ov = document.createElement("div"); ov.id = "stampa-ov";
  const nomeFile = (titolo || "documento").replace(/[^\wàèéìòù’' -]+/gi, "").trim().slice(0, 60) + ".pdf";
  const condividi = !!(navigator.share && navigator.canShare);
  ov.innerHTML = `<div class="so-bar"><button type="button" class="btn" id="so-x">Chiudi</button><b>${esc(titolo || "")}</b>
    ${condividi ? `<button type="button" class="btn primary" id="so-sh">Condividi</button>` : `<button type="button" class="btn" id="so-dl">Scarica PDF</button><button type="button" class="btn primary" id="so-pr">Stampa</button>`}</div>
    <div class="so-pag"><div class="so-foglio" id="so-f"></div></div>`;
  document.body.appendChild(ov); document.body.classList.add("so-aperta");
  // il documento in un'«ombra»: i suoi stili non toccano l'app
  const doc = new DOMParser().parseFromString(html, "text/html"), sh = $("#so-f").attachShadow({ mode: "open" });
  sh.innerHTML = `<style>${[...doc.querySelectorAll("style")].map(x => x.textContent).join("").replace(/body\{/g, ".b{").replace(/@page\{[^}]*\}/g, "")}</style><div class="b">${doc.body.innerHTML}</div>`;
  const chiudi = () => { ov.remove(); document.body.classList.remove("so-aperta"); };
  $("#so-x").onclick = chiudi;
  const pdf = () => new File([pdfDaHtml(doc)], nomeFile, { type: "application/pdf" });
  if ($("#so-sh")) $("#so-sh").onclick = async () => {
    const f = pdf();
    if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: titolo }); } catch (e) { if (e && e.name !== "AbortError") toast("Condivisione non riuscita"); } }
    else scaricaFile(f);
  };
  if ($("#so-dl")) $("#so-dl").onclick = () => scaricaFile(pdf());
  if ($("#so-pr")) $("#so-pr").onclick = () => { const w = window.open("", "_blank"); if (!w) return toast("Il browser ha bloccato la finestra: consenti i pop-up");
    w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 400); };
}
function scaricaFile(f) { const u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

/* PDF semplice (A4, Helvetica) costruito a mano dal documento di stampa: titolo, sezioni, elenchi, tabelle, righe per appunti */
const PDF_W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500], PDF_WB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];
const CP1252 = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136, 8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142,
  8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 732: 152, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };
function pdfDaHtml(doc) {
  const blocchi = [], testo = el => (el.textContent || "").replace(/\s+/g, " ").trim();
  const h = doc.querySelector("header");
  if (h) blocchi.push({ t: "testata", piccolo: testo(h.querySelector("small") || doc.createElement("i")), h1: testo(h.querySelector("h1") || doc.createElement("i")), sotto: testo(h.querySelector("p") || doc.createElement("i")) });
  const visita = el => {
    for (const n of el.children) {
      const tag = n.tagName.toLowerCase();
      if (tag === "header" || tag === "style") continue;
      if (tag === "footer") { blocchi.push({ t: "piede", s: testo(n) }); continue; }
      if (tag === "h2") { blocchi.push({ t: "h2", s: testo(n) }); continue; }
      if (tag === "h3") { blocchi.push({ t: "h3", s: testo(n) }); continue; }
      if (tag === "ol" || tag === "ul") { let i = 0; for (const li of n.children) { i++;
          const b = li.querySelector(":scope > b"), meta = [...li.querySelectorAll(":scope > .m")], righe = li.querySelectorAll(".riga").length;
          const corpo = [...li.childNodes].filter(x => x !== b && !(x.classList && (x.classList.contains("m") || x.classList.contains("riga")))).map(x => (x.textContent || "").trim()).filter(Boolean).join("\n");
          blocchi.push({ t: "voce", n: tag === "ol" ? i + "." : "•", titolo: b ? testo(b) : "", testo: b ? corpo : testo(li), meta: meta.map(testo).filter(Boolean), righe, box: li.classList.contains("box") }); }
        continue; }
      if (tag === "table") { for (const tr of n.querySelectorAll("tr")) { const celle = [...tr.children].map(testo).filter(Boolean); if (celle.length) blocchi.push({ t: "p", s: celle.join("  ·  "), b: !!tr.querySelector("th") }); } continue; }
      if (n.classList.contains("riga")) { blocchi.push({ t: "riga" }); continue; }
      if (tag === "div" && n.children.length && !n.classList.contains("m")) { visita(n); continue; }
      const s = testo(n); if (s) blocchi.push({ t: "p", s, piccolo: n.classList.contains("m") });
    }
  };
  visita(doc.body);
  return creaPdf(blocchi);
}
function creaPdf(blocchi) {
  const PW = 595.28, PH = 841.89, ML = 62, MR = 62, MT = 58, MB = 60, LW = PW - ML - MR;
  const cod = ch => { const c = ch.charCodeAt(0); return c < 128 ? c : CP1252[c] || (c < 256 ? c : 63); };
  const larg = (s, size, bold) => { let w = 0; const t = bold ? PDF_WB : PDF_W; for (const ch of s) { const c = cod(ch); w += (c >= 32 ? t[c - 32] || 556 : 556); } return w * size / 1000; };
  const esc = s => [...s].map(ch => { const c = cod(ch); return c === 40 || c === 41 || c === 92 ? "\\" + String.fromCharCode(c) : c < 128 ? String.fromCharCode(c) : "\\" + c.toString(8).padStart(3, "0"); }).join("");
  const a_capo = (s, size, bold, w) => { const out = []; for (const par of String(s).split("\n")) { let riga = "";
      for (const p of par.split(/\s+/).filter(Boolean)) { const prova = riga ? riga + " " + p : p; if (larg(prova, size, bold) <= w || !riga) riga = prova; else { out.push(riga); riga = p; } }
      out.push(riga); } return out; };
  const pagine = []; let ops = [], y = PH - MT;
  const nuova = () => { if (ops.length) pagine.push(ops); ops = []; y = PH - MT; };
  const serve = h => { if (y - h < MB) nuova(); };
  const col = c => `${c[0]} ${c[1]} ${c[2]} rg`, VERDE = [0.122, 0.302, 0.247], GRIGIO = [0.36, 0.42, 0.4], TESTO = [0.118, 0.165, 0.149], ARANCIO = [0.79, 0.27, 0.12];
  const scrivi = (s, x, size, bold, c) => ops.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${col(c)} ${x.toFixed(2)} ${y.toFixed(2)} Td (${esc(s)}) Tj ET`);
  const linea = (x1, x2, yy, w, c) => ops.push(`${c[0]} ${c[1]} ${c[2]} RG ${w} w ${x1.toFixed(2)} ${yy.toFixed(2)} m ${x2.toFixed(2)} ${yy.toFixed(2)} l S`);
  const paragrafo = (s, size, bold, c, x, w, inter) => { for (const r of a_capo(s, size, bold, w)) { serve(size * inter); y -= size * inter; scrivi(r, x, size, bold, c); } };
  for (const b of blocchi) {
    if (b.t === "testata") {
      if (b.piccolo) { y -= 9; scrivi(b.piccolo.toUpperCase(), ML, 8, true, GRIGIO); }
      if (b.h1) paragrafo(b.h1, 19, true, VERDE, ML, LW, 1.25);
      if (b.sotto) paragrafo(b.sotto, 10.5, false, GRIGIO, ML, LW, 1.4);
      y -= 8; linea(ML, PW - MR, y, 2.2, VERDE); y -= 14;
    } else if (b.t === "h2") { serve(40); y -= 10; paragrafo(b.s, 13, true, VERDE, ML, LW, 1.3); y -= 4; linea(ML, PW - MR, y, 0.6, [0.886, 0.847, 0.765]); y -= 4; }
    else if (b.t === "h3") { serve(30); y -= 6; paragrafo(b.s, 11.5, true, TESTO, ML, LW, 1.3); }
    else if (b.t === "p") { paragrafo(b.s, b.piccolo ? 9.5 : 11, !!b.b, b.piccolo ? GRIGIO : TESTO, ML, LW, 1.45); y -= 3; }
    else if (b.t === "riga") { serve(22); y -= 20; linea(ML, PW - MR, y, 0.5, [0.725, 0.682, 0.592]); }
    else if (b.t === "voce") {
      const rientro = 22, x = ML + rientro, w = LW - rientro;
      const h0 = (b.titolo ? 16 : 0) + (b.testo ? a_capo(b.testo, 11, false, w).length * 16 : 0) + b.meta.length * 14 + b.righe * 20;
      serve(Math.min(h0 + 10, 300)); y -= 6;
      const prima = b.titolo ? { s: b.titolo, size: 11.5, bold: true } : { s: b.testo, size: 11, bold: false };
      a_capo(prima.s, prima.size, prima.bold, w).forEach((r, k) => { serve(16); y -= 16; if (!k) scrivi(b.n, ML + 4, 11, true, ARANCIO); scrivi(r, x, prima.size, prima.bold, TESTO); });
      if (b.titolo && b.testo) paragrafo(b.testo, 11, false, TESTO, x, w, 1.45);
      for (const m of b.meta) paragrafo(m, 9, false, GRIGIO, x, w, 1.5);
      for (let i = 0; i < b.righe; i++) { serve(20); y -= 19; linea(x, PW - MR, y, 0.5, [0.725, 0.682, 0.592]); }
      y -= 8; if (b.box && y > MB) linea(ML, PW - MR, y, 0.4, [0.886, 0.847, 0.765]);
    } else if (b.t === "piede") { serve(30); y -= 18; linea(ML, PW - MR, y + 10, 0.5, [0.886, 0.847, 0.765]); paragrafo(b.s, 8.5, false, GRIGIO, ML, LW, 1.4); }
  }
  pagine.push(ops);
  // numeri di pagina
  pagine.forEach((o, i) => { if (pagine.length > 1) { const s = `pag. ${i + 1} di ${pagine.length}`; o.push(`BT /F1 8 Tf ${col(GRIGIO)} ${(PW - MR - larg(s, 8, false)).toFixed(2)} 30 Td (${esc(s)}) Tj ET`); } });
  // file PDF
  const enc = new TextEncoder(), parti = [], off = [];
  let n = 0; const obj = body => { off.push(null); n++; parti.push({ n, body }); return n; };
  const cat = obj(""), pagesId = obj(""), f1 = obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"), f2 = obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = pagine.map(o => { const str = o.join("\n"); const c = obj(`<< /Length ${str.length} >>\nstream\n${str}\nendstream`);
    return obj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`); });
  parti[cat - 1].body = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  parti[pagesId - 1].body = `<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
  let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"; const pos = [];
  for (const p of parti) { pos.push(out.length); out += `${p.n} 0 obj\n${p.body}\nendobj\n`; }
  const xref = out.length;
  out += `xref\n0 ${n + 1}\n0000000000 65535 f \n` + pos.map(x => String(x).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${n + 1} /Root ${cat} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Uint8Array.from(out, ch => ch.charCodeAt(0) & 255);
}

/* ==========================================================================
   Linea del tempo (archivio riunioni e archivio documenti)
   ========================================================================== */
// items: [{ data: "aaaa-mm-gg", titolo, sotto, tipo (classe colore), open: attributo data-* già pronto }]
function timelineHtml(items, vuoto) {
  if (!items.length) return `<div class="card"><p class="hint" style="margin:0">${esc(vuoto || "Niente da mostrare.")}</p></div>`;
  const g = {};
  for (const it of items) { const k = (it.data || "").slice(0, 7) || "0000-00"; (g[k] = g[k] || []).push(it); }
  return `<div class="tl">${Object.keys(g).sort().reverse().map(k => { const [y, m] = k.split("-");
    return `<div class="tl-m"><div class="tl-h"><span>${MESI[+m - 1] || ""}</span> ${y}</div>${g[k].sort((a, b) => (b.data || "").localeCompare(a.data || "")).map(it => {
      const d = it.data ? new Date(it.data + "T12:00:00") : null;
      return `<button type="button" class="tl-i tl-${esc(it.tipo || "x")}" ${it.open}><i class="tl-dot" aria-hidden="true"></i><span class="tl-d">${d ? `${d.getDate()} ${MESI_BREVI[d.getMonth()]}` : ""}</span>
        <span class="tl-b"><b>${esc(it.titolo)}</b>${it.sotto ? `<span>${it.sotto}</span>` : ""}</span></button>`; }).join("")}</div>`; }).join("")}</div>`;
}
const vistaSeg = (id, tl) => `<div class="seg vista" id="${id}" role="group" aria-label="Vista"><button type="button" data-v="0" class="${tl ? "" : "on"}">Elenco</button><button type="button" data-v="1" class="${tl ? "on" : ""}">Linea del tempo</button></div>`;

/* ==========================================================================
   Varie ed eventuali: il canovaccio per il prossimo Consiglio d'Istituto
   ========================================================================== */
let VARIE = null;
// il blocco appunti: le voci libere e quelle agganciate a un consiglio non ancora svolto; le altre sono archivio
function varieStato(lista) {
  const t = today(), aperte = lista.filter(v => !v.seduta || v.seduta >= t);
  const prossima = aperte.filter(v => v.seduta).map(v => v.seduta).sort()[0] || null;
  const rid = prossima ? (aperte.find(v => v.seduta === prossima && v.riunione_id) || {}).riunione_id : null;
  const riu = rid ? S.data.activities.find(a => a.id === rid) : null;
  return { aperte: aperte.sort((a, b) => a.ordine - b.ordine || (a.creato_il || "").localeCompare(b.creato_il || "")), prossima, rid, riu,
    archivio: lista.filter(v => v.seduta && v.seduta < t) };
}
function varieStampa(lista, st) {
  if (!lista.length) return toast("Non c’è ancora niente da stampare");
  // intestazione del prossimo Consiglio: la seduta collegata, altrimenti la prossima riunione del Consiglio in Agenda
  const t = today(), riu = (st && st.riu) || S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && a.giorno >= t && /consiglio d.istituto/i.test(a.titolo || "") && !parseOdg(a.odg).annullata)
    .sort((a, b) => (a.giorno + (a.ora || "")).localeCompare(b.giorno + (b.ora || "")))[0];
  let h1 = "Prossimo Consiglio d’Istituto", sotto = "Argomenti da portare al Consiglio";
  if (riu) {
    const conv = parseOdg(riu.odg).conv, sedute = conv ? S.data.activities.filter(a => a.tipo === "riunione" && !a.deleted_at && parseOdg(a.odg).conv === conv) : [riu];
    const num = sedute.map(a => parseOdg(a.odg).numero).find(Boolean), d = new Date(riu.giorno + "T12:00:00"), luogo = luogoDi(riu.descrizione);
    h1 = `${num ? romano(num) + " " : ""}Consiglio d’Istituto`;
    sotto = [`${GIORNI[d.getDay()][0].toUpperCase() + GIORNI[d.getDay()].slice(1)} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`, riu.ora ? `ore ${riu.ora}` : "", luogo ? `presso ${luogo}` : ""].filter(Boolean).join(" · ");
  }
  printDoc(h1, sotto,
    `<h2>Da portare in CdI · varie ed eventuali</h2><ol>${lista.map(v => `<li class="box" style="list-style-position:inside"><b>${esc(v.titolo)}</b>${v.testo ? `<div style="white-space:pre-line;margin-top:3px">${esc(v.testo)}</div>` : ""}<div class="m">Proposta da ${esc(memberName(v.proposto_da))}</div>
      <div class="m" style="margin-top:6px">Note dalla seduta:</div><div class="riga"></div><div class="riga"></div></li>`).join("")}</ol>`);
}
async function viewVarie(reload = true) {
  if (reload || !VARIE) {
    if (!VARIE) $("#view").innerHTML = `<div class="card"><p class="muted">Carico…</p></div>`;
    const r = await api.varie(); if (S.view !== "varie") return;
    if (r.error) { $("#view").innerHTML = `<div class="card"><p class="err">${esc(r.error)}</p></div>`; return; }
    VARIE = r.varie || [];
  }
  const st = varieStato(VARIE), quando = st.prossima ? `${longDate(st.prossima)} ${st.prossima.slice(0, 4)}${st.riu && st.riu.ora ? " alle " + st.riu.ora : ""}` : "";
  const sedute = {}; for (const v of st.archivio) (sedute[v.seduta] = sedute[v.seduta] || []).push(v);
  $("#view").innerHTML = `
    <div class="card vr-intro"><div><h2 style="margin:0 0 4px">${st.prossima ? `Per il Consiglio di ${esc(quando)}` : "Per il prossimo Consiglio d’Istituto"}</h2>
      <p class="hint" style="margin:0">${st.prossima ? "L’elenco è collegato a questa seduta dalla convocazione. Quello che aggiungi da qui in avanti va nella stessa seduta." : "Gli argomenti che vogliamo portare alle «Varie ed eventuali» del prossimo Consiglio d’Istituto. Tutti possono aggiungere, correggere e riordinare; quando arriva la convocazione l’elenco si collega da solo alla seduta."}</p></div>
      <div class="vr-btns">${st.riu ? `<button type="button" class="btn" id="vr-riu">Apri la riunione</button>` : ""}<button type="button" class="btn" id="vr-pdf">Esporta PDF</button></div></div>
    <form class="card vr-add" id="vr-add" autocomplete="off"><input type="text" id="vr-q" maxlength="200" placeholder="Nuovo argomento…" aria-label="Nuovo argomento">
      <button class="btn primary">Aggiungi</button></form>
    <div class="card">${st.aperte.map((v, i) => `<div class="vr"><div class="vr-n">${i + 1}</div>
      <div class="vr-b"><b>${esc(v.titolo)}</b>${v.testo ? `<p>${esc(v.testo)}</p>` : ""}<span class="vr-m">${autore(v.proposto_da)}<span>${relDay((v.creato_il || today()).slice(0, 10))}</span></span></div>
      <div class="vr-a"><button type="button" class="btn link" data-vu="${v.id}" aria-label="Sposta su"${i ? "" : " disabled"}>↑</button><button type="button" class="btn link" data-vd="${v.id}" aria-label="Sposta giù"${i < st.aperte.length - 1 ? "" : " disabled"}>↓</button>
        <button type="button" class="btn link" data-ve="${v.id}">Modifica</button></div></div>`).join("")
      || `<p class="hint" style="margin:0">L’elenco è vuoto: scrivi qui sopra il primo argomento da portare in consiglio.</p>`}</div>
    ${st.archivio.length ? `<div class="card" style="margin-top:16px"><h2>Già portate in consiglio</h2>${Object.keys(sedute).sort().reverse().map(sd => `<div class="vr-sed-h"><h3 class="vr-sed">Seduta del ${esc(longDate(sd))} ${sd.slice(0, 4)}</h3>
      <button type="button" class="btn link" data-vp="${sd}">PDF</button></div>
      <ol class="vr-list">${sedute[sd].sort((a, b) => a.ordine - b.ordine).map(v => `<li><b>${esc(v.titolo)}</b> ${autore(v.proposto_da)}</li>`).join("")}</ol>`).join("")}</div>` : ""}`;
  $("#vr-add").onsubmit = async e => { e.preventDefault(); const t = $("#vr-q").value.trim(); if (!t) return;
    const r = await api.varie_save(null, { titolo: t, ordine: Math.max(0, ...st.aperte.map(v => v.ordine)) + 1, seduta: st.prossima, riunione_id: st.rid });
    if (r.error) return toast(r.error); await viewVarie(true); const q = $("#vr-q"); if (q) q.focus(); };
  $("#vr-pdf").onclick = () => varieStampa(st.aperte, st);
  if ($("#vr-riu")) $("#vr-riu").onclick = () => openActivity(st.riu);
  $$("[data-vp]").forEach(b => b.onclick = () => varieStampa(sedute[b.dataset.vp].sort((x, y) => x.ordine - y.ordine), `${longDate(b.dataset.vp)} ${b.dataset.vp.slice(0, 4)}`));
  $$("[data-ve]").forEach(b => b.onclick = () => schedaVarie(VARIE.find(v => v.id === b.dataset.ve)));
  const sposta = async (id, dir) => { const l = st.aperte.slice(), i = l.findIndex(v => v.id === id), j = i + dir; if (j < 0 || j >= l.length) return;
    [l[i], l[j]] = [l[j], l[i]]; for (let k = 0; k < l.length; k++) if (l[k].ordine !== k + 1) { const r = await api.varie_ordine(l[k].id, k + 1); if (r.error) return toast(r.error); }
    viewVarie(true); };
  $$("[data-vu]").forEach(b => b.onclick = () => sposta(b.dataset.vu, -1));
  $$("[data-vd]").forEach(b => b.onclick = () => sposta(b.dataset.vd, 1));
}
function schedaVarie(v) {
  modal(`<h2>Modifica argomento</h2>
    <p class="hint" style="margin-top:-6px">Aggiunto da ${esc(memberName(v.proposto_da))}. Tutti possono correggerlo.</p>
    <label class="f"><span>Argomento</span><input type="text" id="vr-t" maxlength="200" value="${esc(v.titolo)}"></label>
    <label class="f"><span>Spiegazione, proposte, appunti (facoltativo)</span><textarea id="vr-x" rows="6" maxlength="4000">${esc(v.testo || "")}</textarea></label>
    <p class="err" id="vr-err"></p>
    <div class="actions"><button type="button" class="btn danger" id="vr-del">Togli</button><div class="grow"></div><button type="button" class="btn" id="vr-no">Annulla</button><button class="btn primary">Salva</button></div>`);
  $("#vr-no").onclick = closeModal;
  $("#vr-del").onclick = async () => { if (!confirm("Togliere questo argomento dall’elenco?")) return; const r = await api.varie_delete(v.id); if (r.error) return $("#vr-err").textContent = r.error; closeModal(); toast("Argomento tolto"); viewVarie(true); };
  $("#mform").onsubmit = async e => { e.preventDefault(); const r = await api.varie_save(v.id, { titolo: $("#vr-t").value, testo: $("#vr-x").value });
    if (r.error) return $("#vr-err").textContent = r.error; closeModal(); toast("Salvato"); viewVarie(true); };
}

// etichetta con chi ha scritto la proposta
const autore = id => { const n = memberName(id) || "?"; return `<span class="who" title="Scritto da ${esc(n)}"><i>${esc(initials(n))}</i>${esc(n)}</span>`; };
// riquadro in «Mie»: cosa portiamo al prossimo CdI, con aggiunta al volo
async function riquadroCdi() {
  const box = $("#h-cdi"); if (!box) return;
  const r = await api.varie(); if (r.error || !$("#h-cdi")) return;
  VARIE = r.varie || []; const st = varieStato(VARIE);
  const quando = st.prossima ? `seduta di ${longDate(st.prossima)}${st.riu && st.riu.ora ? " alle " + st.riu.ora : ""}` : "data ancora da fissare";
  box.hidden = false;
  box.innerHTML = `<div class="hn-head"><h2>Da portare in CdI</h2><button type="button" class="btn link" id="hc-all">${st.aperte.length ? "Vedi tutti" : "Apri"}</button></div>
    <p class="hint" style="margin:-2px 0 10px">${st.aperte.length ? `${st.aperte.length} ${st.aperte.length === 1 ? "argomento" : "argomenti"} per il prossimo Consiglio d’Istituto · ${esc(quando)}` : "Hai un tema da portare al prossimo Consiglio d’Istituto? Scrivilo qui: lo vedono e lo possono completare tutti."}</p>
    ${st.aperte.length ? `<ol class="hc-list">${st.aperte.slice(0, 4).map(v => `<li><span>${esc(v.titolo)}</span> ${autore(v.proposto_da)}</li>`).join("")}${st.aperte.length > 4 ? `<li class="muted" style="list-style:none">e altri ${st.aperte.length - 4}…</li>` : ""}</ol>` : ""}
    <form class="vr-add hc-add" id="hc-form" autocomplete="off"><input type="text" id="hc-q" maxlength="200" placeholder="Es. orari di uscita del venerdì" aria-label="Nuovo argomento da portare in CdI"><button class="btn primary">Aggiungi</button></form>`;
  $("#hc-all").onclick = () => goView("varie");
  $("#hc-form").onsubmit = async e => { e.preventDefault(); const t = $("#hc-q").value.trim(); if (!t) return;
    const rr = await api.varie_save(null, { titolo: t, ordine: Math.max(0, ...st.aperte.map(v => v.ordine)) + 1, seduta: st.prossima, riunione_id: st.rid });
    if (rr.error) return toast(rr.error); toast("Aggiunto: lo trovi in Agenda › Da portare in CdI"); riquadroCdi(); };
}

/* ==========================================================================
   Guida ai plessi: chi è il riferimento di cosa, anno per anno
   ========================================================================== */
const annoScol = (d = today()) => { const y = +d.slice(0, 4), m = +d.slice(5, 7); const s = m >= 9 ? y : y - 1; return `${s}/${String(s + 1).slice(2)}`; };
const annoSucc = a => { const s = +a.slice(0, 4) + 1; return `${s}/${String(s + 1).slice(2)}`; };
const RUOLI_PLESSO = ["Referente di plesso", "Vice referente", "Referente sicurezza (ASPP)", "Primo soccorso", "Antincendio", "Referente mensa", "Referente inclusione", "Animatore digitale", "Referente bullismo", "Rappresentante dei genitori"];
let PLESSI = null, PL_ANNO = null;
/* ==========================================================================
   Info CdI › Regolamento: testo ufficiale, con la fonte sempre in vista
   ========================================================================== */
const REG_FONTE = "Regolamento del Consiglio di Istituto – Istituto Comprensivo di San Martino di Lupari, approvato in data 23 gennaio 2021 con delibera n. 16";
const REG_FONTE_BREVE = "Regolamento del Consiglio di Istituto, IC San Martino di Lupari (delibera n. 16 del 23/01/2021)";
const REGOLAMENTO = [{"t": "Parte prima · Consiglio", "a": [{"n": 1, "t": "Della prima seduta", "p": ["1. La prima seduta del Consiglio d’Istituto è convocata dal Dirigente Scolastico entro quindici giorni dalla nomina degli eletti, esclusivamente per l’elezione del Presidente del Consiglio d’Istituto e della Giunta Esecutiva del Consiglio."]}, {"n": 2, "t": "Dell’elezione del Presidente", "p": ["1. Il Presidente è eletto, mediante votazione segreta, tra i rappresentanti dei genitori eletti per il Consiglio d’Istituto.", "2. All’elezione partecipano tutte le componenti del Consiglio d’Istituto (Genitori, Docenti e Ata).", "3. L’elezione del Presidente ha luogo a maggioranza assoluta dei componenti il Consiglio. Qualora la prima votazione abbia avuto esito negativo, dalla seconda votazione in poi è sufficiente la maggioranza relativa dei votanti. In caso di parità di voti, la votazione deve essere ripetuta fino al raggiungimento della maggioranza dei voti in favore di uno dei candidati."]}, {"n": 3, "t": "Dell’elezione del Vice Presidente", "p": ["1. Il Consiglio può decidere di eleggere un Vice Presidente.", "2. Il Vice Presidente assume, in assenza del Presidente, tutte le attribuzioni previste dall’articolo 4 del Regolamento.", "3. Anche il Vice Presidente deve essere eletto, mediante votazione segreta, tra i membri del Consiglio d’Istituto rappresentanti dei genitori.", "4. Per l’elezione del Vice Presidente si usano le stesse modalità previste dall’articolo 2 per l’elezione del Presidente.", "5. Qualora il Presidente cessasse dalla carica, si dovrà procedere a nuova elezione, in quanto il Vice Presidente non vi subentra di diritto.", "6. In caso di mancata elezione di un Vice Presidente e di assenza del Presidente, le sue attribuzioni sono esercitate dal Consigliere più anziano (per età)."]}, {"n": 4, "t": "Delle attribuzioni del Presidente", "p": ["Tra il Presidente, il Dirigente Scolastico e i membri del Consiglio non intercorre alcun rapporto di gerarchia.", "1. Il Presidente:", "1.1. convoca e presiede il Consiglio;", "1.2. affida le funzioni di Segretario del Consiglio ad un membro del Consiglio stesso;", "1.3. autentica con la propria firma i verbali delle adunanze redatti dal Segretario del Consiglio in un registro a pagine precedentemente numerate.", "2. Il Presidente cura l’ordinato svolgimento delle sedute del Consiglio. Può, dopo aver dato gli opportuni avvertimenti, ordinare che venga espulso dall’auditorio chiunque sia causa di disordine."]}, {"n": 5, "t": "Del Segretario del Consiglio e delle sue attribuzioni", "p": ["1. La designazione del Segretario del Consiglio è di competenza specifica e personale del Presidente. Questi può, tenuto conto della periodicità delle sedute, della gravosità o meno dell’incarico, designare il Segretario per l’intera durata del Consiglio o per periodi più brevi o addirittura per ogni singola seduta.", "2. Redige il verbale dei lavori del Consiglio e sottoscrive, unitamente al Presidente, gli atti e le deliberazioni del Consiglio di Istituto oltre al verbale stesso.", "3. Le incombenze amministrative del Consiglio, come la predisposizione delle delibere e la loro pubblicazione, la redazione e l’invio delle lettere di convocazione dei membri del Consiglio, sono svolte dal personale addetto alla segreteria della scuola."]}, {"n": 6, "t": "Della Giunta Esecutiva e delle sue attribuzioni", "p": ["1. La designazione dei membri della Giunta Esecutiva avviene a maggioranza relativa dei votanti. In caso di parità di voti, la votazione deve essere ripetuta fino al raggiungimento della maggioranza dei voti in favore di uno dei candidati.", "2. La Giunta Esecutiva:", "2.1. prepara i lavori del Consiglio d’Istituto e predispone i materiali necessari per i componenti del Consiglio, fermo restando il diritto d’iniziativa del Consiglio stesso e si riunisce prima della data o dell’ora prevista dal Consiglio;", "2.2. cura l’esecuzione delle delibere del Consiglio d’Istituto;", "2.3. predispone e propone al Consiglio il Programma Annuale.", "3. Gli atti della Giunta Esecutiva sono consultabili esclusivamente dai membri del Consiglio d’Istituto dunque non vanno pubblicati sul sito."]}, {"n": 7, "t": "Dell’estinzione e dello scioglimento", "p": ["1. Il Consiglio dura in carica tre anni;", "2. può essere sciolto dal Dirigente Scolastico Regionale:", "2.1 nel caso in cui tutti i membri elettivi del Consiglio si dimettano o perdano i requisiti;", "2.2 in caso di persistenti e gravi irregolarità o di mancato funzionamento del Consiglio."]}, {"n": 8, "t": "Delle elezioni suppletive", "p": ["1. Si fa ricorso alle elezioni suppletive nel corso della normale durata del Consiglio:", "1.1 per la surroga di membri – per qualsiasi motivo cessati – nel caso di esaurimento della lista di provenienza;", "1.2 nell’ipotesi in cui la mancanza di una o più componenti comporti un’ulteriore alterazione strutturale del Consiglio;", "1.3 nel caso di dimissioni di tutti i membri elettivi del Consiglio.", "2. “Le elezioni suppletive, per motivi di opportunità, debbono essere indette, di norma, all'inizio dell'anno scolastico successivo all'esaurimento delle liste, contestualmente alle elezioni annuali” (l’art. 53 dell’OM 215/91).", "3. I membri subentrati cessano dalla carica allo scadere dell’intero Consiglio d’Istituto per il quale sono stati eletti."]}, {"n": 9, "t": "Della proroga della durata", "p": ["1. Finché non è insediato il nuovo Consiglio sono prorogati i poteri del precedente.", "2. I rappresentanti dei genitori e dei docenti, purché non abbiano perso i requisiti di eleggibilità (ed in tal caso sono surrogati), continuano a far parte del Consiglio, fino all’insediamento dei nuovi eletti."]}, {"n": 10, "t": "Dei Consiglieri", "p": ["1. I Consiglieri che nel corso della legislatura perdono i requisiti per essere eletti in Consiglio vengono sostituiti dai primi non eletti delle rispettive liste, ancora in possesso dei requisiti necessari per far parte del Consiglio. In caso di esaurimento delle liste si procede alle elezioni suppletive di cui all’articolo 8.", "2. Il Consiglio deve prendere atto della decadenza di un Consigliere nella seduta successiva al determinarsi della causa che la origina mediante delibera immediatamente esecutiva. Il Consiglio deve altresì individuare il candidato che deve subentrare e accertare il possesso dei requisiti; spetta invece al Dirigente Scolastico emettere l’atto formale di nomina.", "3. Le dimissioni possono essere presentate dal Consigliere appena eletto o dal Consigliere che, nel corso del mandato, non intenda più far parte del Consiglio. Le dimissioni devono essere presentate per iscritto; la forma orale è ammessa solamente nel caso in cui vengano date dinanzi al Consiglio e, quindi, messe a verbale.", "4. Le dimissioni diventano efficaci solo al momento della loro accettazione, mediante delibera del Consiglio. Il Consiglio può accettare o respingere le dimissioni; ha il dovere di accettarle se tale è la volontà irrevocabile del Consigliere dimissionario.", "5. Il Consigliere dimissionario e surrogato non fa più parte della lista e non può, quindi, riassumere la carica di consigliere."]}, {"n": 11, "t": "Della presenza di estranei ed esperti", "p": ["1. Il Consiglio può chiedere ad esperti di intervenire alle sue sedute. La partecipazione deve essere approvata mediante delibera. La presenza di esperti deve essere limitata all’espressione del loro parere e la discussione e la votazione devono avvenire senza la loro presenza.", "2. Alle sedute possono partecipare tutti gli elettori (genitori, docenti, ATA) senza diritto di parole ma solamente come uditori."]}]}, {"t": "Parte seconda · Dell’attività del consiglio", "a": [{"n": 12, "t": "Della convocazione", "p": ["1. Salvo quanto previsto dall’articolo 1, la convocazione del Consiglio spetta esclusivamente al Presidente del Consiglio o ad un altro membro del Consiglio da lui delegato.", "2. Il Presidente ha l’obbligo giuridico di indire la convocazione del Consiglio quando viene richiesto da un terzo dei Consiglieri. Rimane, invece, a sua discrezione la facoltà di convocare il Consiglio quando la richiesta provenga da meno di un terzo dei Consiglieri. La richiesta di convocazione – sottoscritta dagli interessati – deve essere rivolta al Presidente del Consiglio e deve indicare gli argomenti di cui si chiede la trattazione.", "3. L’atto di convocazione:", "i. deve essere emanato Presidente del Consiglio o ad un altro membro del Consiglio da lui delegato;", "ii. deve avere la forma scritta;", "iii. deve contenere l’ordine del giorno degli argomenti da discutere, indicati in modo preciso anche se sintetico;", "iv. deve indicare se trattasi di seduta straordinaria;", "v. deve indicare il giorno, l’ora, il luogo;", "vi. deve essere recapitato, esposto all’albo on line della scuola entro cinque giorni prima della seduta ordinaria ed entro tre giorni prima della seduta straordinaria;", "vii. deve essere recapitato via posta elettronica ai Consiglieri; l’invio ha valore di notifica;", "viii. l’omessa comunicazione, anche ad uno solo dei membri del Consiglio, comporta l’illegittimità della seduta e delle deliberazioni assunte."]}, {"n": 13, "t": "Dell’Ordine del Giorno", "p": ["1. La seduta deve trattare gli argomenti secondo la successione con la quale sono stati iscritti all’ordine del giorno; tuttavia il Consiglio può decidere anche diversamente se la decisione è unanime. L’ordine del giorno è vincolante, pertanto il Consiglio non può discutere di argomenti diversi da quelli iscritti. Tuttavia, con voto a maggioranza assoluta, il Consiglio può deliberare di discutere argomenti aggiuntivi.", "2. L’ordine del giorno e i lavori del Consiglio sono preparati dalla Giunta Esecutiva, salvo quanto stabilito all’articolo 12, comma 2. La Giunta Esecutiva dispone, eventualmente, la quota di tempo da destinare a ciascun punto iscritto all’Ordine del Giorno.", "3. Singoli Consiglieri possono proporre argomenti da iscrivere all’ordine del giorno, ma occorre che la proposta venga discussa e approvata dal Consiglio, il quale può decidere a maggioranza se iscriverli alla seduta in corso o rimandarli alla seduta successiva."]}, {"n": 14, "t": "Della seduta", "p": ["1. La seduta è la riunione dei membri del Consiglio che si svolge possibilmente in una sola data. Nel caso in cui i punti all’odg richiedessero un tempo maggiore di discussione e di confronto tra i consiglieri, sarà facoltà del Presidente aggiornare/chiedere di aggiornare la seduta alla settimana successiva, salvo delibera urgente.", "2. La Giunta Esecutiva, al momento della predisposizione dell’ordine del giorno e dei lavori, può chiamare a partecipare alla seduta del Consiglio, a titolo consultivo, il presidente del consiglio d’istituto ed esperti che debbano intervenire a proposito di un preciso argomento all’ordine del giorno. La presenza di esperti è regolata dall’articolo 11.", "3. Alle sedute del Consiglio d’Istituto possono assistere gli elettori delle componenti rappresentate nel Consiglio stesso senza diritto di intervento. Il Presidente può effettuare l’accertamento del titolo.", "4. La seduta è valida se è presente la metà più uno dei componenti in carica. Il quorum richiesto per la validità della seduta deve sussistere per tutta la durata della stessa. Ogni Consigliere ha diritto di chiedere che si proceda alla verifica del numero legale. In mancanza del numero legale, il Presidente, accertata formalmente la mancanza del quorum richiesto, scioglie la seduta. Tale operazione deve essere compiuta anche se all’inizio della seduta mancasse il numero legale."]}, {"n": 15, "t": "Della discussione", "p": ["1. Le cosiddette “Varie ed eventuali”, dichiarate all’inizio della seduta, possono riguardare esclusivamente materie per le quali non è necessaria né discussione, né votazione.", "2. Ogni Consigliere ha diritto di intervenire al massimo due (intervento e replica) volte, per non più di cinque minuti ogni volta, su ogni argomento all’ordine del giorno. Il Presidente, a sua discrezione, può concedere maggior tempo al Consigliere che ne faccia richiesta.", "3. Se, nel corso della seduta, vengono presentate proposte di delibera, mozioni o risoluzioni su un argomento iscritto all’ordine del giorno, il Presidente può sospendere la seduta per consentire l’esame delle proposte presentate: è obbligato se richiesto da un terzo dei presenti."]}, {"n": 16, "t": "Della votazione", "p": ["1. Terminata la discussione, il Presidente dichiara aperta la votazione. In fase di votazione, possono aver luogo le dichiarazioni di voto, con le quali i Consiglieri possono esporre i motivi per le quali voteranno a favore o contro la proposta o i motivi per i quali si asterranno (questo solo nel caso si tratti di votazione palese).", "2. Ogni Consigliere ha a disposizione due minuti per le dichiarazioni di voto.", "3. La votazione IN PRESENZA può avvenire:", "i. per alzata di mano;", "ii. per appello nominale;", "iii. per scheda segreta.", "4. La votazione in MODALITÀ ON LINE può avvenire durante lo streaming come in presenza: le votazioni favorevoli saranno espresse con microfono aperto o per silenzio assenso, mentre le astensioni e i voti contrari andranno espressi e registrati nella chat. Nel caso in cui un consigliere dovesse perdere la connessione durante le operazioni di voto, e il suo voto dovesse essere rilevante ai fini della deliberazione in adozione, potrà inviare tempestivamente la propria dichiarazione di voto tramite mail all’indirizzo pdic838004@istruzione.it, entro e non oltre le 24 h successive alla riunione. La mail verrà protocollata e allegata al verbale della seduta.", "5. La votazione per scheda segreta è obbligatoria quando si faccia questione di persone. In caso di votazione per scheda segreta, il Presidente nomina due scrutatori perché lo assistano nelle operazioni di voto. Sono nulle le votazioni per scheda segreta effettuate senza scrutatori.", "6. Le deliberazioni sono adottate a maggioranza assoluta dei presenti. Gli astenuti concorrono alla formazione del numero legale. In caso di parità con voto palese prevale quello del Presidente. In caso di parità in votazione per scheda segreta, la stessa è ripetuta sino al conseguimento della maggioranza assoluta dei presenti. Le deliberazioni vengono adottate con maggioranza assoluta dei presenti."]}, {"n": 17, "t": "Del verbale", "p": ["1. Il verbale è un atto giuridico che deve dare conto esatto ed obiettivo di quanto si è svolto nel corso della seduta. Il verbale è compilato dal Segretario del Consiglio su apposito registro a pagine numerate. Il verbale deve dare conto della legalità della seduta, indicando data, ora e luogo della riunione, chi assume la presidenza e chi svolge le funzioni di segretario, l’avvenuta verifica del numero legale dei presenti, i nominativi con relativa qualifica, dei presenti e degli assenti, questi ultimi se giustificati o meno. Il verbale deve quindi riportare un riassunto in forma sintetica, ma completa, della discussione e i risultati delle votazioni. Il verbale deve essere sottoscritto dal Presidente e dal Segretario.", "2. Durante la seduta i consiglieri possono chiedere che le loro affermazioni siano messe a verbale o possono produrre un documento scritto con le inserzioni da effettuare e queste verranno inserite, in fase di approvazione del verbale medesimo, sotto forma di allegato. Queste avranno gli stessi effetti del verbale. Il verbale deve essere approvato assieme alle eventuali rettifiche nella seduta seguente, salvo casi eccezionali, alla quale si riferisce.", "3. Una copia del verbale provvisorio deve essere inviata ai Consiglieri nel più breve tempo possibile per permettere loro di formulare le osservazioni che intendono presentare in occasione dell’approvazione dello stesso. Tale copia non può essere assolutamente diffusa, neanche alle persone di cui al comma 3 dell’articolo 18."]}, {"n": 18, "t": "Della pubblicità degli atti", "p": ["1. Sono pubblicati all’albo della scuola copia conforme di tutte le delibere e la convocazione del Consiglio.", "2. Tutti gli atti del Consiglio devono essere tenuti, a cura del Direttore dei Servizi Generali ed Amministrativi, a disposizione dei membri del Consiglio.", "3. Il Registro dei Verbali è depositato presso gli Uffici di Presidenza.", "4. Hanno diritto ad accedere agli atti e ad averne copia il personale docente e ATA, e i genitori degli studenti. Non sono pubblici gli atti concernenti singole persone, salvo che l’interessato disponga diversamente.", "5. Coloro che non rientrano nelle categorie di cui al comma precedente, possono avere accesso agli atti esclusivamente se in possesso di un interesse giuridicamente rilevante da tutelare, ai sensi della legge 7 agosto 1990, n. 241. In tal caso presentano richiesta al Direttore dei Servizi Generali ed Amministrativi che la sottopone alla Giunta Esecutiva che l’accetta o la respinge."]}]}];
// «Chi fa cosa»: sintesi del regolamento per ruolo (testo dell'amministratore), con gli articoli citati
const REG_RUOLI = [{"t": "Presidente", "f": "artt. 2, 4, 12-17", "v": [{"t": "Elezione. È scelto tra i genitori con voto segreto, e votano tutti i componenti. Alla prima votazione serve la maggioranza assoluta dei componenti, dalla seconda basta quella relativa. In caso di parità si rivota.", "n": []}, {"t": "Ruolo. Dirige la seduta. Non ha rapporti di gerarchia con il Dirigente né con i consiglieri.", "n": []}, {"t": "Poteri. Ha l'esclusiva della convocazione, che può delegare. Nomina il Segretario e sceglie la durata dell'incarico. Può far allontanare chi disturba dopo averlo avvertito, concedere più tempo negli interventi, sospendere la seduta per esaminare proposte e rinviarla alla settimana successiva. Verifica che gli uditori abbiano diritto di assistere. Nel voto palese, in caso di parità, prevale il suo voto.", "n": []}, {"t": "Doveri. Deve convocare il Consiglio se lo chiede 1/3 dei consiglieri e sospendere la seduta se lo chiede 1/3 dei presenti. Deve sciogliere la seduta quando manca il numero legale. Nomina 2 scrutatori per ogni voto segreto, altrimenti il voto è nullo. Firma verbali, delibere e atti.", "n": []}, {"t": "Convocazione. Va fatta per iscritto, con ordine del giorno, data, ora e luogo, e deve dire se la seduta è straordinaria. Va pubblicata all'albo online 5 giorni prima (3 se straordinaria) e mandata per email a tutti. Se anche un solo consigliere non la riceve, la seduta è illegittima.", "n": []}, {"t": "Conduzione della seduta.", "n": ["Verifica il numero legale: metà più uno dei componenti, per tutta la seduta.", "Fa dichiarare le \"varie ed eventuali\" all'inizio. Possono riguardare solo argomenti senza discussione né voto.", "Tratta i punti nell'ordine del giorno. Per cambiare l'ordine serve l'unanimità, per aggiungere punti la maggioranza assoluta.", "Gestisce la discussione: al massimo 2 interventi da 5 minuti a testa per ogni punto.", "Apre il voto, con 2 minuti per le dichiarazioni di voto. Si vota per alzata di mano, per appello nominale o con scheda segreta. Online, i favorevoli parlano o restano in silenzio-assenso, i contrari e gli astenuti scrivono in chat. Chi perde la connessione può mandare il voto via email entro 24 ore.", "Le delibere passano a maggioranza assoluta dei presenti. Gli astenuti contano per il numero legale."]}]}, {"t": "Vice Presidente", "f": "art. 3", "v": [{"t": "Non è obbligatorio eleggerlo. Se lo si fa, si sceglie come il Presidente: tra i genitori, con voto segreto e le stesse maggioranze.", "n": []}, {"t": "Quando il Presidente è assente, ha tutti i suoi poteri: convoca, presiede, nomina il Segretario, firma e mantiene l'ordine.", "n": []}, {"t": "Se il Presidente lascia la carica, il Vice non prende il suo posto automaticamente: si deve rivotare.", "n": []}, {"t": "Se il Vice non c'è, il Presidente assente è sostituito dal consigliere più anziano d'età. Mai dal Dirigente.", "n": []}]}, {"t": "Segretario", "f": "artt. 5, 17", "v": [{"t": "Lo nomina il Presidente tra i consiglieri, per tutto il mandato, per un periodo o per una sola seduta.", "n": []}, {"t": "Scrive il verbale sul registro a pagine numerate e lo firma insieme al Presidente, come gli atti e le delibere.", "n": []}, {"t": "Il verbale riporta data, ora, luogo, chi presiede, la verifica del numero legale, i presenti e gli assenti con le giustificazioni, una sintesi della discussione e i risultati dei voti.", "n": []}, {"t": "Il verbale provvisorio va mandato presto ai consiglieri e non si può diffondere. Si approva nella seduta successiva.", "n": []}]}, {"t": "Dirigente Scolastico", "f": "artt. 1, 4, 10 e D.Lgs. 297/1994", "v": [{"t": "Convoca solo la prima seduta, entro 15 giorni dalla nomina degli eletti, per eleggere Presidente e Giunta.", "n": []}, {"t": "In seduta è un consigliere come gli altri: stessi tempi di intervento, un voto e nessun potere di conduzione.", "n": []}, {"t": "Per legge è membro di diritto del Consiglio e presiede la Giunta Esecutiva. Per questa via incide sull'ordine del giorno e sui materiali.", "n": []}, {"t": "Porta in Consiglio proposte e dati tecnici, poi mette in pratica le delibere. Firma la nomina dei consiglieri che subentrano.", "n": []}]}, {"t": "Giunta Esecutiva", "f": "artt. 6, 13, 14, 18", "v": [{"t": "È eletta alla prima seduta a maggioranza relativa.", "n": []}, {"t": "Prepara l'ordine del giorno, i lavori e i materiali, e può stabilire i tempi di ciascun punto.", "n": []}, {"t": "Fa eseguire le delibere e propone il Programma Annuale.", "n": []}, {"t": "Può invitare esperti e decide sulle richieste di accesso agli atti da parte degli esterni.", "n": []}, {"t": "I suoi atti sono riservati ai consiglieri e non vanno pubblicati sul sito.", "n": []}]}, {"t": "Consiglieri", "f": "artt. 10, 12, 13, 15-17", "v": [{"t": "Possono chiedere la convocazione (con 1/3 dei consiglieri diventa obbligatoria), proporre punti all'ordine del giorno e chiedere la verifica del numero legale.", "n": []}, {"t": "Hanno al massimo 2 interventi da 5 minuti per punto e 2 minuti per la dichiarazione di voto. Possono far mettere a verbale le proprie affermazioni.", "n": []}, {"t": "Chi perde i requisiti è sostituito dal primo non eletto della sua lista.", "n": []}, {"t": "Le dimissioni si danno per iscritto, oppure a voce in seduta se vengono messe a verbale. Valgono solo quando il Consiglio le accetta.", "n": []}]}, {"t": "Dirigente Scolastico Regionale", "f": "art. 7", "v": [{"t": "Può sciogliere il Consiglio se si dimettono tutti gli eletti o in caso di gravi irregolarità.", "n": []}]}, {"t": "DSGA e segreteria", "f": "artt. 5, 18", "v": [{"t": "La segreteria prepara e pubblica le delibere e invia le convocazioni.", "n": []}, {"t": "Il DSGA custodisce gli atti e riceve le richieste di accesso da parte degli esterni.", "n": []}]}, {"t": "Scrutatori", "f": "art. 16", "v": [{"t": "Sono 2 e li nomina il Presidente per ogni voto segreto, che è obbligatorio quando si vota su persone.", "n": []}]}, {"t": "Esperti", "f": "artt. 11, 14", "v": [{"t": "Partecipano solo se il Consiglio lo approva con una delibera. Danno il loro parere ed escono prima della discussione e del voto.", "n": []}]}, {"t": "Uditori", "f": "artt. 11, 14", "v": [{"t": "Genitori, docenti e ATA possono assistere alle sedute ma non possono intervenire.", "n": []}]}, {"t": "Regole generali", "f": "", "v": [{"t": "Il Consiglio dura 3 anni e resta in carica finché non si insedia il nuovo.", "n": []}, {"t": "Delibere e convocazioni vanno all'albo. Gli atti che riguardano singole persone non sono pubblici.", "n": []}, {"t": "Docenti, ATA e genitori hanno diritto di accesso agli atti.", "n": []}]}];
const REG_ETICHETTE = ["Elezione", "Ruolo", "Poteri", "Doveri", "Convocazione", "Conduzione della seduta"];
let REG_Q = "", REG_TAB = "sintesi";
function regSeg() {
  return `<div class="seg rg-seg" role="tablist">${[["sintesi", "Ruoli"], ["testo", "Regolamento (fonte)"]].map(([k, l]) =>
    `<button type="button" role="tab" data-rgt="${k}" class="${REG_TAB === k ? "on" : ""}" aria-selected="${REG_TAB === k}">${l}</button>`).join("")}</div>`;
}
function regSegBind() { $$("[data-rgt]").forEach(b => b.onclick = () => { REG_TAB = b.dataset.rgt; viewRegolamento(); $("#view").scrollTop = 0; }); }
function viewRegSintesi() {
  const voce = t => { const e = REG_ETICHETTE.find(x => t.startsWith(x + "."));
    return e ? `<b>${esc(e)}.</b>${esc(t.slice(e.length + 1))}` : esc(t); };
  $("#view").innerHTML = `<div class="rg">${regSeg()}
    <div class="card rg-head"><h2>Ruoli nel Consiglio d’Istituto</h2>
      <p class="rg-fonte">Chi fa cosa, ruolo per ruolo. <b>Fonte:</b> ${esc(REG_FONTE)}; per il Dirigente Scolastico anche il D.Lgs. 297/1994. Accanto a ogni ruolo ci sono gli articoli: toccali per leggere il testo originale.</p>
      <div class="rg-indice">${REG_RUOLI.map((r, i) => `<a href="#rr-${i}" data-rri="${i}">${esc(r.t)}</a>`).join("")}</div></div>
    ${REG_RUOLI.map((r, i) => `<section class="card rg-ruolo" id="rr-${i}"><div class="rg-rh"><h3>${esc(r.t)}</h3>${r.f ? `<div class="rg-chips">${regFonti(r.f)}</div>` : ""}</div>
      <ul>${r.v.map(v => `<li>${voce(v.t)}${v.n.length ? `<ol>${v.n.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}</li>`).join("")}</ul></section>`).join("")}
    <p class="hint rg-piede">Fonte: ${esc(REG_FONTE)}; D.Lgs. 297/1994 per il Dirigente Scolastico. È una sintesi: in caso di dubbio fa fede il testo del regolamento (scheda «Regolamento (fonte)» o PDF originale).
      <button type="button" class="btn link" id="rg-pdf2">Apri il PDF originale</button></p></div>`;
  regSegBind();
  $("#rg-pdf2").onclick = apriRegolamentoPdf;
  if (!REG_PDF.letto) caricaRegPdf();
  $$("[data-rga]").forEach(b => b.onclick = () => vediArticolo(b.dataset.rga));
  $$("[data-rri]").forEach(x => x.onclick = e => { e.preventDefault(); $("#rr-" + x.dataset.rri).scrollIntoView({ behavior: "smooth", block: "start" }); });
}
// Regolamento in PDF: quello in vigore è l'ultimo documento di tipo «Regolamento» in Documenti
// (l'amministratore lo sostituisce caricandone uno nuovo); se non ce n'è, quello del 2021 incluso nell'app.
const REG_PDF = { doc: null, letto: false }, REG_DATA_TESTO = "2021-01-23";
async function caricaRegPdf() {
  const r = await api.docs(""); if (r.error) return;
  REG_PDF.doc = (r.docs || []).filter(d => d.tipo === "Regolamento").sort((a, b) => (b.data_doc || "").localeCompare(a.data_doc || "") || (b.creato_il || "").localeCompare(a.creato_il || ""))[0] || null;
  REG_PDF.letto = true;
}
async function apriRegolamentoPdf() {
  if (!REG_PDF.doc) { if (S.status.web) return window.open("regolamento-cdi.pdf", "_blank"); return api.open_regolamento().then(r => { if (r && r.error) toast(r.error); }); }
  const w = S.status.web ? window.open("", "_blank") : null;
  const r = await api.doc_link(REG_PDF.doc.id); if (r.error) { if (w) w.close(); return toast(r.error); }
  if (w) w.location.href = r.url; else if (!r.opened) window.open(r.url, "_blank");
}
async function scaricaRegolamento() {
  if (!S.status.web) return apriRegolamentoPdf();   // sul Mac si apre in Anteprima, da lì «Salva» o «Stampa»
  toast("Preparo il PDF…");
  let url = "regolamento-cdi.pdf";
  if (REG_PDF.doc) { const r = await api.doc_link(REG_PDF.doc.id); if (r.error) return toast(r.error); url = r.url; }
  let f; try { f = new File([await (await fetch(url)).blob()], "Regolamento del Consiglio di Istituto.pdf", { type: "application/pdf" }); } catch (e) { return toast("Non riesco a scaricare il PDF: controlla la connessione"); }
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Regolamento del Consiglio di Istituto" }); } catch (e) { } }
  else scaricaFile(f);
}
function sostituisciRegolamento() {   // solo amministratore: il nuovo PDF va in Documenti come «Regolamento» e diventa quello in vigore
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/pdf,.pdf";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    toast(`Leggo ${f.name}…`);
    const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = ko; r.readAsDataURL(f); });
    const t = await api.pdf_text(b64), testo = t.error ? "" : t.text;
    const dp = await api.doc_doppione(b64, testo); if (dp.doppione) return avvisoDoppione(f.name, dp.doppione);
    const meta = analizzaDocumento(testo, f.name, []);
    meta.tipo = "Regolamento"; if (!/regolamento/i.test(meta.titolo || "")) meta.titolo = "Regolamento del Consiglio di Istituto";
    meta.tags = [...new Set([...(meta.tags || []), "Regolamento"])];
    const ok = await schedaDocumento({ b64, nome_file: f.name, testo, avviso: "Diventerà il regolamento in vigore. Controlla la data: è quella che lo rende il più recente." }, meta);
    if (ok) { REG_PDF.letto = false; DOCS.list = null; toast("Regolamento sostituito: quello di prima resta in Documenti"); if (S.view === "ruoli") viewRegolamento(); }
  };
  inp.click();
}
function regFonti(f) {   // «artt. 2, 4, 12-17 e D.Lgs. 297/1994» → pulsanti che portano all'articolo
  return String(f || "").replace(/^artt?\.\s*/i, "").split(/,\s*|\s+e\s+/).filter(Boolean).map(x => {
    const m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(x.trim());
    return m ? `<button type="button" class="rg-chip" data-rga="${m[1]}">${m[2] ? `Artt. ${m[1]}–${m[2]}` : `Art. ${m[1]}`}</button>` : `<span class="rg-chip ext">${esc(x.trim())}</span>`;
  }).join("");
}
function vediArticolo(n) {
  REG_TAB = "testo"; REG_Q = ""; viewRegolamento();
  const d = $("#rg-" + n); if (!d) return; d.open = true; setTimeout(() => d.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
}
function viewRegolamento() {
  if (REG_TAB === "sintesi") return viewRegSintesi();

  const norm = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'");
  const evid = t => { const q = REG_Q.trim(); if (q.length < 2) return esc(t);
    const re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]") + ")", "gi");
    return esc(t).replace(re, "<mark>$1</mark>"); };
  const voce = x => { const m = /^((?:\d+\.)+\d*|[ivx]+\.)\s+(.*)$/.exec(x); if (!m) return `<p class="rg-p rg-intro">${evid(x)}</p>`;
    const liv = /^[ivx]+\./.test(m[1]) || /^\d+\.\d/.test(m[1]) ? " rg-sub" : "";
    return `<p class="rg-p${liv}"><b>${esc(m[1])}</b> ${evid(m[2])}</p>`; };
  const q = norm(REG_Q.trim()), cerca = q.length >= 2;
  let trovati = 0;
  const parti = REGOLAMENTO.map(p => {
    const arts = p.a.filter(a => !cerca || norm(`articolo ${a.n} art. ${a.n} ${a.t} ${a.p.join(" ")}`).includes(q));
    trovati += arts.length;
    if (!arts.length) return "";
    return `<h3 class="rg-parte">${esc(p.t)}</h3>` + arts.map(a => `<details class="card rg-art" id="rg-${a.n}"${cerca ? " open" : ""}>
      <summary><span class="rg-n">Art. ${a.n}</span><span class="rg-t">${evid(a.t)}</span></summary>
      <div class="rg-body">${a.p.map(voce).join("")}
        <div class="rg-cita"><span>Fonte: ${esc(REG_FONTE_BREVE)}, art. ${a.n}</span><button type="button" class="btn link" data-rgc="${a.n}">Copia con la fonte</button></div></div></details>`).join("");
  }).join("");
  $("#view").innerHTML = `<div class="rg">${regSeg()}
    <div class="card rg-pdfcard"><div class="rg-pdf-ico" aria-hidden="true">PDF</div>
      <div class="rg-pdf-t"><b>${REG_PDF.doc ? esc(REG_PDF.doc.titolo) : "Regolamento del Consiglio di Istituto"}</b>
        <small>${REG_PDF.doc ? `In vigore · documento del ${esc(REG_PDF.doc.data_doc.split("-").reverse().join("/"))}` : "In vigore · approvato il 23 gennaio 2021, delibera n. 16"}</small></div>
      <div class="rg-acts"><button type="button" class="btn" id="rg-pdf">Apri</button><button type="button" class="btn primary" id="rg-dl">Scarica</button>
        ${isAdmin() ? `<button type="button" class="btn" id="rg-sost">Sostituisci…</button>` : ""}</div></div>
    ${REG_PDF.doc && REG_PDF.doc.data_doc > REG_DATA_TESTO ? `<p class="cv-dup rg-nuovo">È stato pubblicato un regolamento più recente: il testo e i ruoli qui sotto si riferiscono ancora a quello del 2021. Fa fede il PDF.</p>` : ""}
    <div class="card rg-head"><h2>Regolamento del Consiglio di Istituto</h2>
      <p class="rg-fonte"><b>Fonte:</b> ${esc(REG_FONTE)}. Testo riportato dal documento originale.</p>
      <div class="rg-acts"><button type="button" class="btn" id="rg-all">Apri tutti gli articoli</button></div></div>
    <div class="rg-top"><input type="search" id="rg-q" placeholder="Cerca nel regolamento: verbale, numero legale, art. 12…" value="${esc(REG_Q)}" aria-label="Cerca nel regolamento"></div>
    ${cerca ? `<p class="hint rg-res">${trovati ? `${trovati} ${trovati === 1 ? "articolo" : "articoli"} con «${esc(REG_Q.trim())}»` : `Nessun articolo con «${esc(REG_Q.trim())}»`}</p>` : `<div class="rg-indice">${REGOLAMENTO.flatMap(p => p.a).map(a => `<a href="#rg-${a.n}" data-rgi="${a.n}" title="${esc(a.t)}">${a.n}</a>`).join("")}</div>`}
    ${parti}
    <p class="hint rg-piede">Fonte: ${esc(REG_FONTE)}. In caso di dubbio fa fede il documento originale.</p></div>`;
  regSegBind();
  $("#rg-pdf").onclick = apriRegolamentoPdf;
  $("#rg-dl").onclick = scaricaRegolamento;
  if ($("#rg-sost")) $("#rg-sost").onclick = sostituisciRegolamento;
  if (!REG_PDF.letto) caricaRegPdf().then(() => { if (S.view === "ruoli" && REG_TAB === "testo" && REG_PDF.letto) viewRegolamento(); });
  $("#rg-all").onclick = () => { const tutti = $$(".rg-art"), apri = tutti.some(d => !d.open); tutti.forEach(d => d.open = apri); $("#rg-all").textContent = apri ? "Chiudi tutti gli articoli" : "Apri tutti gli articoli"; };
  const qi = $("#rg-q");
  qi.oninput = () => { clearTimeout(qi._t); qi._t = setTimeout(() => { REG_Q = qi.value; viewRegolamento(); const n = $("#rg-q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  $$("[data-rgi]").forEach(x => x.onclick = e => { e.preventDefault(); const d = $("#rg-" + x.dataset.rgi); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" }); });
  $$("[data-rgc]").forEach(b => b.onclick = async () => {
    const a = REGOLAMENTO.flatMap(p => p.a).find(x => x.n === +b.dataset.rgc);
    const t = `Art. ${a.n} – ${a.t}\n${a.p.join("\n")}\n\nFonte: ${REG_FONTE_BREVE}, art. ${a.n}`;
    try { await navigator.clipboard.writeText(t); toast("Articolo copiato con la fonte"); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); toast("Articolo copiato con la fonte"); }
  });
}

async function viewPlessi(reload = true) {
  if (reload || !PLESSI) {
    if (!PLESSI) $("#view").innerHTML = `<div class="card"><p class="muted">Carico…</p></div>`;
    const r = await api.plessi(); if (S.view !== "plessi") return;
    if (r.error) { $("#view").innerHTML = `<div class="card"><p class="err">${esc(r.error)}</p></div>`; return; }
    PLESSI = r.plessi || [];
  }
  const anni = [...new Set(PLESSI.map(p => p.anno).concat(annoScol()))].sort().reverse();
  if (!PL_ANNO || !anni.includes(PL_ANNO)) PL_ANNO = anni.includes(annoScol()) && PLESSI.some(p => p.anno === annoScol()) ? annoScol() : (PLESSI[0] ? PLESSI[0].anno : annoScol());
  const lista = PLESSI.filter(p => p.anno === PL_ANNO).sort((a, b) => a.ordine - b.ordine || a.nome.localeCompare(b.nome, "it"));
  const resp = p => { try { const x = JSON.parse(p.responsabili || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
  const prec = anni.filter(a => a < PL_ANNO && PLESSI.some(p => p.anno === a))[0];
  $("#view").innerHTML = `
    <div class="pl-top"><label class="f" style="margin:0"><span>Anno scolastico</span><select id="pl-anno">${anni.map(a => `<option${a === PL_ANNO ? " selected" : ""}>${a}</option>`).join("")}</select></label>
      <div class="grow"></div>${lista.length ? `<button type="button" class="btn" id="pl-pdf">Esporta PDF</button>` : ""}
      ${isAdmin() ? `<button type="button" class="btn" id="pl-nuovo-anno">Prepara il ${annoSucc(anni[0])}</button><button type="button" class="btn primary" id="pl-add">+ Plesso</button>` : ""}</div>
    ${lista.length ? `<div class="pl-grid">${lista.map(p => `<div class="card pl"><div class="pl-h"><h2>${esc(p.nome)}</h2>${isAdmin() ? `<button type="button" class="btn link" data-pe="${p.id}">Modifica</button>` : ""}</div>
      ${resp(p).length ? `<dl>${resp(p).map(r => `<dt>${esc(r.ruolo || "")}</dt><dd>${esc(r.nome || "—")}${r.note ? `<small>${esc(r.note)}</small>` : ""}</dd>`).join("")}</dl>` : `<p class="hint" style="margin:0">Responsabili ancora da inserire.</p>`}
      ${p.note ? `<p class="pl-note">${esc(p.note)}</p>` : ""}</div>`).join("")}</div>`
      : `<div class="card"><p class="hint" style="margin:0">${isAdmin() ? (prec ? `Per il ${PL_ANNO} non c’è ancora niente: puoi partire dal ${prec} con «Prepara…» oppure aggiungere i plessi uno alla volta.` : "Aggiungi il primo plesso con «+ Plesso»: nome e responsabili.") : "La guida di quest’anno non è ancora pronta."}</p></div>`}`;
  $("#pl-anno").onchange = e => { PL_ANNO = e.target.value; viewPlessi(false); };
  if ($("#pl-add")) $("#pl-add").onclick = () => schedaPlesso(null);
  if ($("#pl-nuovo-anno")) $("#pl-nuovo-anno").onclick = async () => { const da = anni[0], a = annoSucc(da);
    if (!confirm(`Creo l’anno ${a} copiando plessi e responsabili del ${da}? Poi correggi solo quello che cambia.`)) return;
    const r = await api.plessi_copia(da, a); if (r.error) return toast(r.error); PL_ANNO = a; toast(`Anno ${a} pronto: ${r.n} plessi copiati`); viewPlessi(true); };
  $$("[data-pe]").forEach(b => b.onclick = () => schedaPlesso(PLESSI.find(p => p.id === b.dataset.pe)));
  if ($("#pl-pdf")) $("#pl-pdf").onclick = () => printDoc("Guida ai plessi", `Responsabili e referenti · anno scolastico ${PL_ANNO}`,
    lista.map(p => `<h2>${esc(p.nome)}</h2><table><tbody>${resp(p).map(r => `<tr><td style="width:42%"><b>${esc(r.ruolo || "")}</b></td><td>${esc(r.nome || "")}${r.note ? `<div class="m">${esc(r.note)}</div>` : ""}</td></tr>`).join("")}</tbody></table>${p.note ? `<p class="m">${esc(p.note)}</p>` : ""}`).join(""));
}
function schedaPlesso(p) {
  let righe = []; try { righe = p ? JSON.parse(p.responsabili || "[]") : RUOLI_PLESSO.slice(0, 3).map(r => ({ ruolo: r, nome: "" })); } catch (e) { }
  modal(`<h2>${p ? "Modifica plesso" : "Nuovo plesso"} · ${esc(p ? p.anno : PL_ANNO)}</h2>
    <div class="row2"><label class="f"><span>Nome del plesso</span><input type="text" id="pl-n" maxlength="120" value="${esc(p ? p.nome : "")}" placeholder="Es. Primaria Duca D’Aosta"></label>
      <label class="f"><span>Posizione nell’elenco</span><input type="number" id="pl-o" min="0" max="1000" value="${p ? p.ordine : (PLESSI || []).filter(x => x.anno === PL_ANNO).length + 1}"></label></div>
    <div class="f"><span>Responsabili</span><div id="pl-r"></div><datalist id="pl-rl">${RUOLI_PLESSO.map(r => `<option value="${esc(r)}">`).join("")}</datalist>
      <button type="button" class="btn link" id="pl-r-add">+ Aggiungi una riga</button></div>
    <label class="f"><span>Note (orari, contatti della segreteria, altro)</span><textarea id="pl-x" rows="3" maxlength="2000">${esc(p && p.note || "")}</textarea></label>
    <p class="err" id="pl-err"></p>
    <div class="actions">${p ? `<button type="button" class="btn danger" id="pl-del">Elimina</button>` : ""}<div class="grow"></div><button type="button" class="btn" id="pl-no">Annulla</button><button class="btn primary">Salva</button></div>`);
  $("#mform").style.width = "640px";
  const leggi = () => $$("#pl-r .pl-row").map(r => ({ ruolo: $(".pr-r", r).value, nome: $(".pr-n", r).value, note: $(".pr-x", r).value }));
  const draw = () => { $("#pl-r").innerHTML = righe.map((r, i) => `<div class="pl-row"><input class="pr-r" list="pl-rl" maxlength="80" placeholder="Ruolo" value="${esc(r.ruolo || "")}" aria-label="Ruolo">
      <input class="pr-n" maxlength="120" placeholder="Nome e cognome" value="${esc(r.nome || "")}" aria-label="Nome"><input class="pr-x" maxlength="160" placeholder="Note (facoltative)" value="${esc(r.note || "")}" aria-label="Note">
      <button type="button" class="x" data-rm="${i}" aria-label="Togli riga">×</button></div>`).join("");
    $$("#pl-r [data-rm]").forEach(b => b.onclick = () => { righe = leggi(); righe.splice(+b.dataset.rm, 1); draw(); }); };
  draw();
  $("#pl-r-add").onclick = () => { righe = leggi(); righe.push({ ruolo: "", nome: "" }); draw(); $$("#pl-r .pr-r").pop().focus(); };
  $("#pl-no").onclick = closeModal;
  if ($("#pl-del")) $("#pl-del").onclick = async () => { if (!confirm(`Eliminare «${p.nome}» dalla guida del ${p.anno}?`)) return; const r = await api.plesso_delete(p.id); if (r.error) return $("#pl-err").textContent = r.error; closeModal(); viewPlessi(true); };
  $("#mform").onsubmit = async e => { e.preventDefault();
    const r = await api.plesso_save(p ? p.id : null, { anno: p ? p.anno : PL_ANNO, nome: $("#pl-n").value, ordine: $("#pl-o").value, responsabili: leggi(), note: $("#pl-x").value });
    if (r.error) return $("#pl-err").textContent = r.error; closeModal(); toast("Salvato"); viewPlessi(true); };
}

/* ==========================================================================
   «Cosa abbiamo fatto quest'anno»: i momenti salienti da settembre a giugno
   ========================================================================== */
async function openAnno(anno) {
  if (!isAdmin()) return;   // «Cosa abbiamo fatto quest'anno» lo vede solo l'amministratore
  anno = anno || annoScol();
  const y0 = +anno.slice(0, 4), da = `${y0}-09-01`, a = `${y0 + 1}-06-30`, dentro = d => d && d >= da && d <= a;
  modal(`<p class="muted">Raccolgo i momenti dell’anno…</p>`);
  const [rd, rv] = await Promise.all([api.docs(""), api.varie()]);
  const docs = (rd.docs || []).filter(d => dentro(d.data_doc)), varie = (rv.varie || []).filter(v => v.seduta && v.seduta < today() && dentro(v.seduta));
  const acts = S.data.activities.filter(x => !x.deleted_at);
  const riunioni = acts.filter(x => x.tipo === "riunione" && rnStato(x) === "svolta" && dentro(x.giorno)).sort((p, q) => p.giorno.localeCompare(q.giorno));
  const decisioni = riunioni.flatMap(r => parseOdg(r.odg).punti.filter(p => p.d).map(p => ({ r, p })));
  const fatte = acts.filter(x => x.tipo !== "riunione" && x.stato === "fatto" && dentro((x.completata_il || x.giorno || "").slice(0, 10)));
  const chiave = docs.filter(d => ["Delibera", "Verbale", "Convocazione", "Regolamento", "Bilancio"].includes(d.tipo));
  // momenti salienti mese per mese (da settembre a giugno)
  const mesi = []; for (let i = 0; i < 10; i++) { const m = (8 + i) % 12, y = y0 + (8 + i >= 12 ? 1 : 0); mesi.push(`${y}-${String(m + 1).padStart(2, "0")}`); }
  const momenti = mesi.map(k => {
    const ev = [];
    for (const r of riunioni.filter(r => r.giorno.startsWith(k))) { const o = parseOdg(r.odg), dec = o.punti.filter(p => p.d);
      ev.push({ t: "riu", x: `${r.titolo}`, s: dec.length ? dec.slice(0, 2).map(p => `${p.t}: ${p.d}`).join(" · ") + (dec.length > 2 ? ` (e altre ${dec.length - 2} decisioni)` : "") : `${o.punti.length} punti all’ordine del giorno` }); }
    for (const v of varie.filter(v => v.seduta.startsWith(k))) ev.push({ t: "var", x: `Portato in consiglio: ${v.titolo}`, s: `proposto da ${memberName(v.proposto_da)}` });
    for (const d of chiave.filter(d => d.data_doc.startsWith(k))) ev.push({ t: "doc", x: `${d.tipo}: ${d.titolo}`, s: d.prot ? `prot. ${d.prot}` : "" });
    for (const x of fatte.filter(x => (x.completata_il || x.giorno || "").startsWith(k))) ev.push({ t: "att", x: `Fatto: ${x.titolo}`, s: x.assegnata_a ? memberName(x.assegnata_a) : "" });
    return { k, ev };
  }).filter(m => m.ev.length);
  const finito = today() > a, anni = [...new Set([annoScol(), ...acts.filter(x => x.giorno).map(x => annoScol(x.giorno))])].sort().reverse();
  const nomeMese = k => MESI[+k.slice(5, 7) - 1] + " " + k.slice(0, 4);
  modal(`<div class="ad-top"><span class="tipo">Il nostro anno</span><div class="grow"></div>
      <select id="an-sel" aria-label="Anno scolastico">${anni.map(x => `<option${x === anno ? " selected" : ""}>${x}</option>`).join("")}</select>
      <button type="button" class="btn" id="an-pdf">Esporta PDF</button><button type="button" class="btn" id="an-x">Chiudi</button></div>
    <h2 class="ad-title">Cosa abbiamo fatto ${finito ? "nel" : "quest’anno,"} ${anno}</h2>
    <div class="ad-scroll">
    <p class="hint" style="margin-top:-4px">Da settembre a giugno${finito ? "" : ", fino a oggi"}: le riunioni svolte, le decisioni, i documenti e le attività concluse${S.room ? "" : " in tutte le tue stanze"}.</p>
    <div class="an-kpi"><div><b>${riunioni.length}</b><span>riunioni</span></div><div><b>${decisioni.length}</b><span>decisioni</span></div><div><b>${fatte.length}</b><span>attività concluse</span></div><div><b>${docs.length}</b><span>documenti</span></div></div>
    ${momenti.length ? momenti.map(m => `<div class="an-m"><h3>${nomeMese(m.k)}</h3>${m.ev.map(e => `<div class="an-e an-${e.t}"><i aria-hidden="true"></i><div><b>${esc(e.x)}</b>${e.s ? `<span>${esc(e.s)}</span>` : ""}</div></div>`).join("")}</div>`).join("")
      : `<div class="card"><p class="hint" style="margin:0">Per ora non c’è ancora niente da raccontare in questo anno: le riunioni svolte, i documenti e le attività concluse compariranno qui.</p></div>`}
    </div>`);
  $("#mform").style.width = "720px"; $("#mform").classList.add("an");
  $("#an-x").onclick = closeModal;
  $("#an-sel").onchange = e => openAnno(e.target.value);
  $("#an-pdf").onclick = () => printDoc(`Cosa abbiamo fatto · ${anno}`, `Il gruppo di lavoro del Consiglio d’Istituto, da settembre a giugno`,
    `<div class="kpi"><div><b>${riunioni.length}</b>riunioni</div><div><b>${decisioni.length}</b>decisioni</div><div><b>${fatte.length}</b>attività concluse</div><div><b>${docs.length}</b>documenti</div></div>
     ${momenti.map(m => `<h2 style="text-transform:capitalize">${nomeMese(m.k)}</h2><ul>${m.ev.map(e => `<li><b>${esc(e.x)}</b>${e.s ? `<div class="m">${esc(e.s)}</div>` : ""}</li>`).join("")}</ul>`).join("") || "<p>Ancora niente da raccontare.</p>"}`);
}

// Guida all'utilizzo: domande semplici, risposte di una o due righe
function viewGuida() {
  const M = TEL ? "Menu" : "Impostazioni", MIE = TEL ? nomeBreve() : "Le mie attività";
  const voci = [
    ["Cosa devo fare io?", `Apri «${MIE}»: trovi le attività e i follow-up assegnati a te, in ordine di data, e le prossime riunioni.`],
    ["Come aggiungo un’attività?", "Premi «+ Nuova attività», scrivi il titolo, scegli la stanza, il giorno e chi se ne occupa. Poi «Salva»."],
    ["Come segno che una cosa è fatta?", "Apri l’attività e tocca «Fatto». Per i piccoli passi (follow-up) basta spuntare il quadratino."],
    ["Dove vedo le riunioni?", "In Agenda › Riunioni: le prossime con l’ordine del giorno e, sotto, l’archivio con decisioni e verbale."],
    ["Come propongo un argomento per il Consiglio?", `Scrivilo nel riquadro «Da portare in CdI» della pagina «${MIE}», oppure in Agenda › Da portare in CdI. Tutti lo vedono, con il tuo nome.`],
    ["Come trovo un documento?", "In Documenti: cerca una parola (anche dentro il testo dei PDF), tocca un tag o scegli «Linea del tempo». Tocca il documento per aprirlo."],
    ["Chi è il riferimento per…?", `In ${M} › Il Consiglio: «Chi siamo» dice chi ne fa parte e chi è presidente, segretario, giunta e così via; «Plessi» i referenti di ogni scuola.`],
    ["Come metto l’app nella schermata Home?", "iPhone: apri il link in Safari, tocca Condividi (il quadrato con la freccia), poi «Aggiungi alla schermata Home» e «Aggiungi». Android: apri il link in Chrome, tocca i tre puntini in alto a destra e scegli «Aggiungi a schermata Home» (o «Installa app»). Poi aprila sempre dall’icona: così funzionano anche Face ID o l’impronta."],
    ["Dove trovo il regolamento del Consiglio?", "In " + MENU_CDI + " › Ruoli. La scheda «Ruoli» spiega in breve i compiti di Presidente, Segretario, Giunta e consiglieri; «Regolamento (fonte)» ha tutto il regolamento, diviso per articoli, con la ricerca. Ogni articolo riporta la fonte (delibera n. 16 del 23 gennaio 2021) e con «Copia con la fonte» lo puoi incollare in un messaggio. Il PDF originale si apre dal pulsante in alto."],
    ["Come invito i genitori al Consiglio?", "Apri la riunione in Agenda › Riunioni e tocca «Invito per i genitori»: il messaggio è già pronto, con numero del Consiglio, data, ora, sala e ordine del giorno. «Inoltra su WhatsApp» lo manda con il PDF della convocazione: scegli il gruppo e invia."],
    ["Come uso l’app sul tablet o sul PC?", `In ${M} › Impostazioni › App trovi il collegamento da mandarti su WhatsApp o per email, e il codice QR.`],
    ["Posso cambiare i colori?", `Sì: ${M} › Impostazioni › Colori. Ognuno sceglie i suoi.`],
    ["Come cambio la password?", `${M} › Impostazioni › Account. La password è solo tua: nessuno la vede, nemmeno l’amministratore.`],
    ["Come carico un PDF o una convocazione?", "In Documenti tocca «Carica PDF»: l’app legge il file e propone titolo, tipo, data e tag. Se è una convocazione ti propone anche di inserire la riunione in Agenda; puoi farlo pure da Agenda › Riunioni › «Importa convocazione». Se lo stesso PDF c’è già, l’app te lo dice e non lo carica."],
    ["È arrivata un’integrazione dell’ordine del giorno: cosa faccio?", "Caricala come un PDF qualsiasi, da Documenti o da Agenda › importa convocazione. L’app la riconosce, trova la riunione già in Agenda e ti mostra i punti nuovi: controlli, correggi se serve e tocchi «Aggiorna la riunione». I punti si aggiungono prima di «Varie ed eventuali» con l’etichetta «integrazione», e il PDF resta collegato alla riunione. Anche l’invito per i genitori si aggiorna da solo."],
    ["Dove rivedo le novità dell’app?", "Qui in Guida, con «Novità passate». La guida iniziale la rivedi con «Rivedi la guida iniziale»."],
    ["Non capisco come si usa una pagina", "Tocca il tasto «?» in alto a destra, accanto alla lampadina: c’è sempre, in ogni pagina, e spiega come si usa quella in cui ti trovi."],
    ["Ho un’idea per migliorare l’app", "Tocca la lampadina in alto a destra e scrivila: arriva all’amministratore."],
  ];
  const admin = [
    ["Collegare «Da portare in CdI»", "Quando importi la convocazione del Consiglio, l’elenco «Da portare in CdI»."],
    ["Utenti, Consiglio e plessi", `${M} › Gestione › Utenti per invitare e gestire gli account; la composizione del Consiglio e i plessi si modificano da Info CdI.`],
    ["Copia di sicurezza", `${M} › Gestione › Backup: scarica un file con tutti i dati e i PDF.`],
  ];
  const item = ([q, a]) => `<details class="gd"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`;
  $("#view").innerHTML = `<div class="guida-pg">
    <div class="card gd-top"><div><h2 style="margin:0 0 4px">Come si usa l’app</h2><p class="hint" style="margin:0">Tocca una domanda per vedere la risposta. In ogni pagina c’è anche il tasto <b>?</b> in alto a destra, accanto alla lampadina: spiega come si usa quella pagina.</p></div>
      <div class="gd-btns"><button type="button" class="btn" id="gd-tour">Rivedi la guida iniziale</button><button type="button" class="btn" id="gd-news">Novità passate</button><button type="button" class="btn" id="gd-idea">Cassetto delle idee</button></div></div>
    <div class="card">${voci.map(item).join("")}</div>
    ${isAdmin() ? `<div class="card" style="margin-top:16px"><h2>Solo per l’amministratore</h2>${admin.map(item).join("")}</div>` : ""}</div>`;
  $("#gd-tour").onclick = () => showGuide();
  $("#gd-news").onclick = showPastNews;
  $("#gd-idea").onclick = openIdeas;
}

/* ==========================================================================
   Composizione del Consiglio d'Istituto: eletti per componente, cariche proposte o approvate
   ========================================================================== */
const CARICHE_CDI = [["presidente", "Presidente"], ["vicepresidente", "Vicepresidente"], ["segretario", "Segretario verbalizzante"], ["giunta", "Giunta Esecutiva"], ["garanzia", "Organo di Garanzia"], ["gli", "GLI"]];
const COMP_CDI = [["dirigente", "Dirigente Scolastico", "membro di diritto"], ["genitore", "Genitori", "8 eletti"], ["docente", "Docenti", "8 eletti"], ["ata", "Personale ATA", "2 eletti"]];
let CONS = null;
const caricheDi = r => { try { const x = JSON.parse(r.cariche || "{}"); return x && typeof x === "object" ? x : {}; } catch (e) { return {}; } };
async function viewConsiglio(reload = true) {
  if (reload || !CONS) {
    if (!CONS) $("#view").innerHTML = `<div class="card"><p class="muted">Carico…</p></div>`;
    const r = await api.consiglio(); if (S.view !== "consiglio") return;
    if (r.error) { $("#view").innerHTML = `<div class="card"><p class="err">${esc(r.error)}</p></div>`; return; }
    CONS = r.consiglio || [];
  }
  const badge = (k, st) => `<span class="cdi-car ${st === "approvata" ? "ok" : "wait"}">${esc((CARICHE_CDI.find(c => c[0] === k) || [k, k])[1])}${st === "approvata" ? "" : `<small>in attesa di approvazione</small>`}</span>`;
  const riga = r => { const car = caricheDi(r), io = r.membro_id && r.membro_id === me();
    return `<div class="cdi-p"><span class="av" style="background:${(memberById(r.membro_id) || {}).colore || "var(--accent)"}">${esc(initials(r.nome))}</span>
      <div class="cdi-b"><b>${esc(r.nome)}${io ? " <span class=\"muted\">(tu)</span>" : ""}</b>
        <span class="cdi-cars">${CARICHE_CDI.filter(([k]) => car[k]).map(([k]) => badge(k, car[k])).join("")}${r.note ? `<small class="muted">${esc(r.note)}</small>` : ""}</span></div>
      ${isAdmin() ? `<button type="button" class="btn link" data-ce="${r.id}">Modifica</button>` : ""}</div>`; };
  const attesa = CONS.some(r => Object.values(caricheDi(r)).includes("proposta"));
  // riepilogo delle cariche in alto
  const chi = k => CONS.filter(r => caricheDi(r)[k]);
  $("#view").innerHTML = `
    <div class="card cdi-top"><div><h2 style="margin:0 0 4px">Consiglio d’Istituto ${esc((CONS[0] || {}).mandato || "2026-2029")}</h2>
      <p class="hint" style="margin:0">${CONS.length} componenti.${attesa ? " Le cariche segnate «in attesa di approvazione» sono state proposte e vanno votate in seduta." : ""}</p></div>
      ${isAdmin() ? `<button type="button" class="btn" id="ce-new">+ Aggiungi</button>` : ""}</div>
    <div class="card cdi-cariche">${CARICHE_CDI.map(([k, l]) => `<div><span class="ro-l">${esc(l)}</span><div>${chi(k).map(r => `<span class="cdi-nome">${esc(r.nome)}${caricheDi(r)[k] === "approvata" ? "" : ` <small class="cdi-w">in attesa</small>`}</span>`).join("") || `<span class="muted">—</span>`}</div></div>`).join("")}</div>
    <div class="cdi-grid">${COMP_CDI.map(([c, l, sub]) => { const l2 = CONS.filter(r => r.componente === c); return l2.length ? `<div class="card"><h2>${esc(l)} <small class="muted">· ${esc(sub)}</small></h2>${l2.map(riga).join("")}</div>` : ""; }).join("")}</div>`;
  if ($("#ce-new")) $("#ce-new").onclick = () => schedaConsiglio(null);
  $$("[data-ce]").forEach(b => b.onclick = () => schedaConsiglio(CONS.find(r => r.id === b.dataset.ce)));
}
function schedaConsiglio(r) {
  const car = r ? caricheDi(r) : {};
  modal(`<h2>${r ? "Modifica componente" : "Nuovo componente"}</h2>
    <div class="row2"><label class="f"><span>Nome e cognome</span><input type="text" id="ce-n" maxlength="120" value="${esc(r ? r.nome : "")}"></label>
      <label class="f"><span>Componente</span><select id="ce-c">${COMP_CDI.map(([k, l]) => `<option value="${k}"${r && r.componente === k ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label></div>
    <div class="f"><span>Cariche</span><div class="ce-cars">${CARICHE_CDI.map(([k, l]) => `<div class="ce-car"><label><input type="checkbox" data-ck="${k}"${car[k] ? " checked" : ""}> ${esc(l)}</label>
      <select data-cs="${k}"${car[k] ? "" : " disabled"}><option value="proposta"${car[k] !== "approvata" ? " selected" : ""}>In attesa di approvazione</option><option value="approvata"${car[k] === "approvata" ? " selected" : ""}>Approvata</option></select></div>`).join("")}</div></div>
    <div class="row2"><label class="f"><span>Usa l’app come</span><select id="ce-m"><option value="">— non usa l’app —</option>${activeMembers().map(m => `<option value="${m.id}"${r && r.membro_id === m.id ? " selected" : ""}>${esc(m.nome)}</option>`).join("")}</select></label>
      <label class="f"><span>Posizione nell’elenco</span><input type="number" id="ce-o" min="0" max="1000" value="${r ? r.ordine : 30}"></label></div>
    <label class="f"><span>Nota (facoltativa)</span><input type="text" id="ce-x" maxlength="300" value="${esc(r && r.note || "")}"></label>
    <p class="err" id="ce-err"></p>
    <div class="actions">${r ? `<button type="button" class="btn danger" id="ce-del">Togli</button>` : ""}<div class="grow"></div><button type="button" class="btn" id="ce-no">Annulla</button><button class="btn primary">Salva</button></div>`);
  $("#mform").style.width = "620px";
  $$("[data-ck]").forEach(c => c.onchange = () => { $(`[data-cs="${c.dataset.ck}"]`).disabled = !c.checked; });
  $("#ce-no").onclick = closeModal;
  if ($("#ce-del")) $("#ce-del").onclick = async () => { if (!confirm(`Togliere ${r.nome} dalla composizione del Consiglio?`)) return; const x = await api.consiglio_delete(r.id); if (x.error) return $("#ce-err").textContent = x.error; closeModal(); viewConsiglio(true); };
  $("#mform").onsubmit = async e => { e.preventDefault(); const cariche = {};
    $$("[data-ck]").forEach(c => { if (c.checked) cariche[c.dataset.ck] = $(`[data-cs="${c.dataset.ck}"]`).value; });
    const x = await api.consiglio_save(r ? r.id : null, { nome: $("#ce-n").value, componente: $("#ce-c").value, cariche, membro_id: $("#ce-m").value, ordine: $("#ce-o").value, note: $("#ce-x").value });
    if (x.error) return $("#ce-err").textContent = x.error; closeModal(); toast("Salvato"); viewConsiglio(true); };
}

/* ==========================================================================
   Invito al Consiglio d'Istituto per i genitori: testo (modello dell'amministratore) + PDF della convocazione
   ========================================================================== */
const INVITO_BASE = "🟢✳️📳🔸✴️🔸📳✳️🟢\nINVITO al {numero} Consiglio d'Istituto.\nSperando di fare cosa gradita, inviamo l'invito per partecipare al prossimo CdI, {data} dalle ore {ora} presso {luogo} con il seguente OdG:\n{odg}\nVi aspettiamo numerosi!\nGenitori CdI.\n🟢✳️📳🔸✴️🔸📳✳️🟢";
function romano(n) { const t = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [v, r] of t) while (n >= v) { s += r; n -= v; } return s; }
function daRomano(s) { const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let n = 0; s = String(s).toUpperCase(); for (let i = 0; i < s.length; i++) { const a = v[s[i]], b = v[s[i + 1]] || 0; if (!a) return 0; n += a < b ? -a : a; } return romano(n) === s ? n : 0; }
function numeroDaTesto(t) {
  t = String(t || "");
  let m = /\b([IVXLC]{1,8})\s*(?:ª|°|\^)?\s*(?:seduta|consiglio d)/.exec(t); if (m && daRomano(m[1])) return daRomano(m[1]);
  m = /seduta\s*(?:n\.?|n°|numero)\s*(\d{1,3})/i.exec(t); if (m) return +m[1];
  m = /\b(\d{1,3})\s*(?:ª|°|\^)\s*seduta/i.exec(t); if (m) return +m[1];
  return null;
}
// solo la sala (prima parte della descrizione), con l'articolo: «la Sala Sparacino…», «l’Aula magna»
function luogoDi(d) {
  let l = String(d || "").split(" · ")[0].trim(); if (!l) return "";
  if (/^(la|il|lo|l’|l'|i|gli|le)\s/i.test(l)) return l;
  if (/^(aula|auditorium|atrio)\b/i.test(l)) return "l’" + l;
  if (/^(sala|palestra|biblioteca|sede|scuola|mensa)\b/i.test(l)) return "la " + l;
  return l;
}
async function openInvito(a) {
  const conv = parseOdg(a.odg).conv;
  const sedute = (conv ? S.data.activities.filter(x => x.tipo === "riunione" && !x.deleted_at && parseOdg(x.odg).conv === conv) : [a])
    .sort((x, y) => ((x.giorno || "") + (x.ora || "")).localeCompare((y.giorno || "") + (y.ora || "")));
  let numero = sedute.map(x => parseOdg(x.odg).numero).find(Boolean) || null;
  if (!numero) { const m = Math.max(0, ...S.data.activities.map(x => parseOdg(x.odg).numero || 0)); numero = m ? m + 1 : null; }
  const tr = await api.testo_get("invito_cdi"), modello = (tr && tr.testo) || INVITO_BASE;
  const primo = sedute[0], d = new Date(primo.giorno + "T12:00:00");
  const data = `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
  const odgTesto = () => sedute.length > 1
    ? sedute.map(x => `▪️ ${x.titolo}${x.ora ? ` (ore ${x.ora})` : ""}:\n` + parseOdg(x.odg).punti.map((p, i) => `${i + 1}. ${p.t}`).join("\n")).join("\n")
    : parseOdg(primo.odg).punti.map((p, i) => `${i + 1}. ${p.t}`).join("\n");
  const testo = n => modello.replaceAll("{numero}", n ? romano(n) : "…").replaceAll("{data}", data).replaceAll("{ora}", primo.ora || "…")
    .replaceAll("{luogo}", luogoDi(primo.descrizione) || "…").replaceAll("{odg}", odgTesto());
  // il PDF della convocazione si prepara subito: il telefono permette di condividerlo solo al tocco
  let pdfFile = null;
  modal(`<h2>Invito per i genitori</h2>
    <p class="hint" style="margin-top:-6px">Il testo segue il modello ${isAdmin() ? "che puoi cambiare in " + MENU_TESTI + "" : "preparato dall’amministratore"}.</p>
    ${isAdmin() ? `<label class="f inv-num"><span>Numero del Consiglio</span><input type="number" id="inv-n" min="1" max="999" value="${numero || ""}" placeholder="es. 28"><b id="inv-r">${numero ? romano(numero) : ""}</b></label>` : ""}
    <pre class="inv-prev" id="inv-t"></pre>
    <p class="hint" id="inv-pdf">${conv ? "Preparo il PDF della convocazione…" : "Questa riunione non ha il PDF della convocazione: si invia solo il testo."}</p>
    <p class="err" id="inv-err"></p>
    <div class="actions inv-acts"><button type="button" class="btn" id="inv-copy">Copia testo</button><div class="grow"></div>
      <button type="button" class="btn" id="inv-no">Chiudi</button><button type="button" class="btn primary" id="inv-wa">Inoltra su WhatsApp</button></div>`);
  $("#mform").style.width = "560px";
  const draw = () => { $("#inv-t").textContent = testo(numero); };
  draw();
  if ($("#inv-n")) $("#inv-n").oninput = async e => { const n = parseInt(e.target.value) || null; numero = n && n < 1000 ? n : null; $("#inv-r").textContent = numero ? romano(numero) : ""; draw(); };
  if ($("#inv-n")) $("#inv-n").onchange = async () => { for (const x of sedute) { const o = parseOdg(x.odg); await api.save_minutes(x.id, { punti: o.punti, presenti: o.presenti, pdf: o.pdf, annullata: o.annullata, conv: o.conv, numero, integr: o.integr, wa: o.wa }); } await refresh(); };
  $("#inv-no").onclick = closeModal;
  const copia = async () => { const t = testo(numero); try { await navigator.clipboard.writeText(t); return true; } catch (e) { const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok; } };
  $("#inv-copy").onclick = async () => toast((await copia()) ? "Testo copiato" : "Non riesco a copiare");
  if (conv) {
    const r = await api.doc_link(conv);
    if (!r.error && r.url) try { const b = await (await fetch(r.url)).blob(); pdfFile = new File([b], "Convocazione Consiglio d'Istituto.pdf", { type: "application/pdf" }); $("#inv-pdf").textContent = "Il PDF della convocazione è pronto: parte insieme al testo."; }
      catch (e) { $("#inv-pdf").textContent = "Non riesco a scaricare il PDF: si invia solo il testo."; }
    else $("#inv-pdf").textContent = "Non trovo il PDF della convocazione: si invia solo il testo.";
  }
  $("#inv-wa").onclick = async () => {
    const t = testo(numero);
    if (!numero && isAdmin()) return $("#inv-err").textContent = "Scrivi il numero del Consiglio";
    copia();   // il testo è anche negli appunti: se WhatsApp lo perde per strada, basta incollarlo
    if (navigator.share && pdfFile && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
      try { await navigator.share({ files: [pdfFile], text: t }); toast("Scegli il gruppo WhatsApp. Il testo è anche copiato, se serve incollalo"); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    if (navigator.share && !pdfFile) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
    toast(pdfFile ? "WhatsApp si apre con il testo; il PDF allegalo dalla riunione («Convocazione (PDF)»)" : "WhatsApp si apre con il testo: scegli il gruppo");
  };
}
// Menu › Gestione › Testi: il modello dell'invito (solo amministratore)
async function viewTesti() {
  $("#view").innerHTML = `<div class="card"><p class="muted">Carico…</p></div>`;
  const r = await api.testo_get("invito_cdi"); if (S.view !== "testi") return;
  const t = (r && r.testo) || INVITO_BASE;
  $("#view").innerHTML = `<div class="settings"><div class="card"><h2>Invito al Consiglio d’Istituto</h2>
    <p class="hint">È il messaggio che si inoltra nelle chat dei genitori dal pulsante «Invito per i genitori» di ogni riunione. Le parole tra graffe si riempiono da sole:
      <b>{numero}</b> numero romano del Consiglio, <b>{data}</b> giorno, <b>{ora}</b> ora di inizio, <b>{luogo}</b> sala, <b>{odg}</b> ordine del giorno della convocazione.</p>
    <textarea id="ts-t" rows="12" maxlength="4000" class="ts-area">${esc(t)}</textarea>
    <p class="err" id="ts-err"></p>
    <div class="actions"><button type="button" class="btn" id="ts-base">Ripristina il testo iniziale</button><div class="grow"></div><button type="button" class="btn primary" id="ts-save">Salva</button></div></div></div>`;
  $("#ts-base").onclick = () => { $("#ts-t").value = INVITO_BASE; };
  $("#ts-save").onclick = async () => { const x = await api.testo_set("invito_cdi", $("#ts-t").value); if (x.error) return $("#ts-err").textContent = x.error; toast("Testo salvato"); };
}

/* Gestione › Sviluppo: versione di prova (solo amministratore) e versione di tutti.
   Il pulsante che applica le modifiche a tutti c'è solo sul Mac: si rilascia con calma, non di corsa dal telefono. */
// riga del ruolo nell'intestazione; per l'amministratore, attaccata ad «amministratore», l'etichetta del rilascio
// «Aggiornamento da rilasciare» (ha modifiche che gli utenti non hanno ancora) oppure «Tutte le app aggiornate»
let REL = null;
function disegnaRuolo(top) {
  const hh = $("#hh"); if (!hh) return;
  if (top === undefined) { const io = memberById(S.data && S.data.me); top = io ? ruoliDi(io).find(k => ["presidente", "vicepresidente", "segretario"].includes(k)) : null; }
  const chip = REL ? ` <span class="rel-chip ${REL.da ? "da" : "ok"}" role="button" tabindex="0" title="${esc(REL.title)}">${REL.da ? "Aggiornamento da rilasciare" : "Tutte le app aggiornate"}</span>` : "";
  if (!isAdmin()) hh.textContent = top ? RUOLO_NOME[top] : "Gruppo di lavoro";
  else hh.innerHTML = (top ? esc(RUOLO_NOME[top]) + ` · <span class="hh-nw"><span class="hh-adm">amministratore</span>${chip}</span>` : `<span class="hh-nw"><span class="hh-adm">Amministratore</span>${chip}</span>`);
  stringiChip();
  const c = $(".rel-chip", hh); if (c) c.onclick = c.onkeydown = e => { if (e.type === "keydown" && e.key !== "Enter") return; goView("sviluppo"); };
  const t = $(".top"); if (t) t.classList.toggle("admin-tools", isAdmin());
}
// se accanto ad «amministratore» non c'è spazio (telefoni stretti, caratteri grandi), l'etichetta si accorcia invece di andare a capo
function stringiChip() {
  const c = $("#hh .rel-chip"), a = $("#hh .hh-adm"); if (!c || !a || !REL) return;
  c.textContent = REL.da ? "Aggiornamento da rilasciare" : "Tutte le app aggiornate";
  requestAnimationFrame(() => { if (c.getBoundingClientRect().top > a.getBoundingClientRect().top + 4) c.textContent = REL.da ? "Da rilasciare" : "Aggiornate"; });
}
window.addEventListener("resize", () => stringiChip());
async function statoRilascio() {
  const web = !!(S.status && S.status.web);
  if (!isAdmin() || (web && !PROVA)) { REL = null; return disegnaRuolo(); }
  const mia = (web ? (window.CDI_VER || (window.CONFIG && window.CONFIG.version)) : S.status.version) || "";
  const r = await api.rilasci(), tutti = r && r.rilasci && r.rilasci[0] ? r.rilasci[0].versione : "";
  REL = mia && tutti ? { da: mia > tutti, title: mia > tutti ? `La tua versione (${mia}) non l’hanno ancora gli utenti: la rilasci dal Mac in Gestione › Sviluppo` : `Gli utenti hanno la stessa versione che usi tu (${tutti})` } : null;
  disegnaRuolo();
}
async function viewSviluppo() {
  const web = !!(S.status && S.status.web), mac = !web, mia = (window.CONFIG && window.CONFIG.version) || S.status.version || "";
  $("#view").innerHTML = `<div class="card"><p class="muted">Carico…</p></div>`;
  const [ril, pv] = await Promise.all([api.rilasci(),
    mac ? api.versione_prova() : PROVA ? Promise.resolve({ versione: mia })
      : fetch("prova/config.js", { cache: "no-store" }).then(r => r.text()).then(t => ({ versione: (/version:\s*"([^"]+)"/.exec(t) || [])[1] })).catch(() => ({}))]);
  if (S.view !== "sviluppo") return;
  const storia = (ril && ril.rilasci) || [], tutti = storia[0] ? storia[0].versione : "", prova = pv && pv.versione;
  const daRilasciare = !!(prova && tutti && prova > tutti);
  const qui = mac ? "App per Mac" : PROVA ? "Versione di prova" : "Versione di tutti";
  $("#view").innerHTML = `<div class="settings">
    <div class="card"><h2>Modalità sviluppatore</h2>
      <p class="hint">Le funzioni nuove le provi nella <b>versione di prova</b>, che apri solo tu. Gli altri continuano a usare la <b>versione di tutti</b> e non ricevono niente finché non applichi le modifiche dal Mac.</p>
      <div class="sv-ver"><div class="${PROVA ? "on" : ""}"><span>Versione di prova</span><b>${esc(prova || "—")}</b><small>solo amministratore</small></div>
        <div class="${web && !PROVA ? "on" : ""}"><span>Versione di tutti</span><b>${esc(tutti || "—")}</b><small>${storia[0] ? "dal " + esc(shortDate(storia[0].rilasciata_il)) : "tutti gli utenti"}</small></div></div>
      <p class="muted" style="margin:10px 0 0">Stai usando: <b>${qui}</b>.</p>
      <p class="sv-stato">${!prova || !tutti ? (ril && ril.error ? esc(ril.error) : pv && pv.error ? esc(pv.error) : "")
        : daRilasciare ? "La versione di prova ha modifiche che gli altri non hanno ancora." : "Gli utenti hanno già l’ultima versione: non c’è niente da applicare."}</p>
      ${mac ? (daRilasciare ? `<div class="sv-rilascio"><button type="button" class="btn primary" id="sv-go">Applica modifiche a tutti gli utenti</button>
          <p class="hint">Fallo quando hai finito i test. Gli utenti ricevono la versione ${esc(prova)} alla prossima apertura dell’app; poi scegli le novità da mostrare.</p></div>` : "")
        : daRilasciare ? `<p class="hint sv-solomac">Per applicare le modifiche a tutti usa l’app sul <b>Mac</b> (Gestione › Sviluppo): così lo fai con calma, dopo aver finito i test.</p>` : ""}
      <div class="actions"><button type="button" class="btn" id="sv-open">${PROVA ? "Apri la versione di tutti" : "Apri la versione di prova"}</button></div></div>
    <div class="card"><h2>Come funziona</h2>
      <ol class="sv-passi"><li>Ti preparo le funzioni nuove e le pubblico <b>solo nella versione di prova</b>: le app degli altri non cambiano.</li>
        <li>Le provi sul telefono o sul computer nella tua app di prova. Gli altri utenti, se ci entrano, vengono rimandati all’app di sempre.</li>
        <li>A sviluppo finito, dal <b>Mac</b>: «Applica modifiche a tutti gli utenti».</li>
        <li>Subito dopo l’app ti porta alla <b>lista delle modifiche</b>: scegli quali far vedere nella schermata delle novità e le approvi.</li></ol>
      <p class="hint">I dati sono gli stessi nelle due versioni: quello che scrivi nella prova lo vedono tutti. Prova le funzioni nuove con voci di prova, e poi cancellale.</p></div>
    ${mac && storia.length > 1 ? `<div class="card"><h2>Rilasci precedenti</h2>
      <p class="hint">Se dopo un rilascio qualcosa non va, puoi rimettere a tutti una versione precedente.</p>
      <div class="sv-storia">${storia.map((r, i) => `<div><b>${esc(r.versione)}</b><small>${esc(shortDate(r.rilasciata_il))}</small>${i ? `<button type="button" class="btn link" data-svr="${esc(r.versione)}">Rimetti questa</button>` : `<span class="badge ok">in uso</span>`}</div>`).join("")}</div></div>` : ""}</div>`;
  $("#sv-open").onclick = async () => { if (web) window.open(PROVA ? APP_URL : APP_URL + "prova/", "_blank", "noopener"); else { const r = await api.open_prova(); if (r.error) toast(r.error); } };
  const rilascia = async (v, indietro) => {
    if (!confirm(indietro ? `Rimetto a tutti la versione ${v}? La riceveranno alla prossima apertura dell’app.`
      : `Applico a tutti gli utenti la versione ${v}?\n\nLa riceveranno alla prossima apertura dell’app. Fallo solo se hai finito i test.`)) return;
    const r = await api.rilascia(v); if (r.error) return toast(r.error);
    statoRilascio();
    if (indietro) { toast(`Versione ${v} rimessa a tutti`); return viewSviluppo(); }
    modal(`<h2>Modifiche applicate a tutti</h2>
      <p>Gli utenti riceveranno la versione <b>${esc(v)}</b> alla prossima apertura dell’app.</p>
      <p class="hint">Ultimo passo: scegli quali modifiche annunciare nella schermata delle novità e approvale. Se questa volta non vuoi mostrare niente agli utenti (per esempio perché è il loro primo accesso), archivia tutto senza avvisare.</p>
      <div class="actions"><button type="button" class="btn" id="sv-dopo">Più tardi</button><div class="grow"></div>
        <button type="button" class="btn" id="sv-silenzio">Nessuna novità agli utenti</button><button type="button" class="btn primary" id="sv-nov">Vai alla lista modifiche</button></div>`);
    $("#mform").style.width = "480px";
    $("#sv-dopo").onclick = () => { closeModal(); viewSviluppo(); };
    $("#sv-nov").onclick = () => { closeModal(); goView("idee"); };
    $("#sv-silenzio").onclick = async () => { await caricaBozza(); await archiviaBozza(); closeModal(); toast("Fatto: agli utenti non compare nessuna schermata di novità"); viewSviluppo(); };
  };
  if ($("#sv-go")) $("#sv-go").onclick = () => rilascia(prova, false);
  $$("[data-svr]").forEach(b => b.onclick = () => rilascia(b.dataset.svr, true));
}

function viewCopia() {
  $("#view").innerHTML = `<div class="settings"><div class="card"><h2>Copia di sicurezza</h2>
    <p class="hint">Scarica un file zip con tutto: riunioni, verbali, attività, commenti, documenti e i loro PDF, «Da portare in CdI» e guida ai plessi. Le password non ci sono. Conservalo in un posto sicuro (per esempio una chiavetta o il tuo cloud personale).</p>
    <button type="button" class="btn" id="bk-go">Scarica la copia di sicurezza</button></div></div>`;
  $("#bk-go").onclick = () => faiBackup($("#bk-go"));
}

/* ==========================================================================
   Copia di sicurezza (solo amministratore)
   ========================================================================== */
async function faiBackup(btn) {
  const lab = btn.textContent; btn.disabled = true; btn.textContent = "Preparo la copia…";
  const r = await api.backup(t => { btn.textContent = t; });
  btn.disabled = false; btn.textContent = lab;
  if (r.error) return toast(r.error);
  toast(r.path ? "Copia salvata nella cartella Download" : `Copia scaricata (${r.kb > 1024 ? (r.kb / 1024).toFixed(1) + " MB" : r.kb + " KB"})`);
}

/* ---------- archivio delle riunioni ---------- */
function viewRiunioni() {
  const q = (S.rq || "").trim().toLowerCase(), t = today();
  const match = a => !q || [a.titolo, a.descrizione, ...parseOdg(a.odg).punti.flatMap(p => [p.t, p.d])].some(x => (x || "").toLowerCase().includes(q));
  const all = roomActs().filter(a => a.tipo === "riunione" && match(a));
  const next = all.filter(a => rnStato(a) === "programma").sort((x, y) => (x.giorno + (x.ora || "")).localeCompare(y.giorno + (y.ora || "")));
  const past = all.filter(a => rnStato(a) !== "programma").sort((x, y) => (y.giorno + (y.ora || "")).localeCompare(x.giorno + (x.ora || "")));
  const card = a => { const o = parseOdg(a.odg), d = a.giorno ? new Date(a.giorno + "T12:00:00") : null, vb = hasVerbale(a), st = rnStato(a), isPast = st === "svolta";
    return `<button type="button" class="rn" data-open="${a.id}"><div class="rn-d">${d ? `<b>${d.getDate()}</b><span>${MESI_BREVI[d.getMonth()]} ${d.getFullYear()}</span>` : "<b>—</b>"}</div>
      <div class="rn-b${st === "annullata" ? " rn-ann" : ""}"><b>${esc(a.titolo)}</b><span>${a.ora ? `<span>${esc(a.ora)}</span>` : ""}<span>${o.punti.length ? o.punti.length + (o.punti.length === 1 ? " punto" : " punti") : "ordine del giorno da preparare"}</span>
      ${st === "annullata" ? `<span class="badge muted">Annullata</span>` : ""}${isPast ? (o.pdf && !o.pdf.approvato ? `<span class="badge wait">Verbale da approvare</span>` : vb || o.pdf ? `<span class="badge ok">Verbale</span>` : `<span class="badge wait">Verbale da scrivere</span>`) : ""}${o.pdf ? `<span class="badge">PDF</span>` : ""}</span></div></button>`; };
  $("#view").innerHTML = `<div class="rn-top"><input type="search" id="rn-q" placeholder="Cerca nelle riunioni: titolo, punti, decisioni…" value="${esc(S.rq || "")}" aria-label="Cerca nelle riunioni">
      ${writeRooms().length ? `<button type="button" class="btn" id="rn-pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 18v-6M9 15l3 3 3-3"/></svg>Importa convocazione (PDF)</button>` : ""}</div>
    <div class="card"><h2>In programma</h2>${next.map(card).join("") || `<p class="hint" style="margin:0">Nessuna riunione in programma${q ? " con questa ricerca" : ""}.</p>`}</div>
    <div class="arch-h"><h2>Archivio</h2></div>
    ${timelineHtml(past.map(a => { const o = parseOdg(a.odg), st = rnStato(a), dec = o.punti.filter(p => p.d).length;
        const vb = st === "annullata" ? `<span class="badge muted">Annullata</span>` : o.pdf && !o.pdf.approvato ? `<span class="badge wait">Verbale da approvare</span>`
          : hasVerbale(a) || o.pdf ? `<span class="badge ok">Verbale</span>` : `<span class="badge wait">Verbale da scrivere</span>`;
        return { data: a.giorno, titolo: a.titolo, tipo: st === "annullata" ? "ann" : "riu", open: `data-open="${a.id}"`,
          sotto: `${a.ora ? `<span>${esc(a.ora)}</span>` : ""}${o.punti.length ? `<span>${o.punti.length} ${o.punti.length === 1 ? "punto" : "punti"}</span>` : ""}${dec && st !== "annullata" ? `<span>${dec} ${dec === 1 ? "decisione" : "decisioni"}</span>` : ""}${vb}${rtag(a.stanza_id)}` }; }),
        `Ancora nessuna riunione passata${q ? " con questa ricerca" : ""}.`)}`;
  $$("[data-open]").forEach(el => el.onclick = () => { const a = S.data.activities.find(x => x.id === el.dataset.open); if (a) openActivity(a); });
  if ($("#rn-pdf")) $("#rn-pdf").onclick = importConvocazione;
  const inp = $("#rn-q"); inp.oninput = () => { S.rq = inp.value; const pos = inp.selectionStart; viewRiunioni(); const n = $("#rn-q"); n.focus(); n.setSelectionRange(pos, pos); };
}

async function openActivity(a) {
  const room = roomById(a.stanza_id), canWrite = puoScrivere(room);
  const f = fupsOf(a.id), cm = await api.comments(a.id);
  modal(`<div class="ad-top"><span class="tipo">${TIPO_LABEL[a.tipo]}</span>${rtag(a.stanza_id)}${room && room.archiviata ? `<span class="badge muted">Stanza archiviata</span>` : room && !canWrite ? `<span class="badge muted" title="Non fai parte di questa stanza: puoi leggere ma non scrivere">Solo lettura</span>` : ""}<div class="grow"></div>
      ${canWrite ? `<button type="button" class="btn" id="ad-edit">Modifica</button>` : ""}<button type="button" class="btn" id="ad-close">Chiudi</button></div>
    <h2 class="ad-title">${esc(a.titolo)}</h2>
    <div class="ad-scroll">
${a.tipo === "riunione" ? `<div class="rn-pan" data-pan="breve"><div class="ad-sec">Quando e dove</div>` : ""}
    ${a.tipo === "riunione" ? `<div class="seg" id="rn-seg">${Object.entries(RN_STATI).map(([k, l]) => `<button type="button" data-rs="${k}" class="${rnStato(a) === k ? "on" : ""}"${canWrite ? "" : " disabled"}>${l}</button>`).join("")}</div>` : ""}
    ${a.tipo !== "riunione" ? `<div class="seg" id="st-seg">${Object.entries(STATO_LABEL).map(([k, l]) => `<button type="button" data-s="${k}"${canWrite ? "" : " disabled"}>${l}</button>`).join("")}</div>` : ""}
    <div class="ad-meta">
      ${a.tipo !== "riunione" ? `<div><span>Responsabile</span><b>${a.assegnata_a ? esc(memberName(a.assegnata_a)) : "Nessuno"}</b></div>` : `<div><span>Ora</span><b>${esc(a.ora || "—")}</b></div>`}
      <div><span>${a.tipo === "attivita" ? "Entro il" : "Giorno"}</span><b class="${isLate(a) ? "out" : ""}">${a.giorno ? esc(longDate(a.giorno)) : "Senza data"}</b></div>
    </div>
    ${a.descrizione ? `<p style="white-space:pre-line;margin:0 0 6px">${esc(a.descrizione)}</p>` : ""}
    ${a.tipo === "riunione" && rnStato(a) === "programma" ? `<button type="button" class="btn primary conv-btn" id="ad-inv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/></svg>Invito per i genitori</button>` : ""}
    ${a.tipo === "riunione" && parseOdg(a.odg).conv ? `<button type="button" class="btn conv-btn" id="ad-conv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>Convocazione (PDF)</button>` : ""}
    ${a.tipo === "riunione" ? parseOdg(a.odg).integr.map((id, i, l) => `<button type="button" class="btn conv-btn" data-integr="${esc(id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M12 12v6M9 15h6"/></svg>Integrazione OdG${l.length > 1 ? " " + (i + 1) : ""} (PDF)</button>`).join("") : ""}
    <p class="hint" style="margin:0">Creata da ${esc(memberName(a.creata_da))}${a.completata_il ? ` · fatta ${relDay(a.completata_il)}` : ""}</p>
${a.tipo === "riunione" ? `</div>` : ""}
    ${a.tipo === "riunione" ? `<div class="rn-pan" data-pan="odg">${odgHtml(a)}<div id="ad-varie"></div></div><div class="rn-pan" data-pan="verbale">${pdfHtml(a) || `<p class="hint" style="margin:6px 0">Il verbale di questa riunione non c’è ancora.</p>`}</div>` : ""}

${a.tipo === "riunione" ? `<div class="rn-pan" data-pan="fu">` : ""}
    <div class="ad-sec">Follow-up${f.length ? ` · ${f.filter(z => z.fatto).length} di ${f.length}` : ""}</div>
    ${f.map(z => `<div class="fu${z.fatto ? " done" : ""}"><button type="button" class="chk${z.fatto ? " on" : ""}" data-tg="${z.id}"${canWrite ? "" : " disabled"} aria-label="Fatto">${z.fatto ? CHECK : ""}</button>
      <span class="ftx">${esc(z.testo)}</span><span class="fwho">${z.assegnato_a ? esc(memberName(z.assegnato_a)) : ""}${z.scadenza ? " · " + relDay(z.scadenza) : ""}</span>
      ${canWrite ? `<button type="button" class="x" data-fx="${z.id}" title="Togli" aria-label="Togli">×</button>` : ""}</div>`).join("") || `<p class="hint" style="margin:0">Nessun follow-up: aggiungi i piccoli passi, ognuno con chi e quando.</p>`}
    ${canWrite ? `<div class="fu-add"><input type="text" id="fu-t" placeholder="Nuovo follow-up…" maxlength="300" aria-label="Nuovo follow-up">
      <select id="fu-w" aria-label="Chi">${memberOptions(null, a.stanza_id, "Chi?")}</select><span class="fu-dw"><input type="date" id="fu-d" aria-label="Entro il"></span>
      <button type="button" class="btn" id="fu-add">Aggiungi</button></div>` : ""}
${a.tipo === "riunione" ? `</div>` : ""}

${a.tipo === "riunione" ? `<div class="rn-pan" data-pan="cm">` : ""}
    <div class="ad-sec">Commenti${cm.length ? " · " + cm.length : ""}</div>
    ${cm.map(c => `<div class="cm">${av(c.autore)}<div class="b"><b>${esc(c.nome || "—")}</b><small>${timeAgo(c.creato_il)}</small><br><span style="white-space:pre-line">${esc(c.testo)}</span></div>
      ${c.autore === me() || isAdmin() ? `<button type="button" class="x" data-cx="${c.id}">Elimina</button>` : ""}</div>`).join("") || `<p class="hint" style="margin:0">Ancora nessun commento.</p>`}
    ${canWrite ? `<div class="cm-add"><textarea id="cm-t" rows="2" placeholder="Scrivi un commento… (⌘Invio per inviare)" aria-label="Commento"></textarea><button type="button" class="btn primary" id="cm-send">Invia</button></div>` : ""}
${a.tipo === "riunione" ? `</div>` : ""}
    </div>`);
  $("#mform").style.width = "660px";
  const reopen = async () => { await refresh(); const n = S.data.activities.find(z => z.id === a.id); if (n) openActivity(n); else closeModal(); };
  $("#ad-close").onclick = closeModal;
  if ($("#ad-edit")) $("#ad-edit").onclick = () => openActivityForm(a);
  if ($("#odg-copy")) $("#odg-copy").onclick = async () => { const t = odgText(a); try { await navigator.clipboard.writeText(t); } catch (e) {
      const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } toast("Ordine del giorno copiato"); };
  if ($("#odg-wa")) $("#odg-wa").onclick = () => api.open_whatsapp(odgText(a));
  if ($("#odg-add-btn")) $("#odg-add-btn").onclick = () => openActivityForm(a);
  if ($("#vb-edit")) $("#vb-edit").onclick = () => openVerbale(a);
  if ($("#ad-inv")) $("#ad-inv").onclick = () => openInvito(a);
  if ($("#ad-conv")) $("#ad-conv").onclick = async () => { const w = S.status.web ? window.open("", "_blank") : null;
    const r = await api.doc_link(parseOdg(a.odg).conv); if (r.error) { if (w) w.close(); return toast(r.error); } if (w) w.location.href = r.url; else if (!r.opened) window.open(r.url, "_blank"); };
  $$("[data-integr]").forEach(b => b.onclick = async () => { const w = S.status.web ? window.open("", "_blank") : null;
    const r = await api.doc_link(b.dataset.integr); if (r.error) { if (w) w.close(); return toast(r.error); } if (w) w.location.href = r.url; else if (!r.opened) window.open(r.url, "_blank"); });
  if (a.tipo === "riunione") api.varie().then(rv => { const box = $("#ad-varie"); if (!box || rv.error) return;
    const l = (rv.varie || []).filter(v => v.riunione_id === a.id).sort((x, y) => x.ordine - y.ordine); if (!l.length) return;
    box.innerHTML = `<div class="ad-sec">Varie ed eventuali · ${l.length}</div><ol class="vr-list">${l.map(v => `<li><b>${esc(v.titolo)}</b> ${autore(v.proposto_da)}</li>`).join("")}</ol>
      <div class="vb-btns"><button type="button" class="btn" id="ad-vpdf">Esporta PDF</button><button type="button" class="btn link" id="ad-vgo">Apri l’elenco</button></div>`;
    $("#ad-vpdf").onclick = () => varieStampa(l, `${longDate(a.giorno)} ${a.giorno.slice(0, 4)}`);
    $("#ad-vgo").onclick = () => { closeModal(); goView("varie"); }; });
  $$("#rn-seg [data-rs]").forEach(b => b.onclick = async () => { const k = b.dataset.rs; if (k === rnStato(a)) return;
    if (k === "annullata" && !confirm("Segnare questa riunione come annullata? Resterà nell’archivio, barrata.")) return;
    const r = await api.meeting_state(a.id, k); if (r.error) return toast(r.error);
    toast(k === "svolta" ? "Riunione segnata come svolta: è nell’archivio" : k === "annullata" ? "Riunione annullata" : "Riunione di nuovo in programma");
    await refresh(); const n = S.data.activities.find(x => x.id === a.id); if (n) openActivity(n); else closeModal(); });
  if ($("#pdf-open")) $("#pdf-open").onclick = () => openVerbalePdf(a);
  if ($("#pdf-up")) $("#pdf-up").onclick = () => uploadVerbalePdf(a);
  if ($("#pdf-appr")) $("#pdf-appr").onclick = async () => { const o = parseOdg(a.odg); let ap = null;
    if (!o.pdf.approvato) { const dopo = prossimaSedutaDopo(a); ap = prompt("In che data il Consiglio ha approvato il verbale? (aaaa-mm-gg)", dopo ? dopo.giorno : today()); if (ap === null) return;
      ap = ap.trim(); if (!/^\d{4}-\d{2}-\d{2}$/.test(ap)) return toast("Scrivi la data come aaaa-mm-gg"); }
    const r = await segnaApprovato(a, ap); if (r.error) return toast(r.error);
    toast(ap ? "Verbale segnato come approvato" : "Verbale di nuovo da approvare"); await refresh(); const n = S.data.activities.find(z => z.id === a.id); if (n) openActivity(n); };
  if ($("#pdf-wa")) $("#pdf-wa").onclick = () => { const q = waDi(a); return q && !q.w.inviato ? modificaWa(q.a, true) : openMsgDelibere(a); };
  if ($("#del-prep")) $("#del-prep").onclick = () => $("#pdf-del").click();
  if ($("#pdf-del")) $("#pdf-del").onclick = async () => { toast("Leggo il verbale…"); const t = await testoVerbale(a); if (t.error) return toast(t.error); openDelibere(a, t.testo); };
  if ($("#pdf-arch")) $("#pdf-arch").onclick = async () => { toast("Archivio il verbale in Documenti…"); const r = await archiviaDaRiunione(a);
    if (r.error) return toast(r.error); toast("Verbale archiviato in Documenti"); await refresh(); const n = S.data.activities.find(z => z.id === a.id); if (n) openActivity(n); };
  if ($("#pdf-rm")) $("#pdf-rm").onclick = async () => { if (!confirm("Togliere il verbale in PDF da questa riunione?")) return;
    const r = await api.verbale_remove(a.id); if (r.error) return toast(r.error); toast("Verbale in PDF tolto"); await refresh(); const n = S.data.activities.find(z => z.id === a.id); if (n) openActivity(n); };
  $$("#st-seg button").forEach(b => { b.classList.toggle("on", b.dataset.s === statoDi(a));
    b.onclick = async () => { const r = await api.set_activity_state(a.id, b.dataset.s); if (r.error) return toast(r.error); toast(STATO_LABEL[b.dataset.s]); reopen(); }; });
  $$("[data-tg]").forEach(b => b.onclick = async () => { await api.toggle_followup(b.dataset.tg); reopen(); });
  $$("[data-fx]").forEach(b => b.onclick = async () => { await api.delete_followup(b.dataset.fx); reopen(); });
  $$("[data-cx]").forEach(b => b.onclick = async () => { if (!confirm("Eliminare il commento?")) return; const r = await api.delete_comment(b.dataset.cx); if (r.error) return toast(r.error); reopen(); });
  if ($("#fu-add")) {
    const add = async () => { const r = await api.save_followup({ attivita_id: a.id, testo: $("#fu-t").value, assegnato_a: $("#fu-w").value, scadenza: $("#fu-d").value });
      if (r.error) return toast(r.error); reopen(); };
    $("#fu-add").onclick = add; $("#fu-t").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };
  }
  if ($("#cm-send")) {
    const send = async () => { const r = await api.add_comment(a.id, $("#cm-t").value); if (r.error) return toast(r.error); reopen(); };
    $("#cm-send").onclick = send; $("#cm-t").onkeydown = e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } };
  }
  $("#mform").onsubmit = e => e.preventDefault();
}

/* ==========================================================================
   Riepilogo
   ========================================================================== */
function viewRiepilogo() {
  setTimeout(() => { const b = $("#anno-btn"); if (b) b.onclick = () => openAnno(); }, 0);
  const t = today(), acts = roomActs().filter(a => a.tipo !== "riunione"), r = roomById(S.room);
  const done = acts.filter(a => a.stato === "fatto"), todo = acts.filter(a => a.stato !== "fatto"), late = acts.filter(isLate);
  const ids = new Set(roomActs().map(a => a.id));
  const fups = S.data.followups.filter(f => ids.has(f.attivita_id));
  const people = (r ? r.membri : activeMembers().map(m => m.id)).map(id => {
    const mine = acts.filter(a => a.assegnata_a === id), mf = fups.filter(f => f.assegnato_a === id);
    const tot = mine.length + mf.length, ok = mine.filter(a => a.stato === "fatto").length + mf.filter(f => f.fatto).length;
    return { id, tot, ok };
  }).filter(p => p.tot).sort((a, b) => b.tot - a.tot);
  const nextF = fups.filter(f => !f.fatto && f.scadenza && f.scadenza >= t).sort((a, b) => a.scadenza.localeCompare(b.scadenza)).slice(0, 6);
  const nextA = acts.filter(a => a.stato !== "fatto" && a.giorno && a.giorno >= t).slice(0, 6);
  const recent = done.filter(a => a.completata_il).sort((a, b) => b.completata_il.localeCompare(a.completata_il)).slice(0, 6);
  $("#view").innerHTML = `
    ${r ? `<p class="muted" style="margin:-6px 0 14px">${esc(r.nome)}${r.descrizione ? " · " + esc(r.descrizione) : ""} · ${r.membri.length} ${r.membri.length === 1 ? "membro" : "membri"}</p>` : `<p class="muted" style="margin:-6px 0 14px">Tutte le stanze. ${TEL ? "Per vederne una sola: Gruppo › Stanze › «Apri»." : "Scegline una nel menu a destra per vedere solo quella."}</p>`}
    ${isAdmin() ? `<button type="button" class="anno-btn" id="anno-btn"><span class="anno-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg></span>
      <span><b>Cosa abbiamo fatto quest’anno</b><small>I momenti salienti da settembre a giugno, da rivedere o stampare</small></span><span class="anno-go" aria-hidden="true">›</span></button>` : ""}
    <section class="hn-kpis">
      <div class="card hn-saldo"><span class="lbl">Fatte</span><span class="big num">${done.length}</span><span class="note"><span class="chipy">${acts.length ? Math.round(done.length / acts.length * 100) : 0}%</span>di ${acts.length} attività</span></div>
      <div class="card"><span class="lbl">Da fare</span><span class="big num">${todo.length}</span><span class="note">ancora da completare</span></div>
      <div class="card"><span class="lbl">In ritardo</span><span class="big num ${late.length ? "out" : ""}">${late.length}</span><span class="note">data passata, non fatte</span></div>
    </section>
    <section class="hn-row3">
      <div class="card"><h2>Avanzamento per persona</h2>
        ${people.length ? people.map(p => `<div class="pp"><div>${av(p.id)}<span>${esc(memberName(p.id))}</span><span class="grow"></span><span class="muted">${p.ok} di ${p.tot}</span></div>
          <div class="tr"><div style="width:${Math.max(2, Math.round(p.ok / p.tot * 100))}%"></div></div></div>`).join("") : `<p class="hn-empty">Ancora nessuna attività assegnata.</p>`}
        <p class="hint">Attività e follow-up assegnati a ciascuno.</p></div>
      <div class="card"><h2>Prossime scadenze</h2>
        ${nextA.concat(nextF.map(f => ({ id: f.attivita_id, titolo: f.testo, giorno: f.scadenza, assegnata_a: f.assegnato_a, fu: true }))).sort((a, b) => a.giorno.localeCompare(b.giorno)).slice(0, 7)
          .map(x => { const dd = new Date(x.giorno + "T12:00:00"); return `<div class="hn-due clickable" data-open="${x.id}"><div class="d"><b>${dd.getDate()}</b><span>${MESI_BREVI[dd.getMonth()]}</span></div>
            <span class="n">${esc(x.titolo)}<br><small class="muted">${x.fu ? "Follow-up · " : ""}${x.assegnata_a ? esc(memberName(x.assegnata_a)) : "senza responsabile"}</small></span></div>`; }).join("") || `<p class="hn-empty">Niente in scadenza.</p>`}</div>
      <div class="card"><h2>Completate di recente</h2>
        ${recent.map(a => `<div class="hn-due clickable" data-open="${a.id}"><div class="d" style="color:var(--in)">${CHECK.replace("<svg", '<svg width="20" height="20" style="stroke:currentColor;fill:none;stroke-width:2.5"')}</div>
          <span class="n">${esc(a.titolo)}<br><small class="muted">${relDay(a.completata_il)}${a.assegnata_a ? " · " + esc(memberName(a.assegnata_a)) : ""}</small></span></div>`).join("") || `<p class="hn-empty">Ancora niente di completato.</p>`}</div>
    </section>`;
  $$("[data-open]").forEach(el => el.onclick = () => { const a = S.data.activities.find(x => x.id === el.dataset.open); if (a) openActivity(a); });
}

/* ==========================================================================
   Stanze
   ========================================================================== */
function viewStanze() {
  const list = rooms().filter(r => !r.archiviata || S.showArch);
  const nArch = rooms().filter(r => r.archiviata).length;
  $("#view").innerHTML = `
    <div class="toolbar2"><span class="muted">${isAdmin() ? "Tutti vedono tutte le stanze; scrive solo chi ne fa parte. Tu, come amministratore, puoi crearle e decidere chi ne fa parte." : "Le stanze di cui fai parte."}</span><div class="grow"></div>
      ${nArch ? `<button class="btn link" id="r-arch">${S.showArch ? "Nascondi archiviate" : `Mostra archiviate (${nArch})`}</button>` : ""}
      ${isAdmin() ? `<button class="btn primary" id="r-new">+ Nuova stanza</button>` : ""}</div>
    <div class="rooms">${list.map(r => { const acts = S.data.activities.filter(a => a.stanza_id === r.id && a.tipo !== "riunione");
      const open = acts.filter(a => a.stato !== "fatto").length;
      return `<div class="card room${r.archiviata ? " arch" : ""}"><div class="rh"><i class="rdot" style="background:${r.colore};width:14px;height:14px"></i><b>${esc(r.nome)}</b>
          ${r.generale ? `<span class="badge muted">Tutto il gruppo</span>` : r.archiviata ? `<span class="badge muted">Archiviata</span>` : ""}</div>
        ${r.descrizione ? `<p class="muted" style="margin:0;font-size:13.5px">${esc(r.descrizione)}</p>` : ""}
        <div class="avs">${r.membri.slice(0, 10).map(id => av(id)).join("")}</div>
        <div class="rs"><span>${r.membri.length} ${r.membri.length === 1 ? "membro" : "membri"}</span><span>${open} aperte</span><span>${acts.length - open} fatte</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${!r.archiviata ? `<button class="btn" data-see="${r.id}">Apri</button>` : ""}
          ${isAdmin() ? `<button class="btn" data-edit="${r.id}">Modifica</button>${r.generale ? "" : `<button class="btn link" data-arch="${r.id}">${r.archiviata ? "Riapri" : "Archivia"}</button>`}` : ""}</div></div>`; }).join("")}</div>`;
  if ($("#r-arch")) $("#r-arch").onclick = () => { S.showArch = !S.showArch; viewStanze(); };
  if ($("#r-new")) $("#r-new").onclick = () => openRoom(null);
  $$("[data-see]").forEach(b => b.onclick = () => { S.room = b.dataset.see; try { localStorage.setItem("cdi-stanza", S.room); } catch (e) { } goView("riepilogo"); });
  $$("[data-edit]").forEach(b => b.onclick = () => openRoom(roomById(b.dataset.edit)));
  $$("[data-arch]").forEach(b => b.onclick = async () => { const r = roomById(b.dataset.arch);
    if (!r.archiviata && !confirm(`Archiviare «${r.nome}»? Non si potranno aggiungere attività; lo storico resta consultabile.`)) return;
    const res = await api.archive_room(r.id, !r.archiviata); if (res.error) return toast(res.error); toast(r.archiviata ? "Stanza riaperta" : "Stanza archiviata"); refresh(); });
}

function openRoom(r) {
  const x = r || { nome: "", colore: ROOM_COLORS[rooms().length % ROOM_COLORS.length], membri: [me()] };
  let color = x.colore;
  modal(`<h2>${r ? "Modifica stanza" : "Nuova stanza"}</h2>
    <label class="f"><span>Nome</span><input type="text" id="r-nome" value="${esc(x.nome)}" maxlength="60" required placeholder="es. Commissione mensa"></label>
    <label class="f"><span>Di cosa si occupa (facoltativo)</span><input type="text" id="r-desc" value="${esc(x.descrizione || "")}" maxlength="500"></label>
    <div class="f"><span>Colore</span><div class="swatches">${ROOM_COLORS.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="Colore ${c}"></button>`).join("")}</div></div>
    ${x.generale ? `<p class="hint">Nella stanza Generale ci sono sempre tutti i membri attivi.</p>`
      : `<div class="f"><span>Chi ne fa parte</span><div class="mchk">${activeMembers().map(m => `<label><input type="checkbox" value="${m.id}"${x.membri.includes(m.id) || m.id === me() ? " checked" : ""}${m.id === me() ? " disabled" : ""}> ${av(m.id)} ${esc(m.nome)}${m.id === me() ? " (tu)" : ""}</label>`).join("")}</div></div>
         <p class="hint">Chi non è nella stanza la vede in sola lettura: può seguire il lavoro ma non scrivere.</p>`}
    <p class="err" id="r-err"></p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="r-no">Annulla</button><button class="btn primary">${r ? "Salva" : "Crea stanza"}</button></div>`);
  $("#mform").style.width = "560px";
  const paint = () => $$(".swatches button").forEach(b => b.classList.toggle("on", b.dataset.c === color));
  $$(".swatches button").forEach(b => b.onclick = () => { color = b.dataset.c; paint(); }); paint();
  $("#r-no").onclick = closeModal; $("#r-nome").focus();
  $("#mform").onsubmit = async e => { e.preventDefault();
    const res = await api.save_room({ id: r && r.id, nome: $("#r-nome").value, descrizione: $("#r-desc").value, colore: color, membri: $$(".mchk input:checked").map(i => i.value) });
    if (res.error) return $("#r-err").textContent = res.error;
    closeModal(); toast(r ? "Stanza salvata" : "Stanza creata"); refresh();
  };
}

/* ==========================================================================
   Impostazioni (come Finanze: profilo, aspetto, sincronizzazione, programma con aggiornamento)
   ========================================================================== */
function viewImpostazioni() {
  setTimeout(() => { const grp = S.view === "aspetto" ? "aspetto" : S.view === "appinfo" ? "app" : "account";
    const di = h => /Colori/.test(h) ? "aspetto" : /tablet o PC|Sincronizzazione|^App$|Programma|Supabase|Prima volta|Come collegare/i.test(h) ? "app" : /Copia di sicurezza/.test(h) ? "no" : "account";
    $$("#view .settings > .card").forEach(c => { const h = ($("h2", c) || {}).textContent || ""; c.classList.toggle("grp-off", (c.classList.contains("help") ? "app" : di(h.trim())) !== grp); }); }, 0);
  setTimeout(() => $$(".tema[data-tema]").forEach(b => b.onclick = async () => { const t = applyTema(b.dataset.tema);
    await api.ui_set("tema:" + (S.status.utente || ""), t); $$(".tema").forEach(x => x.classList.toggle("on", x.dataset.tema === t)); toast("Colori aggiornati"); }), 0);
  setTimeout(() => { const b = $("#bk-go"); if (b) b.onclick = () => faiBackup(b); }, 0);
  const st = S.status;
  $("#view").innerHTML = `<div class="settings">
    <div class="card"><h2>Il tuo profilo</h2>
      <p class="hint">${esc(st.nome || "")} · nome utente <b>${esc(st.utente || "")}</b>${isAdmin() ? " · amministratore" : ""}. Il nome lo cambia l'amministratore.</p>
      ${(() => { const io = memberById(S.data && S.data.me); const r = io ? ruoliChips(io) : ""; return r ? `<div class="mio-ruolo"><span>I tuoi ruoli</span>${r}</div>` : ""; })()}
      <h2 style="margin-top:8px">Cambia password</h2>
      <p class="hint">La password è solo tua: è salvata cifrata e nessuno può vederla.</p>
      <div class="row2"><label class="f"><span>Nuova password (almeno 10 caratteri)</span><input type="password" id="p-pw1" autocomplete="new-password"></label>
        <label class="f"><span>Ripeti la nuova password</span><input type="password" id="p-pw2" autocomplete="new-password"></label></div>
      <button class="btn" id="p-pw-save">Cambia password</button><p class="err" id="p-err"></p></div>

    ${isAdmin() ? `<div class="card"><h2>Copia di sicurezza</h2>
      <p class="hint">Scarica un file zip con tutto: riunioni, verbali, attività, commenti, documenti e i loro PDF, varie ed eventuali e guida ai plessi. Le password non ci sono. Conservalo in un posto sicuro (per esempio una chiavetta o il tuo cloud personale).</p>
      <button type="button" class="btn" id="bk-go">Scarica la copia di sicurezza</button></div>` : ""}

    <div class="card"><h2>Colori dell’app</h2>
      <p class="hint">Scegli la combinazione che preferisci: vale solo per te, su questo dispositivo. Di sera, se il telefono o il Mac è in modalità scura, l’app usa la versione scura dello stesso colore.</p>
      <div class="temi">${TEMI.map(t => `<button type="button" class="tema${(document.documentElement.dataset.tema || "lavagna") === t.id ? " on" : ""}" data-tema="${t.id}" aria-label="Colori ${t.n}">
        <span class="tema-prev" style="background:${t.bg}"><span class="s" style="background:${t.side}"><i class="o" style="background:${t.on}"></i><i></i><i></i></span>
          <span class="c"><i style="background:${t.acc};width:60%"></i><i style="background:#0001"></i><i style="background:${t.on};width:40%"></i></span></span>
        <b>${t.n}</b><small>${t.d}</small></button>`).join("")}</div></div>

    <div class="card devcard"><h2>Usa l'app anche su tablet o PC</h2>
      <div class="dev-in"><img src="qr-app.png" alt="Codice QR del link dell'app" class="qr" id="dv-qr" hidden>
        <div><p class="hint">Mandati il link e aprilo sull'altro dispositivo, oppure inquadra il codice con la fotocamera del tablet. Entri con lo stesso nome utente (<b>${esc(st.utente || "")}</b>) e la tua password.</p>
          <div class="dev-btns"><button type="button" class="btn primary" id="dv-share" hidden>Condividi…</button><button type="button" class="btn" id="dv-wa">Mandamelo su WhatsApp</button>
            <button type="button" class="btn" id="dv-mail">Mandamelo per email</button><button type="button" class="btn" id="dv-copy">Copia il link</button></div>
          <p class="hint" id="dv-link" style="margin-top:8px;word-break:break-all"></p></div></div></div>

    <div class="card" id="biocard" hidden><h2>Accesso rapido</h2><p class="hint" id="bio-t"></p>
      <button class="btn" id="bio-go"></button> <span class="err" id="bio-err"></span></div>

    <div class="card"><h2>Sincronizzazione</h2>
      <p class="hint">I dati sono salvati su questo ${st.web ? "dispositivo" : "Mac"} e si allineano con ${isAdmin() ? "Supabase" : "il server del gruppo"} ${st.web ? "ogni minuto" : "ogni 5 minuti"} e dopo ogni modifica. Si scaricano solo le stanze di cui fai parte.
        ${st.last_sync ? `Ultima sincronizzazione: ${new Date(st.last_sync).toLocaleString("it-IT")}.` : ""} ${st.pending ? `<b>${st.pending} modifiche in attesa di invio.</b>` : ""}</p>
      ${st.error && st.error !== "offline" ? `<p class="err">${esc(st.error)}</p>` : ""}
      <button class="btn" id="s-sync">Sincronizza ora</button></div>

    ${st.web ? `<div class="card"><h2>App</h2>
      <p class="hint">Versione <b id="upd-ver">…</b>. Si aggiorna da sola: quando c'è una versione nuova la prendi alla prima apertura con internet.</p>
      <p class="hint">Per averla come un'app: su iPhone apri questo indirizzo con Safari › Condividi › <b>Aggiungi alla schermata Home</b>; su Android, menu di Chrome › <b>Installa app</b>.</p></div>`
    : `<div class="card" id="updcard"><h2>Programma</h2>
      <p class="hint">Versione installata: <b id="upd-ver">…</b>. Quando ti arriva un aggiornamento, scarica <b>consiglio-istituto-mac.zip</b> (non serve aprirlo),
        poi premi il pulsante e sceglilo: il programma si aggiorna, si chiude e si riapre da solo. I dati restano come sono.</p>
      <button class="btn primary" id="upd-go">Aggiorna programma…</button> <span class="muted" id="upd-st"></span></div>`}

    ${isAdmin() ? `<div class="card help">${helpHtml(st)}</div>` : ""}

    <div class="card"><h2>Esci</h2>
      <p class="hint">Scollega questo ${st.web ? "dispositivo" : "Mac"} dal tuo utente. I dati restano ${isAdmin() ? "su Supabase" : "al sicuro sul server"} e tornano al prossimo accesso.</p>
      <button class="btn danger" id="logout">Esci</button></div>
  </div>`;
  $("#p-pw-save").onclick = async () => {
    const a = $("#p-pw1").value, b = $("#p-pw2").value;
    if (a !== b) return $("#p-err").textContent = "Le due password non coincidono";
    const r = await api.change_password(a); if (r.error) return $("#p-err").textContent = r.error;
    $("#p-pw1").value = $("#p-pw2").value = ""; $("#p-err").textContent = ""; toast("Password cambiata");
  };
  devCard();
  $("#s-sync").onclick = syncNow;
  bioCard();
  api.update_info().then(r => { if ($("#upd-ver")) $("#upd-ver").textContent = r.version || "senza numero"; });
  if ($("#upd-go")) $("#upd-go").onclick = updateProgram;
  $("#logout").onclick = async () => {
    let r = await api.logout(false);
    if (r.confirm) { if (!confirm(`Ci sono ${r.confirm} modifiche non ancora inviate: uscendo andranno perse. Esci comunque?`)) return; r = await api.logout(true); }
    S.data = null; renderLogin("", S.status.utente, "Sei uscito. I dati restano al sicuro e tornano al prossimo accesso.");
  };
}

async function devCard() {
  const r = await api.app_link(); const link = r.link, st = S.status;
  if (!$("#dv-link")) return;
  $("#dv-link").textContent = link;
  if (link === r.default || /manitou84\.github\.io\/app-consiglioistituto\/?$/.test(link)) $("#dv-qr").hidden = false;
  const text = `Consiglio d’Istituto 📚\nApri questo link sul tablet o sul PC:\n${link}\n\nNome utente: ${st.utente || ""}\n(la password è quella che usi già)`;
  if (navigator.share && st.web) { $("#dv-share").hidden = false; $("#dv-share").onclick = () => navigator.share({ title: "Consiglio d’Istituto", text, url: link }).catch(() => { }); }
  $("#dv-wa").onclick = () => { api.open_whatsapp(text); toast("Scegli la chat con te stesso (o «Messaggio a te»)"); };
  $("#dv-mail").onclick = () => api.open_mail("Link dell'app Consiglio d’Istituto", text);
  $("#dv-copy").onclick = async () => { try { await navigator.clipboard.writeText(link); } catch (e) {
      const ta = document.createElement("textarea"); ta.value = link; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } toast("Link copiato"); };
}
async function bioCard() {
  let b; try { b = await api.bio_status(); } catch (e) { return; }
  const c = $("#biocard"); if (!c || !b) return;
  c.hidden = false;
  if (!b.available && !b.enabled && b.manca_libreria) { $("#bio-t").textContent = "Per usare Touch ID al programma manca una libreria: installa di nuovo l’aggiornamento (Impostazioni › App › «Aggiorna programma…» con lo stesso zip) e la scarica da solo. Serve internet."; $("#bio-go").hidden = true; return; }
  if (!b.available && !b.enabled) { $("#bio-t").textContent = `Questo ${S.status.web ? "dispositivo" : "Mac"} non ha Face ID, Touch ID o impronta attivi.`; $("#bio-go").hidden = true; return; }
  $("#bio-t").innerHTML = b.enabled
    ? `Attivo: l'app si apre con <b>${esc(b.name)}</b>.${S.status.web ? (b.strong ? " Le chiavi di accesso sono cifrate e si aprono solo con il tuo volto o la tua impronta." : " Questo telefono non permette la cifratura con il volto: Face ID fa da serratura dell'app.") + " Se lasci l'app in sottofondo per più di un minuto, al ritorno si richiude e chiede di nuovo ${esc(b.name)}." : ""}`
    : `Apri l'app con <b>${esc(b.name)}</b> invece di scrivere la password ogni volta. La password resta valida.`;
  $("#bio-go").textContent = b.enabled ? `Disattiva ${b.name}` : `Attiva ${b.name}`;
  $("#bio-go").onclick = async () => {
    const r = b.enabled ? await api.bio_disable() : await api.bio_enable();
    if (r.error) return $("#bio-err").textContent = r.error;
    toast(b.enabled ? `${b.name} disattivato` : `${b.name} attivo`); bioCard();
  };
}


/* ==========================================================================
   Benvenuto: mini guida al primo accesso, novità dopo un aggiornamento, Face ID
   ========================================================================== */
// guida al primo accesso: parla del menu che la persona ha davvero davanti (telefono o Mac)
const TEL = !!window.WEBAPI;
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const APP_HOME = (() => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } })();
const GUIDE = [
  { t: "Benvenuto!", d: "Questa è l’app del gruppo di lavoro del Consiglio d’Istituto: riunioni, documenti, attività e proposte, tutto in un posto. In pochi brevi passi ti faccio vedere dove trovare ogni cosa.", i: "logo" },
  { t: "La barra in basso", d: TEL ? "Cinque tasti: il primo porta il tuo nome (le tue attività), poi Documenti, Agenda, Gruppo e Menu. Dentro ogni sezione, sotto il titolo, ci sono le pillole per passare da una scheda all’altra."
      : "In basso c’è la barra a pillola con le sezioni: Le mie attività, Agenda, Attività, Riepilogo, Stanze e Impostazioni. Dentro ogni sezione, sotto il titolo, ci sono le pillole per passare da una scheda all’altra. La sincronizzazione la trovi in Impostazioni.", i: "home", hl: -1 },
  { t: "La tua pagina", d: "Qui trovi quello che tocca a te: attività e piccoli passi assegnati, cosa scade questa settimana e la prossima riunione. C’è anche il riquadro «Da portare in CdI» per proporre un argomento da portare al prossimo Consiglio.", i: "home", hl: 0 },
  { t: "Agenda", d: "Mese ed Elenco mostrano gli impegni; Riunioni ha le prossime sedute con l’ordine del giorno e l’archivio con decisioni e verbali; «Da portare in CdI» raccoglie gli argomenti per le Varie ed eventuali.", i: "calendario", hl: 2 },
  { t: "Le riunioni", d: "Apri una riunione per vedere l’ordine del giorno, il luogo e chi è presente. Dopo la seduta trovi le decisioni e il verbale in PDF. Le riunioni passate sono sulla linea del tempo, mese per mese.", i: "calendario", hl: 2 },
  { t: "Documenti", d: "L’archivio dei PDF del Consiglio, sulla linea del tempo, mese per mese: convocazioni, verbali, delibere, circolari. Cerca una parola (anche dentro i PDF) o tocca un tag. Se un documento appartiene a una riunione, toccandolo puoi andare dritto alla riunione in Agenda.", i: "documenti", hl: 1 },
  { t: "Carica i PDF", i: "documenti", hl: 1,
    d: "Hai ricevuto una convocazione o un documento? Caricalo tu: in Documenti con «Carica PDF», oppure in Agenda › Riunioni con «Importa convocazione», che crea anche la riunione nella stanza giusta. Se lo stesso PDF c’è già, l’app te lo dice e non lo carica due volte." },
  { t: "Gruppo", d: "Il lavoro di tutti: le attività, il riepilogo di cosa è fatto e cosa manca, le stanze tematiche. Tutti possono vedere tutte le stanze, per stare allineati con i lavori ma dentro una stanza scrive solo chi ne fa parte (nella «Generale» scrivono tutti).", i: "attivita", hl: 3 },
  { t: "Menu", d: MENU_LISTA ? "Tutto il resto, voce per voce: il tuo account (password e " + (TEL ? "Face ID o impronta" : "Touch ID") + "), il Consiglio (chi siamo, ruoli e regolamento, plessi), l’aspetto dell’app con i colori, il cassetto delle idee e questa guida. Tocchi una voce e con «‹ Menu» torni indietro." : "Impostazioni: account e password, accesso rapido con " + (TEL ? "Face ID o impronta" : "Touch ID") + " (così non devi riscrivere la password) e i colori dell’app, perché anche l’occhio vuole la sua parte. Poi Info CdI (chi fa parte del Consiglio, i ruoli e i referenti dei plessi) e la Guida.", i: "impostazioni", hl: 4 },
  { t: "Il Consiglio e i ruoli", i: "persone", hl: 4,
    d: "Com’è composto il Consiglio, chi fa cosa e cosa può o non può fare ciascuno lo trovi in " + MENU_CDI + ": in «Consiglio» nomi e cariche, in «Ruoli» i compiti di ognuno con gli articoli del regolamento." },
  { t: "Il cassetto delle idee", d: "Qualcosa non funziona? Ti manca una funzione? Tocca la lampadina in alto a destra e scrivilo: arriva direttamente all’amministratore. Ogni segnalazione aiuta a migliorare l’app per tutti: non esitare, anche le idee più piccole sono benvenute!", i: "idea" },
  { t: "Il tasto Aiuto", i: "aiuto",
    d: "In alto a destra, accanto alla lampadina, c’è sempre il tasto <b>?</b>. Toccalo quando non sai come si usa una pagina: ti spiega cosa puoi fare proprio lì, passo per passo." },
  ...(TEL ? [IS_IOS
    ? { t: "Mettila nella schermata Home", d: "Così si apre come un’app vera, a tutto schermo e con Face ID. In Safari tocca Condividi (il quadrato con la freccia in su), scorri e scegli «Aggiungi alla schermata Home», poi «Aggiungi». Da quel momento aprila sempre dall’icona.", i: "condividi" }
    : { t: "Mettila nella schermata Home", d: "Così si apre come un’app vera, a tutto schermo e con l’impronta. In Chrome tocca i tre puntini in alto a destra e scegli «Aggiungi a schermata Home» (o «Installa app»), poi conferma. Da quel momento aprila sempre dall’icona.", i: "puntini" }] : []),
  { t: "Tutto pronto", d: "Questa guida la ritrovi quando vuoi in Menu › Guida, insieme alle domande più frequenti e alle novità passate. Buon lavoro!", i: "logo" },
];
const GUIDA_KEY = "guida2:";   // guida nuova (dicembre 2026): la vedono una volta anche gli utenti già attivi
const BARRA = () => [nomeBreve(), "Documenti", "Agenda", "Gruppo", "Menu"];
const BARRA_ICO = ["home", "documenti", "calendario", "attivita", "impostazioni"];
async function welcome() {
  const u = S.status.utente || "";
  try { const t = await api.ui_get("tema:" + u); if (t) applyTema(t); } catch (e) { }
  if (!(await api.ui_get(GUIDA_KEY + u))) {
    const n = await api.news(); const last = n.news && n.news[0];
    if (last) await api.ui_set("novita:" + u, last.id);     // chi arriva ora non ha bisogno delle novità vecchie
    return showGuide(offerBio);
  }
  if (await showNews()) return;
  offerBio();
}
function showGuide(after) {
  let i = 0;
  const done = async () => { await api.ui_set(GUIDA_KEY + (S.status.utente || ""), 1); closeModal(); if (after) after(); };
  const paint = () => {
    const g = GUIDE[i], last = i === GUIDE.length - 1;
    modal(`<div class="guide">
      <div class="g-top"><span class="muted">Passo ${i + 1} di ${GUIDE.length}</span><button class="btn link" id="g-skip">Salta</button></div>
      <div class="g-art g${i % 6}">${g.i === "logo" ? `<img src="logo.png" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${SEC_ICONS[g.i]}</svg>`}
        ${TEL && g.hl !== undefined ? `<div class="g-bar" aria-hidden="true">${BARRA().map((l, k) => `<span class="${k === g.hl ? "on" : ""}"><svg viewBox="0 0 24 24">${SEC_ICONS[BARRA_ICO[k]]}</svg>${esc(l)}</span>`).join("")}</div>` : ""}</div>
      <h2>${g.t}</h2><div class="g-testo">${g.d ? `<p>${g.d}</p>` : ""}
      ${g.go ? `<button type="button" class="btn g-go" id="g-go">${g.goL} ›</button>` : ""}</div>
      <div class="g-dots">${GUIDE.map((_, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("")}</div>
      <div class="mact">${i ? `<button class="btn" id="g-back">Indietro</button>` : ""}<button class="btn primary" id="g-next">${i === 0 ? "Iniziamo" : last ? "Ho capito" : "Avanti"}</button></div></div>`);
    $("#mform").style.width = "440px";
    $("#g-skip").onclick = done;
    if ($("#g-go")) $("#g-go").onclick = async () => { await done(); goView(g.go); };   // porta dritto alla pagina che spiega
    if ($("#g-back")) $("#g-back").onclick = () => { i--; paint(); };
    $("#g-next").onclick = () => { if (last) return done(); i++; paint(); };
  };
  paint();
}
function newsHtml(n) {
  const voci = Array.isArray(n.voci) ? n.voci : [];
  return `<div class="news-list">${voci.map(v => `<div class="news-it"><span class="news-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg></span>
    <div><b>${esc(v.t)}</b>${v.d ? `<p>${esc(v.d)}</p>` : ""}</div></div>`).join("")}</div>`;
}
async function showNews() {
  const r = await api.news(); const n = r.news && r.news[0];
  const key = "novita:" + (S.status.utente || "");
  if (!n || (await api.ui_get(key)) === n.id) return false;
  modal(`<div class="news"><div class="news-band"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg><span>${esc(n.titolo)}</span></div>
    <h2>Cosa c'è di nuovo</h2>${newsHtml(n)}
    <div class="mact"><button class="btn primary" id="n-ok">Ho capito</button></div></div>`);
  $("#mform").style.width = "460px";
  $("#n-ok").onclick = async () => { await api.ui_set(key, n.id); closeModal(); offerBio(); };
  return true;
}
async function showPastNews() {
  const r = await api.news(true);
  modal(`<h2>Novità degli aggiornamenti</h2>${r.error ? `<p class="err">${esc(r.error)}</p>` : ""}
    ${(r.news || []).map(n => `<div class="news-past"><h3>${esc(n.titolo)} <small class="muted">${shortDate(n.creata_il)}</small></h3>${newsHtml(n)}</div>`).join("") || `<p class="muted">Ancora nessuna novità pubblicata.</p>`}
    <div class="mact"><button class="btn primary" id="n-ok">Chiudi</button></div>`);
  $("#mform").style.width = "520px"; $("#n-ok").onclick = closeModal;
}

/* ---------- cassetto delle idee ---------- */
const IDEA_TIPI = { idea: "Nuova funzione", problema: "Qualcosa non va", altro: "Altro" };
const IDEA_STATI = { nuova: "Inviata", letta: "Letta", in_lavorazione: "In lavorazione", fatta: "Fatta!", scartata: "Non per ora" };
async function openIdeas() {
  let tipo = "idea";
  modal(`<div class="ideas"><div class="ideas-head"><span class="bulb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg></span>
      <div><h2>Cassetto delle idee</h2><small class="muted">Le legge solo l'amministratore</small></div></div>
    <p class="hint">Hai un'idea per migliorare l'app? Una cosa che manca, che non funziona o che faresti diversamente? Scrivila qui.</p>
    <div class="chips" id="id-tipi">${Object.entries(IDEA_TIPI).map(([k, l]) => `<button type="button" class="chip${k === tipo ? " on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>
    <label class="f"><span>La tua idea</span><textarea id="id-txt" rows="5" maxlength="2000"></textarea></label>
    <p class="err" id="id-err"></p>
    <div class="mact"><button class="btn" id="id-close">Chiudi</button><button class="btn primary" id="id-send">Invia l'idea</button></div>
    <h3 style="margin-top:18px">Le tue idee</h3><div id="id-mine"><p class="muted">Caricamento…</p></div></div>`);
  $("#mform").style.width = "520px";
  $$("#id-tipi [data-t]").forEach(b => b.onclick = () => { tipo = b.dataset.t; $$("#id-tipi .chip").forEach(x => x.classList.toggle("on", x === b)); });
  $("#id-close").onclick = closeModal;
  const loadMine = async () => { const r = await api.ideas(); const el = $("#id-mine"); if (!el) return;
    el.innerHTML = r.error ? `<p class="err">${esc(r.error)}</p>` : (r.ideas || []).map(x => `<div class="idea-it"><b>${esc(x.testo)}</b>
      <small><span class="badge ${x.stato === "fatta" ? "ok" : x.stato === "scartata" ? "muted" : "wait"}">${IDEA_STATI[x.stato] || x.stato}</span> ${shortDate(x.creata_il)}</small>
      ${x.risposta ? `<p class="idea-ans">Risposta: ${esc(x.risposta)}</p>` : ""}</div>`).join("") || `<p class="muted">Non hai ancora inviato idee.</p>`; };
  $("#id-send").onclick = async () => { const b = $("#id-send"); b.disabled = true;
    const r = await api.idea_send(tipo, $("#id-txt").value); b.disabled = false;
    if (r.error) return $("#id-err").textContent = r.error;
    $("#id-txt").value = ""; $("#id-err").textContent = ""; toast("Grazie! Idea inviata"); loadMine(); };
  loadMine();
}

/* ---------- amministratore: idee ricevute e novità da pubblicare ---------- */
/* ==========================================================================
   Novità del prossimo aggiornamento: bozza che si riempie dalle idee «Sviluppata».
   Nessuno la vede finché l'amministratore non la approva: solo allora va nella schermata delle novità.
   ========================================================================== */
const BOZZA_KEY = "admin_bozza_novita";
const RISPOSTA_FATTA = "Fatto! La trovi nell’ultimo aggiornamento dell’app. Grazie per l’idea!";
// Registro delle modifiche fatte all'app, aggiornato a ogni versione: l'app le propone da sole nella bozza
// e l'amministratore sceglie quali far vedere a tutti. «admin: true» = riguarda solo l'amministratore (proposta spenta).
const MODIFICHE = [
  { id: "2026-12-28-verbale-approvato", v: "28 dicembre", t: "Verbali «da approvare»", d: "Un verbale caricato prima dell’approvazione è segnato «Da approvare» e non va diffuso fuori dal Consiglio; dopo la seduta successiva si segna come approvato." },
  { id: "2026-12-28-menu", v: "28 dicembre", t: "Menu nuovo", d: "Il Menu ora è un elenco di voci: account, Consiglio, aspetto, cassetto delle idee e guida. Tocchi una voce e con «‹ Menu» torni indietro." },
  { id: "2026-12-28-doc-agenda", v: "28 dicembre", t: "Documenti e Agenda collegati", d: "Convocazioni, integrazioni e verbali in Documenti portano alla loro riunione in Agenda: tocca il documento e scegli se aprire il PDF o andare alla riunione." },
  { id: "2026-12-28-verbali", v: "28 dicembre", t: "I verbali anche in Documenti", d: "Il verbale caricato in una riunione finisce anche nell’archivio Documenti, e si ritrova nella ricerca e nella linea del tempo." },
  { id: "2026-12-28-delibere", v: "28 dicembre", admin: true, t: "Delibere dal verbale e messaggio WhatsApp", d: "Dal verbale l’app ritrova, punto per punto dell’ordine del giorno, delibera ed esito del voto, li salva nella riunione e prepara il messaggio da inoltrare." },
  { id: "2026-12-14-integrazione", v: "14 dicembre", t: "Integrazione dell’ordine del giorno", d: "Se carichi il PDF di un’integrazione dell’OdG, l’app trova la riunione già in Agenda e aggiunge i punti nuovi prima di «Varie ed eventuali», con il PDF collegato." },
  { id: "2026-12-12-timeline", v: "12 dicembre", t: "Linea del tempo", d: "In Riunioni e in Documenti l’archivio si può vedere come linea del tempo, mese per mese." },
  { id: "2026-12-12-portare", v: "12 dicembre", t: "Da portare in CdI", d: "In Agenda e nella tua pagina: proponi un argomento per il prossimo Consiglio. Tutti possono aggiungere e riordinare." },
  { id: "2026-12-12-plessi", v: "12 dicembre", t: "Guida ai plessi", d: "In Menu › Info CdI › Plessi: i referenti di ogni plesso, anno per anno." },
  { id: "2026-12-12-consiglio", v: "12 dicembre", t: "Composizione del Consiglio", d: "In Menu › Info CdI › Consiglio: tutti i membri eletti e le cariche." },
  { id: "2026-12-12-colori", v: "12 dicembre", t: "Scegli i colori", d: "In Menu › Impostazioni › Colori: cinque combinazioni, ognuno la sua." },
  { id: "2026-12-12-faceid", v: "12 dicembre", t: "Blocco con Face ID o impronta", d: "Attivalo da Menu › Impostazioni: l’app si blocca dopo un minuto in sottofondo." },
  { id: "2026-12-12-menu", v: "12 dicembre", t: "Barra e menu nuovi", d: "Il primo tasto porta il tuo nome; «Gruppo» raccoglie i lavori; nel Menu trovi Impostazioni, Info CdI e Guida." },
  { id: "2026-12-12-gruppo", v: "12 dicembre", t: "Tutte le stanze visibili", d: "In Gruppo puoi leggere tutte le stanze per restare allineato; scrive solo chi ne fa parte." },
  { id: "2026-12-12-convocazione", v: "12 dicembre", t: "Convocazione in PDF nella riunione", d: "Apri una riunione e tocca «Convocazione (PDF)» per leggerla." },
  { id: "2026-12-12-invito", v: "12 dicembre", t: "Invito per i genitori", d: "Nella riunione, «Invito per i genitori» prepara il messaggio con l’OdG e lo inoltra su WhatsApp con il PDF." },
  { id: "2026-12-12-guida", v: "12 dicembre", t: "Guida nuova", d: "La trovi in Menu › Guida: tutte le sezioni dell’app, passo passo." },
  { id: "2026-12-12-backup", v: "12 dicembre", t: "Copia di sicurezza", d: "In Gestione: scarica tutti i dati in un file.", admin: true },
  { id: "2026-12-12-testi", v: "12 dicembre", t: "Modello dell’invito", d: "In Gestione › Testi cambi il testo dell’invito per i genitori.", admin: true },
  { id: "2026-12-13-ruoli", v: "13 dicembre", t: "Ruoli e regolamento", d: "In Menu › Info CdI › Ruoli: chi fa cosa nel Consiglio, con gli articoli del regolamento e il testo completo." },
  { id: "2026-12-13-guida-ruoli", v: "13 dicembre", t: "Il Consiglio nella guida", d: "Nella guida una scheda spiega dove trovare composizione e ruoli del Consiglio." },
  { id: "2026-12-13-credenziali", v: "13 dicembre", t: "Invia credenziali", d: "In Gestione › Utenti, su ogni persona: nome utente, link e codice su WhatsApp.", admin: true },
  { id: "2026-12-13-stati", v: "13 dicembre", t: "Attività più semplici", d: "Ogni attività è «Da fare» o «Fatto»: niente più «In corso»." },
  { id: "2026-12-13-agenda", v: "13 dicembre", t: "Agenda più pulita", d: "Nell’elenco e nelle riunioni non c’è più l’etichetta della stanza." },
  { id: "2026-12-13-sviluppo", v: "13 dicembre", t: "Modalità sviluppatore", d: "In Gestione › Sviluppo: le novità si provano nella versione di prova e si applicano a tutti dal Mac.", admin: true },
  { id: "2026-12-13-pdf-tutti", v: "13 dicembre", t: "Tutti caricano i PDF", d: "In Documenti con «Carica PDF» e in Riunioni con «Importa convocazione». Lo stesso PDF non entra due volte." },
  { id: "2026-12-13-pdf-riunione", v: "13 dicembre", t: "Dalla convocazione alla riunione", d: "Se in Documenti carichi una convocazione, l’app propone di inserire subito la riunione in Agenda." },
  { id: "2026-12-13-banner", v: "13 dicembre", t: "Avviso di aggiornamento", d: "Se esce una versione nuova mentre l’app è aperta, un avviso ti propone di aggiornarla con un tocco." },
  { id: "2026-12-13-guida-novita", v: "13 dicembre", t: "Novità passate nella Guida", d: "In Menu › Guida trovi le novità passate e il cassetto delle idee." },
  { id: "2026-12-13-stampa", v: "13 dicembre", t: "PDF da condividere", d: "Le stampe (Da portare in CdI, plessi…) si aprono nell’app con «Chiudi» e «Condividi»: salvi il PDF, lo stampi o lo mandi su WhatsApp." },
  { id: "2026-12-13-reg-pdf", v: "13 dicembre", t: "Regolamento in PDF", d: "In Menu › Info CdI › Ruoli › Regolamento: apri o scarica il PDF del regolamento in vigore." },
  { id: "2026-12-13-aiuto", v: "13 dicembre", t: "Aiuto sempre allo stesso posto", d: "Il tasto «?» ora è fisso in alto a destra, accanto alla lampadina." },
  { id: "2026-12-13-consiglieri", v: "13 dicembre", t: "Consiglieri in Utenti", d: "In Gestione › Utenti l’elenco dei consiglieri genitori: crei l’account da lì e registri dimissioni e subentri.", admin: true },
  { id: "2026-12-13-barra-mac", v: "13 dicembre", t: "Barra a pillola anche sul computer", d: "Sul Mac e sul computer il menu laterale diventa una barra a pillola in basso, come sul telefono." },
  { id: "2026-12-29-mac-posizione", v: "29 dicembre", t: "Mac: la finestra resta dove l’hai lasciata", d: "Il Mac ricorda posizione e grandezza della finestra, anche sul monitor esterno e quando è ingrandita.", admin: true },
  { id: "2026-12-13-mac-finestra", v: "13 dicembre", t: "Mac: finestra e Touch ID", d: "Sul Mac la finestra si riapre con le dimensioni dell’ultima volta; con Touch ID attivo l’app si blocca dopo un minuto nascosta.", admin: true },
  { id: "2026-12-13-novita", v: "13 dicembre", t: "Novità dalle modifiche", d: "In Gestione › Novità l’app propone le modifiche fatte e scegli tu quali annunciare.", admin: true },
];
let BOZZA = { titolo: "", voci: [], gestite: [] };
async function caricaBozza() {
  const r = await api.testo_get(BOZZA_KEY);
  try { const b = JSON.parse((r && r.testo) || "{}");
    BOZZA = { titolo: String(b.titolo || ""), voci: Array.isArray(b.voci) ? b.voci.filter(v => v && v.t) : [], gestite: Array.isArray(b.gestite) ? b.gestite : [] }; }
  catch (e) { BOZZA = { titolo: "", voci: [], gestite: [] }; }
  // le modifiche nuove entrano da sole nella bozza: proposte accese, tranne quelle che riguardano solo l'amministratore
  for (const m of MODIFICHE) if (!BOZZA.gestite.includes(m.id) && !BOZZA.voci.some(v => v.mod === m.id))
    BOZZA.voci.push({ mod: m.id, t: m.t, d: m.d, on: !m.admin });
}
async function salvaBozza() {
  const j = JSON.stringify(BOZZA);
  if (j.length > 20000) { toast("La bozza è troppo lunga: pubblica queste novità o togli qualche voce"); return false; }
  const r = await api.testo_set(BOZZA_KEY, j);
  if (r && r.error) toast(r.error);
  return !(r && r.error);
}
function drawBozza() {
  const c = $("#bz-card"); if (!c) return;
  const ph = `Aggiornamento di ${MESI[new Date().getMonth()]}`, on = BOZZA.voci.filter(v => v.on !== false).length;
  const fonte = v => { if (v.mod) { const m = MODIFICHE.find(x => x.id === v.mod) || {}; return `Modifica del ${esc(m.v || "")}${m.admin ? " · riguarda solo te" : ""}`; }
    if (v.idea) return `Dall’idea di ${esc((memberById(v.autore) || {}).nome || "un membro")} · alla pubblicazione diventa «Fatta!» e riceve la risposta`;
    return "Aggiunta da te"; };
  c.innerHTML = `<div class="bz-h"><h2>Novità del prossimo aggiornamento</h2><span class="badge wait">Bozza</span></div>
    <p class="hint">L’app elenca da sola le modifiche fatte; qui finiscono anche le idee che segni come «Sviluppata». Spunta quelle da far vedere a tutti e, se vuoi, ritocca il testo. Nessuno vede niente finché non approvi.</p>
    <label class="f"><span>Titolo</span><input type="text" id="bz-t" maxlength="80" placeholder="${ph}" value="${esc(BOZZA.titolo)}"></label>
    <div class="bz-list">${BOZZA.voci.map((v, i) => `<div class="bz-v${v.on === false ? " off" : ""}" data-i="${i}">
      <label class="bz-on" title="Notifica agli utenti"><input type="checkbox" class="bz-chk"${v.on === false ? "" : " checked"} aria-label="Notifica «${esc(v.t)}»"><span>Notifica</span></label>
      <div class="bz-f"><input type="text" class="bz-vt" maxlength="60" value="${esc(v.t)}" aria-label="Titolo">
        <input type="text" class="bz-vd" maxlength="160" value="${esc(v.d || "")}" placeholder="Spiegazione breve" aria-label="Spiegazione">
        <small class="muted">${fonte(v)}</small></div>
      <div class="bz-act"><button type="button" class="btn link" data-bzu="${i}" ${i ? "" : "disabled"} aria-label="Sposta su">↑</button>
        <button type="button" class="btn link" data-bzd="${i}" ${i < BOZZA.voci.length - 1 ? "" : "disabled"} aria-label="Sposta giù">↓</button>
        ${v.mod ? "" : `<button type="button" class="btn link danger" data-bzx="${i}">Togli</button>`}</div></div>`).join("")
      || `<p class="muted bz-vuota">Nessuna modifica nuova da annunciare. Tocca «Sviluppata» su un’idea qui sotto, oppure aggiungi una novità a mano.</p>`}</div>
    <div class="bz-bar"><button type="button" class="btn" id="bz-add">+ Aggiungi novità</button><div class="grow"></div>
      ${on ? `<button type="button" class="btn" id="bz-prev">Anteprima</button>` : ""}
      ${BOZZA.voci.length && on ? `<button type="button" class="btn" id="bz-arch">Archivia tutto senza avvisare</button>` : ""}
      ${BOZZA.voci.length ? `<button type="button" class="btn primary" id="bz-ok">${on ? `Approva e pubblica (${on})` : "Archivia senza notificare"}</button>` : ""}</div>
    <p class="err" id="bz-err"></p>`;
  const leggi = () => { BOZZA.titolo = $("#bz-t").value.trim();
    $$(".bz-v").forEach(el => { const v = BOZZA.voci[+el.dataset.i]; v.t = $(".bz-vt", el).value.trim(); v.d = $(".bz-vd", el).value.trim(); v.on = $(".bz-chk", el).checked; }); };
  let t; const salvaPoi = () => { clearTimeout(t); t = setTimeout(async () => { leggi(); await salvaBozza(); }, 600); };
  $$("#bz-card input[type=text]").forEach(i => i.oninput = salvaPoi);
  $$(".bz-chk").forEach(x => x.onchange = async () => { leggi(); await salvaBozza(); drawBozza(); });
  $$("[data-bzu]").forEach(b => b.onclick = () => { leggi(); const i = +b.dataset.bzu; [BOZZA.voci[i - 1], BOZZA.voci[i]] = [BOZZA.voci[i], BOZZA.voci[i - 1]]; salvaBozza(); drawBozza(); });
  $$("[data-bzd]").forEach(b => b.onclick = () => { leggi(); const i = +b.dataset.bzd; [BOZZA.voci[i + 1], BOZZA.voci[i]] = [BOZZA.voci[i], BOZZA.voci[i + 1]]; salvaBozza(); drawBozza(); });
  $$("[data-bzx]").forEach(b => b.onclick = async () => { leggi(); const v = BOZZA.voci[+b.dataset.bzx];
    if (!confirm(`Togliere «${v.t}»?${v.idea ? " L’idea torna tra quelle da sviluppare." : ""}`)) return;
    BOZZA.voci.splice(+b.dataset.bzx, 1); await salvaBozza(); viewIdee(); });
  $("#bz-add").onclick = async () => { leggi(); BOZZA.voci.push({ t: "Nuova funzione", d: "", on: true }); await salvaBozza(); drawBozza(); const l = $$(".bz-vt"); l[l.length - 1].select(); };
  const scelte = () => { leggi(); return { titolo: BOZZA.titolo || ph, voci: BOZZA.voci.filter(v => v.on !== false && v.t).map(v => ({ t: v.t, d: v.d || "" })) }; };
  if ($("#bz-prev")) $("#bz-prev").onclick = () => { const c = scelte();
    modal(`<div class="news"><div class="news-band"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg><span>${esc(c.titolo)}</span></div><h2>Cosa c'è di nuovo</h2>${newsHtml(c)}
      <p class="hint" style="text-align:center">Anteprima: così la vedranno tutti all’apertura dell’app.</p><div class="mact"><button class="btn primary" id="n-ok">Chiudi anteprima</button></div></div>`);
    $("#mform").style.width = "460px"; $("#n-ok").onclick = closeModal; };
  if ($("#bz-arch")) $("#bz-arch").onclick = async () => { leggi();
    if (!confirm(`Archivio tutte le ${BOZZA.voci.length} voci senza mostrare niente agli utenti?\n\nNon verranno più proposte. Le idee collegate diventano comunque «Fatta!».`)) return;
    await archiviaBozza(); toast("Modifiche archiviate: agli utenti non compare nessuna novità"); viewIdee(); };
  if ($("#bz-ok")) $("#bz-ok").onclick = async () => {
    const c = scelte(), idee = BOZZA.voci.filter(v => v.idea), tacite = BOZZA.voci.length - c.voci.length;
    const msg = c.voci.length
      ? `Approvi e pubblichi ${c.voci.length} novità? Le vedranno tutti, una volta, alla prossima apertura dell’app.${tacite ? `\n\nLe altre ${tacite} non spuntate si archiviano senza avvisare nessuno.` : ""}`
      : "Nessuna voce è spuntata: archivio queste modifiche senza avvisare nessuno?";
    if (!confirm(msg + (idee.length ? `\n\n${idee.length === 1 ? "L’idea collegata diventa" : `Le ${idee.length} idee collegate diventano`} «Fatta!» con la tua risposta.` : ""))) return;
    $("#bz-ok").disabled = true;
    if (c.voci.length) { const res = await api.admin_news_publish(c.titolo, c.voci);
      if (res.error) { $("#bz-ok").disabled = false; return $("#bz-err").textContent = res.error; } }
    for (const v of idee) await api.admin_idea_state(v.idea, "fatta", v.risposta || RISPOSTA_FATTA);
    BOZZA = { titolo: "", voci: [], gestite: [...new Set([...BOZZA.gestite, ...BOZZA.voci.filter(v => v.mod).map(v => v.mod)])] };
    await salvaBozza();
    toast(c.voci.length ? "Novità pubblicate: le vedranno tutti alla prossima apertura" : "Modifiche archiviate senza notifica"); viewIdee(); };
}
// archivia tutto senza avvisare nessuno (per esempio al primo rilascio, quando gli utenti non hanno mai visto l'app)
async function archiviaBozza() {
  for (const v of BOZZA.voci.filter(v => v.idea)) await api.admin_idea_state(v.idea, "fatta", v.risposta || RISPOSTA_FATTA);
  BOZZA = { titolo: "", voci: [], gestite: [...new Set([...BOZZA.gestite, ...BOZZA.voci.filter(v => v.mod).map(v => v.mod), ...MODIFICHE.map(m => m.id)])] };
  return salvaBozza();
}
function openSviluppata(x) {
  if (!x) return;
  const m = memberById(x.autore) || {}, primo = (x.testo || "").split(/[.!?\n]/)[0].trim();
  modal(`<h2>Idea sviluppata</h2>
    <p class="hint" style="margin-top:-4px">Diventa una voce delle novità del prossimo aggiornamento. Resta in bozza finché non la approvi.</p>
    <blockquote class="sv-idea">${esc(x.testo)}<small>${esc(m.nome || "Ex membro")}</small></blockquote>
    <label class="f"><span>Titolo della novità</span><input type="text" id="sv-t" maxlength="60" value="${esc(primo.length > 60 ? primo.slice(0, 57) + "…" : primo)}"></label>
    <label class="f"><span>Spiegazione breve (cosa fa e dove si trova)</span><input type="text" id="sv-d" maxlength="160" placeholder="es. La trovi in Menu › Impostazioni"></label>
    <label class="f"><span>Risposta a ${esc((m.nome || "chi l’ha scritta").split(" ")[0])}, quando pubblichi</span><input type="text" id="sv-r" maxlength="1000" value="${esc(RISPOSTA_FATTA)}"></label>
    <p class="err" id="sv-err"></p>
    <div class="actions"><button type="button" class="btn" id="sv-no">Annulla</button><div class="grow"></div><button class="btn primary">Aggiungi alle novità</button></div>`);
  $("#mform").style.width = "560px";
  $("#sv-no").onclick = closeModal;
  $("#mform").onsubmit = async e => { e.preventDefault();
    const t = $("#sv-t").value.trim(); if (!t) return $("#sv-err").textContent = "Scrivi il titolo della novità";
    await caricaBozza();
    BOZZA.voci.push({ t, d: $("#sv-d").value.trim(), on: true, idea: x.id, autore: x.autore, risposta: $("#sv-r").value.trim() || RISPOSTA_FATTA });
    if (!(await salvaBozza())) return;
    if (x.stato === "nuova" || x.stato === "letta") await api.admin_idea_state(x.id, "in_lavorazione", x.risposta || "");
    closeModal(); toast("Aggiunta alle novità in preparazione"); viewIdee(); };
}

async function viewIdee() {
  $("#view").innerHTML = `<div class="card"><p class="muted">Caricamento…</p></div>`;
  const [r, nw] = await Promise.all([api.ideas(), api.news(true), caricaBozza()]);
  if (S.view !== "idee") return;
  const ideas = r.ideas || [], nuove = ideas.filter(x => x.stato === "nuova").length;
  $("#view").innerHTML = `
    <div class="card" id="bz-card"></div>
    ${(nw.news || []).length ? `<details class="card" style="margin-top:16px"><summary class="muted" style="cursor:pointer">Novità già pubblicate (${nw.news.length})</summary>
        ${nw.news.map(n => `<div class="news-past"><h3>${esc(n.titolo)} <small class="muted">${shortDate(n.creata_il)}</small> <button class="btn link" data-ndel="${n.id}">Elimina</button></h3>${newsHtml(n)}</div>`).join("")}</details>` : ""}
    <div class="card" style="margin-top:16px"><h2>Idee ricevute${nuove ? ` <span class="badge wait">${nuove} nuove</span>` : ""}</h2>
      ${r.error ? `<p class="err">${esc(r.error)}</p>` : ""}
      ${ideas.map(x => { const m = memberById(x.autore) || {}; return `<div class="idea-adm" data-id="${x.id}">
        <div class="u"><span class="av" style="background:${m.colore || "#5C6470"}">${esc(initials(m.nome || "?"))}</span><div><b>${esc(m.nome || "Ex membro")}</b><small>${IDEA_TIPI[x.tipo] || ""} · ${timeAgo(x.creata_il)}</small></div></div>
        <p>${esc(x.testo)}</p>
        <div class="row2" style="align-items:end"><label class="f"><span>Stato</span><select class="ia-st">${Object.entries(IDEA_STATI).map(([k, l]) => `<option value="${k}"${k === x.stato ? " selected" : ""}>${k === "nuova" ? "Nuova" : l}</option>`).join("")}</select></label>
          <label class="f"><span>Risposta (la vede chi l'ha scritta)</span><input type="text" class="ia-ans" maxlength="1000" value="${esc(x.risposta || "")}"></label></div>
        <div class="ia-acts"><button class="btn ia-save">Salva</button>
          ${BOZZA.voci.some(v => v.idea === x.id) ? `<span class="badge ok">Nelle novità in preparazione</span>`
            : x.stato !== "scartata" && x.stato !== "fatta" ? `<button class="btn primary ia-svil"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>Sviluppata</button>` : ""}</div></div>`; }).join("") || `<p class="muted">Ancora nessuna idea ricevuta.</p>`}</div>`;
  drawBozza();
  $$(".idea-adm").forEach(el => { const b = $(".ia-svil", el); if (b) b.onclick = () => openSviluppata(ideas.find(x => x.id === el.dataset.id)); });
  $$("[data-ndel]").forEach(b => b.onclick = async () => { if (!confirm("Eliminare queste novità?")) return; const res = await api.admin_news_delete(b.dataset.ndel); toast(res.error || "Eliminate"); viewIdee(); });
  $$(".idea-adm").forEach(el => $(".ia-save", el).onclick = async () => {
    const res = await api.admin_idea_state(el.dataset.id, $(".ia-st", el).value, $(".ia-ans", el).value); toast(res.error || "Salvato"); });
}


/* ---------- ruoli: componente, cariche e organi (punti 1–7 della seduta di insediamento) ---------- */
const COMPONENTI = { genitore: "Genitore", docente: "Docente", ata: "Personale ATA", dirigente: "Dirigente Scolastico" };
const CARICHE = [["presidente", "Presidente del Consiglio"], ["vicepresidente", "Vicepresidente"], ["segretario", "Segretario verbalizzante"]];
const ORGANI = [["consiglio", "Consiglio d’Istituto"], ["giunta", "Giunta Esecutiva"], ["garanzia", "Organo di Garanzia"], ["gli", "GLI · Gruppo di Lavoro per l’Inclusione"]];
const RUOLO_NOME = Object.fromEntries([...CARICHE, ...ORGANI]);
const RUOLO_BREVE = { presidente: "Presidente", vicepresidente: "Vicepresidente", segretario: "Segretario", consiglio: "Consiglio", giunta: "Giunta", garanzia: "Org. Garanzia", gli: "GLI" };
const ORDINE_RUOLI = ["presidente", "vicepresidente", "segretario", "giunta", "garanzia", "gli", "consiglio"];
function carichediM(m) { try { const c = typeof m.cariche === "string" ? JSON.parse(m.cariche) : m.cariche; return c && typeof c === "object" ? c : {}; } catch (e) { return {}; } }
const ruoliDi = m => { const r = carichediM(m).ruoli; return Array.isArray(r) ? ORDINE_RUOLI.filter(k => r.includes(k)) : []; };
function ruoliChips(m, small) {
  const c = carichediM(m), r = ruoliDi(m);
  const chips = r.map(k => `<span class="rchip r-${k}">${esc(RUOLO_BREVE[k])}</span>`);
  if (c.componente && !small) chips.push(`<span class="rchip r-comp">${esc(COMPONENTI[c.componente] || "")}</span>`);
  return chips.length ? `<span class="rchips">${chips.join("")}</span>` : "";
}
function openRuoli(m) {
  if (!m) return;
  const c = carichediM(m), have = new Set(ruoliDi(m));
  const chk = ([k, l]) => `<label class="vb-chip"><input type="checkbox" class="ro-r" value="${k}"${have.has(k) ? " checked" : ""}><span>${esc(l)}</span></label>`;
  modal(`<h2>Ruoli di ${esc(m.nome)}</h2>
    <p class="hint" style="margin-top:-4px">Li vedono tutti i membri, nella pagina Impostazioni › Ruoli. Una persona può avere più ruoli: per esempio presidente e Giunta.</p>
    <div class="ad-sec">Componente</div>
    <div class="vb-chips">${Object.entries(COMPONENTI).map(([k, l]) => `<label class="vb-chip"><input type="radio" name="ro-c" value="${k}"${c.componente === k ? " checked" : ""}><span>${l}</span></label>`).join("")}
      <label class="vb-chip"><input type="radio" name="ro-c" value=""${c.componente ? "" : " checked"}><span>Non indicata</span></label></div>
    <div class="ad-sec">Cariche</div><div class="vb-chips">${CARICHE.map(chk).join("")}</div>
    <div class="ad-sec">Organi di cui fa parte</div><div class="vb-chips">${ORGANI.map(chk).join("")}</div>
    <p class="cv-dup" id="ro-warn" hidden></p><p class="err" id="ro-err"></p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="ro-no">Annulla</button><button class="btn primary">Salva i ruoli</button></div>`);
  $("#mform").style.width = "620px";
  const others = k => activeMembers().filter(x => x.id !== m.id && ruoliDi(x).includes(k));
  const check = () => {
    const comp = ($("input[name=ro-c]:checked") || {}).value || "", sel = $$(".ro-r:checked").map(x => x.value), w = [];
    if (sel.some(k => ["presidente", "vicepresidente", "segretario", "giunta"].includes(k)) && !sel.includes("consiglio")) { $(".ro-r[value=consiglio]").checked = true; }
    for (const k of ["presidente", "vicepresidente"]) {
      if (sel.includes(k) && comp && comp !== "genitore") w.push(`${RUOLO_BREVE[k]}: per legge dev’essere un genitore.`);
      const o = others(k); if (sel.includes(k) && o.length) w.push(`Ora ${RUOLO_BREVE[k].toLowerCase()} è ${o.map(x => x.nome).join(", ")}: salvando, il ruolo passa a ${m.nome}.`);
    }
    $("#ro-warn").hidden = !w.length; $("#ro-warn").innerHTML = w.map(esc).join("<br>");
  };
  $$("#mform input").forEach(i => i.onchange = check); check();
  $("#ro-no").onclick = closeModal;
  $("#mform").onsubmit = async e => { e.preventDefault();
    const comp = ($("input[name=ro-c]:checked") || {}).value || null, ruoli = $$(".ro-r:checked").map(x => x.value);
    if (ruoli.includes("presidente") && ruoli.includes("vicepresidente")) return $("#ro-err").textContent = "La stessa persona non può essere presidente e vicepresidente";
    for (const k of ["presidente", "vicepresidente"]) if (ruoli.includes(k)) for (const o of others(k)) {   // una sola persona per carica
      const oc = carichediM(o); const r2 = await api.admin_roles(o.id, { componente: oc.componente || null, ruoli: ruoliDi(o).filter(x => x !== k) });
      if (r2.error) return $("#ro-err").textContent = r2.error;
    }
    const r = await api.admin_roles(m.id, { componente: comp, ruoli }); if (r.error) return $("#ro-err").textContent = r.error;
    closeModal(); toast("Ruoli salvati"); await refresh();
  };
}
function viewRuoli() {
  const ms = activeMembers(), io = S.data && S.data.me;
  const chip = m => `<span class="pchip${m.id === io ? " me" : ""}"><span class="av" style="background:${m.colore || "#5C6470"}">${esc(initials(m.nome))}</span>${esc(m.nome)}${m.id === io ? " (tu)" : ""}${carichediM(m).componente ? `<small>${esc(COMPONENTI[carichediM(m).componente])}</small>` : ""}</span>`;
  const chi = k => ms.filter(m => ruoliDi(m).includes(k));
  const vuoto = `<span class="muted">Non ancora assegnato</span>`;
  const blocco = (k, l, desc) => `<div class="card ro-card"><h2>${esc(l)}</h2>${desc ? `<p class="hint">${desc}</p>` : ""}<div class="pchips">${chi(k).map(chip).join("") || vuoto}</div></div>`;
  const cons = chi("consiglio"), byComp = Object.keys(COMPONENTI).map(c => [c, cons.filter(m => carichediM(m).componente === c)]).filter(([, l]) => l.length);
  const senza = cons.filter(m => !carichediM(m).componente);
  $("#view").innerHTML = `
    <div class="card ro-top"><h2>Presidenza</h2><div class="ro-pres">${CARICHE.map(([k, l]) => `<div><span class="ro-l">${esc(l)}</span><div class="pchips">${chi(k).map(chip).join("") || vuoto}</div></div>`).join("")}</div></div>
    <div class="ro-grid">
      ${blocco("giunta", "Giunta Esecutiva", "Prepara i lavori del Consiglio e propone il programma annuale. Con il Dirigente (che la presiede) e il DSGA.")}
      ${blocco("garanzia", "Organo di Garanzia", "Decide sui ricorsi contro le sanzioni disciplinari della scuola secondaria di primo grado.")}
      ${blocco("gli", "GLI · Gruppo di Lavoro per l’Inclusione", "Aiuta la scuola a preparare e attuare il Piano per l’inclusione.")}
    </div>
    <div class="card" style="margin-top:16px"><h2>Consiglio d’Istituto</h2>
      ${byComp.map(([c, l]) => `<div class="ro-comp"><span class="ro-l">${esc(COMPONENTI[c])}${l.length > 1 ? "" : ""}</span><div class="pchips">${l.map(chip).join("")}</div></div>`).join("")}
      ${senza.length ? `<div class="ro-comp"><span class="ro-l">Componente non indicata</span><div class="pchips">${senza.map(chip).join("")}</div></div>` : ""}
      ${cons.length ? "" : `<p class="muted" style="margin:0">Non ancora assegnato</p>`}
      <p class="hint" style="margin-top:10px">Compaiono solo le persone che usano l’app.${isAdmin() ? " I ruoli si assegnano da Impostazioni › Utenti › Ruoli." : ""}</p></div>`;
}

/* ---------- statistiche di uso (solo amministratore) ---------- */
const DEV = { mac: "Mac", iphone: "iPhone", android: "Android", computer: "PC", tablet: "Tablet", altro: "Altro" };
async function viewStatistiche() {
  $("#view").innerHTML = `<div class="card"><p class="muted">Caricamento delle statistiche…</p></div>`;
  const r = await api.admin_stats();
  if (S.view !== "statistiche") return;
  if (r.error) { $("#view").innerHTML = `<div class="card"><p class="err">${esc(r.error)}</p></div>`; return; }
  const ws = r.settimane || [], tot = r.membri || 0, cur = ws[ws.length - 1] || {}, last4 = ws.slice(-4);
  const avg = k => last4.length ? Math.round(last4.reduce((a, w) => a + (w[k] || 0), 0) / last4.length * 10) / 10 : 0;
  const sum = k => last4.reduce((a, w) => a + (w[k] || 0), 0);
  const pers4 = avg("persone"), ap4 = avg("aperture");
  const days = r.dal ? Math.max(1, Math.round((Date.now() - new Date(r.dal)) / 864e5)) : 0;
  // giudizio semplice: quante persone, in media, usano l'app ogni settimana
  const q = tot ? pers4 / tot : 0;
  const v = days < 14 ? ["wait", "Ancora presto per giudicare", `I conteggi partono da ${days ? days + " giorni" : "oggi"}: dai al gruppo almeno 3–4 settimane.`]
    : q >= .6 ? ["ok", "L'app è usata", `Nelle ultime 4 settimane l'hanno aperta in media ${pers4} persone su ${tot} a settimana: vale la pena continuare.`]
    : q >= .3 ? ["wait", "Uso a metà", `In media ${pers4} persone su ${tot} a settimana. Chiedi al gruppo cosa manca, o se preferisce WhatsApp.`]
    : ["bad", "L'app è poco usata", `In media solo ${pers4} persone su ${tot} a settimana: se continua così, forse non vale la pena tenerla.`];
  const maxP = Math.max(1, tot, ...ws.map(w => w.persone)), maxA = Math.max(1, ...ws.map(w => w.aperture));
  const wk = iso => { const d = new Date(iso + "T12:00:00"); return `${d.getDate()} ${MESI_BREVI[d.getMonth()]}`; };
  const d = r.dispositivi || {}, dTot = Object.values(d).reduce((a, b) => a + b, 0);
  const dev = Object.entries(d).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  $("#view").innerHTML = `
    <div class="admin-band"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></svg>
      <span>Totali del gruppo; per ogni persona solo in quanti giorni ha aperto l’app.</span></div>
    <div class="card verdict ${v[0]}"><h2>${v[1]}</h2><p class="hint">${v[2]}</p></div>
    <div class="kpis">
      <div class="card kpi"><span>Persone attive questa settimana</span><b>${cur.persone || 0}<small>/${tot}</small></b></div>
      <div class="card kpi"><span>Aperture questa settimana</span><b>${cur.aperture || 0}</b><small>media ${ap4} a settimana</small></div>
      <div class="card kpi"><span>Commenti · attività fatte</span><b>${sum("commenti")} · ${sum("fatte")}</b><small>ultime 4 settimane</small></div>
      <div class="card kpi"><span>Membri</span><b>${tot}</b><small>${r.invitati ? `+ ${r.invitati} ${r.invitati === 1 ? "invito" : "inviti"} in attesa` : "tutti attivi"}</small></div>
    </div>
    <div class="card"><h2>Persone attive per settimana</h2>
      <div class="wbars">${ws.map(w => `<div class="wb" title="${w.aperture} aperture, ${w.commenti} commenti"><i style="height:${Math.round(w.persone / maxP * 100)}%"></i><b>${w.persone}</b><span>${wk(w.settimana)}</span></div>`).join("")}</div></div>
    <div class="card" style="margin-top:16px"><h2>Aperture dell'app per settimana</h2>
      <div class="wbars">${ws.map(w => `<div class="wb"><i style="height:${Math.round(w.aperture / maxA * 100)}%;background:var(--coral)"></i><b>${w.aperture}</b><span>${wk(w.settimana)}</span></div>`).join("")}</div>
      <p class="hint" style="margin-top:10px">Si conta al massimo un'apertura all'ora per persona, così chi apre e chiude spesso non gonfia i numeri.</p></div>
    ${perUtente(r)}
    <div class="card" style="margin-top:16px"><h2>Da dove la usano (ultime 4 settimane)</h2>
      ${dTot ? `<div class="devs">${dev.map(([k, n]) => `<div class="dv"><span>${DEV[k] || k}</span><span class="dbar"><i style="width:${Math.round(n / dTot * 100)}%"></i></span><b>${Math.round(n / dTot * 100)}%</b></div>`).join("")}</div>` : `<p class="muted">Ancora nessun dato.</p>`}</div>`;
}

// giorni di utilizzo per persona, ultimi 30 giorni (si contano da quando c'è l'aggiornamento 23 del database)
function perUtente(r) {
  if (!Array.isArray(r.per_utente)) return `<div class="card" style="margin-top:16px"><h2>Utilizzo per utente</h2><p class="hint">Per vederlo va aggiornato il database: esegui <b>supabase_aggiornamento_23.sql</b> nel SQL Editor di Supabase.</p></div>`;
  const xs = r.per_utente.slice().sort((a, b) => (b.giorni - a.giorni) || String(a.nome).localeCompare(b.nome));
  const da = r.giorni_dal ? Math.min(30, Math.max(1, Math.round((Date.now() - new Date(r.giorni_dal + "T00:00:00")) / 864e5) + 1)) : 0;
  // media settimanale sui giorni davvero contati (all'inizio meno di 30), al massimo 7
  const media = g => (Math.min(7, g / Math.max(1, da || 30) * 7)).toFixed(1).replace(".", ",").replace(",0", "");
  return `<div class="card" style="margin-top:16px"><h2>Utilizzo per utente</h2>
    <p class="hint" style="margin-top:-4px">In quanti giorni ognuno ha aperto l’app negli ultimi 30, e in media quanti giorni a settimana.${da && da < 30 ? ` I conteggi partono dal ${esc(shortDate(r.giorni_dal))}: per ora i giorni possibili sono ${da}.` : !da ? " I conteggi partono da oggi." : ""}</p>
    <div class="devs uso-u">${xs.map(u => `<div class="dv"><span>${esc(u.nome)}</span><span class="dbar"><i style="width:${Math.round(u.giorni / Math.max(1, da || 30) * 100)}%"></i></span><b>${u.giorni ? u.giorni + (u.giorni === 1 ? " giorno" : " giorni") : "nessuno"}${u.giorni ? `<small>${media(u.giorni)} a settimana</small>` : ""}</b></div>`).join("")}</div>
    ${xs.length ? `<p class="hint" style="margin-top:12px">Media del gruppo: <b>${media(xs.reduce((n, u) => n + u.giorni, 0) / xs.length)} giorni a settimana</b> a persona.</p>` : ""}</div>`;
}

/* ---------- aggiornamento del programma: barra di avanzamento e conto alla rovescia al riavvio ---------- */
async function updateProgram() {
  const ub = $("#upd-go"), us = $("#upd-st");
  const pick = await api.update_pick().catch(e => ({ error: String(e && e.message || e) })); if (!pick) return;
  if (pick.error) return toast(pick.error);
  const warn = pick.older ? " <b>È più vecchia di quella che hai.</b>" : pick.same ? " È la stessa che hai già." : "";
  modal(`<h2>Aggiorna programma</h2><p>Zip scelto: versione <b>${esc(pick.version || "senza numero")}</b> (adesso hai la ${esc(pick.current || "?")}).${warn}</p>
    <p class="hint">Il programma prova la versione nuova prima di installarla, poi si chiude e si riapre da solo. Le modifiche non ancora inviate partono prima della chiusura.</p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="up-no">Annulla</button><button class="btn primary">Aggiorna</button></div>`);
  $("#up-no").onclick = closeModal;
  $("#mform").onsubmit = async e => { e.preventDefault();
    ub.disabled = true;
    // barra di avanzamento: l'aggiornamento gira in sottofondo, qui si chiede a che punto è
    modal(`<h2>Aggiornamento in corso</h2><div class="upd-bar"><i id="upb" style="width:2%"></i></div>
      <p class="upd-pct"><b id="upp">0%</b> <span class="muted" id="upt">Preparo l'aggiornamento…</span></p>
      <p class="hint">Non chiudere il programma. Se ci sono librerie nuove da scaricare può volerci qualche minuto.</p>`);
    const st = await api.update_start(pick.path).catch(e => ({ error: String(e && e.message || e) }));
    let r = st;
    if (!st.error) r = await new Promise(done => { const tick = async () => {
      const p = await api.update_progress().catch(() => null);
      if (p && $("#upb")) { $("#upb").style.width = Math.max(2, p.pct) + "%"; $("#upp").textContent = p.pct + "%"; $("#upt").textContent = p.text || ""; }
      if (p && !p.running && p.result) return done(p.result);
      setTimeout(tick, 400); }; tick(); });
    closeModal();
    if (r.error) { ub.disabled = false; us.textContent = ""; modal(`<h2>Aggiornamento non riuscito</h2><p>${esc(r.error)}</p><div class="actions"><div class="grow"></div><button type="button" class="btn primary" id="ue-ok">Ok</button></div>`); $("#ue-ok").onclick = closeModal; return; }
    // conto alla rovescia prima del riavvio (con l'eventuale avviso sulle librerie ben visibile)
    let n = r.warning ? 10 : 5; const tot = n;
    modal(`<h2>Aggiornamento installato</h2><p>Versione <b>${esc(r.version)}</b>.${r.warning ? `</p><p class="notice wait">${esc(r.warning)}` : ""}</p>
      <div class="upd-bar"><i id="upb" style="width:0%"></i></div><p class="upd-pct"><b id="upn">${n}</b> <span class="muted">secondi al riavvio. Il programma si chiude e si riapre da solo (ci vogliono ancora una decina di secondi).</span></p>
      <div class="actions"><div class="grow"></div><button type="button" class="btn primary" id="upnow">Riavvia adesso</button></div>`);
    let done = false; const go = () => { if (done) return; done = true; us.textContent = `Installata la versione ${r.version}. Riavvio…`; api.update_restart(); };
    $("#upnow").onclick = go;
    const tk = setInterval(() => { n--; if ($("#upn")) { $("#upn").textContent = Math.max(0, n); $("#upb").style.width = ((tot - n) / tot * 100) + "%"; }
      if (n <= 0) { clearInterval(tk); go(); } }, 1000);
  };
}

function helpHtml(st) {
  return `<h2>Aiuto: collegare Supabase la prima volta</h2>
    <p class="hint">Serve una volta sola, all'amministratore. Collegato a: <b>${esc(st.supabase_url || "nessun progetto")}</b>.</p>
    <ol class="help-body">
      <li>Su <b>supabase.com</b> crea un progetto nuovo (separato da Finanze di Famiglia), in una regione europea.</li>
      <li>Apri <b>SQL Editor</b>, incolla il contenuto di <b>supabase.sql</b> (nella cartella del programma), scrivi il tuo nome utente al posto di nome.cognome e premi <b>Run</b>. Se avevi già eseguito una versione precedente, esegui solo gli aggiornamenti che mancano (supabase_aggiornamento_1, 2, 3…).</li>
      <li>In <b>Authentication › Sign In / Providers › Email</b> spegni <b>«Confirm email»</b>: le email non servono, i codici li crei tu dal pannello Utenti.</li>
      <li>Al primo avvio del programma incolla l'indirizzo del progetto e la chiave <b>publishable</b> (o la vecchia «anon public»), da <b>Project Settings › API Keys</b>.</li>
      <li>Il tuo primo accesso: nel SQL Editor esegui <code>select public.codice_admin_iniziale();</code> e copia il codice che compare, poi nell'app scegli <b>Primo accesso</b>. Gli altri li crei da Impostazioni › Utenti con nome e cognome.</li>
    </ol>`;
}

/* ==========================================================================
   Utenti (solo amministratore)
   ========================================================================== */
async function viewUtenti() {
  $("#view").innerHTML = `<div class="card"><p class="muted">Caricamento degli utenti…</p></div>`;
  const [r, rc] = await Promise.all([api.admin_users(), api.consiglio()]);
  if (S.view !== "utenti") return;
  const cons = (rc && rc.consiglio) || [];
  if (r.error) { $("#view").innerHTML = `<div class="card"><p class="err">${esc(r.error)}</p></div>`; return; }
  const ms = r.members, nA = ms.filter(m => m.stato === "attivo").length, nI = ms.filter(m => m.stato === "invitato").length, nC = ms.filter(m => m.stato === "chiuso").length;
  const badge = m => m.ruolo === "admin" ? `<span class="badge" style="background:var(--move-bg);color:var(--move)">Amministratore</span>`
    : m.stato === "attivo" ? `<span class="badge ok">Attivo</span>` : m.stato === "invitato" ? `<span class="badge wait">Invito in attesa</span>` : `<span class="badge muted">Profilo chiuso</span>`;
  $("#view").innerHTML = `
    <div class="admin-band"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></svg>
      <span>Pannello amministratore: visibile solo al tuo account. ${nA} attivi · ${nI} inviti in attesa · ${nC} chiusi.<br>
        <b>${ms.filter(m => m.ruolo === "admin" && m.stato !== "chiuso").length === 1 ? "Amministratore" : "Amministratori"}:</b> ${ms.filter(m => m.ruolo === "admin" && m.stato !== "chiuso").map(m => esc(m.nome) + (m.io ? " (tu)" : "")).join(", ") || "nessuno"}</span></div>
    <p class="pw-note"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
      <span>Le password non sono visibili a nessuno, nemmeno da qui. Puoi solo creare un codice da mandare alla persona (per esempio su WhatsApp): è sempre lei a scegliere la propria password.</span></p>
    ${consiglieriHtml(cons, ms)}
    <div class="card" style="margin-top:16px"><h2>Invita un’altra persona</h2>
      <p class="hint">Per chi lavora con il gruppo ma non è nel Consiglio. Scrivi nome e cognome: il programma crea il nome utente e il codice di attivazione, con un messaggio pronto da mandare su WhatsApp.</p>
      <div class="row3" style="align-items:end"><label class="f"><span>Nome</span><input type="text" id="i-nome" maxlength="40" placeholder="es. Giulia"></label>
        <label class="f"><span>Cognome</span><input type="text" id="i-cogn" maxlength="40" placeholder="es. Bianchi"></label>
        <div class="f"><span>&nbsp;</span><button class="btn primary" id="i-go">Crea utente</button></div></div>
      <p class="hint" id="i-prev"></p><p class="err" id="i-err"></p>
      <details style="margin-top:6px"><summary class="muted" style="cursor:pointer;font-size:13px">Link dell'app nei messaggi</summary>
        <div class="row2" style="margin-top:10px;align-items:end"><label class="f"><span>Link (di base l'app per telefono, tablet e PC)</span><input type="text" id="i-link" placeholder="https://…" value="${esc(r.app_link || "")}"></label>
          <div class="f"><span>&nbsp;</span><button class="btn" id="i-link-save">Salva link</button></div></div></details></div>
    <div class="card" style="margin-top:16px"><h2>Utenti</h2><div style="overflow-x:auto"><table class="users">
      <thead><tr><th>Utente</th><th>Stanze</th><th>Stato</th><th style="text-align:right">Azioni</th></tr></thead>
      <tbody>${ms.map(m => `<tr class="${m.stato === "chiuso" ? "closed" : ""}">
        <td><div class="u"><span class="av lg" style="background:${m.colore || "#5C6470"}">${esc(initials(m.nome))}</span><div><b>${esc(m.nome)}</b>${m.io ? " (tu)" : ""}<small>${esc(m.utente)}</small>${ruoliChips(memberById(m.id) || m, true)}</div></div></td>
        <td class="muted">${esc(m.stanze.join(", "))}</td><td>${badge(m)}</td>
        <td><div class="acts">
          ${m.stato !== "chiuso" && !m.io ? `<button class="btn primary cred-btn" data-cred="${m.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/></svg>Invia credenziali</button>` : ""}
          ${m.stato !== "chiuso" ? `<button class="btn" data-roles="${m.id}">Ruoli</button>` : ""}
          <button class="btn link" data-det="${m.id}">Dettagli</button>
          ${m.io ? "" : m.stato === "chiuso" ? `<button class="btn" data-reopen="${m.id}">Riapri</button>` : `<button class="btn danger" data-close="${m.id}">Chiudi profilo</button>`}
        </div></td></tr>`).join("")}</tbody></table></div></div>`;
  const byId = id => ms.find(m => m.id === id);
  const slug = t => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’`]/g, "").replace(/[^a-z]+/g, ".").replace(/^\.+|\.+$/g, "");
  const prev = () => { const n = slug($("#i-nome").value), c = slug($("#i-cogn").value); $("#i-prev").innerHTML = n && c ? `Nome utente: <b>${esc(n + "." + c)}</b> (se esiste già, si aggiunge un numero)` : ""; };
  $("#i-nome").oninput = prev; $("#i-cogn").oninput = prev;
  $("#i-link-save").onclick = async () => { const res = await api.set_app_link($("#i-link").value); toast(res.error || "Link salvato: comparirà nei prossimi messaggi"); };
  $("#i-go").onclick = async () => { const b = $("#i-go"); b.disabled = true;
    const res = await api.admin_invite($("#i-nome").value, $("#i-cogn").value); b.disabled = false;
    if (res.error) return $("#i-err").textContent = res.error;
    toast("Invitato"); await refresh(); if (S.view === "utenti") await viewUtenti(); if (res.code) openCode(res); else if (res.error) toast(res.error); };
  $$("[data-cred]").forEach(b => b.onclick = () => openCredenziali(byId(b.dataset.cred), r.app_link));
  $$("[data-code]").forEach(b => b.onclick = async () => { const m = byId(b.dataset.code);
    if (!confirm(m.stato === "attivo" ? `Creare per ${m.nome} un codice per scegliere una nuova password? La password attuale resta valida finché non la cambia.` : `Creare un nuovo codice di attivazione per ${m.nome}? Quello di prima smette di valere.`)) return;
    const res = await api.admin_code(m.id); if (res.error) return toast(res.error); openCode(res); });
  $$("[data-reopen]").forEach(b => b.onclick = async () => { const res = await api.admin_reopen(b.dataset.reopen); toast(res.error || "Profilo riaperto"); await refresh(); });
  $$("[data-close]").forEach(b => b.onclick = () => openCloseMember(byId(b.dataset.close), ms));
  $$("[data-det]").forEach(b => b.onclick = () => openMemberDetail(byId(b.dataset.det)));
  $$("[data-roles]").forEach(b => b.onclick = () => openRuoli(memberById(b.dataset.roles) || byId(b.dataset.roles)));
  $$("[data-cacc]").forEach(b => b.onclick = () => creaAccountConsigliere(cons.find(x => x.id === b.dataset.cacc), ms, cons));
  $$("[data-ccred]").forEach(b => b.onclick = () => openCredenziali(byId(b.dataset.ccred), r.app_link));
  $$("[data-cdim]").forEach(b => b.onclick = () => dimissioniConsigliere(cons.find(x => x.id === b.dataset.cdim), ms, cons));
}

/* ---------- Utenti: i consiglieri (dalla composizione del Consiglio) ---------- */
const nomeNorm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]+/g, " ").trim();
function consiglieriHtml(cons, ms) {
  cons = cons.filter(c => c.componente === "genitore");   // gli account si creano solo per i genitori
  const byId = id => ms.find(m => m.id === id);
  const stato = c => { const m = c.membro_id && byId(c.membro_id);
    if (!m) return `<span class="badge muted">Senza account</span>`;
    if (m.ruolo === "admin") return `<span class="badge" style="background:var(--move-bg);color:var(--move)">Amministratore</span>${m.stato === "attivo" ? "" : m.stato === "invitato" ? `<span class="badge wait">Invito in attesa</span>` : `<span class="badge muted">Account chiuso</span>`}`;
    return m.stato === "attivo" ? `<span class="badge ok">Account attivo</span>` : m.stato === "invitato" ? `<span class="badge wait">Invito in attesa</span>` : `<span class="badge muted">Account chiuso</span>`; };
  const senza = cons.filter(c => !c.membro_id || !byId(c.membro_id)).length;
  return `<div class="card cons-card"><h2>Consiglieri genitori <small class="muted">· ${cons.length}</small></h2>
    <p class="hint">I genitori eletti nel Consiglio, da Info CdI › Consiglio. Da qui crei il loro account${senza ? ` (ne mancano <b>${senza}</b>)` : ""}, mandi le credenziali e gestisci le dimissioni.</p>
    ${cons.length ? [["genitore", ""]].map(([k]) => { const g = cons; return g.length ? `<div class="cons-g">${g.map(c => { const m = c.membro_id && byId(c.membro_id);
      return `<div class="cons-r"><div class="cons-n"><b>${esc(c.nome)}</b>${m ? `<small>${esc(m.utente)}</small>` : c.note ? `<small>${esc(c.note)}</small>` : ""}</div>${stato(c)}
        <div class="acts">${!m ? `<button type="button" class="btn primary" data-cacc="${c.id}">Crea account</button>` : m.stato !== "chiuso" && !m.io ? `<button type="button" class="btn" data-ccred="${m.id}">Invia credenziali</button>` : ""}
          ${c.componente !== "dirigente" ? `<button type="button" class="btn link danger" data-cdim="${c.id}">Dimissioni…</button>` : ""}</div></div>`; }).join("")}</div>` : ""; }).join("")
      : `<p class="muted">Nessun genitore nella composizione del Consiglio: inseriscili in Info CdI › Consiglio.</p>`}</div>`;
}
function datiConsigliere(c, extra) {   // i campi che consiglio_save vuole, con le modifiche in «extra»
  let car = {}; try { car = typeof c.cariche === "string" ? JSON.parse(c.cariche || "{}") : (c.cariche || {}); } catch (e) { }
  return Object.assign({ nome: c.nome, componente: c.componente, ordine: c.ordine, cariche: car, membro_id: c.membro_id, note: c.note }, extra || {});
}
function creaAccountConsigliere(c, ms, cons) {
  if (!c) return;
  const parti = String(c.nome).trim().split(/\s+/), nome = parti.shift() || "", cognome = parti.join(" ");
  const legati = new Set(cons.map(x => x.membro_id).filter(Boolean));
  const simile = ms.find(m => m.stato !== "chiuso" && !legati.has(m.id) && nomeNorm(m.nome) === nomeNorm(c.nome));
  modal(`<h2>Account per ${esc(c.nome)}</h2>
    ${simile ? `<p class="cv-dup">C’è già un account con questo nome: <b>${esc(simile.nome)}</b> (${esc(simile.utente)}). Se è la stessa persona, collegalo invece di crearne uno nuovo.</p>` : ""}
    <p class="hint">Controlla nome e cognome: diventano il nome utente (nome.cognome). Poi l’app prepara il messaggio con il codice di attivazione da mandare su WhatsApp.</p>
    <div class="row2"><label class="f"><span>Nome</span><input type="text" id="ca-n" maxlength="40" value="${esc(nome)}"></label>
      <label class="f"><span>Cognome</span><input type="text" id="ca-c" maxlength="40" value="${esc(cognome)}"></label></div>
    <p class="err" id="ca-err"></p>
    <div class="actions"><button type="button" class="btn" id="ca-no">Annulla</button><div class="grow"></div>
      ${simile ? `<button type="button" class="btn" id="ca-link">Collega a ${esc(simile.nome.split(" ")[0])}</button>` : ""}<button class="btn primary">Crea account</button></div>`);
  $("#mform").style.width = "560px";
  $("#ca-no").onclick = closeModal;
  if ($("#ca-link")) $("#ca-link").onclick = async () => { const x = await api.consiglio_save(c.id, datiConsigliere(c, { membro_id: simile.id }));
    if (x.error) return $("#ca-err").textContent = x.error; closeModal(); toast(`${c.nome} collegato all’account ${simile.utente}`); CONS = null; viewUtenti(); };
  $("#mform").onsubmit = async e => { e.preventDefault();
    const b = $("#mform button.primary"); b.disabled = true;
    const res = await api.admin_invite($("#ca-n").value, $("#ca-c").value);
    if (res.error) { b.disabled = false; return $("#ca-err").textContent = res.error; }
    const x = await api.consiglio_save(c.id, datiConsigliere(c, { membro_id: res.id }));
    if (x.error) toast("Account creato, ma non collegato al Consiglio: " + x.error);
    CONS = null; await refresh(); await viewUtenti(); openCode(res); };
}
function dimissioniConsigliere(c, ms, cons) {
  if (!c) return;
  const m = c.membro_id && ms.find(x => x.id === c.membro_id), attivo = m && m.stato !== "chiuso" && !m.io;
  const car = Object.keys(datiConsigliere(c).cariche || {}).map(k => (CARICHE_CDI.find(x => x[0] === k) || [k, k])[1]);
  const altri = ms.filter(x => x.stato === "attivo" && (!m || x.id !== m.id));
  modal(`<h2>Dimissioni di ${esc(c.nome)}</h2>
    <p class="hint">Le dimissioni valgono quando il Consiglio le accetta con una delibera (Regolamento, art. 10). Registrale qui dopo la seduta.</p>
    <div class="cred-opts">
      <label class="cred-opt"><input type="radio" name="dm" value="sub" checked><span><b>Subentro</b><small>Al suo posto entra il primo dei non eletti della stessa lista.</small></span></label>
      <label class="cred-opt"><input type="radio" name="dm" value="del"><span><b>Eliminazione</b><small>Esce dal Consiglio senza sostituto (per esempio lista esaurita, in attesa di elezioni suppletive).</small></span></label></div>
    <div id="dm-sub"><div class="row2"><label class="f"><span>Chi subentra (nome e cognome)</span><input type="text" id="dm-n" maxlength="120" placeholder="es. Maria Rossi"></label>
      <label class="f"><span>Dal</span><input type="date" id="dm-d" value="${today()}"></label></div></div>
    ${car.length ? `<p class="cv-dup">${esc(c.nome)} aveva queste cariche: <b>${esc(car.join(", "))}</b>. Non passano a chi subentra: vanno rielette e poi aggiornate in Info CdI › Consiglio.</p>` : ""}
    ${attivo ? `<div class="ad-sec">Account di ${esc(c.nome)}</div>
      <label class="vb-chip" style="margin-bottom:8px"><input type="checkbox" id="dm-close" checked><span>Chiudi il suo account (perde l’accesso; lo storico resta)</span></label>
      <label class="f" id="dm-to-f"><span>Le sue cose aperte passano a</span><select id="dm-to"><option value="">Nessuno (restano senza responsabile)</option>${altri.map(x => `<option value="${x.id}">${esc(x.nome)}</option>`).join("")}</select></label>` : ""}
    <p class="err" id="dm-err"></p>
    <div class="actions"><button type="button" class="btn" id="dm-no">Annulla</button><div class="grow"></div><button class="btn danger" id="dm-go">Registra le dimissioni</button></div>`);
  $("#mform").style.width = "600px";
  const tipo = () => ($("input[name=dm]:checked") || {}).value;
  $$("input[name=dm]").forEach(x => x.onchange = () => { $("#dm-sub").hidden = tipo() !== "sub"; });
  if ($("#dm-close")) $("#dm-close").onchange = () => { $("#dm-to-f").hidden = !$("#dm-close").checked; };
  $("#dm-no").onclick = closeModal;
  $("#mform").onsubmit = async e => { e.preventDefault();
    const sub = tipo() === "sub", nuovo = $("#dm-n").value.trim(), dal = $("#dm-d").value;
    if (sub && !nuovo) return $("#dm-err").textContent = "Scrivi chi subentra";
    const dataIt = dal ? dal.split("-").reverse().join("/") : "";
    if (!confirm(sub ? `Al posto di ${c.nome} entra ${nuovo}${dataIt ? " dal " + dataIt : ""}. Confermi?` : `${c.nome} esce dal Consiglio, senza sostituto. Confermi?`)) return;
    const x = sub ? await api.consiglio_save(c.id, datiConsigliere(c, { nome: nuovo, cariche: {}, membro_id: null, note: `Subentra a ${c.nome}${dataIt ? " dal " + dataIt : ""}` }))
      : await api.consiglio_delete(c.id);
    if (x.error) return $("#dm-err").textContent = x.error;
    if (attivo && $("#dm-close").checked) { const y = await api.admin_close(m.id, $("#dm-to").value || null); if (y.error) toast("Dimissioni registrate, ma l’account non si è chiuso: " + y.error); }
    closeModal(); CONS = null; await refresh(); await viewUtenti();
    if (sub) { toast(`${nuovo} è nel Consiglio al posto di ${c.nome}`);
      const rc = await api.consiglio(), nc = ((rc && rc.consiglio) || []).find(r => r.id === c.id);
      if (nc && confirm(`Vuoi creare subito l’account per ${nuovo}?`)) { const ru = await api.admin_users(); creaAccountConsigliere(nc, ru.members || [], rc.consiglio); } }
    else toast(`${c.nome} è uscito dal Consiglio`); };
}

// «Invia credenziali» dalla riga dell'utente: nome utente + link dell'app, e il codice quando serve.
// La password non c'è mai: la sceglie la persona e nessuno la vede.
function openCredenziali(m, link) {
  const nome1 = m.nome.split(" ")[0], inv = m.stato === "invitato";
  modal(`<h2>Invia credenziali · ${esc(m.nome)}</h2>
    <p class="hint" style="margin-top:-4px">La password non si può inviare: la sceglie ${esc(nome1)} e non la vede nessuno, nemmeno tu.</p>
    <div class="cred-opts">
      ${inv ? `<label class="cred-opt"><input type="radio" name="cr" value="att" checked><span><b>Nome utente e nuovo codice di attivazione</b><small>Per il primo accesso. Il codice inviato prima smette di valere.</small></span></label>`
        : `<label class="cred-opt"><input type="radio" name="cr" value="pro" checked><span><b>Nome utente e link dell’app</b><small>Promemoria per entrare: la password resta quella che ha scelto.</small></span></label>
           <label class="cred-opt"><input type="radio" name="cr" value="pw"><span><b>Nome utente e codice per una nuova password</b><small>Se l’ha dimenticata. La password attuale vale finché non la cambia.</small></span></label>`}
    </div>
    <p class="err" id="cr-err"></p>
    <div class="actions"><button type="button" class="btn" id="cr-no">Annulla</button><div class="grow"></div><button type="button" class="btn primary" id="cr-go">Prepara il messaggio</button></div>`);
  $("#mform").style.width = "560px";
  $("#cr-no").onclick = closeModal;
  $("#cr-go").onclick = async () => {
    const k = ($("input[name=cr]:checked") || {}).value;
    if (k === "pro") {
      const l = link || (S.status && S.status.app_link) || "";
      return openCode({ kind: "promemoria", nome: m.nome, utente: m.utente,
        text: `Ciao ${nome1}, ecco i tuoi dati per entrare nell’app del Consiglio d’Istituto.\n\n${l ? `Link: ${l}\n` : ""}Nome utente: ${m.utente}\n\nLa password è quella che hai scelto tu. Se non la ricordi, scrivimi e ti mando un codice per crearne una nuova.` });
    }
    $("#cr-go").disabled = true;
    const res = await api.admin_code(m.id); $("#cr-go").disabled = false;
    if (res.error) return $("#cr-err").textContent = res.error;
    openCode(res);
  };
}
async function inviaWhatsApp(testo) {
  // telefono: il foglio di condivisione porta dritto alla chat della persona; Mac e PC: si apre WhatsApp con il testo pronto
  if (TEL && navigator.share) { try { await navigator.share({ text: testo }); return { ok: true }; } catch (e) { if (e && e.name === "AbortError") return { annullato: true }; } }
  return api.open_whatsapp(testo);
}

function openCode(res) {
  const inv = res.kind === "invito";
  const pro = res.kind === "promemoria";
  modal(`<h2>${inv ? "Credenziali di primo accesso" : pro ? "Promemoria per entrare" : "Codice per una nuova password"} · ${esc(res.nome)}</h2>
    <div class="ad-meta"><div><span>Nome utente</span><b style="font-size:17px">${esc(res.utente)}</b></div>
      ${res.code ? `<div><span>${inv ? "Codice di attivazione" : "Codice"}</span><b style="font-size:17px;letter-spacing:.08em">${esc(res.code)}</b></div>` : ""}</div>
    <label class="f"><span>Messaggio da mandare a ${esc(res.nome.split(" ")[0])}</span><textarea id="im-t" rows="11" style="width:100%">${esc(res.text)}</textarea></label>
    <p class="hint">Puoi ritoccare il testo prima di inviarlo.${pro ? "" : " Il codice vale 7 giorni e si usa una volta; lo vedi solo adesso (se si perde, se ne crea uno nuovo)."}</p>
    <div class="actions"><button type="button" class="btn" id="im-no">Chiudi</button><div class="grow"></div>
      <button type="button" class="btn" id="im-copy">Copia</button><button type="button" class="btn primary" id="im-wa">Invia su WhatsApp</button></div>`);
  $("#mform").style.width = "600px";
  $("#im-no").onclick = closeModal;
  $("#im-copy").onclick = async () => { try { await navigator.clipboard.writeText($("#im-t").value); } catch (e) { $("#im-t").select(); document.execCommand("copy"); } toast("Messaggio copiato"); };
  $("#im-wa").onclick = async () => { const r = await inviaWhatsApp($("#im-t").value); if (r.annullato) return; toast(r.error || (TEL ? "Scegli WhatsApp e la persona, poi invia" : "Si apre WhatsApp: scegli la persona e invia")); };
}

function openCloseMember(m, ms) {
  const others = ms.filter(x => x.stato === "attivo" && x.id !== m.id);
  modal(`<h2>Chiudi il profilo di ${esc(m.nome)}</h2>
    <ul class="help-body"><li>Perde subito l'accesso ai dati, su tutti i dispositivi.</li>
      <li>${m.aperte ? `Le sue <b>${m.aperte}</b> cose aperte (attività e follow-up) passano a chi scegli qui sotto.` : "Non ha attività aperte."}</li>
      <li>Commenti e lavoro svolto restano nello storico.</li><li>Puoi riaprire il profilo in seguito.</li></ul>
    ${m.aperte ? `<label class="f"><span>Riassegna le sue cose a</span><select id="cl-to"><option value="">Nessuno (restano senza responsabile)</option>${others.map(x => `<option value="${x.id}">${esc(x.nome)}</option>`).join("")}</select></label>` : ""}
    <p class="err" id="cl-err"></p>
    <div class="actions"><div class="grow"></div><button type="button" class="btn" id="cl-no">Annulla</button><button class="btn danger">Chiudi il profilo</button></div>`);
  $("#cl-no").onclick = closeModal;
  $("#mform").onsubmit = async e => { e.preventDefault();
    const res = await api.admin_close(m.id, $("#cl-to") ? $("#cl-to").value : null);
    if (res.error) return $("#cl-err").textContent = res.error;
    closeModal(); toast(`Profilo di ${m.nome} chiuso`); await refresh(); };
}

function openMemberDetail(m) {
  modal(`<h2>${esc(m.nome)}</h2><p class="hint">Nome utente <b>${esc(m.utente)}</b> · invitato il ${new Date(m.invitato_il).toLocaleDateString("it-IT")}</p>
    <div class="row2"><label class="f"><span>Nome</span><input type="text" id="md-n" value="${esc(m.nome)}" maxlength="60"></label>
      <div class="f"><span>&nbsp;</span><button type="button" class="btn" id="md-save">Rinomina</button></div></div>
    <div class="ad-sec">Stanze</div><p style="margin:0">${esc(m.stanze.join(", "))}</p>
    <div class="ad-sec">Registro</div>
    ${m.registro.length ? `<ul class="reglog">${m.registro.map(x => `<li>${new Date(x.creato_il).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${esc(x.azione)}${x.fatto_da ? " (" + esc(x.fatto_da) + ")" : ""}</li>`).join("")}</ul>` : `<p class="hint">Nessuna azione registrata.</p>`}
    <div class="actions"><div class="grow"></div><button type="button" class="btn primary" id="md-ok">Chiudi</button></div>`);
  $("#md-ok").onclick = closeModal;
  $("#md-save").onclick = async () => { const r = await api.admin_rename(m.id, $("#md-n").value); if (r.error) return toast(r.error); closeModal(); toast("Nome aggiornato"); await refresh(); };
}

function pageEnter() {   // piccola dissolvenza quando si cambia pagina
  const v = $("#view"); if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter");
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n" && S.data && !$("#overlay") && openRooms().length) { e.preventDefault(); openActivityForm(null, {}); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "r" && S.data) { e.preventDefault(); syncNow(); }
});

/* ==========================================================================
   Avvio
   ========================================================================== */
let polling = false, welcomed = false;
/* Versione nuova uscita mentre l'app è aperta (web): un avviso per ricaricare.
   La versione caricata la scrive carica.js; quella attuale è nei «rilasci» (o, nella prova, in config.js). */
let VER_AVVISATA = "";
async function controllaVersione() {
  if (!S.status || !S.status.web || !window.CDI_VER || document.visibilityState !== "visible") return;
  let ultima = "";
  try {
    if (PROVA) ultima = (/version:\s*"([^"]+)"/.exec(await (await fetch("config.js", { cache: "no-store" })).text()) || [])[1] || "";
    else { const C = window.CONFIG, r = await fetch(C.supabaseUrl + "/rest/v1/rilasci?select=versione&order=id.desc&limit=1", { headers: { apikey: C.supabaseKey }, cache: "no-store" });
      const j = r.ok ? await r.json() : []; ultima = (j[0] && j[0].versione) || ""; }
  } catch (e) { return; }
  if (!/^\d{4}\.\d{2}\.\d{2}-\d{4}$/.test(ultima) || ultima === window.CDI_VER || ultima === VER_AVVISATA || $("#upd-banner")) return;
  const b = document.createElement("div"); b.id = "upd-banner"; b.setAttribute("role", "status");
  b.innerHTML = `<span class="ub-ico" aria-hidden="true">↻</span><span class="ub-t"><b>C’è una versione nuova dell’app</b><small>Aggiorna per vedere le novità: ci vuole un attimo.</small></span>
    <button type="button" class="btn primary" id="ub-go">Aggiorna</button><button type="button" class="ub-x" id="ub-x" aria-label="Più tardi">×</button>`;
  document.body.appendChild(b);
  $("#ub-go").onclick = () => { try { localStorage.setItem("cdi-ver", ultima); } catch (e) { } location.reload(); };
  $("#ub-x").onclick = () => { VER_AVVISATA = ultima; b.remove(); };
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(controllaVersione, 1500); });
setInterval(controllaVersione, 5 * 60 * 1000);
function renderSoloAdmin() {   // la versione di prova non è per gli altri utenti
  $("#app").innerHTML = `<div class="login-wrap"><div class="card login-card">
    <h1>Versione di prova</h1>
    <p class="muted">Questa copia dell’app serve all’amministratore per provare le novità prima di darle a tutti. Usa l’app di sempre: lì trovi tutto.</p>
    <div class="actions" style="margin-top:14px"><button type="button" class="btn" id="sa-out">Esci</button><div class="grow"></div><a class="btn primary" href="../">Apri l’app</a></div></div></div>`;
  $("#sa-out").onclick = async () => { await api.logout(true); location.href = "../"; };
}
async function enterApp() {
  if (PROVA && !isAdmin()) return renderSoloAdmin();
  renderShell(); await refresh(); statoRilascio(); assesta(); misuraVuoto(); setTimeout(misuraVuoto, 1000);
  setTimeout(controllaVersione, 4000);
  if (!welcomed) { welcomed = true; setTimeout(welcome, 400); }
  if (polling) return; polling = true;
  // aggiorna periodicamente lo stato e i dati arrivati dagli altri dispositivi
  let lastSync = S.status.last_sync;
  setInterval(async () => {
    if (!S.data || $("#overlay")) return;
    const st = await api.status();
    if (!st.logged_in || st.bio_locked) return refresh();
    S.status = st; renderStatus();
    if (st.last_sync !== lastSync) {
      lastSync = st.last_sync;
      const active = document.activeElement;
      if (!active || !["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) refresh();
    }
  }, 5000);
}
let started = false;
async function start() {
  if (started) return; started = true;
  api = bridge();
  S.status = await api.status();
  applyTheme();
  if (!S.status.configured) return renderSetup();
  if (S.status.bio_locked) return renderLock();
  if (!S.status.logged_in) return renderLogin(S.status.closed ? "Il tuo profilo è stato chiuso dall'amministratore." : "", S.status.utente);
  await enterApp();
}

window.addEventListener("pywebviewready", start);
if (location.protocol.startsWith("http")) setTimeout(() => { if (!window.pywebview) start(); }, 300);
