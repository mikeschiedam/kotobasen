// Opstarten, navigatie, kopbalk en ongedaan maken.
import { initBackend, get, subscribe, onSync, getSyncStatus, undo, canUndo, peekUndo, hasBackend, getSession, isGast, isLaden } from './store.js';
import { nextNewItems, toetsKlaar, item, zetGeluid, buildSession } from './engine.js';
import { sfx, ttsSupported, hasJapaneseVoice } from './audio.js';
zetGeluid(() => ttsSupported() && hasJapaneseVoice());
import { toast } from './ui.js';
import { zetPop } from './pop.js';
import { renderVandaag } from './views/vandaag.js';
import { renderLijnen } from './views/lijnen.js';
import { renderLastig } from './views/lastig.js';
import { renderInstellingen } from './views/instellingen.js';
import { renderStart } from './views/start.js';
import { renderWelkom } from './views/welkom.js';
import { renderLes } from './views/les.js';
import { renderLezen, renderMethode } from './views/lezen.js';
import { renderPraten } from './views/praten.js';
import { renderVoortgang } from './views/voortgang.js';
import { renderMix } from './views/mix.js';
import { renderOefenen, renderTrain } from './views/oefenen.js';
import { renderTeksten, renderTekst } from './views/teksten.js';
import { renderLuisteren } from './views/luisteren.js';
import { renderExamen } from './views/examen.js';
import { renderLeraar } from './views/leraar.js';
import { renderVertalen } from './views/vertalen.js';
import { renderDagboek } from './views/dagboek.js';
import { isRitActief, ritUndo, startRit } from './views/rit.js';

const view = document.getElementById('view');
// Bij welke knop in het menu hoort een pagina?
const NAV = { lastig: 'voortgang', les: 'lijnen', ...Object.fromEntries(['train', 'teksten', 'tekst', 'luisteren', 'examen', 'leraar', 'vertalen', 'dagboek', 'praten', 'lezen', 'flashcards'].map((x) => [x, 'oefenen'])) };

const routes = {
  vandaag: renderVandaag,
  lijnen: renderLijnen,
  lastig: renderLastig,
  instellingen: renderInstellingen,
  start: renderStart,
  welkom: renderWelkom,
  les: renderLes,
  lezen: renderLezen,
  praten: renderPraten,
  oefenen: renderOefenen,
  train: renderTrain,
  teksten: renderTeksten,
  tekst: renderTekst,
  luisteren: renderLuisteren,
  examen: renderExamen,
  leraar: renderLeraar,
  vertalen: renderVertalen,
  dagboek: renderDagboek,
  voortgang: renderVoortgang,
  flashcards: renderMix,
  methode: renderMethode,
  // Even wachten op je voortgang uit je account (direct na het inloggen).
  laden: (el) => el.append(Object.assign(document.createElement('p'), { className: 'laden-melding', textContent: 'Je voortgang wordt opgehaald…', role: 'status' })),
};

export function go(path) { if (location.hash !== '#/' + path) location.hash = '#/' + path; else route(); }

