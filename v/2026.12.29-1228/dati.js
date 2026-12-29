/* ==========================================================================
   Consiglio d'Istituto — web app (iPhone, Android, tablet, PC)
   Motore dati: stesse funzioni e stesse regole del programma per Mac (api.py, sync.py),
   così l'interfaccia (app.js) è la stessa.
     * i dati restano nel telefono e si usano anche offline
     * ogni modifica alza version e updated_at e va in coda per l'invio
     * vince la modifica più recente; si scarica solo ciò che le regole di Supabase lasciano vedere
     * le operazioni dell'amministratore sono funzioni del database (uguali al Mac)
   ========================================================================== */
"use strict";

(function () {
  const USER_DOMAIN = "utenti.cdi-app.it";
  const STORE_KEY = "cdi-web-v1" + ((window.CONFIG && window.CONFIG.canale) ? "-" + window.CONFIG.canale : "");   // la versione di prova tiene i suoi dati locali
  const SYNC_COLS = ["version", "updated_at", "updated_by", "deleted_at"];
  const TABLES = {
    stanze: ["id", "nome", "colore", "descrizione", "generale", "archiviata", "ordine", ...SYNC_COLS],
    stanza_membri: ["id", "stanza_id", "membro_id", ...SYNC_COLS],
    attivita: ["id", "stanza_id", "tipo", "titolo", "descrizione", "giorno", "ora", "stato", "assegnata_a", "creata_da", "completata_il", "odg", ...SYNC_COLS],
    followup: ["id", "attivita_id", "stanza_id", "testo", "assegnato_a", "scadenza", "fatto", "ordine", ...SYNC_COLS],
    commenti: ["id", "attivita_id", "stanza_id", "autore", "testo", "creato_il", ...SYNC_COLS],
  };
  const FULL_PULL = ["stanze", "stanza_membri"];
  const ADMIN_ONLY = ["stanze", "stanza_membri"];
  const ROOM_TABLES = ["attivita", "followup", "commenti"];
  const BOOL_COLS = ["generale", "archiviata", "fatto"];
  const MEMBRI_COLS = ["id", "email", "nome", "ruolo", "stato", "user_id", "colore", "invitato_il", "ultimo_accesso", "cariche"];
  const TIPI = ["attivita", "riunione", "scadenza"], STATI = ["da_fare", "in_corso", "fatto"];
  const ROOM_COLORS = ["#2457C5", "#C2570C", "#1E7A46", "#7A4FB8", "#B4235A", "#0E7C86", "#8A6D0B", "#5C6470"];
  const COLOR_RE = /^#[0-9A-Fa-f]{3,8}$/;
  const COMMON = new Set(["password", "password1", "password123", "1234567890", "0123456789", "qwertyuiop", "asdfghjkl",
    "consiglio", "consiglioistituto", "scuola", "scuola123", "ciaociao", "iloveyou", "1111111111"]);

  /* ---------- archivio nel telefono ---------- */
  const empty = () => ({ session: null, me: null, closed: false, members: [], t: Object.fromEntries(Object.keys(TABLES).map(k => [k, {}])),
    cursors: {}, roomsSeen: [], lastSync: null, appLink: null });
  let DB;
  try { DB = JSON.parse(localStorage.getItem(STORE_KEY)) || empty(); } catch (e) { DB = empty(); }
  for (const k of Object.keys(TABLES)) DB.t[k] = DB.t[k] || {};
  // Con Face ID / impronta attivo (DB.bio.prf) le chiavi della sessione si salvano solo cifrate (DB.bio.ct),
  // con una chiave che il telefono dà solo dopo il riconoscimento: in chiaro restano solo in memoria.
  let bioKey = null, unlocked = false;
  const save = () => {
    try {
      const copy = Object.assign({}, DB, { session: DB.bio && DB.bio.prf ? null : DB.session });
      localStorage.setItem(STORE_KEY, JSON.stringify(copy));
    } catch (e) { console.warn(e); }
  };
  const live = t => Object.values(DB.t[t]).filter(r => !r.deleted_at);
  let syncing = false, syncError = null, kickTimer = null;

  /* ---------- utilità ---------- */
  const nowIso = () => new Date().toISOString().replace("Z", "+00:00");
  // crypto.randomUUID manca su iPhone con iOS precedente al 15.4: stesso formato con getRandomValues
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  const pad = n => String(n).padStart(2, "0");
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const ts = s => s ? Date.parse(String(s).replace(" ", "T")) : 0;
  const clean = (v, n = 2000) => { v = String(v ?? "").trim(); return v ? v.slice(0, n) : null; };
  // ordine del giorno e verbale: {punti: [{t, chi, min, d: cosa si è deciso}], presenti: [id]} salvato come JSON
  // (accetta anche il formato vecchio, solo l'elenco dei punti)
  function cleanOdg(v) {
    if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { return null; } }
    if (Array.isArray(v)) v = { punti: v };
    if (!v || typeof v !== "object") return null;
    const uid = x => /^[0-9a-fA-F-]{36}$/.test(x || "") ? x : null;
    const punti = (Array.isArray(v.punti) ? v.punti : []).slice(0, 30).map(p => {
      const o = { t: clean(p && p.t, 200), chi: uid(p && p.chi), min: Math.max(0, Math.min(480, parseInt(p && p.min, 10) || 0)) };
      const d = clean(p && p.d, 2000); if (d) o.d = d; if (p && p.agg === true) o.agg = true; return o; }).filter(p => p.t);
    const presenti = (Array.isArray(v.presenti) ? v.presenti : []).slice(0, 60).filter(uid);
    const f = v.pdf; let pdf = null;
    const fp = f && typeof f === "object" && /^[0-9a-fA-F-]{36}\/[0-9a-fA-F-]{36}\.pdf$/.test(f.path || "") ? f.path : null, fd = f && typeof f === "object" ? uid(f.doc) : null;
    if (fp || fd) { pdf = { nome: clean(f.nome, 120) || "verbale.pdf", data: /^\d{4}-\d{2}-\d{2}$/.test(f.data || "") ? f.data : null, kb: Math.max(0, Math.min(30000, parseInt(f.kb, 10) || 0)) };
      if (fp) pdf.path = fp; if (fd) pdf.doc = fd; if (/^\d{4}-\d{2}-\d{2}$/.test(f.approvato || "")) pdf.approvato = f.approvato; }
    const ann = v.annullata === true, conv = /^[0-9a-fA-F-]{36}$/.test(v.conv || "") ? v.conv : null;
    const numero = Number.isInteger(v.numero) && v.numero > 0 && v.numero < 1000 ? v.numero : null;
    if (!punti.length && !presenti.length && !pdf && !ann && !conv && !numero) return null;
    const o = { punti, presenti }; if (pdf) o.pdf = pdf; if (ann) o.annullata = true; if (conv) o.conv = conv; if (numero) o.numero = numero;
    const integr = (Array.isArray(v.integr) ? v.integr : []).slice(0, 10).filter(uid); if (integr.length) o.integr = integr;
    const w = v.wa, ts = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}/.test(x) ? x.slice(0, 30) : null;
    if (w && typeof w === "object" && clean(w.testo, 4000)) { const wa = { testo: String(w.testo).slice(0, 4000), da: uid(w.da), il: ts(w.il) };
      if (uid(w.mod)) wa.mod = w.mod; if (uid(w.inviato_da)) wa.inviato_da = w.inviato_da; if (ts(w.mod_il)) wa.mod_il = ts(w.mod_il); if (ts(w.inviato)) wa.inviato = ts(w.inviato);
      const con = (Array.isArray(w.con) ? w.con : []).slice(0, 5).filter(uid); if (con.length) wa.con = con; o.wa = wa; }
    return JSON.stringify(o);
  }
  const validDay = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "").slice(0, 10)) ? String(v).slice(0, 10) : null;
  const toEmail = u => { u = String(u || "").trim().toLowerCase(); return u.includes("@") ? u : (u ? u + "@" + USER_DOMAIN : ""); };
  const toUser = e => { e = String(e || "").toLowerCase(); return e.endsWith("@" + USER_DOMAIN) ? e.slice(0, -USER_DOMAIN.length - 1) : e; };
  const codeOnly = c => String(c || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const cleanVal = (col, v) => {
    if (col === "colore" && v != null && !COLOR_RE.test(String(v))) return "#7A7F87";
    if (BOOL_COLS.includes(col) && v != null) return v ? 1 : 0;
    return v;
  };
  function weakPassword(p, email) {
    p = p || ""; if (p.length < 10) return "La password deve avere almeno 10 caratteri";
    const low = p.toLowerCase();
    if (new Set(low).size < 4 || COMMON.has(low) || COMMON.has(low.replace(/[0-9!.]+$/, ""))) return "Questa password è troppo facile da indovinare: usa una frase o mescola parole e numeri";
    for (const part of String(email || "").split("@")[0].split(".")) if (part.length >= 3 && low.includes(part)) return "La password non deve contenere il tuo nome o cognome";
    return null;
  }

  /* ---------- Supabase ---------- */
  class Offline extends Error { }
  class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  async function req(method, path, { body, token, params, prefer } = {}) {
    let url = CONFIG.supabaseUrl + path;
    if (params) url += (url.includes("?") ? "&" : "?") + new URLSearchParams(params).toString();
    const headers = { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    if (prefer) headers.Prefer = prefer;
    let r;
    try { r = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, cache: "no-store" }); }
    catch (e) { throw new Offline(String(e)); }
    const txt = await r.text();
    let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { }
    if (!r.ok) throw new ApiError(r.status, (j && (j.error_description || j.msg || j.message)) || txt || ("Errore " + r.status));
    return j;
  }
  const rpc = (name, args, token) => req("POST", "/rest/v1/rpc/" + name, { body: args || {}, token });
  const select = (table, params, token) => req("GET", "/rest/v1/" + table, { params, token });
  const upsert = (table, rows, token) => req("POST", "/rest/v1/" + table + "?on_conflict=id", { body: rows, token, prefer: "resolution=merge-duplicates,return=minimal" });
  const update = (table, params, body, token) => req("PATCH", "/rest/v1/" + table, { params, body, token, prefer: "return=minimal" });

  function friendlyAuth(msg) {
    const m = String(msg || "").toLowerCase();
    if (m.includes("database error saving new user") || m.includes("codice di invito") || m.includes("non invitata"))
      return "Nome utente o codice di attivazione non validi (il codice scade dopo 7 giorni): controlla, o chiedine uno nuovo all'amministratore";
    if (m.includes("already registered") || m.includes("already exists")) return "Questo nome utente ha già un account: usa Accedi (o «Password dimenticata?»)";
    if (m.includes("rate limit") || m.includes("too many")) return "Troppe richieste ravvicinate: aspetta un minuto e riprova";
    if (m.includes("weak") || m.includes("password should be")) return "Password troppo debole: usa almeno 10 caratteri, meglio una frase";
    return msg;
  }

  /* ---------- sessione ---------- */
  function saveSession(s) {
    s.expires_local = Date.now() + (Number(s.expires_in || 3600) - 120) * 1000; DB.session = s;
    if (DB.bio && DB.bio.prf && bioKey) sealSession().then(save); else save();   // Supabase cambia la chiave a ogni rinnovo: si ricifra
  }
  async function token() {
    if (!DB.session) throw new ApiError(401, "Non sei collegato");
    if (Date.now() >= (DB.session.expires_local || 0)) {
      try { saveSession(await req("POST", "/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: DB.session.refresh_token } })); }
      catch (e) { if (e instanceof Offline) throw e; throw new ApiError(401, "Sessione scaduta: esci e accedi di nuovo"); }
    }
    return DB.session.access_token;
  }
  const me = () => DB.me && DB.me.membro_id;
  const isAdmin = () => !!(DB.me && DB.me.ruolo === "admin");
  async function docMio(id) {
    if (!me()) return { error: "Non sei collegato" };
    let r; try { r = await select("documenti", { select: "path,caricato_da", id: "eq." + id }, await token()); } catch (e) { return net(e) || upd4(e); }
    if (!r[0]) return { error: "Documento non trovato" };
    if (!isAdmin() && r[0].caricato_da !== me()) return { error: "Puoi modificare solo i PDF che hai caricato tu (o l'amministratore)" };
    return r[0];
  }
  async function sha256(data) { const h = await crypto.subtle.digest("SHA-256", data); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }
  async function cercaDoppione(data, testo) {
    const impronta = await sha256(data);
    try { const r = await rpc("doc_doppione", { p_impronta: impronta, p_testo: String(testo || "").slice(0, 300000) }, await token()); return { doppione: r && r[0] ? r[0] : null, impronta }; }
    catch (e) { return net(e) || upd4(e); }
  }
  function doppioneMsg(d) {
    const quando = d.creato_il ? new Date(d.creato_il).toLocaleDateString("it-IT", { day: "numeric", month: "long" }) : "";
    return `Questo PDF è già nell’archivio: «${d.titolo}»${d.caricato_da ? `, caricato da ${d.caricato_da}` : ""}${quando ? ` il ${quando}` : ""}. Non serve caricarlo di nuovo.`;
  }
  const who = () => (DB.me && (DB.me.nome || DB.me.email)) || "Telefono";

  function wipe() { DB.t = Object.fromEntries(Object.keys(TABLES).map(k => [k, {}])); DB.members = []; DB.cursors = {}; DB.roomsSeen = []; }

  async function finishLogin(s, email) {
    let m;
    try { m = await rpc("collega_membro", {}, s.access_token); }
    catch (e) { return { error: e instanceof Offline ? "Nessuna connessione a internet" : e.message }; }
    if (!m) return { error: "Questo nome utente non fa parte del gruppo: chiedi all'amministratore di invitarti" };
    if (m.stato === "chiuso") return { error: "Il tuo profilo è stato chiuso dall'amministratore" };
    if (DB.me && DB.me.membro_id && DB.me.membro_id !== m.id) wipe();
    saveSession(s);
    DB.me = { membro_id: m.id, nome: m.nome, ruolo: m.ruolo, email };
    DB.closed = false; unlocked = true;
    if (DB.bio && DB.bio.prf && !bioKey) DB.bio = null;   // entrato con la password senza sbloccare: Face ID va riattivato
    if (DB.bio && DB.bio.prf && bioKey) await sealSession();
    save();
    await syncSafely();
    reportUse(true);
    return status();
  }

  /* ---------- statistiche: si annota solo chi apre l'app, quando e da che tipo di dispositivo ---------- */
  let usedAt = 0;
  function device() {
    const ua = navigator.userAgent;
    if (/iPhone/.test(ua)) return "iphone";
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? "android" : "tablet";
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "tablet";
    return "computer";
  }
  async function reportUse(force) {
    if (!DB.session || locked() || (!force && Date.now() - usedAt < 30 * 60000)) return;
    usedAt = Date.now();
    try { await rpc("registra_uso", { dispositivo: device() }, await token()); } catch (e) { /* database senza aggiornamento 4 oppure offline */ }
  }

  /* ---------- sincronizzazione ---------- */
  async function syncSafely() {
    if (syncing || !DB.session || locked()) return;
    syncing = true;
    try { await doSync(); syncError = null; DB.lastSync = nowIso(); }
    catch (e) {
      if (e instanceof Offline) syncError = "offline";
      else {
        let msg = e.message || String(e);
        if (/does not exist|Could not find|schema cache/.test(msg)) msg = "Il database Supabase non è pronto: l'amministratore deve eseguire gli aggiornamenti SQL";
        else if (/permission denied/.test(msg)) msg = "Supabase non dà i permessi sulle tabelle: l'amministratore deve eseguire supabase_aggiornamento_2.sql";
        syncError = msg;
      }
    } finally { syncing = false; save(); }
  }
  function kick() { clearTimeout(kickTimer); kickTimer = setTimeout(syncSafely, 400); }

  async function doSync() {
    const tk = await token();
    if (!(await refreshMembers(tk))) return;
    const before = new Set(DB.roomsSeen || []);
    for (const t of FULL_PULL) await pullFull(t, tk);
    const now = new Set(Object.keys(DB.t.stanze));
    if ([...now].some(id => !before.has(id))) for (const t of ROOM_TABLES) delete DB.cursors[t];
    DB.roomsSeen = [...now];
    for (const t of ROOM_TABLES) await pull(t, tk);
    for (const t of ROOM_TABLES) for (const [id, r] of Object.entries(DB.t[t])) if (!now.has(r.stanza_id) && !r.dirty) delete DB.t[t][id];
    for (const t of Object.keys(TABLES)) { if (ADMIN_ONLY.includes(t) && !isAdmin()) continue; await push(t, tk); }
  }
  async function refreshMembers(tk) {
    const rows = await select("membri", { select: MEMBRI_COLS.join(","), order: "nome.asc" }, tk);
    const uid = DB.session && DB.session.user && DB.session.user.id;
    const mine = rows.find(r => r.user_id === uid);
    if (!mine || mine.stato === "chiuso") { wipe(); DB.closed = true; DB.session = null; DB.bio = null; bioKey = null; save(); return false; }
    DB.members = rows.map(r => Object.fromEntries(MEMBRI_COLS.map(c => [c, cleanVal(c, r[c])])));
    DB.me = Object.assign(DB.me || {}, { membro_id: mine.id, nome: mine.nome, ruolo: mine.ruolo });
    return true;
  }
  function merge(table, r) {
    const cols = TABLES[table], local = DB.t[table][r.id];
    if (local && local.dirty && ts(local.updated_at) >= ts(r.updated_at)) return;
    DB.t[table][r.id] = Object.fromEntries(cols.map(c => [c, cleanVal(c, r[c])]));
  }
  async function pullFull(table, tk) {
    const rows = await select(table, { select: TABLES[table].join(","), limit: "5000" }, tk);
    const seen = new Set();
    for (const r of rows) { seen.add(r.id); merge(table, r); }
    for (const [id, r] of Object.entries(DB.t[table])) if (!seen.has(id) && !r.dirty) delete DB.t[table][id];
  }
  async function pull(table, tk) {
    let cursor = DB.cursors[table], first = true;
    for (;;) {
      const params = { select: [...TABLES[table], "synced_at"].join(","), order: "synced_at.asc", limit: "1000" };
      if (cursor) { let since = ts(cursor); if (first) since -= 10000; params.synced_at = "gt." + new Date(since).toISOString(); }
      first = false;
      const rows = await select(table, params, tk);
      if (!rows.length) break;
      for (const r of rows) merge(table, r);
      cursor = rows[rows.length - 1].synced_at;
      if (rows.length < 1000) break;
    }
    if (cursor) DB.cursors[table] = cursor;
  }
  async function push(table, tk) {
    const cols = TABLES[table];
    const dirty = Object.values(DB.t[table]).filter(r => r.dirty);
    for (let i = 0; i < dirty.length; i += 500) {
      const chunk = dirty.slice(i, i + 500).map(r => Object.fromEntries(cols.map(c => [c, BOOL_COLS.includes(c) ? !!r[c] : (r[c] ?? null)])));
      await upsert(table, chunk, tk);
      for (const r of chunk) { const l = DB.t[table][r.id]; if (l && l.updated_at === r.updated_at) delete l.dirty; }
      save();
    }
  }
  const pending = () => Object.keys(TABLES).reduce((n, t) => n + Object.values(DB.t[t]).filter(r => r.dirty).length, 0);

  function write(table, data) {
    const cur = DB.t[table][data.id];
    const row = Object.assign({}, cur || {}, data);
    row.version = cur ? (cur.version || 0) + 1 : 1;
    row.updated_at = nowIso(); row.updated_by = who(); row.dirty = 1;
    DB.t[table][data.id] = row;
  }
  const guard = () => DB.session ? null : { error: "Non sei collegato" };
  // si scrive solo nella Generale e nelle stanze di cui si fa parte (leggere, invece, possono tutti)
  const roomOk = id => { const r = DB.t.stanze[id]; if (!r || r.deleted_at || r.archiviata) return false;
    return !!(r.generale || isAdmin() || Object.values(DB.t.stanza_membri).some(x => x.stanza_id === id && x.membro_id === me() && !x.deleted_at)); };

  /* ---------- messaggi per WhatsApp (uguali al Mac) ---------- */
  // il link nei messaggi è sempre quello dell'app di tutti, anche se l'amministratore li prepara dalla versione di prova
  function appLink() { return DB.appLink || (location.origin + location.pathname.replace(/index\.html$/, "").replace(/prova\/$/, "")); }
  function message(kind, nome, utente, code) {
    const first = String(nome || "").split(" ")[0], link = appLink();
    if (kind === "invito") return [
      `Ciao ${first}! 👋`,
      "Ti ho aggiunto all'app del nostro gruppo di lavoro del Consiglio d'Istituto: calendario, cose da fare e commenti, tutto in un posto solo.",
      "", "Per entrare la prima volta:",
      `1️⃣ apri l'app: ${link}`,
      "2️⃣ tocca «Primo accesso»",
      `3️⃣ nome utente: ${utente}`,
      `4️⃣ codice di attivazione: ${code}`,
      "5️⃣ scegli la tua password 🔒 (la conosci solo tu, nemmeno io posso vederla)",
      "", "Il codice vale 7 giorni. Per qualsiasi cosa scrivimi pure. A presto! 😊"].join("\n");
    return [
      `Ciao ${first}! 🔑`,
      `Ecco il codice per scegliere una nuova password nell'app del Consiglio d'Istituto (${link}):`,
      "", `• nome utente: ${utente}`, `• codice: ${code}`, "",
      "Apri l'app, tocca «Password dimenticata?», scrivi nome utente e codice e scegli la nuova password: la conoscerai solo tu. Il codice vale 7 giorni. A presto! 😊"].join("\n");
  }
  const dbError = e => (e.status === 404 || /Could not find the function/.test(e.message))
    ? { error: "Il database va aggiornato: l'amministratore deve eseguire supabase_aggiornamento_3.sql" } : { error: e.message };
  const net = e => e instanceof Offline ? { error: "Serve la connessione a internet" } : null;

  /* ---------- stato ---------- */
  const locked = () => !!(DB.bio && !unlocked);
  function status() {
    return {
      configured: true, web: true, logged_in: !!DB.session || locked(), closed: !!DB.closed,
      bio_locked: locked(), bio_enabled: !!DB.bio, bio_name: bioName(),
      email: DB.me && DB.me.email, utente: toUser(DB.me && DB.me.email), membro_id: me(), nome: DB.me && DB.me.nome,
      ruolo: DB.me && DB.me.ruolo, is_admin: isAdmin(), last_sync: DB.lastSync, pending: DB.session ? pending() : 0,
      syncing, error: syncError, supabase_url: CONFIG.supabaseUrl,
    };
  }

  /* ==========================================================================
     API per l'interfaccia (stessi nomi del programma per Mac)
     ========================================================================== */
  const API = {
    status: async () => status(),

    async load() {
      const st = status();
      if (!st.logged_in || st.bio_locked) return { status: st };
      const members = DB.members.map(m => ({ id: m.id, nome: m.nome, email: m.email, ruolo: m.ruolo, stato: m.stato, colore: m.colore, cariche: m.cariche || null, utente: toUser(m.email) }))
        .sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "it"));
      const active = members.filter(m => m.stato === "attivo").map(m => m.id);
      const links = live("stanza_membri");
      const rooms = live("stanze").map(r => {
        const ids = links.filter(l => l.stanza_id === r.id).map(l => l.membro_id);
        return { id: r.id, nome: r.nome, colore: r.colore, descrizione: r.descrizione, generale: r.generale, archiviata: r.archiviata, ordine: r.ordine,
          membri: r.generale ? active : ids, mia: !!(r.generale || ids.includes(me())) };
      }).sort((a, b) => (b.generale - a.generale) || (a.archiviata - b.archiviata) || ((a.ordine || 0) - (b.ordine || 0)) || a.nome.localeCompare(b.nome, "it"));
      const nComm = {}; for (const c of live("commenti")) nComm[c.attivita_id] = (nComm[c.attivita_id] || 0) + 1;
      const activities = live("attivita").map(a => { const x = Object.assign({}, a); delete x.dirty; x.n_comm = nComm[a.id] || 0; return x; })
        .sort((a, b) => (a.giorno ? 0 : 1) - (b.giorno ? 0 : 1) || String(a.giorno || "").localeCompare(String(b.giorno || "")) || String(a.ora || "").localeCompare(String(b.ora || "")));
      const followups = live("followup").map(f => ({ id: f.id, attivita_id: f.attivita_id, stanza_id: f.stanza_id, testo: f.testo, assegnato_a: f.assegnato_a,
        scadenza: f.scadenza, fatto: f.fatto, ordine: f.ordine, updated_at: f.updated_at })).sort((a, b) => (a.ordine || 0) - (b.ordine || 0));
      // gli ultimi commenti, per il riepilogo «Cosa è stato fatto» nella pagina personale
      const lim = new Date(Date.now() - 45 * 864e5).toISOString();
      const commenti = live("commenti").filter(c => (c.creato_il || "") >= lim).sort((a, b) => String(b.creato_il).localeCompare(String(a.creato_il))).slice(0, 200)
        .map(c => ({ id: c.id, attivita_id: c.attivita_id, stanza_id: c.stanza_id, autore: c.autore, testo: String(c.testo || "").slice(0, 140), creato_il: c.creato_il }));
      return { status: st, me: me(), members, rooms, activities, followups, commenti, today: today() };
    },

    async login(user, password) {
      const email = toEmail(user);
      if (!email || !password) return { error: "Inserisci nome utente e password" };
      let s;
      try { s = await req("POST", "/auth/v1/token?grant_type=password", { body: { email, password } }); }
      catch (e) { if (e instanceof Offline) return { error: "Nessuna connessione a internet" };
        return { error: [400, 401].includes(e.status) ? "Nome utente o password non corretti" : e.message }; }
      return finishLogin(s, email);
    },

    async signup(user, password, code) {
      const email = toEmail(user); code = codeOnly(code);
      if (!email || !password) return { error: "Inserisci nome utente e password" };
      if (code.length !== 8) return { error: "Scrivi il codice di attivazione (8 caratteri, es. K7P2-M9QX) che ti ha mandato l'amministratore" };
      const weak = weakPassword(password, email); if (weak) return { error: weak };
      let res;
      try { res = await rpc("verifica_attivazione", { e: email, codice: code }); }
      catch (e) { return net(e) || dbError(e); }
      const msgs = { utente: "Questo nome utente non è stato invitato: controlla come è scritto (nome.cognome) o chiedi all'amministratore",
        scaduto: "Il codice è scaduto o non c'è più: chiedine uno nuovo all'amministratore",
        sbagliato: "Codice di attivazione sbagliato: controlla e riprova (dopo 5 tentativi viene annullato)",
        bloccato: "Troppi tentativi sbagliati: il codice è stato annullato, chiedine uno nuovo all'amministratore" };
      if (res !== "ok") return { error: msgs[res] || "Codice non valido" };
      let r;
      try { r = await req("POST", "/auth/v1/signup", { body: { email, password, data: { codice: code } } }); }
      catch (e) { return net(e) || { error: friendlyAuth(e.message) }; }
      if (r && r.access_token) return finishLogin(r, email);
      return { ok: true, confirm_email: true };
    },

    async reset_with_admin_code(user, code, password) {
      const email = toEmail(user); code = codeOnly(code);
      if (code.length !== 8) return { error: "Scrivi il codice (8 caratteri) che ti ha mandato l'amministratore" };
      const weak = weakPassword(password, email); if (weak) return { error: weak };
      let ok;
      try { ok = await rpc("reimposta_password", { e: email, codice: code, nuova: password }); }
      catch (e) { return net(e) || dbError(e); }
      if (!ok) return { error: "Nome utente o codice non validi. Il codice scade dopo 7 giorni, si usa una volta e dopo 5 tentativi sbagliati viene annullato: se serve chiedine uno nuovo" };
      return API.login(email, password);
    },

    async logout(force) {
      const n = pending();
      if (n && !force) return { confirm: n };
      wipe(); const keepUser = DB.me && DB.me.email;
      DB.session = null; DB.me = keepUser ? { email: keepUser } : null; DB.lastSync = null; DB.bio = null; bioKey = null; unlocked = false; save();
      return { ok: true };
    },

    async change_password(p) {
      const weak = weakPassword(p, DB.me && DB.me.email); if (weak) return { error: weak };
      try { await req("PUT", "/auth/v1/user", { body: { password: p }, token: await token() }); }
      catch (e) { if (e instanceof Offline) return { error: "Serve la connessione a internet per cambiare password" };
        return { error: /different from the old/.test(e.message) ? "La nuova password deve essere diversa da quella attuale" : friendlyAuth(e.message) }; }
      return { ok: true };
    },

    async sync_now() { await syncSafely(); return status(); },

    /* ---------- attività ---------- */
    async save_activity(d) {
      const g = guard(); if (g) return g;
      const titolo = clean(d.titolo, 200); if (!titolo) return { error: "Scrivi un titolo" };
      const tipo = TIPI.includes(d.tipo) ? d.tipo : "attivita", stato = STATI.includes(d.stato) ? d.stato : "da_fare";
      const giorno = validDay(d.giorno);
      if (tipo !== "attivita" && !giorno) return { error: "Scegli il giorno" };
      if (!roomOk(d.stanza_id)) return { error: "Scegli una stanza" };
      const old = d.id ? DB.t.attivita[d.id] : null, id = d.id || uuid();
      const row = { id, stanza_id: d.stanza_id, tipo, titolo, descrizione: clean(d.descrizione, 4000), giorno,
        ora: tipo === "riunione" ? clean(d.ora, 5) : null, stato, assegnata_a: d.assegnata_a || null,
        creata_da: old ? old.creata_da : me(),
        completata_il: stato === "fatto" ? (old && old.stato === "fatto" ? old.completata_il : today()) : null,
        odg: tipo === "riunione" ? cleanOdg(d.odg) : null };
      if (old && old.stanza_id !== row.stanza_id)
        for (const t of ["followup", "commenti"]) for (const r of Object.values(DB.t[t])) if (r.attivita_id === id) write(t, { id: r.id, stanza_id: row.stanza_id });
      write("attivita", row); save(); kick();
      return { ok: true, id };
    },
    async save_minutes(id, odg) {
      const g = guard(); if (g) return g;
      const a = DB.t.attivita[id]; if (!a || a.deleted_at || a.tipo !== "riunione" || !roomOk(a.stanza_id)) return { error: "Riunione non trovata" };
      write("attivita", { id, odg: cleanOdg(odg) }); save(); kick();
      return { ok: true };
    },
    async meeting_state(id, stato) {
      const g = guard(); if (g) return g;
      if (!["programma", "svolta", "annullata"].includes(stato)) return { error: "Stato sconosciuto" };
      const a = DB.t.attivita[id]; if (!a || a.deleted_at || a.tipo !== "riunione" || !roomOk(a.stanza_id)) return { error: "Riunione non trovata" };
      let o = {}; try { o = JSON.parse(a.odg || "{}"); } catch (e) { } if (Array.isArray(o)) o = { punti: o }; if (!o || typeof o !== "object") o = {};
      delete o.annullata; if (stato === "annullata") o.annullata = true;
      write("attivita", { id, odg: cleanOdg(o), stato: stato === "programma" ? "da_fare" : "fatto", completata_il: stato === "programma" ? null : today() }); save(); kick();
      return { ok: true };
    },
    async set_activity_state(id, stato) {
      const g = guard(); if (g) return g;
      if (!STATI.includes(stato)) return { error: "Stato sconosciuto" };
      const a = DB.t.attivita[id]; if (!a || a.deleted_at || !roomOk(a.stanza_id)) return { error: "Attività non trovata" };
      write("attivita", { id, stato, completata_il: stato === "fatto" ? today() : null }); save(); kick();
      return { ok: true };
    },
    async delete_activity(id) {
      const g = guard(); if (g) return g;
      const a = DB.t.attivita[id]; if (!a) return { error: "Attività non trovata" };
      if (a.creata_da && a.creata_da !== me() && !isAdmin()) return { error: "La può eliminare solo chi l'ha creata (o l'amministratore)" };
      const t = nowIso();
      write("attivita", { id, deleted_at: t });
      for (const tb of ["followup", "commenti"]) for (const r of live(tb)) if (r.attivita_id === id) write(tb, { id: r.id, deleted_at: t });
      save(); kick(); return { ok: true };
    },

    /* ---------- follow-up ---------- */
    async save_followup(d) {
      const g = guard(); if (g) return g;
      const testo = clean(d.testo, 300); if (!testo) return { error: "Scrivi cosa c'è da fare" };
      const a = DB.t.attivita[d.attivita_id]; if (!a || a.deleted_at || !roomOk(a.stanza_id)) return { error: "Attività non trovata" };
      const old = d.id ? DB.t.followup[d.id] : null;
      const n = Object.values(DB.t.followup).filter(f => f.attivita_id === d.attivita_id).length;
      write("followup", { id: d.id || uuid(), attivita_id: d.attivita_id, stanza_id: a.stanza_id, testo, assegnato_a: d.assegnato_a || null,
        scadenza: validDay(d.scadenza), fatto: ("fatto" in d ? d.fatto : old && old.fatto) ? 1 : 0, ordine: old ? old.ordine : n });
      save(); kick(); return { ok: true };
    },
    async toggle_followup(id) {
      const g = guard(); if (g) return g;
      const f = DB.t.followup[id]; if (!f || f.deleted_at || !roomOk(f.stanza_id)) return { error: "Follow-up non trovato" };
      write("followup", { id, fatto: f.fatto ? 0 : 1 }); save(); kick(); return { ok: true };
    },
    async delete_followup(id) {
      const g = guard(); if (g) return g;
      write("followup", { id, deleted_at: nowIso() }); save(); kick(); return { ok: true };
    },

    /* ---------- commenti ---------- */
    async comments(actId) {
      const names = Object.fromEntries(DB.members.map(m => [m.id, m.nome]));
      return live("commenti").filter(c => c.attivita_id === actId).sort((a, b) => ts(a.creato_il) - ts(b.creato_il))
        .map(c => ({ id: c.id, autore: c.autore, testo: c.testo, creato_il: c.creato_il, nome: names[c.autore] || null }));
    },
    async add_comment(actId, testo) {
      const g = guard(); if (g) return g;
      testo = clean(testo, 3000); if (!testo) return { error: "Scrivi il commento" };
      const a = DB.t.attivita[actId]; if (!a || a.deleted_at || !roomOk(a.stanza_id)) return { error: "Attività non trovata" };
      write("commenti", { id: uuid(), attivita_id: actId, stanza_id: a.stanza_id, autore: me(), testo, creato_il: nowIso() });
      save(); kick(); return { ok: true };
    },
    async delete_comment(id) {
      const g = guard(); if (g) return g;
      const c = DB.t.commenti[id]; if (!c) return { error: "Commento non trovato" };
      if (c.autore !== me() && !isAdmin()) return { error: "Puoi eliminare solo i tuoi commenti" };
      write("commenti", { id, deleted_at: nowIso() }); save(); kick(); return { ok: true };
    },

    /* ---------- stanze (solo amministratore) ---------- */
    async save_room(d) {
      const g = guard(); if (g) return g;
      if (!isAdmin()) return { error: "Le stanze le gestisce l'amministratore" };
      const nome = clean(d.nome, 60); if (!nome) return { error: "Dai un nome alla stanza" };
      const id = d.id || uuid(), old = DB.t.stanze[id], n = Object.keys(DB.t.stanze).length;
      const colore = ROOM_COLORS.includes(d.colore) ? d.colore : (old ? old.colore : ROOM_COLORS[n % ROOM_COLORS.length]);
      write("stanze", { id, nome, colore, descrizione: clean(d.descrizione, 500), generale: old ? old.generale : 0, archiviata: old ? old.archiviata : 0, ordine: old ? old.ordine : n });
      if (!(old && old.generale)) {
        const want = new Set(d.membri || []); if (me()) want.add(me());
        const have = {}; for (const r of Object.values(DB.t.stanza_membri)) if (r.stanza_id === id) have[r.membro_id] = r;
        for (const mid of want) { const r = have[mid];
          if (!r) write("stanza_membri", { id: uuid(), stanza_id: id, membro_id: mid });
          else if (r.deleted_at) write("stanza_membri", { id: r.id, deleted_at: null }); }
        for (const [mid, r] of Object.entries(have)) if (!want.has(mid) && !r.deleted_at) write("stanza_membri", { id: r.id, deleted_at: nowIso() });
      }
      save(); kick(); return { ok: true, id };
    },
    async archive_room(id, archived) {
      const g = guard(); if (g) return g;
      if (!isAdmin()) return { error: "Le stanze le gestisce l'amministratore" };
      const r = DB.t.stanze[id]; if (!r) return { error: "Stanza non trovata" };
      if (r.generale) return { error: "La stanza Generale non si archivia" };
      write("stanze", { id, archiviata: archived ? 1 : 0 }); save(); kick(); return { ok: true };
    },

    /* ---------- pannello utenti (solo amministratore) ---------- */
    async admin_users() {
      if (!isAdmin()) return { error: "Solo l'amministratore può gestire gli utenti" };
      let members, log;
      try {
        const tk = await token();
        members = await select("membri", { select: MEMBRI_COLS.join(","), order: "nome.asc" }, tk);
        log = await select("registro", { select: "membro_id,azione,fatto_da,creato_il", order: "creato_il.desc", limit: "200" }, tk);
      } catch (e) { return e instanceof Offline ? { error: "Serve la connessione a internet per gestire gli utenti" } : { error: e.message }; }
      const rooms = Object.fromEntries(live("stanze").filter(r => !r.generale).map(r => [r.id, r.nome]));
      const links = live("stanza_membri");
      const open = {};
      for (const a of live("attivita")) if (a.stato !== "fatto" && a.assegnata_a) open[a.assegnata_a] = (open[a.assegnata_a] || 0) + 1;
      for (const f of live("followup")) if (!f.fatto && f.assegnato_a) open[f.assegnato_a] = (open[f.assegnato_a] || 0) + 1;
      for (const m of members) {
        m.utente = toUser(m.email);
        m.stanze = ["Generale", ...links.filter(l => l.membro_id === m.id && rooms[l.stanza_id]).map(l => rooms[l.stanza_id]).sort()];
        m.aperte = open[m.id] || 0; m.registro = log.filter(x => x.membro_id === m.id).slice(0, 8); m.io = m.id === me();
      }
      return { members, app_link: appLink() };
    },
    async admin_invite(nome, cognome) {
      if (!isAdmin()) return { error: "Solo l'amministratore può invitare" };
      if (!String(nome || "").trim() || !String(cognome || "").trim()) return { error: "Scrivi nome e cognome" };
      let r;
      try { r = await rpc("invita_membro", { p_nome: nome.trim().slice(0, 40), p_cognome: cognome.trim().slice(0, 40) }, await token()); }
      catch (e) { return net(e) || dbError(e); }
      syncSafely();
      return { ok: true, id: r.id, kind: "invito", nome: r.nome, utente: r.utente, code: r.codice, text: message("invito", r.nome, r.utente, r.codice) };
    },
    async admin_code(mid) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      let m, code;
      try {
        const tk = await token();
        m = (await select("membri", { select: MEMBRI_COLS.join(","), id: "eq." + mid }, tk))[0];
        if (!m) return { error: "Utente non trovato" };
        code = await rpc("genera_codice", { m: mid }, tk);
      } catch (e) { return net(e) || dbError(e); }
      const kind = m.stato === "invitato" ? "invito" : "password", u = toUser(m.email);
      return { ok: true, id: mid, kind, nome: m.nome, utente: u, code, text: message(kind, m.nome, u, code) };
    },
    async set_app_link(url) {
      url = String(url || "").trim();
      if (url && !/^https?:\/\//.test(url)) return { error: "Il link deve iniziare con https://" };
      DB.appLink = url || null; save(); return { ok: true };
    },
    async open_whatsapp(text) {
      const url = "https://wa.me/?text=" + encodeURIComponent(text || "");
      const w = window.open(url, "_blank", "noopener"); if (!w) location.href = url;
      return { ok: true };
    },
    async admin_close(mid, to) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      if (mid === me()) return { error: "Non puoi chiudere il tuo profilo" };
      let moved;
      try { moved = await rpc("chiudi_profilo", { m: mid, a: to || null }, await token()); }
      catch (e) { return net(e) || dbError(e); }
      await syncSafely(); return { ok: true, moved: moved || 0 };
    },
    async admin_reopen(mid) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await rpc("riapri_profilo", { m: mid }, await token()); } catch (e) { return net(e) || dbError(e); }
      await syncSafely(); return { ok: true };
    },
    async admin_roles(mid, cariche) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await rpc("imposta_cariche", { m: mid, c: JSON.stringify(cariche || {}) }, await token()); }
      catch (e) { return net(e) || upd4(e); }
      await syncSafely(); return { ok: true };
    },
    async admin_rename(mid, nome) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      nome = clean(nome, 60); if (!nome) return { error: "Scrivi il nome" };
      try { await update("membri", { id: "eq." + mid }, { nome }, await token()); } catch (e) { return net(e) || { error: e.message }; }
      await syncSafely(); return { ok: true };
    },

    async admin_stats() {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      let r;
      try { r = await rpc("statistiche_uso", {}, await token()); }
      catch (e) {
        if (e instanceof Offline) return { error: "Serve la connessione a internet per le statistiche" };
        if (/Could not find the function|404/.test(e.message)) return { error: "Il database va aggiornato: esegui supabase_aggiornamento_4.sql nel SQL Editor" };
        return { error: e.message };
      }
      (r.persone || []).forEach(p => p.utente = toUser(p.email));
      return r;
    },

    /* ---------- cassetto delle idee ---------- */
    async idea_send(tipo, testo) {
      if (!DB.session) return { error: "Non sei collegato" };
      try { await rpc("invia_idea", { p_tipo: tipo, p_testo: String(testo || "").slice(0, 2000) }, await token()); }
      catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async ideas() {   // le mie; per l'amministratore tutte
      if (!DB.session) return { error: "Non sei collegato" };
      try {
        const q = { select: "id,autore,tipo,testo,stato,risposta,creata_il,aggiornata_il", order: "creata_il.desc", limit: "300" };
        if (!isAdmin()) q.autore = "eq." + me();
        return { ideas: await select("idee", q, await token()) };
      } catch (e) { return net(e) || upd4(e); }
    },
    async admin_idea_state(id, stato, risposta) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await rpc("stato_idea", { p_id: id, p_stato: stato, p_risposta: risposta || "" }, await token()); }
      catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    /* ---------- novità dopo un aggiornamento ---------- */
    async news(all) {
      if (!DB.session) return { news: [] };
      try { return { news: await select("novita", { select: "id,titolo,voci,creata_il", order: "creata_il.desc", limit: all ? "30" : "1" }, await token()) }; }
      catch (e) { return { news: [], error: (net(e) || upd4(e)).error }; }
    },
    async admin_news_publish(titolo, voci) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await rpc("pubblica_novita", { p_titolo: titolo, p_voci: voci }, await token()); }
      catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async admin_news_delete(id) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await rpc("elimina_novita", { p_id: id }, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    /* ---------- piccole preferenze di questo dispositivo (guida vista, ultima novità letta…) ---------- */
    async ui_get(k) { return (DB.ui || {})[k] ?? null; },
    async ui_set(k, v) { DB.ui = Object.assign({}, DB.ui, { [k]: v }); save(); return { ok: true }; },

    async app_link() { return { link: appLink(), default: location.origin + location.pathname.replace(/index\.html$/, "").replace(/prova\/$/, "") }; },
    async open_mail(subject, body) { location.href = "mailto:?subject=" + encodeURIComponent(subject || "") + "&body=" + encodeURIComponent(body || ""); return { ok: true }; },
    // convocazione in PDF: il testo si estrae qui nel telefono, il file non va da nessuna parte
    async pdf_text(b64) {
      if (!DB.session) return { error: "Non sei collegato" };
      let data; try { data = Uint8Array.from(atob(b64 || ""), c => c.charCodeAt(0)); } catch (e) { return { error: "File non valido" }; }
      if (data.length > 15 * 1024 * 1024) return { error: "Il PDF è troppo grande (massimo 15 MB)" };
      if (String.fromCharCode(...data.slice(0, 4)) !== "%PDF") return { error: "Il file non sembra un PDF" };
      try {
        // il lettore sta accanto alla pagina (radice o /prova/), non nella cartella della versione da cui arriva questo file
        const pdfjs = await import(new URL("pdfjs/pdf.min.mjs", document.baseURI).href);
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs/pdf.worker.min.mjs", document.baseURI).href;
        const doc = await pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: false, disableFontFace: true }).promise;
        let text = "";
        for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
          const tc = await (await doc.getPage(i)).getTextContent();
          for (const it of tc.items) { text += it.str; if (it.hasEOL) text += "\n"; }
          text += "\n";
        }
        if (text.trim().length < 20) return { error: "Il PDF non contiene testo (forse è una scansione): inserisci la riunione a mano" };
        return { text };
      } catch (e) { return { error: "Non riesco a leggere il PDF: " + (e && e.message || e) }; }
    },
    /* ---------- verbale in PDF allegato alla riunione (archivio privato «verbali») ---------- */
    async verbale_upload(id, b64, nome) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      const a = DB.t.attivita[id]; if (!a || a.deleted_at || a.tipo !== "riunione") return { error: "Riunione non trovata" };
      let data; try { data = Uint8Array.from(atob(b64 || ""), c => c.charCodeAt(0)); } catch (e) { return { error: "File non valido" }; }
      if (String.fromCharCode(...data.slice(0, 4)) !== "%PDF") return { error: "Il file non sembra un PDF" };
      if (data.length > 20 * 1024 * 1024) return { error: "Il PDF è troppo grande (massimo 20 MB)" };
      const path = `${a.stanza_id}/${id}.pdf`;
      try {
        const r = await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/verbali/${path}`, { method: "POST", body: data,
          headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token(), "Content-Type": "application/pdf", "x-upsert": "true" } });
        if (!r.ok) { const t = await r.text(); let m = t; try { m = JSON.parse(t).message || t; } catch (e) { } return { error: "Caricamento non riuscito: " + m }; }
      } catch (e) { return { error: "Serve la connessione a internet" }; }
      setPdf(id, { path, nome: String(nome || "verbale.pdf").slice(0, 120), data: today(), kb: Math.round(data.length / 1024) });
      return { ok: true };
    },
    async verbale_remove(id) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      const a = DB.t.attivita[id]; if (!a) return { error: "Riunione non trovata" };
      let o = {}; try { o = JSON.parse(a.odg || "{}"); } catch (e) { }
      const path = o && o.pdf && o.pdf.path;
      if (path) {
        try { await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/verbali`, { method: "DELETE", body: JSON.stringify({ prefixes: [path] }),
          headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token(), "Content-Type": "application/json" } }); }
        catch (e) { return { error: "Serve la connessione a internet" }; }
      }
      setPdf(id, null); return { ok: true };
    },
    async verbale_link(id) {
      const a = DB.t.attivita[id]; let o = {}; try { o = JSON.parse((a && a.odg) || "{}"); } catch (e) { }
      const path = o && o.pdf && o.pdf.path;
      if (!path && o && o.pdf && o.pdf.doc) return API.doc_link(o.pdf.doc);   // il verbale è il PDF dell'archivio Documenti
      if (!path) return { error: "Nessun verbale in PDF per questa riunione" };
      try {
        const r = await req("POST", "/storage/v1/object/sign/verbali/" + path, { body: { expiresIn: 600 }, token: await token() });
        return { url: CONFIG.supabaseUrl + "/storage/v1" + (r.signedURL || r.signedUrl) };
      } catch (e) { return net(e) || { error: e.message }; }
    },
    // il PDF del verbale caricato nella riunione, per archiviarlo anche in Documenti
    async verbale_b64(id) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      const a = DB.t.attivita[id]; let o = {}; try { o = JSON.parse((a && a.odg) || "{}"); } catch (e) { }
      const path = o && o.pdf && o.pdf.path; if (!path) return { error: "Nessun verbale da archiviare" };
      try {
        const r = await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/verbali/${path}`, { headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token() } });
        if (!r.ok) return { error: "Non riesco a scaricare il verbale" };
        const buf = new Uint8Array(await r.arrayBuffer()); let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        return { b64: btoa(bin), nome: o.pdf.nome || "verbale.pdf" };
      } catch (e) { return { error: "Serve la connessione a internet" }; }
    },
    // collega alla riunione il verbale che sta in Documenti (senza toccare un PDF già caricato nella riunione)
    async verbale_collega(id, docId, nome, kb) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      const a = DB.t.attivita[id]; if (!a || a.deleted_at || a.tipo !== "riunione") return { error: "Riunione non trovata" };
      let o = {}; try { o = JSON.parse(a.odg || "{}"); } catch (e) { }
      const f = Object.assign({}, (o && o.pdf) || {}); f.doc = docId;
      if (!f.path) Object.assign(f, { nome: String(nome || "verbale.pdf").slice(0, 120), data: today(), kb: parseInt(kb, 10) || 0 });
      setPdf(id, f); return { ok: true };
    },
    /* ---------- archivio documenti in PDF ---------- */
    // modifica/elimina: l'amministratore sempre, gli altri solo i documenti caricati da loro (lo verifica anche il database)
    async docs(q) {
      if (!DB.session) return { error: "Non sei collegato" };
      const params = { select: "id,stanza_id,titolo,tipo,data_doc,prot,tags,path,nome_file,kb,caricato_da,creato_il", deleted_at: "is.null", order: "data_doc.desc,creato_il.desc", limit: "1000" };
      q = String(q || "").replace(/[,()*%\\"]/g, " ").trim().slice(0, 80);
      if (q) params.or = `(titolo.ilike.*${q}*,testo.ilike.*${q}*,tags.ilike.*${q}*,prot.ilike.*${q}*)`;
      try { return { docs: await select("documenti", params, await token()) }; } catch (e) { return net(e) || upd4(e); }
    },
    // controllo doppioni: stessa impronta del file o stesso testo (il database lo ricontrolla comunque)
    async doc_doppione(b64, testo) {
      if (!DB.session) return { error: "Non sei collegato" };
      let data; try { data = Uint8Array.from(atob(b64 || ""), c => c.charCodeAt(0)); } catch (e) { return { error: "File non valido" }; }
      return cercaDoppione(data, testo);
    },
    async doc_upload(b64, meta) {
      if (!DB.session) return { error: "Non sei collegato" };
      meta = meta || {};
      let data; try { data = Uint8Array.from(atob(b64 || ""), c => c.charCodeAt(0)); } catch (e) { return { error: "File non valido" }; }
      if (String.fromCharCode(...data.slice(0, 4)) !== "%PDF") return { error: "Il file non sembra un PDF" };
      if (data.length > 30 * 1024 * 1024) return { error: "Il PDF è troppo grande (massimo 30 MB)" };
      if (!/^[0-9a-fA-F-]{36}$/.test(meta.stanza_id || "")) return { error: "Scegli la stanza" };
      if (!roomOk(meta.stanza_id)) return { error: "Puoi caricare solo nella Generale e nelle stanze di cui fai parte" };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.data_doc || "")) return { error: "Indica la data del documento" };
      const dop = await cercaDoppione(data, meta.testo); if (dop.error) return dop;
      if (dop.doppione) return { error: doppioneMsg(dop.doppione), doppione: dop.doppione };
      const id = uuid(), path = `${meta.stanza_id}/${id}.pdf`;
      const row = { id, stanza_id: meta.stanza_id, titolo: clean(meta.titolo, 300) || "Documento", tipo: clean(meta.tipo, 40) || "Documento", data_doc: meta.data_doc,
        prot: clean(meta.prot, 80) || null, tags: JSON.stringify(docTags(meta.tags)), testo: String(meta.testo || "").slice(0, 300000),
        path, nome_file: clean(meta.nome_file, 200), kb: Math.round(data.length / 1024), caricato_da: me(), impronta: dop.impronta };
      try {
        const r = await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/documenti/${path}`, { method: "POST", body: data,
          headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token(), "Content-Type": "application/pdf"} });
        if (!r.ok) { const t = await r.text(); let m = t; try { m = JSON.parse(t).message || t; } catch (e) { } return { error: "Caricamento non riuscito: " + m }; }
        try { await req("POST", "/rest/v1/documenti", { body: [row], token: await token(), prefer: "return=minimal" }); }
        catch (e) {   // la scheda non entra (es. doppione caricato da un altro nello stesso istante): si toglie anche il file
          try { await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/documenti`, { method: "DELETE", body: JSON.stringify({ prefixes: [path] }),
            headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token(), "Content-Type": "application/json" } }); } catch (x) { }
          if (/documenti_(impronta|testo)_unic/.test(e.message || "") || e.status === 409) return { error: "Questo PDF è già nell’archivio: l’ha appena caricato qualcun altro" };
          throw e;
        }
      } catch (e) { return net(e) || upd4(e); }
      return { ok: true, id };
    },
    async doc_update(id, meta) {
      const own = await docMio(id); if (own.error) return own;
      meta = meta || {}; const ch = {};
      if ("titolo" in meta) ch.titolo = clean(meta.titolo, 300) || "Documento";
      if ("tipo" in meta) ch.tipo = clean(meta.tipo, 40) || "Documento";
      if (/^\d{4}-\d{2}-\d{2}$/.test(meta.data_doc || "")) ch.data_doc = meta.data_doc;
      if ("prot" in meta) ch.prot = clean(meta.prot, 80) || null;
      if ("tags" in meta) ch.tags = JSON.stringify(docTags(meta.tags));
      try { await update("documenti", { id: "eq." + id }, ch, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async doc_delete(id) {
      const own = await docMio(id); if (own.error) return own;
      try {
        await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/documenti`, { method: "DELETE", body: JSON.stringify({ prefixes: [own.path] }),
          headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token(), "Content-Type": "application/json" } });
        await update("documenti", { id: "eq." + id }, { deleted_at: nowIso(), testo: null }, await token());
      } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async doc_testo(id) {
      if (!DB.session) return { error: "Non sei collegato" };
      if (!/^[0-9a-fA-F-]{36}$/.test(id || "")) return { error: "Documento non valido" };
      try { const r = await select("documenti", { select: "testo", id: "eq." + id, deleted_at: "is.null" }, await token());
        return r && r[0] ? { testo: r[0].testo || "" } : { error: "Documento non trovato" }; } catch (e) { return net(e) || { error: e.message }; }
    },
    async doc_link(id) {
      try {
        const r = await select("documenti", { select: "path", id: "eq." + id }, await token());
        if (!r[0]) return { error: "Documento non trovato" };
        const s = await req("POST", "/storage/v1/object/sign/documenti/" + r[0].path, { body: { expiresIn: 600 }, token: await token() });
        return { url: CONFIG.supabaseUrl + "/storage/v1" + (s.signedURL || s.signedUrl) };
      } catch (e) { return net(e) || { error: e.message }; }
    },
    /* ---------- Varie ed eventuali: chiunque propone, l'amministratore sceglie cosa portare in consiglio ---------- */
    async varie() {
      if (!DB.session) return { error: "Non sei collegato" };
      try { return { varie: await select("varie", { select: "id,titolo,testo,proposto_da,stato,ordine,seduta,riunione_id,creato_il", deleted_at: "is.null", order: "ordine.asc,creato_il.asc", limit: "1000" }, await token()) }; }
      catch (e) { return net(e) || upd4(e); }
    },
    async varie_save(id, v) {
      if (!me()) return { error: "Non sei collegato" };
      v = v || {}; const titolo = clean(v.titolo, 200), testo = String(v.testo || "").trim().slice(0, 4000) || null;
      if (!titolo) return { error: "Scrivi l'argomento" };
      try {
        if (id) await update("varie", { id: "eq." + id }, { titolo, testo }, await token());
        else await req("POST", "/rest/v1/varie", { body: [{ id: uuid(), titolo, testo, proposto_da: me(), stato: "proposta", ordine: Number.isInteger(v.ordine) ? v.ordine : 0,
          seduta: /^\d{4}-\d{2}-\d{2}$/.test(v.seduta || "") ? v.seduta : null, riunione_id: /^[0-9a-fA-F-]{36}$/.test(v.riunione_id || "") ? v.riunione_id : null }], token: await token(), prefer: "return=minimal" });
      } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async varie_delete(id) {
      try { await update("varie", { id: "eq." + id }, { deleted_at: nowIso() }, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async varie_ordine(id, ordine) {   // chiunque può riordinare il blocco appunti
      if (!me()) return { error: "Non sei collegato" };
      try { await update("varie", { id: "eq." + id }, { ordine: Math.max(0, Math.min(10000, parseInt(ordine) || 0)) }, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async varie_collega(rid, giorno) {   // alla convocazione: gli appunti ancora liberi vanno a quella riunione
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      if (!/^[0-9a-fA-F-]{36}$/.test(rid || "") || !/^\d{4}-\d{2}-\d{2}$/.test(giorno || "")) return { error: "Riunione non valida" };
      try { await update("varie", { seduta: "is.null", deleted_at: "is.null" }, { seduta: giorno, riunione_id: rid }, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async varie_admin(id, ch) {   // stato / ordine / seduta: solo l'amministratore (lo impone anche il database)
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      const o = {}; ch = ch || {};
      if (["proposta", "scelta", "presentata", "scartata"].includes(ch.stato)) o.stato = ch.stato;
      if (Number.isInteger(ch.ordine)) o.ordine = Math.max(0, Math.min(10000, ch.ordine));
      if ("seduta" in ch) o.seduta = /^\d{4}-\d{2}-\d{2}$/.test(ch.seduta || "") ? ch.seduta : null;
      try { await update("varie", { id: "eq." + id }, o, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    /* ---------- testi modificabili dall'amministratore (es. invito al CdI) ---------- */
    /* ---------- rilasci: quale versione usa la web app di tutti ---------- */
    async rilasci() {
      if (!DB.session) return { error: "Non sei collegato" };
      try { return { rilasci: await select("rilasci", { select: "id,versione,rilasciata_il", order: "id.desc", limit: "8" }, await token()) }; }
      catch (e) { return net(e) || upd4(e); }
    },
    async testo_get(k) {
      if (!DB.session) return { error: "Non sei collegato" };
      try { const r = await select("testi", { select: "testo", chiave: "eq." + k }, await token()); return { testo: r[0] ? r[0].testo : null }; }
      catch (e) { return net(e) || upd4(e); }
    },
    async testo_set(k, testo) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      if (!/^[a-z_]{2,40}$/.test(k || "")) return { error: "Testo non valido" };
      testo = String(testo || "").slice(0, k.startsWith("admin_") ? 20000 : 4000); if (!testo.trim()) return { error: "Il testo è vuoto" };
      try { await req("POST", "/rest/v1/testi?on_conflict=chiave", { body: [{ chiave: k, testo, aggiornato_il: nowIso() }], token: await token(), prefer: "resolution=merge-duplicates,return=minimal" }); }
      catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    /* ---------- Composizione del Consiglio (la modifica solo l'amministratore) ---------- */
    async consiglio() {
      if (!DB.session) return { error: "Non sei collegato" };
      try { return { consiglio: await select("consiglio", { select: "id,mandato,componente,nome,ordine,cariche,membro_id,note", deleted_at: "is.null", order: "ordine.asc,nome.asc", limit: "200" }, await token()) }; }
      catch (e) { return net(e) || upd4(e); }
    },
    async consiglio_save(id, p) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      p = p || {}; const nome = clean(p.nome, 120);
      if (!nome) return { error: "Scrivi il nome" };
      if (!["dirigente", "genitore", "docente", "ata"].includes(p.componente)) return { error: "Scegli la componente" };
      const ok = ["presidente", "vicepresidente", "segretario", "giunta", "garanzia", "gli"], car = {};
      for (const [k, v] of Object.entries(p.cariche || {})) if (ok.includes(k) && ["proposta", "approvata"].includes(v)) car[k] = v;
      const row = { nome, componente: p.componente, ordine: Math.max(0, Math.min(1000, parseInt(p.ordine) || 0)), cariche: JSON.stringify(car),
        membro_id: /^[0-9a-fA-F-]{36}$/.test(p.membro_id || "") ? p.membro_id : null, note: clean(p.note, 300) };
      try {
        if (id) await update("consiglio", { id: "eq." + id }, row, await token());
        else await req("POST", "/rest/v1/consiglio", { body: [{ id: uuid(), ...row }], token: await token(), prefer: "return=minimal" });
      } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async consiglio_delete(id) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await update("consiglio", { id: "eq." + id }, { deleted_at: nowIso() }, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    /* ---------- Guida ai plessi: responsabili per anno scolastico ---------- */
    async plessi() {
      if (!DB.session) return { error: "Non sei collegato" };
      try { return { plessi: await select("plessi", { select: "id,anno,nome,ordine,responsabili,note,aggiornato_il", deleted_at: "is.null", order: "anno.desc,ordine.asc,nome.asc", limit: "500" }, await token()) }; }
      catch (e) { return net(e) || upd4(e); }
    },
    async plesso_save(id, p) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      p = p || {}; const anno = String(p.anno || ""), nome = clean(p.nome, 120);
      if (!/^\d{4}\/\d{2}$/.test(anno)) return { error: "Anno scolastico non valido" };
      if (!nome) return { error: "Scrivi il nome del plesso" };
      const resp = (Array.isArray(p.responsabili) ? p.responsabili : []).map(r => ({ ruolo: clean(r.ruolo, 80), nome: clean(r.nome, 120), note: clean(r.note, 160) }))
        .filter(r => r.ruolo || r.nome).slice(0, 40);
      const row = { anno, nome, ordine: Math.max(0, Math.min(1000, parseInt(p.ordine) || 0)), responsabili: JSON.stringify(resp), note: String(p.note || "").trim().slice(0, 2000) || null };
      try {
        if (id) await update("plessi", { id: "eq." + id }, row, await token());
        else await req("POST", "/rest/v1/plessi", { body: [{ id: uuid(), ...row }], token: await token(), prefer: "return=minimal" });
      } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async plesso_delete(id) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      try { await update("plessi", { id: "eq." + id }, { deleted_at: nowIso() }, await token()); } catch (e) { return net(e) || upd4(e); }
      return { ok: true };
    },
    async plessi_copia(da, a) {   // nuovo anno scolastico partendo dal precedente
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      if (!/^\d{4}\/\d{2}$/.test(da || "") || !/^\d{4}\/\d{2}$/.test(a || "")) return { error: "Anno scolastico non valido" };
      try {
        const src = await select("plessi", { select: "nome,ordine,responsabili,note", anno: "eq." + da, deleted_at: "is.null" }, await token());
        const gia = await select("plessi", { select: "id", anno: "eq." + a, deleted_at: "is.null" }, await token());
        if (gia.length) return { error: `L'anno ${a} c'è già` };
        if (src.length) await req("POST", "/rest/v1/plessi", { body: src.map(r => ({ nome: r.nome, ordine: r.ordine, responsabili: r.responsabili, note: r.note, id: uuid(), anno: a })), token: await token(), prefer: "return=minimal" });
        return { ok: true, n: src.length };
      } catch (e) { return net(e) || upd4(e); }
    },
    /* ---------- stampa / PDF: apre una pagina pronta da stampare o salvare in PDF ---------- */
    print_html(html, titolo) {
      const w = window.open("", "_blank");
      if (!w) return { error: "Il browser ha bloccato la finestra: consenti i pop-up per questa app" };
      w.document.open(); w.document.write(html); w.document.close(); w.document.title = titolo || "Stampa";
      setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 400);
      return { ok: true };
    },
    /* ---------- copia di sicurezza (solo amministratore): un file zip con tutti i dati e i PDF ---------- */
    async backup(onStep) {
      if (!isAdmin()) return { error: "Solo l'amministratore" };
      const step = t => { try { onStep && onStep(t); } catch (e) { } };
      const TAB = ["membri", "stanze", "stanza_membri", "attivita", "followup", "commenti", "documenti", "varie", "plessi", "novita", "idee"];
      const files = [], dati = {}, enc = new TextEncoder();
      try {
        for (const t of TAB) {
          step("Leggo " + t + "…"); dati[t] = [];
          for (let off = 0; ; off += 1000) {
            let r; try { r = await select(t, { select: "*", limit: "1000", offset: String(off) }, await token()); } catch (e) { if (e.status === 404) break; throw e; }
            dati[t].push(...r); if (r.length < 1000) break;
          }
          files.push([`dati/${t}.json`, enc.encode(JSON.stringify(dati[t], null, 1))]);
        }
        const pdf = [];
        for (const d of dati.documenti || []) if (!d.deleted_at && d.path) pdf.push(["documenti", d.path, `documenti/${(d.data_doc || "")}_${safeName(d.titolo)}_${d.id.slice(0, 8)}.pdf`]);
        for (const a of dati.attivita || []) { let o = {}; try { o = JSON.parse(a.odg || "{}"); } catch (e) { } if (!a.deleted_at && o && o.pdf && o.pdf.path) pdf.push(["verbali", o.pdf.path, `verbali/${a.giorno || ""}_${safeName(a.titolo)}_${a.id.slice(0, 8)}.pdf`]); }
        let i = 0;
        for (const [bucket, path, name] of pdf) {
          step(`Scarico i PDF (${++i} di ${pdf.length})…`);
          const r = await fetch(`${CONFIG.supabaseUrl}/storage/v1/object/${bucket}/${path}`, { headers: { apikey: CONFIG.supabaseKey, Authorization: "Bearer " + await token() } });
          if (r.ok) files.push([name, new Uint8Array(await r.arrayBuffer())]);
        }
        const oggi = today();
        files.unshift(["LEGGIMI.txt", enc.encode(`Copia di sicurezza dell'app Consiglio d'Istituto del ${oggi}.\nCartella dati: una tabella per file (JSON). Cartelle documenti e verbali: i PDF.\nLe password non ci sono: nessuno le può vedere, nemmeno l'amministratore.\n`)]);
        step("Preparo il file…");
        const blob = zipStore(files), url = URL.createObjectURL(blob), aEl = document.createElement("a");
        aEl.href = url; aEl.download = `backup-consiglio-istituto-${oggi}.zip`; document.body.append(aEl); aEl.click(); aEl.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        return { ok: true, n: files.length, kb: Math.round(blob.size / 1024) };
      } catch (e) { return net(e) || { error: e.message }; }
    },
    async update_info() { return { version: CONFIG.version, web: true }; },
  };
  const safeName = s => String(s || "file").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "file";
  // zip senza compressione (i PDF sono già compressi): intestazioni locali, directory centrale, CRC32
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zipStore(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)), dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate());
    for (const [name, data] of files) {
      const n = enc.encode(name), c = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
      h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true); h.setUint16(28, 0, true);
      parts.push(h, n, data);
      const ce = new DataView(new ArrayBuffer(46));
      ce.setUint32(0, 0x02014b50, true); ce.setUint16(4, 20, true); ce.setUint16(6, 20, true); ce.setUint16(8, 0x0800, true); ce.setUint16(10, 0, true); ce.setUint16(12, dt, true); ce.setUint16(14, dd, true);
      ce.setUint32(16, c, true); ce.setUint32(20, data.length, true); ce.setUint32(24, data.length, true); ce.setUint16(28, n.length, true); ce.setUint32(42, off, true);
      central.push(ce, n); off += 30 + n.length + data.length;
    }
    const csize = central.reduce((s, x) => s + x.byteLength, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, end], { type: "application/zip" });
  }
  function setPdf(id, pdf) {
    const a = DB.t.attivita[id]; let o = {}; try { o = JSON.parse(a.odg || "{}"); } catch (e) { }
    if (Array.isArray(o)) o = { punti: o };
    o.pdf = pdf; write("attivita", { id, odg: cleanOdg(o) }); save(); kick();
  }
  function docTags(v) {
    if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { v = v.split(","); } }
    const out = [];
    for (const t of Array.isArray(v) ? v : []) { const x = String(t).replace(/\s+/g, " ").trim().slice(0, 40); if (x && !out.some(o => o.toLowerCase() === x.toLowerCase())) out.push(x); }
    return out.slice(0, 20);
  }
  function upd4(e) {
    if (e.status === 404 || /Could not find|does not exist|relation/.test(e.message)) return { error: "Il database va aggiornato: l'amministratore deve eseguire supabase_aggiornamento_4.sql" };
    return { error: e.message };
  }


  /* ---------- Face ID / impronta (WebAuthn, passkey del telefono) ----------
     Si crea una passkey che resta nel telefono. Dove il telefono lo permette (estensione PRF:
     iPhone con iOS 18 o più recente, Android con Chrome recente) la passkey produce anche una chiave segreta,
     da cui si ricava la chiave AES che cifra le chiavi della sessione: senza volto o impronta non si decifrano.
     Dove PRF manca, Face ID fa solo da serratura dell'app (la sessione resta nel telefono). */
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const rand = n => crypto.getRandomValues(new Uint8Array(n));
  function bioName() { const u = navigator.userAgent; return /iPhone/.test(u) ? "Face ID" : /iPad|Macintosh/.test(u) ? "Touch ID o Face ID" : "impronta o volto"; }
  async function bioAvailable() {
    try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); }
    catch (e) { return false; }
  }
  async function deriveKey(prfOut, salt) {
    const base = await crypto.subtle.importKey("raw", prfOut, "HKDF", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: new TextEncoder().encode("cdi-sessione") },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function sealSession() {
    if (!bioKey || !DB.session) return;
    const iv = rand(12);
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, bioKey, new TextEncoder().encode(JSON.stringify(DB.session)));
    DB.bio.iv = b64(iv); DB.bio.ct = b64(ct);
  }
  async function bioAssert(credId, salt) {
    const cred = await navigator.credentials.get({ publicKey: {
      challenge: rand(32), rpId: location.hostname, userVerification: "required", timeout: 60000,
      allowCredentials: [{ type: "public-key", id: unb64(credId) }],
      extensions: { prf: { eval: { first: unb64(salt) } } } } });
    const r = cred.getClientExtensionResults && cred.getClientExtensionResults();
    return r && r.prf && r.prf.results && r.prf.results.first || null;
  }
  const bioError = e => (e && e.name === "NotAllowedError") ? "Riconoscimento annullato o non riuscito: riprova" : ("Non riesco a usare " + bioName() + ": " + (e && e.message || e));

  Object.assign(API, {
    async bio_status() { return { available: await bioAvailable(), enabled: !!DB.bio, strong: !!(DB.bio && DB.bio.prf), name: bioName() }; },

    async bio_enable() {
      if (!DB.session) return { error: "Prima accedi con nome utente e password" };
      if (!(await bioAvailable())) return { error: "Questo dispositivo non ha " + bioName() + " (o non è attivo nelle impostazioni)" };
      const salt = rand(32);
      try {
        const cred = await navigator.credentials.create({ publicKey: {
          challenge: rand(32), rp: { name: "Consiglio d'Istituto", id: location.hostname },
          user: { id: rand(16), name: toUser(DB.me && DB.me.email) || "utente", displayName: (DB.me && DB.me.nome) || "Consiglio d'Istituto" },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "preferred", userVerification: "required" },
          timeout: 60000, extensions: { prf: { eval: { first: salt } } } } });
        const credId = b64(cred.rawId);
        const ext = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
        let out = ext.prf && ext.prf.results && ext.prf.results.first;
        if (!out && ext.prf && ext.prf.enabled) out = await bioAssert(credId, b64(salt));   // alcuni telefoni la danno solo al primo uso
        DB.bio = { credId, salt: b64(salt), prf: !!out };
        if (out) { bioKey = await deriveKey(out, salt); await sealSession(); }
        unlocked = true; save();
        return { ok: true, strong: !!out, name: bioName() };
      } catch (e) { return { error: bioError(e) }; }
    },

    async bio_disable() {
      DB.bio = null; bioKey = null; unlocked = !!DB.session; save();
      return { ok: true };
    },

    async bio_unlock() {
      if (!DB.bio) return status();
      try {
        const out = await bioAssert(DB.bio.credId, DB.bio.salt);
        if (DB.bio.prf) {
          if (!out) return { error: "Il riconoscimento non ha restituito la chiave: entra con la password" };
          bioKey = await deriveKey(out, unb64(DB.bio.salt));
          const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(DB.bio.iv) }, bioKey, unb64(DB.bio.ct));
          DB.session = JSON.parse(new TextDecoder().decode(pt));
        }
        unlocked = true;
        await syncSafely();
        reportUse(true);
        return status();
      } catch (e) { return { error: bioError(e) }; }
    },
  });

  window.WEBAPI = API;
  // sincronizza da solo: all'apertura, ogni minuto con l'app aperta, e quando si torna sull'app
  // con Face ID attivo, se l'app resta in sottofondo più di un minuto si richiude (come l'app Finanze)
  let hiddenAt = 0;
  setInterval(() => { if (document.visibilityState === "visible") { syncSafely(); reportUse(); } }, 60000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
    if (DB.bio && unlocked && hiddenAt && Date.now() - hiddenAt > 60000) {
      unlocked = false;
      if (DB.bio.prf) { DB.session = null; bioKey = null; }
    }
    syncSafely(); reportUse();
  });
  window.addEventListener("online", syncSafely);
  if (DB.session) { syncSafely(); reportUse(); }
})();
