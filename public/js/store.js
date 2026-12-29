// Toestand van de app. Met een account: een offline-kopie in deze browser, gesynchroniseerd met Supabase.
// Als gast (rondkijken zonder account) staat alles alleen in deze tab (sessionStorage) en is het weg als je hem sluit.
// Zonder Supabase-configuratie werkt de app zoals vroeger: alles in deze browser.
import { CONFIG } from './config.js';

const PREFIX = 'kotobasen:v1:';
const UNDO_MAX = 25;
const LOG_MAX = 3000;
const LIJST_MAX = { oefen: 600, examens: 60, schrift: 100 };

let state = null;
let uid = 'local';
const listeners = new Set();
const undoStack = [];

export function defaultState() {
  const now = Date.now();
  return {
    v: 1,
    profile: { name: '', onboarded: false, path: null, createdAt: now, updatedAt: 0 },
    settings: {
      newPerDay: 10, retention: 0.9, sound: true, volume: 0.6, tts: true, mic: false,
      furigana: 'altijd', handschrift: false, maxReviews: 120, meerkeuze: false,
      updatedAt: 0, // standaardwaarden zijn nooit "nieuwer" dan wat je zelf koos (zie merge)
    },
    cards: {},         // id -> FSRS-kaart
    skill: { theta: { kana: 0, vocab: 0, kanji: 0, grammar: 0 }, n: { kana: 0, vocab: 0, kanji: 0, grammar: 0 }, b: {}, updatedAt: 0 },
    conf: {},          // verwarringen: id -> { gegeven teken: aantal }
    log: [],           // { t, id, g, ok, ms, f }
    daily: {},         // 'YYYY-MM-DD' -> { reviews, correct, nieuw, ms }
    stamps: [],        // datums waarop je een stempel kreeg
    notes: {},         // eigen ezelsbruggetjes: id -> { tekst, at }
    behaald: {},       // stations waarvan je de stationstoets foutloos maakte: stationId -> { t }
    tips: [],          // tips in context die je al zag
    oefen: [],         // wat je bij Oefenen deed: { t, s: soort, v: variant, n: vragen, ok: goed, ms }
    examens: [],       // proefexamens: { t, delen: {…}, totaal, geslaagd, ms }
    schrift: [],       // je dagboekstukjes met de verbetering: { t, tekst, beter }
    updatedAt: now,
  };
}

export const today = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

function key(u = uid) { return PREFIX + u; }

const GAST = 'kotobasen:gast'; // los van de gegevens zelf (die staan onder key('gast'))
const opslag = (u = uid) => (u === 'gast' ? sessionStorage : localStorage);
export const isGast = () => uid === 'gast';

export function loadLocal(u = 'local', { stil = false } = {}) {
  uid = u;
  try {
    const raw = opslag(u).getItem(key(u));
    state = raw ? upgrade(JSON.parse(raw)) : defaultState();
  } catch (e) {
    console.warn('Kon lokale voortgang niet lezen', e);
    state = defaultState();
  }
  undoStack.length = 0;
  if (!stil) emit();
  return state;
}

function upgrade(s) {
  const d = defaultState();
  return {
    ...d, ...s,
    profile: { ...d.profile, ...(s.profile || {}) },
    settings: { ...d.settings, ...(s.settings || {}) },
    skill: { ...d.skill, ...(s.skill || {}), theta: { ...d.skill.theta, ...(s.skill?.theta || {}) }, n: { ...d.skill.n, ...(s.skill?.n || {}) } },
    // Oudere opslag zonder stationstoets: null betekent "bereken uit je voortgang" (zie engine.behaaldMap).
    behaald: 'behaald' in s ? s.behaald : null,
  };
}

export const get = () => state;
export const currentUid = () => uid;

function saveLocal() {
  try { opslag().setItem(key(), JSON.stringify(state)); }
  catch (e) { console.warn('Opslaan in deze browser mislukt', e); }
}

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit() { for (const fn of listeners) fn(state); }

// Pas de toestand aan. Met undo:'label' kun je de wijziging terugdraaien.
export function update(fn, opts = {}) {
  const before = opts.undo ? structuredClone(state) : null;
  fn(state);
  if (state.log.length > LOG_MAX) state.log.splice(0, state.log.length - LOG_MAX);
  for (const [k, max] of Object.entries(LIJST_MAX)) if (state[k]?.length > max) state[k].splice(0, state[k].length - max);
  state.updatedAt = Date.now();
  if (before) {
    undoStack.push({ label: opts.undo, state: before, at: Date.now() });
    if (undoStack.length > UNDO_MAX) undoStack.shift();
  }
  saveLocal();
  if (!opts.silent) emit();
  schedulePush();
}

export function canUndo() { return undoStack.length > 0; }
export function peekUndo() { return undoStack[undoStack.length - 1] || null; }
export function undo() {
  const item = undoStack.pop();
  if (!item) return null;
  const nu = JSON.stringify(state.settings);
  const gewist = state.gewist;
  state = item.state;
  if (state.gewist !== gewist) state.gewist = Date.now();
  // Een teruggedraaide instelling is ook een keuze: die moet het winnen van de kopie op de server.
  if (JSON.stringify(state.settings) !== nu) state.settings = { ...state.settings, updatedAt: Date.now() };
  state.updatedAt = Date.now();
  saveLocal();
  emit();
  schedulePush();
  return item.label;
}