// Zonder account (en niet als gast) zie je eerst de welkomstpagina. Met een account of als gast kies je daarna waar je instapt.
export const heeftToegang = () => !hasBackend() || Boolean(getSession()) || isGast();
let vorigeRoute = '';
function route() {
  const [name, ...rest] = (location.hash.replace(/^#\/?/, '') || 'vandaag').split('/');
  const s = get();
  let target = routes[name] ? name : 'vandaag';
  if (!heeftToegang()) { if (target !== 'methode' && target !== 'welkom') { history.replaceState(null, '', '#/welkom'); target = 'welkom'; } }
  else if (target === 'welkom' && (getSession() || !hasBackend())) target = 'vandaag';
  else if (!s.profile.onboarded && isLaden() && !['instellingen', 'methode', 'welkom', 'start'].includes(target)) target = 'laden';
  else if (!s.profile.onboarded && !['instellingen', 'methode', 'welkom'].includes(target)) target = 'start';
  document.body.dataset.toegang = heeftToegang() ? (isGast() ? 'gast' : 'ja') : 'nee';
  renderGastBalk();
  const navNaam = NAV[target] || target;
  document.querySelectorAll('[data-nav]').forEach((a) => { if (a.dataset.nav === navNaam) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  view.innerHTML = '';
  view.removeAttribute('style');
  view.className = 'view-' + target;
  routes[target](view, rest.map(decodeURIComponent));
  view.focus({ preventScroll: true });
  // Binnen dezelfde pagina (bijvoorbeeld een andere lijn of een ander station kiezen) blijft je plek staan.
  if (target !== vorigeRoute) window.scrollTo(0, 0);
  vorigeRoute = target;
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
const haltenaam = (it) => it.type === 'kana' ? it.rowName : it.stationName || it.lesson.titel;
function updateLED() {
  const el = document.querySelector('.led-tekst');
  if (!el) return;
  const s = get();
  const next = nextNewItems(1, s)[0];
  const led = document.getElementById('led');
  let jp, nl;
  if (!s.profile.onboarded) { jp = 'まもなく 発車します'; nl = matchMedia('(max-width: 720px)').matches ? 'Kies je start' : 'Kies hieronder waar je instapt'; zetPop(led, 'Kies waar je instapt'); }
  else if (next) {
    const naam = haltenaam(item(next));
    jp = `次は ${naam}`; nl = `Volgende halte: ${naam}`;
    zetPop(led, `Tik om meteen naar ${naam} te rijden`);
  } else if (toetsKlaar(s)[0]) { const t = toetsKlaar(s)[0].st.naam; jp = `次は ${t}`; nl = `Toets: ${t}`; zetPop(led, `De toets van ${t} staat klaar`); }
  else { jp = '終点です'; nl = 'Eindstation: alles geïntroduceerd'; zetPop(led, 'Bekijk je lijnen'); }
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
  const labels = { lokaal: 'Alleen deze browser', uitgelogd: 'Niet ingelogd', gast: 'Wordt niet bewaard', bezig: 'Opslaan…', ok: 'Opgeslagen', fout: 'Niet opgeslagen', offline: 'Offline' };
  b.dataset.state = st.state;
  b.querySelector('.sync-tekst').textContent = labels[st.state] || st.state;
  zetPop(b, st.msg || (st.state === 'lokaal' ? 'Je voortgang staat in deze browser. Koppel Supabase om in te loggen en op meerdere apparaten te leren.' : labels[st.state]));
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
  else if (!getSession()) go('welkom');
  else toast(st.msg || 'Je voortgang is opgeslagen in je account.');
});

window.addEventListener('hashchange', route);

// Als gast: altijd zichtbaar dat er niets bewaard wordt, met één tik naar een account.
function renderGastBalk() {
  const balk = document.getElementById('gastbalk');
  if (!balk) return;
  balk.hidden = !isGast();
}
document.getElementById('gastbalk-knop')?.addEventListener('click', () => { sfx.tap(); go('welkom'); });

(async function boot() {
  onSync(renderSync);
  try { await initBackend(); }
  catch (e) { console.error(e); toast('Inloggen kon niet worden gestart. Je leert nu lokaal verder.', { fout: true }); }
  renderSync(getSyncStatus());
  let lastUser = getSession()?.user?.id;
  let lastGast = isGast();
  subscribe(() => {
    // Wissel van account, samenvoegen na inloggen of gast worden: scherm verversen.
    const u = getSession()?.user?.id;
    // Na het ophalen van je voortgang: van het wachtscherm naar waar je heen wilde (Vandaag, of het startscherm als je nog niet begonnen bent).
    if (vorigeRoute === 'laden' && !isLaden()) { lastUser = u; lastGast = isGast(); route(); return; }
    if (u !== lastUser || isGast() !== lastGast) {
      const nuIngelogd = u && !lastUser;
      lastUser = u; lastGast = isGast();
      if (nuIngelogd && location.hash.startsWith('#/welkom')) location.hash = '#/vandaag';
      else if (!isRitActief()) route();
    }
  });
  route();
})();
