// Opstarten, navigatie, kopbalk en ongedaan maken.
import { initBackend, get, subscribe, onSync, getSyncStatus, undo, canUndo, peekUndo, hasBackend, getSession } from './store.js';
import { nextNewItems, item, zetGeluid, buildSession } from './engine.js';
import { sfx, ttsSupported, hasJapaneseVoice } from './audio.js';
zetGeluid(() => ttsSupported() && hasJapaneseVoice());
import { toast } from './ui.js';
import { renderVandaag } from './views/vandaag.js';
import { renderLijnen } from './views/lijnen.js';
import { renderLastig } from './views/lastig.js';
import { renderInstellingen } from './views/instellingen.js';
import { renderStart } from './views/start.js';
import { renderLes } from './views/les.js';
import { renderLezen, renderMethode } from './views/lezen.js';
import { renderPraten } from './views/praten.js';
import { renderVoortgang } from './views/voortgang.js';
import { isRitActief, ritUndo, startRit } from './views/rit.js';

const view = document.getElementById('view');

const routes = {
  vandaag: renderVandaag,
  lijnen: renderLijnen,
  lastig: renderLastig,
  instellingen: renderInstellingen,
  start: renderStart,
  les: renderLes,
  lezen: renderLezen,
  praten: renderPraten,
  voortgang: renderVoortgang,
  methode: renderMethode,
};

export function go(path) { if (location.hash !== '#/' + path) location.hash = '#/' + path; else route(); }

function route() {
  const [name, ...rest] = (location.hash.replace(/^#\/?/, '') || 'vandaag').split('/');
  const s = get();
  let target = routes[name] ? name : 'vandaag';
  if (!s.profile.onboarded && target !== 'instellingen' && target !== 'methode') target = 'start';
  const navNaam = target === 'lastig' ? 'voortgang' : target;
  document.querySelectorAll('[data-nav]').forEach((a) => { if (a.dataset.nav === navNaam) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  view.innerHTML = '';
  view.removeAttribute('style');
  view.className = 'view-' + target;
  routes[target](view, rest.map(decodeURIComponent));
  view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  applyBodyPrefs();
  updateLED();
}

function applyBodyPrefs() {
  const st = get().settings;
  document.body.classList.toggle('hand', Boolean(st.handschrift));
  document.body.classList.remove('furi-altijd', 'furi-nooit', 'furi-hover');
  document.body.classList.add('furi-' + st.furigana);
}

// LED-display: wisselt tussen Japans en Nederlands, zoals op het perron. Tik erop en je rijdt meteen naar die halte.
let ledTimer = null;
const haltenaam = (it) => it.type === 'kana' ? it.rowName : it.type === 'vocab' ? it.stationName : it.lesson.titel;
function updateLED() {
  const el = document.querySelector('.led-tekst');
  if (!el) return;
  const s = get();
  const next = nextNewItems(1, s)[0];
  const led = document.getElementById('led');
  let jp, nl;
  if (!s.profile.onboarded) { jp = 'まもなく 発車します'; nl = matchMedia('(max-width: 720px)').matches ? 'Kies je start' : 'Kies hieronder waar je instapt'; led.title = 'Kies waar je instapt'; }
  else if (next) {
    const naam = haltenaam(item(next));
    jp = `次は ${naam}`; nl = `Volgende halte: ${naam}`;
    led.title = `Tik om meteen naar ${naam} te rijden`;
  } else { jp = '終点です'; nl = 'Eindstation: alles geïntroduceerd'; led.title = 'Bekijk je lijnen'; }
  led.setAttribute('aria-label', next && s.profile.onboarded ? `${nl}. Meteen beginnen.` : nl);
  const frames = [jp, nl];
  let i = 0;
  el.textContent = frames[0];
  clearInterval(ledTimer);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = nl; return; }
  ledTimer = setInterval(() => {
    el.classList.add('uit');
    setTimeout(() => { i = 1 - i; el.textContent = frames[i]; el.classList.remove('uit'); }, 400);
  }, 5000);
}

// Meteen naar de volgende halte: een rit met de nieuwe stof van dat station.
document.getElementById('led').addEventListener('click', () => {
  const s = get();
  if (!s.profile.onboarded) { go('start'); return; }
  if (isRitActief()) { toast('Je bent al onderweg. Maak deze rit eerst af of stap uit.'); return; }
  const eerste = nextNewItems(1, s)[0];
  if (!eerste) { go('lijnen'); return; }
  const naam = haltenaam(item(eerste));
  const ids = nextNewItems(40, s).filter((id) => haltenaam(item(id)) === naam).slice(0, 8);
  sfx.tap();
  const begin = () => startRit(view, buildSession({ ids }), { titel: naam, terug: 'vandaag' });
  if (location.hash !== '#/vandaag') {
    // Eerst naar Vandaag (zodat het menu klopt), daarna instappen.
    window.addEventListener('hashchange', () => setTimeout(begin), { once: true });
    location.hash = '#/vandaag';
  } else { view.innerHTML = ''; begin(); }
});

function renderSync(st) {
  const b = document.getElementById('sync');
  const labels = { lokaal: 'Alleen deze browser', uitgelogd: 'Niet ingelogd', bezig: 'Opslaan…', ok: 'Opgeslagen', fout: 'Niet opgeslagen', offline: 'Offline' };
  b.dataset.state = st.state;
  b.querySelector('.sync-tekst').textContent = labels[st.state] || st.state;
  b.title = st.msg || (st.state === 'lokaal' ? 'Je voortgang staat in deze browser. Koppel Supabase om in te loggen en op meerdere apparaten te leren.' : labels[st.state]);
}

// Globaal ongedaan maken (Ctrl/Cmd+Z), behalve in tekstvelden.
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    e.preventDefault();
    doUndo();
  }
});

export function doUndo() {
  if (isRitActief()) { ritUndo(); return; }
  if (!canUndo()) { toast('Er is niets om ongedaan te maken.'); return; }
  const label = undo();
  sfx.terug();
  toast(`Ongedaan gemaakt: ${label}.`);
  route();
}

document.getElementById('sync').addEventListener('click', () => {
  sfx.tap();
  const st = getSyncStatus();
  if (!hasBackend()) toast('Je voortgang staat alleen in deze browser. Zie de README om accounts aan te zetten.');
  else if (!getSession()) go('instellingen');
  else toast(st.msg || 'Je voortgang is opgeslagen in je account.');
});

window.addEventListener('hashchange', route);

(async function boot() {
  onSync(renderSync);
  try { await initBackend(); }
  catch (e) { console.error(e); toast('Inloggen kon niet worden gestart. Je leert nu lokaal verder.', { fout: true }); }
  renderSync(getSyncStatus());
  let lastUser = getSession()?.user?.id;
  subscribe(() => {
    // Wissel van account of samenvoegen na inloggen: scherm verversen.
    const u = getSession()?.user?.id;
    if (u !== lastUser) { lastUser = u; if (!isRitActief()) route(); }
  });
  route();
})();