export function replaceAll(next, label) {
  if (label) undoStack.push({ label, state: structuredClone(state), at: Date.now() });
  state = upgrade(next);
  state.updatedAt = state.gewist = Date.now();
  saveLocal();
  emit();
  schedulePush();
}

// ---------- Samenvoegen (voor sync tussen apparaten) ----------
export function merge(a, b) {
  if (!a) return upgrade(b);
  if (!b) return upgrade(a);
  // Is op een apparaat alles gewist (of een back-up teruggezet), dan komen de oude kaarten van een ander apparaat niet terug.
  if ((a.gewist || 0) !== (b.gewist || 0)) return upgrade((a.gewist || 0) > (b.gewist || 0) ? a : b);
  const out = upgrade(a);
  const newer = (x, y) => ((x?.updatedAt || 0) >= (y?.updatedAt || 0) ? x : y);
  out.profile = { ...newer(a.profile, b.profile) };
  // Een lege (nieuwe) toestand mag een account dat al begonnen is niet terugzetten naar "kies waar je instapt".
  const leeg = (x) => !Object.keys(x.cards || {}).length;
  for (const [x, y] of [[a, b], [b, a]]) {
    if (x.profile?.onboarded && !y.profile?.onboarded && leeg(y)) out.profile = { ...x.profile };
  }
  out.settings = { ...newer(a.settings, b.settings) };
  out.skill = structuredClone(newer(a.skill, b.skill));
  out.cards = { ...a.cards };
  for (const [id, cb] of Object.entries(b.cards || {})) {
    const ca = out.cards[id];
    if (!ca || (cb.last || 0) > (ca.last || 0) || ((cb.last || 0) === (ca.last || 0) && (cb.reps || 0) > (ca.reps || 0))) out.cards[id] = cb;
    // Schrijven heeft een eigen kaart (w): ook daarvan de laatste.
    const w = [ca?.w, cb.w].filter(Boolean).sort((x, y) => (y.last || 0) - (x.last || 0))[0];
    if (w && out.cards[id].w !== w) out.cards[id] = { ...out.cards[id], w };
  }
  const seen = new Set();
  out.log = [...(a.log || []), ...(b.log || [])]
    .filter((e) => { const k = e.t + '|' + e.id; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((x, y) => x.t - y.t).slice(-LOG_MAX);
  out.daily = { ...a.daily };
  for (const [d, v] of Object.entries(b.daily || {})) {
    const o = out.daily[d] || {};
    out.daily[d] = Object.fromEntries([...new Set([...Object.keys(o), ...Object.keys(v)])].map((k) => [k, Math.max(o[k] || 0, v[k] || 0)]));
  }
  out.conf = structuredClone(a.conf || {});
  for (const [id, m] of Object.entries(b.conf || {})) {
    out.conf[id] = out.conf[id] || {};
    for (const [k, n] of Object.entries(m)) out.conf[id][k] = Math.max(out.conf[id][k] || 0, n);
  }
  out.notes = { ...(a.notes || {}) };
  for (const [id, n] of Object.entries(b.notes || {})) if (!out.notes[id] || (n.at || 0) > (out.notes[id].at || 0)) out.notes[id] = n;
  out.stamps = [...new Set([...(a.stamps || []), ...(b.stamps || [])])].sort();
  out.behaald = a.behaald || b.behaald ? { ...(b.behaald || {}), ...(a.behaald || {}) } : null;
  // Lijsten met een tijdstip: alles van beide apparaten, elk stukje één keer.
  for (const [k, max] of Object.entries(LIJST_MAX)) {
    const opTijd = new Map([...(b[k] || []), ...(a[k] || [])].map((x) => [x.t, x]));
    out[k] = [...opTijd.values()].sort((x, y) => x.t - y.t).slice(-max);
  }
  out.tips = [...new Set([...(a.tips || []), ...(b.tips || [])])];
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

// ---------- Supabase ----------
let sb = null;
let session = null;
let pushTimer = null;
const syncListeners = new Set();
let syncStatus = { state: 'lokaal', at: 0, msg: '' };

export const hasBackend = () => Boolean(CONFIG.supabaseUrl && CONFIG.supabaseAnonKey && window.supabase);
export const getSession = () => session;
export const getSyncStatus = () => syncStatus;
export function onSync(fn) { syncListeners.add(fn); return () => syncListeners.delete(fn); }
function setSync(s, msg = '') { syncStatus = { state: s, at: Date.now(), msg }; for (const fn of syncListeners) fn(syncStatus); }

export async function initBackend() {
  if (!hasBackend()) { loadLocal('local'); setSync('lokaal'); return null; }
  sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
  const { data } = await sb.auth.getSession();
  session = data.session;
  if (session) await adoptUser(session.user.id);
  else if (sessionStorage.getItem(GAST)) { loadLocal('gast'); setSync('gast'); }
  else { loadLocal('local'); setSync('uitgelogd'); }
  sb.auth.onAuthStateChange(async (event, s) => {
    const prev = session?.user?.id;
    session = s;
    if (event === 'SIGNED_IN' && s && s.user.id !== prev) await adoptUser(s.user.id);
    if (event === 'SIGNED_OUT') { sessionStorage.removeItem(GAST); loadLocal('local'); setSync('uitgelogd'); }
  });
  window.addEventListener('online', () => pushNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pushNow(); });
  return sb;
}

// Zolang je voortgang na het inloggen nog van de server komt, weet de app niet of je al begonnen bent.
// Dan toont hij geen startscherm ("Hoe ver ben je al?"), maar wacht hij even.
let laden = false;
let opgehaald = false; // is de voortgang van de server al samengevoegd? Eerder mogen we er niets overheen schrijven.
export const isLaden = () => laden;

// Bij inloggen: lokale gastvoortgang + opgeslagen accountvoortgang + server samenvoegen.
async function adoptUser(id) {
  laden = true;
  try { await adoptUser_(id); } finally { laden = false; emit(); }
}
async function adoptUser_(id) {
  // Wat je als gast deed (deze tab) en oude voortgang van vóór de accounts (deze browser) neem je mee.
  const lees = (opsl, k) => { try { return JSON.parse(opsl.getItem(k) || 'null'); } catch { return null; } };
  const gasten = [lees(sessionStorage, key('gast')), lees(localStorage, key('local'))].filter((g) => g && (Object.keys(g.cards || {}).length || g.profile?.onboarded))
    // Instellingen van het rondkijken tellen alleen als je account er zelf nog geen heeft.
    .map((g) => ({ ...g, settings: { ...g.settings, updatedAt: Math.min(1, g.settings?.updatedAt || 0) }, skill: { ...g.skill, updatedAt: Math.min(1, g.skill?.updatedAt || 0) } }));
  sessionStorage.removeItem(GAST);
  loadLocal(id, { stil: true });
  let merged = state;
  for (const g of gasten) merged = merge(merged, { ...g, gewist: merged.gewist });
  if (gasten.length) { sessionStorage.removeItem(key('gast')); localStorage.removeItem(key('local')); }
  setSync('bezig');
  opgehaald = false;
  try {
    const { data, error } = await sb.from('progress').select('data, updated_at').eq('user_id', id).maybeSingle();
    if (error) throw error;
    if (data?.data) merged = merge(merged, data.data);
    state = upgrade(merged);
    opgehaald = true;
    saveLocal();
    laden = false;
    emit();
    await pushNow();
  } catch (e) {
    console.warn(e);
    state = upgrade(merged); saveLocal(); laden = false; emit();
    setSync('fout', 'Synchroniseren lukt nu niet. Je voortgang staat veilig in deze browser en wordt later verstuurd.');
  }
}

function schedulePush() {
  if (!sb || !session) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(pushNow, 2500);
}

export async function pushNow() {
  clearTimeout(pushTimer);
  if (!sb || !session || !state || laden || uid !== session.user.id) return;
  if (!navigator.onLine) { setSync('offline', 'Je bent offline. Je voortgang wordt verstuurd zodra je weer verbinding hebt.'); return; }
  setSync('bezig');
  // Lukte het ophalen bij het inloggen niet? Dan eerst alsnog samenvoegen, anders wis je wat er op de server staat.
  if (!opgehaald) {
    const { data, error } = await sb.from('progress').select('data, updated_at').eq('user_id', uid).maybeSingle();
    if (error) { console.warn(error); setSync('fout', 'Opslaan in je account lukt nu niet. Je voortgang staat veilig in deze browser.'); return; }
    if (data?.data) { state = merge(state, data.data); saveLocal(); emit(); }
    opgehaald = true;
  }
  const { error } = await sb.from('progress').upsert({ user_id: session.user.id, data: state, updated_at: new Date().toISOString() });
  if (error) { console.warn(error); setSync('fout', 'Opslaan in je account mislukte: ' + error.message); }
  else setSync('ok');
}

export async function signUp(email, password) {
  const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } });
  if (error) throw error;
  return data;
}
export async function signIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}
export async function resetPassword(email) {
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
  if (error) throw error;
}
export async function signOut() {
  await pushNow();
  await sb.auth.signOut();
}
export async function accessToken() {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.access_token || null;
}

// Rondkijken zonder account: niets wordt bewaard buiten deze tab.
export function startGast() {
  sessionStorage.setItem(GAST, '1');
  // Oude voortgang van vóór de accounts staat nog in deze browser: laat die zien, maar sla niets meer op in localStorage.
  const oud = localStorage.getItem(key('local'));
  if (oud && !sessionStorage.getItem(key('gast'))) sessionStorage.setItem(key('gast'), oud);
  loadLocal('gast');
  setSync('gast');
}
export function stopGast() {
  sessionStorage.removeItem(GAST);
  sessionStorage.removeItem(key('gast'));
  loadLocal('local');
  setSync(hasBackend() ? 'uitgelogd' : 'lokaal');
}
