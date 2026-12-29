// De rit: een oefensessie. Kennismaken met nieuwe stof, herhalen in wisselende oefenvormen,
// directe terugkoppeling, zelf bijstellen ("toch goed") en ongedaan maken.
import { get, update, undo as storeUndo, today } from '../store.js';
import {
  item, oefenvorm, kanaDistractors, vocabDistractors, kanjiDistractors, kanjiWoorden, kanaWoorden, isSchrijven, recordAnswer, regrade, shuffle, isIntroduced, LINES, Rating, State, KANA_BY_ID,
  stations, stationProgress, toetsStappen, markeerBehaald, isBehaald, leertrap,
} from '../engine.js';
import { toonAankomst, blaadjes } from '../aankomst.js';
import { ezelFor, UITSPRAAK, toKatakana } from '../data/kana.js';
import { tekenVak, nakijken, laadStreken, streekVolgorde, vergelijking, oefenLus } from '../schrijven.js';
import { ezelBeeldEl } from '../ezelbeeld.js';
import { tip } from '../tips.js';
import { romajiToKana, romajiMatches, kanaMatches, normKana, distance, romajiVarianten, kanaToRomaji } from '../kana-util.js';
import { sfx, speak, voorlaad, ttsSupported, hasJapaneseVoice, micSupported, listen } from '../audio.js';
import { h, esc, rubyHTML, plainJP, readingJP, wordHTML, knop, luisterKnop, rondLuister, oordeelRegel, toast, kaartjeSVG, formatDuur, naar } from '../ui.js';
import { askAI } from '../ai.js';
import { varianten } from '../vervoegen.js';

const kies = (a) => a[Math.floor(Math.random() * a.length)];
let rit = null; // actieve sessie
export const isRitActief = () => Boolean(rit && !rit.klaar);

const lijnKleur = (it) => it.type === 'kana' ? (it.script === 'h' ? 'var(--lijn-hira)' : 'var(--lijn-kata)') : it.type === 'vocab' ? 'var(--lijn-woord)' : it.type === 'kanji' ? 'var(--lijn-kanji)' : 'var(--lijn-gram)';
// Het teken dat je schrijft: bij kana de kana zelf, bij kanji de kanji.
const schrijfTeken = (it) => (it.type === 'kanji' ? it.jp : it.kana);
const schriftNaam = (it) => (it.type === 'kanji' ? 'kanji' : it.script === 'h' ? 'hiragana' : 'katakana');
const soortNaam = { 'kana-mc': 'Lezen', 'kana-type': 'Lezen en typen', 'kana-reverse': 'Herkennen', 'kana-listen': 'Luisteren', 'vocab-mc': 'Betekenis', 'vocab-rev': 'Welk woord?', 'vocab-listen': 'Luisteren', 'vocab-read': 'Lezing typen', 'vocab-prod': 'Zelf zeggen', 'vocab-speak': 'Uitspreken', 'gram-kies': 'Grammatica', 'gram-zin': 'Zin bouwen', 'gram-bet': 'Grammatica', contrast: 'Verschil zien', 'kana-schrijf': 'Schrijven', 'kana-dictee': 'Dictee', 'kana-overtrek': 'Natekenen', 'kana-zoek': 'Zoeken', 'kana-woord': 'Woord lezen', 'vocab-bedenk': 'Betekenis', 'vocab-hoor': 'Luisteren', 'gram-typ': 'Grammatica', 'gram-bedenk': 'Grammatica', 'gram-vorm': 'Vorm maken', 'kanji-mc': 'Betekenis', 'kanji-bedenk': 'Betekenis', 'kanji-lees': 'Lezen in een woord', 'kanji-overtrek': 'Natekenen', 'kanji-schrijf': 'Schrijven' };

// Met `einde` is het een stapel flitskaarten (Flashcards): fout komt één keer terug in dezelfde vorm, en de uitslag is van die pagina.
export function startRit(root, steps, { titel = 'Rit van vandaag', terug = 'vandaag', einde = null } = {}) {
  rit = { root, steps: [...steps], i: 0, titel, terug, einde, uitslag: [], start: Date.now(), goed: 0, fout: 0, nieuw: 0, herhaal: {}, geschiedenis: [], klaar: false, reeks: 0, besteReeks: 0, wachtrij: [], gevierd: new Set(), toetsen: {} };
  telToetsen();
  if (!steps.length) { rit.klaar = true; renderEinde(); return; }
  document.addEventListener('keydown', toetsen);
  render();
}

function stop() { document.removeEventListener('keydown', toetsen); if (rit) rit.klaar = true; }
// Ga je tijdens een rit naar een andere pagina, dan is de rit voorbij: Enter mag hem daar niet terughalen.
window.addEventListener('hashchange', stop);

// ---------- Stationstoets ----------
// Toetsstappen hebben step.toets = stationId. Alles in één keer goed (100%) = station behaald.
function telToetsen() {
  for (const st of rit.steps) if (st.kind === 'toetsStart') rit.toetsen[st.toets] ||= { n: 0, fout: 0, totaal: st.aantal };
}
function voegToetsToe(stId) {
  if (rit.toetsen[stId] && rit.toetsen[stId].n < rit.toetsen[stId].totaal) return; // staat al klaar
  const stappen = toetsStappen(stId);
  if (!stappen.length) return;
  rit.steps.push(...stappen);
  rit.toetsen[stId] = { n: 0, fout: 0, totaal: stappen[0].aantal };
}
function renderToetsStart(card, step) {
  const plek = stationVan(rit.steps.find((x) => x.toets === step.toets && x.id)?.id);
  const st = plek?.sts[plek.idx];
  const volgendSt = plek?.sts[plek.idx + 1];
  card.append(h('div', { class: 'kaart toets-start', style: { '--lijn': plek ? `var(--lijn-${plek.lijn.id})` : null } },
    h('div', { class: 'kaart-kop' }, h('span', { class: 'soort' }, 'Stationstoets'), h('span', {}, plek ? `${plek.lijn.code}${String(plek.idx + 1)}` : '')),
    h('div', { class: 'kaart-midden' },
      h('div', { class: 'toets-bord', lang: 'ja' }, st?.naam || ''),
      tip('toets'),
      h('p', { class: 'toets-uitleg' }, `${step.aantal} vragen. Alles goed = station behaald${volgendSt ? ` en ${volgendSt.naam} gaat open` : ''}.`),
      h('div', { class: 'rij', style: { justifyContent: 'center' } }, knop(['Start de toets', h('span', { class: 'toets' }, 'Enter')], volgende_, 'hoofd')))));
  rit.onEnter = volgende_;
  function volgende_() { volgende(); }
}
// Uitslag als het (nog) geen 100% was: kort, en meteen een keuze.
function toonUitslag({ stId, fout, totaal, plek }) {
  return new Promise((klaar) => {
    const st = plek?.sts[plek.idx];
    const sluit = (opnieuw) => { scherm.remove(); document.removeEventListener('keydown', toets, true); if (opnieuw) voegToetsToe(stId); klaar(); };
    const opnieuwKnop = knop(['Toets opnieuw', h('span', { class: 'toets' }, 'Enter')], () => sluit(true), 'hoofd');
    const scherm = h('div', { class: 'uitslag', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'us-titel' },
      h('div', { class: 'uitslag-kaart' },
        h('div', { class: 'uitslag-score' }, `${totaal - fout}/${totaal}`),
        h('h2', { id: 'us-titel' }, 'Nog geen 100%'),
        h('p', {}, `Voor ${st?.naam || 'dit station'} moet alles goed zijn. Wat je fout had, oefen je zo nog een keer. Daarna kun je de toets opnieuw doen.`),
        h('div', { class: 'rij', style: { justifyContent: 'center' } }, opnieuwKnop, knop('Later', () => sluit(false), 'stil'))));
    function toets(e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); sluit(true); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sluit(false); } }
    document.addEventListener('keydown', toets, true);
    document.body.append(scherm);
    sfx.fout?.();
    setTimeout(() => opnieuwKnop.focus(), 50);
  });
}

// ---------- Toetsenbord ----------
function toetsen(e) {
  if (!rit || rit.klaar || !rit.root.isConnected) { stop(); return; }
  if (rit.pauze) return;
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA';
  // Meerkeuze: je mag het antwoord ook gewoon typen (bv. "e" of "shi").
  if (!typing && rit.typ && !rit.beantwoord && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (e.key === 'Enter' && rit.typ.buf) { e.preventDefault(); rit.typ.bevestig(); return; }
    if (e.key === 'Backspace' && rit.typ.buf) { e.preventDefault(); rit.typ.wis(1); return; }
    if (e.key === 'Escape' && rit.typ.buf) { e.preventDefault(); rit.typ.wis(); return; }
    if (e.key.length === 1 && /[a-zà-ü'\-]/i.test(e.key) || (e.key === ' ' && rit.typ.buf)) { e.preventDefault(); rit.typ.voeg(e.key.toLowerCase()); return; }
  }
  if (e.key === 'Enter' && rit.onEnter && !e.isComposing && !e.repeat) { e.preventDefault(); rit.onEnter(); return; }
  if (typing) return;
  if (/^[1-5]$/.test(e.key) && rit.keuzeKnoppen?.length && !rit.beantwoord) {
    const b = rit.keuzeKnoppen[Number(e.key) - 1]; if (b) { e.preventDefault(); b.click(); }
  }
  if (e.key === ' ' && rit.speel) { e.preventDefault(); rit.speel(); }
}

// ---------- Ongedaan maken binnen de rit ----------
export function ritUndo() {
  if (!rit || !rit.geschiedenis.length) { toast('Er is in deze rit nog niets om ongedaan te maken.'); return; }
  const vorige = rit.geschiedenis.pop();
  // Draai de opgeslagen antwoorden terug (één of twee stappen in de opslag)
  for (let n = 0; n < vorige.storeStappen; n++) storeUndo();
  Object.assign(rit, { i: vorige.i, steps: vorige.steps, goed: vorige.goed, fout: vorige.fout, nieuw: vorige.nieuw, herhaal: vorige.herhaal, reeks: vorige.reeks, toetsen: vorige.toetsen || {} });
  rit.wachtrij = [];
  rit.uitslag.length = vorige.uitslag;
  sfx.terug();
  toast('Laatste antwoord ongedaan gemaakt. Probeer het opnieuw.');
  render();
}
function bewaarGeschiedenis(storeStappen) {
  rit.geschiedenis.push({ i: rit.i, steps: [...rit.steps], goed: rit.goed, fout: rit.fout, nieuw: rit.nieuw, herhaal: { ...rit.herhaal }, reeks: rit.reeks, toetsen: structuredClone(rit.toetsen), uitslag: rit.uitslag.length, storeStappen });
  if (rit.geschiedenis.length > 30) rit.geschiedenis.shift();
}

// ---------- Opbouw van het scherm ----------
function render() {
  const { root } = rit;
  rit.onEnter = null; rit.keuzeKnoppen = null; rit.beantwoord = false; rit.speel = null; rit.typ = null;
  if (rit.i >= rit.steps.length) { renderEinde(); return; }
  const step = rit.steps[rit.i];
  const it = item(step.id);
  root.innerHTML = '';
  if (it) root.style.setProperty('--lijn', lijnKleur(it));
  const wrap = h('div', { class: 'rit rit-scherm' });
  wrap.append(balk());
  const card = h('div', { class: 'rit-vak' });
  wrap.append(card);
  root.append(wrap);
  window.scrollTo(0, 0); // elke nieuwe vraag begint bovenaan, ook als je bij de uitleg naar beneden was gescrold
  rit.t0 = performance.now();
  if (step.kind === 'toetsStart') renderToetsStart(card, step);
  else if (step.kind === 'intro') renderIntro(card, it);
  else if (step.kind === 'contrast') renderContrast(card, it, step.other);
  else renderOefening(card, it, step);
}

function balk() {
  const done = rit.i, total = rit.steps.length;
  const p = total ? done / total : 0;
  // Het scherm wordt per vraag opnieuw opgebouwd: zet de balk eerst waar hij stond en laat hem dan aangroeien.
  const van = rit.vorigeP ?? p;
  rit.vorigeP = p;
  const spoor = h('div', { class: 'spoor', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done, 'aria-label': 'Voortgang van de rit', style: { '--p': van } },
      h('span', { class: 'spoor-bed', 'aria-hidden': 'true' }),
      h('span', { class: 'gereden', 'aria-hidden': 'true' }));
  if (van !== p) requestAnimationFrame(() => requestAnimationFrame(() => spoor.style.setProperty('--p', p)));
  return h('div', { class: 'rit-balk' },
    h('strong', {}, rit.titel),
    spoor,
    h('span', { class: 'teller' }, `${done} van ${total}`),
    h('span', { class: 'reeks-plek' }, rit.reeks >= 3 ? reeksPil(rit.reeks, false) : null),
    h('button', { type: 'button', class: 'rit-sluit', 'aria-label': 'Rit stoppen', title: 'Rit stoppen', onclick: stoppen,
      html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' }));
}
// Stoppen: zonder antwoorden gewoon terug, anders de samenvatting van wat je deed.
function stoppen() {
  stop();
  if (rit.goed + rit.fout === 0) { naar(rit.terug || 'vandaag'); return; }
  renderEinde(true);
}
function reeksPil(n, nieuw = true) {
  const el = h('span', { class: 'reeks' + (n >= 10 ? ' groot' : ''), title: 'Goede antwoorden op rij' }, `${n} op rij`);
  if (!nieuw) el.style.animation = 'none';
  return el;
}

async function volgende() {
  if (rit.pauze) return;
  rit.i += 1;
  // Nieuw station bereikt? Eerst het feestje, dan verder.
  while (rit.wachtrij.length) {
    const ev = rit.wachtrij.shift();
    rit.pauze = true;
    await (ev.soort === 'nietgehaald' ? toonUitslag(ev) : toonAankomst(ev));
    rit.pauze = false;
    if (!rit.root.isConnected || rit.klaar) return;
  }
  render();
}

// Bij welk station hoort dit item?
let stationIndex = null;
function stationVan(id) {
  if (!stationIndex) {
    stationIndex = {};
    for (const l of LINES) stations(l.id).forEach((st, idx, sts) => st.ids.forEach((x) => { stationIndex[x] = { lijn: l, sts, idx }; }));
  }
  return stationIndex[id];
}

// ---------- Kennismaken (nieuw item) ----------
function renderIntro(card, it) {
  sfx.nieuw();
  if (it.type === 'kana') return introKana(card, it);
  if (it.type === 'vocab') return introWoord(card, it);
  if (it.type === 'kanji') return introKanji(card, it);
  return introGrammatica(card, it);
}

function introKana(card, it) {
  const s = get();
  const eigen = s.notes?.[it.id]?.tekst;
  const uitspraak = UITSPRAAK[it.romaji];
  const speel = () => speak(it.kana, { rate: 0.8 });
  voorlaad(it.kana, { rate: 0.8 });
  rit.speel = speel;
  const vorige = it.prev ? h('span', { class: 'vorige' }, '← ', h('span', { class: 'jp', lang: 'ja' }, it.prev)) : h('span');
  const volgendeK = it.next ? h('span', { class: 'volgende' }, h('span', { class: 'jp', lang: 'ja' }, it.next), ' →') : h('span');
  const andere = it.script === 'k' ? KANA_BY_ID['h:' + it.id.slice(2)]?.kana : null;
  const schrijfbaar = [...it.kana].length === 1;
  const volgorde = schrijfbaar ? streekVolgorde(it.kana, { grootte: 132 }) : null;
  card.append(h('article', { class: 'naambord' },
    h('div', { class: 'naambord-boven' }, h('span', { class: 'nieuw-label' }, 'Nieuw'), h('span', {}, `${it.script === 'h' ? 'Hiragana' : 'Katakana'}, ${it.rowName}`)),
    h('div', { class: 'naambord-midden' },
      h('div', { class: 'kana-groot', lang: 'ja' }, it.kana),
      h('div', { class: 'romaji-groot' }, it.romaji),
    ),
    h('div', { class: 'streep' }),
    h('div', { class: 'naambord-buren' }, vorige, ttsSupported() ? luisterKnop(speel) : h('span'), volgendeK),
    h('div', { class: 'naambord-uitleg' },
      tip('nieuw'),
      h('div', { class: 'uitleg-blok ezel-blok' }, h('h3', {}, 'Onthouden'), ezelBeeld(it), h('p', {}, ezelFor(it)), eigenEzel(it)),
      uitspraak ? h('div', { class: 'uitleg-blok' }, h('h3', {}, 'Uitspraak'), h('p', {}, uitspraak)) : null,
      andere ? h('div', { class: 'uitleg-blok' }, h('h3', {}, 'Zelfde klank in hiragana'), h('p', { class: 'jp groot-jp', lang: 'ja' }, andere)) : null,
      volgorde ? h('div', { class: 'uitleg-blok schrijf-uitleg' }, h('h3', {}, 'Zo schrijf je het'),
        h('div', { class: 'schrijf-rij' }, volgorde,
          h('div', {}, h('p', { class: 'klein-tekst' }, 'Het nummer staat waar een streek begint. Schrijf van boven naar beneden en van links naar rechts.'),
            h('div', { class: 'rij' },
              knop('↻ Opnieuw afspelen', () => volgorde.speel(), 'klein'),
              knop('Zelf proberen', () => oefenLus(it.kana, { naam: it.romaji }), 'klein'))))) : null,
    ),
  ));
  card.append(h('div', { class: 'rij', style: { marginTop: '16px' } }, knop(['Begrepen, oefenen', h('span', { class: 'toets' }, 'Enter')], doorNaOefening, 'hoofd')));
  rit.onEnter = doorNaOefening;
  setTimeout(speel, 250);
}

// Je eigen ezelsbruggetje: zelf bedacht blijft vaak beter hangen dan een kant-en-klaar beeld.
function eigenEzel(it) {
  const s = get();
  const huidig = s.notes?.[it.id]?.tekst || '';
  const det = h('details', { class: 'eigen-ezel' + (huidig ? ' heeft' : '') }, h('summary', {}, huidig ? 'Jouw ezelsbruggetje' : 'Bedenk je eigen ezelsbruggetje'));
  const ta = h('textarea', { class: 'veld', rows: 2, 'aria-label': 'Je eigen ezelsbruggetje', placeholder: 'Waar lijkt dit teken op, voor jou?' });
  ta.value = huidig;
  const bewaar = () => {
    const tekst = ta.value.trim();
    update((st) => { st.notes ||= {}; if (tekst) st.notes[it.id] = { tekst, at: Date.now() }; else delete st.notes[it.id]; });
    det.classList.toggle('heeft', Boolean(tekst));
    toast(tekst ? 'Bewaard. Je ziet jouw versie voortaan als je dit fout hebt.' : 'Je eigen ezelsbruggetje is weggehaald.');
  };
  // Enter in het tekstvak mag de rit niet verder laten gaan.
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); bewaar(); } });
  det.append(ta, h('div', { class: 'rij' }, knop('Bewaar', bewaar, 'klein')));
  if (huidig) det.open = true;
  return det;
}
const ezelBeeld = (it, grootte) => (it.type === 'kana' ? ezelBeeldEl(it, { grootte }) : null);

function introWoord(card, it) {
  const speel = () => speak(it.kana);
  voorlaad(it.kana);
  rit.speel = speel;
  const vb = h('div', { class: 'uitleg-blok' });
  card.append(h('article', { class: 'naambord' },
    h('div', { class: 'naambord-boven' }, h('span', { class: 'nieuw-label' }, 'Nieuw woord'), h('span', {}, it.stationName)),
    h('div', { class: 'naambord-midden' },
      h('div', { class: 'woord-groot', lang: 'ja', html: wordHTML(it) }),
      h('div', { class: 'betekenis-groot' }, it.nl),
      h('div', { class: 'zacht klein-tekst' }, posNaam(it.pos)),
    ),
    h('div', { class: 'streep' }),
    h('div', { class: 'naambord-buren' }, h('span', { class: 'vorige jp', lang: 'ja' }, it.kana), ttsSupported() ? luisterKnop(speel) : h('span'), h('span')),
    h('div', { class: 'naambord-uitleg' },
      it.jp !== it.kana ? h('div', { class: 'uitleg-blok' }, h('h3', {}, 'Over de kanji'), h('p', {}, 'De kleine tekens erboven (furigana) vertellen hoe je het leest. De losse kanji leer je apart, op de Kanji-lijn.')) : null,
      vb,
    ),
  ));
  vb.append(knop('Laat een voorbeeldzin zien', async (e) => {
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="laden"></span> Voorbeeldzin maken…';
    try {
      const known = Object.keys(get().cards).filter((id) => id.startsWith('v:')).slice(-80).map((id) => id.slice(2));
      const r = await askAI('sentences', { word: it.jp, reading: it.kana, meaning: it.nl, known });
      b.remove();
      for (const z of r.sentences || []) vb.append(h('p', {}, h('span', { class: 'jp', lang: 'ja', style: { fontSize: '1.25rem' }, html: rubyHTML(z.jp) }), h('br'), h('span', { class: 'zacht' }, z.nl)));
    } catch (err) { b.disabled = false; b.textContent = 'Opnieuw proberen'; vb.append(h('p', { class: 'melding fout' }, err.message)); }
  }, 'klein'));
  card.append(h('div', { class: 'rij', style: { marginTop: '16px' } }, knop(['Begrepen, oefenen', h('span', { class: 'toets' }, 'Enter')], doorNaOefening, 'hoofd')));
  rit.onEnter = doorNaOefening;
  setTimeout(speel, 250);
}
// Een nieuwe kanji: teken, betekenis, ezelsbrug, en vooral de woorden waarin je hem tegenkomt.
function introKanji(card, it) {
  const woorden = kanjiWoorden(it).length ? kanjiWoorden(it) : it.woorden;
  const speel = () => speak(woorden[0].kana);
  voorlaad(woorden[0].kana);
  rit.speel = speel;
  const volgorde = streekVolgorde(it.jp, { grootte: 132 });
  card.append(h('article', { class: 'naambord' },
    h('div', { class: 'naambord-boven' }, h('span', { class: 'nieuw-label' }, 'Nieuwe kanji'), h('span', {}, it.stationName)),
    h('div', { class: 'naambord-midden' },
      h('div', { class: 'kana-groot', lang: 'ja' }, it.jp),
      h('div', { class: 'betekenis-groot' }, it.nl)),
    h('div', { class: 'streep' }),
    h('div', { class: 'naambord-uitleg' },
      h('div', { class: 'uitleg-blok' }, h('h3', {}, 'In deze woorden'), h('ul', { class: 'kanji-woorden' }, it.woorden.map((w) => h('li', {},
        ttsSupported() ? rondLuister(() => speak(w.kana)) : null,
        h('span', { class: 'jp', lang: 'ja', html: wordHTML(w) }), h('span', { class: 'zacht' }, w.nl))))),
      h('div', { class: 'uitleg-blok ezel-blok' }, h('h3', {}, 'Onthouden'), h('p', {}, it.ezel), eigenEzel(it)),
      h('div', { class: 'uitleg-blok schrijf-uitleg' }, h('h3', {}, 'Zo schrijf je het'),
        h('div', { class: 'schrijf-rij' }, volgorde,
          h('div', { class: 'rij' }, knop('↻ Opnieuw afspelen', () => volgorde.speel(), 'klein'), knop('Zelf proberen', () => oefenLus(it.jp, { naam: it.nl }), 'klein')))),
      h('p', { class: 'zacht klein-tekst' }, ['Lezingen: ', [it.on, it.kun].filter(Boolean).join('、'), '. Die hoef je niet los te leren: je leert ze in de woorden.']),
    )));
  card.append(h('div', { class: 'rij', style: { marginTop: '16px' } }, knop(['Begrepen, oefenen', h('span', { class: 'toets' }, 'Enter')], doorNaOefening, 'hoofd')));
  rit.onEnter = doorNaOefening;
  setTimeout(speel, 250);
}
const posNaam = (p) => ({ zn: 'zelfstandig naamwoord', ww: 'werkwoord', bn: 'い-bijvoeglijk naamwoord', na: 'な-bijvoeglijk naamwoord', bw: 'bijwoord', uitdr: 'uitdrukking', vnw: 'voornaamwoord', tw: 'telwoord', vw: 'verbindingswoord' }[p] || p);

function introGrammatica(card, it) {
  const g = it.lesson;
  card.append(h('article', { class: 'bord les' },
    h('div', { class: 'naambord-boven', style: { padding: 0, marginBottom: '8px' } }, h('span', { class: 'nieuw-label' }, 'Nieuwe grammatica'), h('span', {}, g.kort)),
    h('h2', { class: 'jp', lang: 'ja' }, g.titel),
    h('div', { class: 'uitleg' }, g.uitleg.map((p) => h('p', { html: rubyHTML(p).replace(/&lt;(\/?b)&gt;/g, '<$1>') }))),
    voorbeeldLijst(g.voorbeelden),
  ));
  card.append(h('div', { class: 'rij', style: { marginTop: '16px' } }, knop(['Naar de oefening', h('span', { class: 'toets' }, 'Enter')], doorNaOefening, 'hoofd')));
  rit.onEnter = doorNaOefening;
}
export function voorbeeldLijst(vb) {
  return h('ul', { class: 'voorbeelden' }, vb.map(([jp, nl]) => h('li', {},
    ttsSupported() ? h('button', { type: 'button', class: 'rond-knop', 'aria-label': 'Luister', onclick: () => speak(readingJP(jp)), html: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/></svg>' }) : h('span'),
    h('div', {}, h('div', { class: 'zin', lang: 'ja', html: rubyHTML(jp) }), h('div', { class: 'vert' }, nl)))));
}
function doorNaOefening() { sfx.tap(); rit.nieuw++; volgende(); }

// ---------- Contrast tussen twee verwarde kana ----------
function renderContrast(card, it, otherKana) {
  const other = Object.values(KANA_BY_ID).find((k) => k.kana === otherKana && k.script === it.script) || Object.values(KANA_BY_ID).find((k) => k.kana === otherKana);
  if (!other) { volgende(); return; }
  const vraagItem = Math.random() < 0.5 ? it : other;
  card.append(h('div', { class: 'kaart' },
    h('div', { class: 'kaart-kop' }, h('span', { class: 'soort' }, 'Verschil zien'), h('span', {}, 'Deze twee haal je soms door elkaar')),
    h('div', { class: 'contrast' },
      [it, other].map((k) => h('div', {}, ezelBeeld(k, 96) || h('div', { class: 'kana-groot', lang: 'ja' }, k.kana), h('div', { class: 'romaji-groot' }, k.romaji), h('p', {}, ezelFor(k))))),
  ));
  const verder = () => {
    card.innerHTML = '';
    const step = { kind: 'ex', id: vraagItem.id, forceFmt: 'contrast', opties: shuffle([it, other]) };
    renderOefening(card, vraagItem, step);
  };
  card.append(h('div', { class: 'rij', style: { marginTop: '16px' } }, knop(['Test mezelf', h('span', { class: 'toets' }, 'Enter')], verder, 'hoofd')));
  rit.onEnter = verder;
}

// ---------- Oefeningen ----------
function renderOefening(card, it, step) {
  const s = get();
  const ttsOk = ttsSupported() && hasJapaneseVoice();
  // Eén plek beslist de oefenvorm: vaste vorm, trede van de leertrap, of wat bij je niveau past (zie engine.oefenvorm).
  let keuze;
  // Afwisseling: kiest de app zelf, dan liever niet twee keer achter elkaar dezelfde vorm.
  for (let k = 0; k < 4 && (!k || (keuze.fmt === rit.vorigeVorm && step.trap == null && !step.forceFmt)); k++) keuze = oefenvorm(it.id, step, s, { ttsOk: ttsOk && s.settings.tts, micOk: micSupported() });
  const zonderGokken = !s.settings.meerkeuze;
  let fmt = keuze.fmt;
  // Schrijven kost tijd: hoogstens een kwart van de rit (minstens drie keer), behalve de leertrap en de toets.
  const isSchrijfvorm = (f) => /-(schrijf|dictee|overtrek)$/.test(f);
  if (isSchrijfvorm(fmt) && step.trap == null && !step.forceFmt && (rit.schrijfN || 0) >= Math.max(3, Math.ceil(rit.steps.length / 4))) fmt = it.type === 'kanji' ? 'kanji-lees' : 'kana-type';
  if (isSchrijfvorm(fmt)) rit.schrijfN = (rit.schrijfN || 0) + 1;
  rit.vorigeVorm = fmt;
  const kaart = h('div', { class: 'kaart', 'data-id': it.id, 'data-vorm': fmt });
  const kop = h('div', { class: 'kaart-kop' }, h('span', { class: 'soort' }, soortNaam[fmt] || 'Oefening'), h('span', {}, kopInfo(it)));
  const midden = h('div', { class: 'kaart-midden' });
  const onder = h('div', {});
  kaart.append(kop, midden, onder);
  card.append(kaart);
  const ctx = { it, fmt, card, kaart, midden, onder, step, zonderGokken, prevCard: s.cards[it.id] ? { ...s.cards[it.id] } : null };

  if (it.type === 'kana') {
    if (fmt === 'kana-mc' || fmt === 'contrast') {
      midden.append(h('div', { class: 'kana-groot', lang: 'ja' }, it.kana));
      const opts = step.opties || shuffle([it, ...kanaDistractors(it, 3, s)]);
      keuzes(ctx, opts.map((k) => ({ label: k.romaji, goed: k.id === it.id, gegeven: k.kana, sleutels: romajiVarianten(k.romaji) })), { ezel: true });
    } else if (fmt === 'kana-type') {
      midden.append(h('div', { class: 'kana-groot', lang: 'ja' }, it.kana));
      typen(ctx, { placeholder: 'Typ de klank in romaji', check: (v) => romajiMatches(it.romaji, v), juist: it.romaji, kana: false });
    } else if (fmt === 'kana-schrijf' || fmt === 'kana-dictee' || fmt === 'kana-overtrek') {
      schrijven(ctx, { dictee: fmt === 'kana-dictee', overtrek: fmt === 'kana-overtrek' });
    } else if (fmt === 'kana-zoek') {
      zoeken(ctx);
    } else if (fmt === 'kana-woord') {
      const w = step.woord || kies(kanaWoorden(it, s));
      ctx.woord = w;
      midden.append(h('div', { class: 'vraag' }, 'Lees dit woord'), h('div', { class: 'woord-groot', lang: 'ja' }, w.kana));
      typen(ctx, { placeholder: 'Typ het hele woord in romaji', check: (v) => kanaMatches(w.kana, v), juist: w.kana, kana: false });
    } else if (fmt === 'kana-reverse' || fmt === 'kana-listen') {
      if (fmt === 'kana-reverse') {
        midden.append(h('div', { class: 'vraag' }, `Welke ${it.script === 'h' ? 'hiragana' : 'katakana'} is dit?`), h('div', { class: 'romaji-groot', style: { fontSize: '3rem' } }, it.romaji));
      } else {
        const speel = () => speak(it.kana, { rate: 0.8 });
        voorlaad(it.kana, { rate: 0.8 });
        rit.speel = speel;
        midden.append(h('div', { class: 'vraag' }, `Welke ${it.script === 'h' ? 'hiragana' : 'katakana'} hoor je?`), luisterKnop(speel, 'Nog een keer'));
        setTimeout(speel, 200);
      }
      const opts = shuffle([it, ...kanaDistractors(it, 3, s)]);
      // Hier geen typen: de romaji staat al in de vraag (of je zou het kunnen raden).
      keuzes(ctx, opts.map((k) => ({ label: k.kana, goed: k.id === it.id, gegeven: k.kana })), { kana: true, ezel: true });
    }
  } else if (it.type === 'vocab') {
    if (fmt === 'vocab-mc') {
      midden.append(h('div', { class: 'woord-groot', lang: 'ja', html: wordHTML(it) }));
      const opts = shuffle([it, ...vocabDistractors(it, 3, s)]);
      keuzes(ctx, opts.map((v) => ({ label: v.nl, goed: v.id === it.id, sleutels: nlSleutels(v.nl) })));
    } else if (fmt === 'vocab-rev') {
      // Andersom: je ziet de betekenis en kiest het Japanse woord.
      midden.append(h('div', { class: 'vraag' }, 'Welk woord is dit?'), h('div', { class: 'betekenis-groot' }, it.nl), h('div', { class: 'vraag-sub' }, posNaam(it.pos)));
      const opts = shuffle([it, ...vocabDistractors(it, 3, s)]);
      keuzes(ctx, opts.map((v) => ({ label: h('span', { class: 'jp', lang: 'ja', html: wordHTML(v) }), goed: v.id === it.id, sleutels: jpSleutels(v.kana) })), { kana: true });
    } else if (fmt === 'vocab-bedenk') {
      midden.append(h('div', { class: 'woord-groot', lang: 'ja', html: wordHTML(it) }));
      bedenken(ctx, { hint: 'Wat betekent dit? Zeg het hardop of in je hoofd, en draai dan de kaart om.', antwoord: () => [h('div', { class: 'betekenis-groot' }, it.nl)], bijOmdraaien: () => speak(it.kana) });
    } else if (fmt === 'vocab-hoor') {
      const speel = () => speak(it.kana);
      voorlaad(it.kana);
      rit.speel = speel;
      midden.append(h('div', { class: 'vraag' }, 'Wat betekent wat je hoort?'), luisterKnop(speel, 'Nog een keer'));
      setTimeout(speel, 200);
      bedenken(ctx, { hint: 'Bedenk wat het betekent, en draai dan de kaart om.', antwoord: () => [h('div', { class: 'woord-groot', lang: 'ja', html: wordHTML(it) }), h('div', { class: 'betekenis-groot' }, it.nl)] });
    } else if (fmt === 'vocab-listen') {
      const speel = () => speak(it.kana);
      voorlaad(it.kana);
      rit.speel = speel;
      midden.append(h('div', { class: 'vraag' }, 'Wat betekent wat je hoort?'), luisterKnop(speel, 'Nog een keer'));
      setTimeout(speel, 200);
      const opts = shuffle([it, ...vocabDistractors(it, 3, s)]);
      keuzes(ctx, opts.map((v) => ({ label: v.nl, goed: v.id === it.id, sleutels: nlSleutels(v.nl) })));
    } else if (fmt === 'vocab-read') {
      midden.append(h('div', { class: 'vraag' }, 'Hoe lees je dit?'), h('div', { class: 'woord-groot', lang: 'ja' }, it.jp), h('div', { class: 'vraag-sub' }, it.nl));
      typen(ctx, { placeholder: 'Typ in romaji, het wordt kana', check: (v) => kanaMatches(it.kana, v), juist: it.kana, kana: true });
    } else if (fmt === 'vocab-prod') {
      midden.append(h('div', { class: 'vraag' }, 'Hoe zeg je dit in het Japans?'), h('div', { class: 'betekenis-groot' }, it.nl), h('div', { class: 'vraag-sub' }, posNaam(it.pos)));
      typen(ctx, { placeholder: 'Typ in romaji, het wordt kana', check: (v) => kanaMatches(it.kana, v) || normKana(v) === normKana(it.jp), juist: it.kana, kana: true });
    } else if (fmt === 'vocab-speak') {
      spreken(ctx);
    }
  } else if (it.type === 'kanji') {
    if (fmt === 'kanji-mc') {
      midden.append(h('div', { class: 'kana-groot', lang: 'ja' }, it.jp));
      keuzes(ctx, shuffle([it, ...kanjiDistractors(it, 3, s)]).map((k) => ({ label: k.nl, goed: k.id === it.id, sleutels: nlSleutels(k.nl) })));
    } else if (fmt === 'kanji-bedenk') {
      midden.append(h('div', { class: 'kana-groot', lang: 'ja' }, it.jp));
      bedenken(ctx, { hint: 'Wat betekent deze kanji? Bedenk het, en draai dan de kaart om.', antwoord: () => [h('div', { class: 'betekenis-groot' }, it.nl), kanjiWoordRegel(it)] });
    } else if (fmt === 'kanji-lees') {
      const kan = kanjiWoorden(it, s);
      const w = (kan.length ? kan : it.woorden)[Math.floor(Math.random() * (kan.length || it.woorden.length))];
      ctx.woord = w;
      midden.append(h('div', { class: 'vraag' }, 'Hoe lees je dit woord?'), h('div', { class: 'woord-groot', lang: 'ja', html: esc(w.jp).replace(it.jp, `<span class="kanji-nu">${it.jp}</span>`) }), h('div', { class: 'vraag-sub' }, w.nl));
      typen(ctx, { placeholder: 'Typ in romaji, het wordt kana', check: (v) => kanaMatches(w.kana, v), juist: w.kana, kana: true });
    } else {
      schrijven(ctx, { overtrek: fmt === 'kanji-overtrek' });
    }
  } else {
    grammaticaOefening(ctx, keuze.exIdx ?? 0);
  }
}
const kanjiWoordRegel = (it) => h('p', { class: 'jp', lang: 'ja' }, it.woorden.slice(0, 3).map((w, i) => [i ? '、' : '', h('span', { html: wordHTML(w) })]));
function kopInfo(it) {
  if (it.type === 'kana') return it.rowName;
  if (it.type === 'vocab' || it.type === 'kanji') return it.stationName;
  return it.lesson.titel;
}

// Meerkeuze
function keuzes(ctx, opties, { kana = false, ezel = false } = {}) {
  // Korte antwoorden (kana, romaji, korte woorden) passen op de telefoon in twee kolommen.
  const kort = opties.every((o) => String(o.label?.textContent ?? o.label).length <= (kana ? 4 : 11));
  const box = h('div', { class: 'keuzes' + (kort ? ' kort' : '') });
  const knoppen = opties.map((o, i) => {
    const b = h('button', { type: 'button', class: 'keuze' + (kana ? ' kana-keuze' : ''), lang: kana ? 'ja' : null },
      h('span', { class: 'nr', 'aria-hidden': 'true' }, String(i + 1)), o.label);
    b.addEventListener('click', () => {
      if (rit.beantwoord) return;
      knoppen.forEach((k, j) => { k.disabled = true; if (opties[j]?.goed) k.classList.add('goed'); else if (k !== b) k.classList.add('weg'); });
      if (!o.goed) b.classList.add('fout');
      beantwoord(ctx, o.goed, { gegeven: o.gegeven, gegevenLabel: o.label, ezel });
    });
    return b;
  });
  knoppen.push(h('button', { type: 'button', class: 'keuze weetniet', onclick: () => {
    if (rit.beantwoord) return;
    knoppen.forEach((k, j) => { k.disabled = true; if (opties[j]?.goed) k.classList.add('goed'); });
    beantwoord(ctx, false, { ezel, weetNiet: true });
  } }, 'Weet ik niet'));
  rit.keuzeKnoppen = knoppen.slice(0, -1);
  box.append(...knoppen);
  // Typen: elke keuze heeft een of meer sleutels (wat je mag typen).
  const sleutels = opties.map((o) => (o.sleutels || []).map((k) => String(k).toLowerCase().trim()).filter(Boolean));
  if (sleutels.some((x) => x.length)) {
    const regel = h('div', { class: 'typ-regel tip', 'aria-live': 'polite' }, 'Kies met 1 tot ' + opties.length + ', of typ het antwoord.');
    box.append(regel);
    const toon = () => {
      const buf = rit.typ.buf;
      regel.className = 'typ-regel' + (buf ? '' : ' tip');
      regel.replaceChildren(...(buf ? ['Je typt: ', h('b', {}, buf), h('span', {}, 'Enter om te kiezen, Backspace om te wissen')] : ['Kies met 1 tot ' + opties.length + ', of typ het antwoord.']));
      knoppen.slice(0, -1).forEach((k, j) => {
        const past = buf && sleutels[j].some((x) => x.startsWith(buf));
        k.classList.toggle('past', Boolean(past));
        k.classList.toggle('niet-past', Boolean(buf && !past));
      });
    };
    const kies = (j) => { knoppen[j].classList.remove('past'); knoppen.forEach((k) => k.classList.remove('niet-past')); knoppen[j].click(); };
    rit.typ = {
      buf: '',
      voeg(ch) {
        const buf = this.buf + ch;
        const past = sleutels.map((ks) => ks.some((x) => x.startsWith(buf)));
        if (!past.some(Boolean)) { // geen enkele keuze begint zo: niet fout rekenen, alleen laten merken
          regel.classList.remove('nee'); void regel.offsetWidth; regel.classList.add('nee');
          sfx.tap(); return;
        }
        this.buf = buf; sfx.tap(); toon();
        const exact = sleutels.map((ks, j) => (ks.includes(buf) ? j : -1)).filter((j) => j >= 0);
        // Alleen meteen kiezen als het niet meer anders kan (bij "h" wachten we nog: ha, hi of he?).
        const langer = sleutels.some((ks, j) => !exact.includes(j) && ks.some((x) => x.startsWith(buf) && x !== buf));
        if (exact.length === 1 && !langer) kies(exact[0]);
      },
      wis(n) { this.buf = n ? this.buf.slice(0, -n) : ''; toon(); },
      bevestig() {
        const exact = sleutels.findIndex((ks) => ks.includes(this.buf));
        if (exact >= 0) kies(exact);
        else { regel.classList.remove('nee'); void regel.offsetWidth; regel.classList.add('nee'); sfx.tap(); }
      },
    };
  }
  ctx.kaart.insertBefore(box, ctx.onder);
}
// Wat mag je typen voor een Japans antwoord? Romaji, en bij partikels ook de uitspraak (は = wa).
function jpSleutels(tekst) {
  const kaal = plainJP(tekst).replace(/[\s。、]/g, '');
  if (!/^[\u3040-\u30ffー]+$/.test(kaal)) return [];
  const r = kanaToRomaji(kaal);
  const extra = { は: ['wa'], へ: ['e'], を: ['o'] }[kaal] || [];
  return [...romajiVarianten(r), ...extra];
}
// Bij Nederlandse betekenissen mag je ook zonder lidwoord of alleen het eerste stuk typen.
function nlSleutels(nl) {
  const delen = String(nl).toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;/]/).map((x) => x.trim()).filter(Boolean);
  const out = new Set([String(nl).toLowerCase().trim()]);
  for (const d of delen) { out.add(d); out.add(d.replace(/^(de|het|een|te) /, '')); }
  return [...out];
}

// Eerst zelf bedenken, dan de kaart omdraaien en eerlijk zeggen of je het wist (zoals bij een flitskaart).
// Zo haal je het antwoord echt uit je geheugen, in plaats van het te herkennen tussen vier keuzes.
function bedenken(ctx, { hint, antwoord, bijOmdraaien }) {
  const blok = h('div', { class: 'invoer-blok bedenk-blok' });
  const omdraaien = () => {
    if (rit.beantwoord || ctx.omgedraaid) return;
    ctx.omgedraaid = true;
    const ms = performance.now() - rit.t0; // denktijd tot het omdraaien
    sfx.tap();
    const opties = [
      ['Wist ik niet', false, Rating.Again, 'is-nee'],
      ['Met moeite', true, Rating.Hard, 'is-moeite'],
      ['Wist ik', true, null, 'is-ja'],
    ];
    const knoppen = opties.map(([label, ok, grade, cls], i) => h('button', { type: 'button', class: 'keuze oordeel-knop ' + cls, onclick: (e) => {
      if (rit.beantwoord) return;
      knoppen.forEach((k) => { k.disabled = true; if (k !== e.currentTarget) k.classList.add('weg'); });
      beantwoord(ctx, ok, { zelf: true, grade, ms, weetNiet: !ok, ezel: ctx.it.type === 'kana' });
    } }, h('span', { class: 'nr', 'aria-hidden': 'true' }, String(i + 1)), label));
    blok.replaceChildren(
      h('div', { class: 'bedenk-antwoord', 'aria-live': 'polite' }, ...antwoord()),
      h('p', { class: 'bedenk-vraag' }, 'Wist je het?'),
      h('div', { class: 'keuzes bedenk-keuzes' }, ...knoppen));
    rit.keuzeKnoppen = knoppen;
    rit.onEnter = null;
    bijOmdraaien?.();
    setTimeout(() => knoppen[2].focus({ preventScroll: true }), 30);
  };
  const draaiKnop = knop(['Toon antwoord', h('span', { class: 'toets' }, 'Enter')], omdraaien, 'hoofd');
  blok.append(h('p', { class: 'bedenk-hint' }, hint), h('div', { class: 'rij', style: { justifyContent: 'center' } }, draaiKnop));
  ctx.kaart.insertBefore(blok, ctx.onder);
  rit.onEnter = omdraaien;
  setTimeout(() => draaiKnop.focus({ preventScroll: true }), 30);
}

// Zoeken: wijs elk vakje met deze klank aan, tussen tekens die erop lijken en in twee lettertypes.
// Zo leer je waar je op moet letten, en herken je het teken ook als het er net anders uitziet.
function zoeken(ctx) {
  const { it, midden } = ctx;
  const speel = () => speak(it.kana, { rate: 0.8 });
  const aantal = 3 + Math.floor(Math.random() * 2);
  const anders = kanaDistractors(it, 5);
  const vakjes = shuffle([...Array(aantal).fill(it), ...Array.from({ length: 12 - aantal }, (_, i) => anders[i % anders.length])]);
  let over = aantal;
  const stand = h('p', { class: 'invoer-hulp', 'aria-live': 'polite' }, `Nog ${over} te vinden`);
  if (ttsSupported()) { voorlaad(it.kana, { rate: 0.8 }); rit.speel = speel; setTimeout(speel, 200); }
  midden.append(h('div', { class: 'vraag' }, 'Tik ze allemaal aan'), h('div', { class: 'romaji-groot vraag-klank' }, it.romaji));
  const klaar = (ok, info) => {
    knoppen.forEach((b, i) => { b.disabled = true; if (vakjes[i] === it) b.classList.add('goed'); });
    beantwoord(ctx, ok, info);
  };
  const knoppen = vakjes.map((k, i) => h('button', { type: 'button', class: 'keuze zoek-vak' + (i % 2 ? ' is-hand' : ''), lang: 'ja', onclick: (e) => {
    if (rit.beantwoord) return;
    const b = e.currentTarget;
    if (k !== it) { b.classList.add('fout'); klaar(false, { gegeven: k.kana, ezel: true }); return; }
    b.classList.add('goed'); b.disabled = true; sfx.tap();
    over--; stand.textContent = over ? `Nog ${over} te vinden` : 'Allemaal gevonden';
    if (!over) klaar(true);
  } }, k.kana));
  ctx.kaart.insertBefore(h('div', { class: 'invoer-blok zoek-blok' }, h('div', { class: 'zoek-raster' }, knoppen), stand,
    h('div', { class: 'rij knoppen-midden' }, knop('Weet ik niet', () => { if (!rit.beantwoord) klaar(false, { weetNiet: true, ezel: true }); }, 'stil'))), ctx.onder);
}

// Schrijven: de klank zien (of horen) en het teken zelf tekenen. De app kijkt het na per streek.
function schrijven(ctx, { dictee = false, overtrek = false } = {}) {
  const { it, midden } = ctx;
  const naam = schriftNaam(it);
  const teken = schrijfTeken(it);
  const vraag = it.type === 'kanji' ? h('div', { class: 'betekenis-groot vraag-klank' }, it.nl) : h('div', { class: 'romaji-groot vraag-klank' }, it.romaji);
  if (dictee) {
    const speel = () => speak(it.kana, { rate: 0.8 });
    voorlaad(it.kana, { rate: 0.8 });
    rit.speel = speel;
    midden.append(h('div', { class: 'vraag' }, `Schrijf de ${naam} die je hoort`), luisterKnop(speel, 'Nog een keer'));
    setTimeout(speel, 200);
  } else if (overtrek) {
    midden.append(h('div', { class: 'vraag' }, `Trek de ${naam} over`), vraag);
  } else {
    midden.append(h('div', { class: 'vraag' }, it.type === 'kanji' ? 'Schrijf deze kanji' : `Schrijf in ${naam}`), vraag);
  }
  const blok = h('div', { class: 'invoer-blok schrijf-blok' });
  const teller = h('span', { class: 'tv-teller', 'aria-live': 'polite' }, '');
  const vak = tekenVak({ teken, voorbeeld: overtrek, nummers: overtrek, onWijzig: (n) => { teller.textContent = n ? `${n} ${n === 1 ? 'streek' : 'streken'}` : ''; } });
  const uitleg = h('p', { class: 'invoer-hulp' }, overtrek ? 'Volg het lichte teken, in de volgorde van de nummers. Ctrl+Z haalt een streek weg.' : 'Schrijf met je vinger of muis. Elke streek is één keer neerzetten en loslaten. Ctrl+Z haalt een streek weg.');
  const eersteTip = tip('schrijven', { klein: true });
  const controleer = async () => {
    if (rit.beantwoord) return;
    if (!vak.streken.length) { uitleg.textContent = 'Schrijf eerst het teken, of kies "Weet ik niet".'; sfx.tap(); return; }
    await laadStreken(teken);
    const u = nakijken(teken, vak.streken);
    vak.toonNakijk(u);
    ctx.schrijfUitslag = u;
    ctx.schrijfStreken = vak.streken.map((st) => st.map((p) => [...p]));
    blok.hidden = true; // na het nakijken staat jouw versie naast het voorbeeld in de terugkoppeling
    beantwoord(ctx, u.ok, { geschreven: true, bijna: !u.ok && u.aantal === u.verwacht, ezel: true });
  };
  blok.append(eersteTip || '', vak,
    h('div', { class: 'tv-acties' }, teller,
      knop('Streek terug', () => { if (!rit.beantwoord) vak.wisLaatste(); }, 'klein stil'),
      knop('Wis', () => { if (!rit.beantwoord) vak.wisAlles(); }, 'klein stil')),
    uitleg,
    h('div', { class: 'rij knoppen-midden' },
      knop(['Klaar', h('span', { class: 'toets' }, 'Enter')], controleer, 'hoofd'),
      knop('Weet ik niet', () => { if (rit.beantwoord) return; vak.toonNakijk(null); blok.hidden = true; ctx.schrijfStreken = vak.streken.map((st) => st.map((p) => [...p])); beantwoord(ctx, false, { weetNiet: true, ezel: true, geschreven: true }); }, 'stil')));
  ctx.kaart.insertBefore(blok, ctx.onder);
  ctx.kaart.classList.add('is-schrijven');
  rit.onEnter = controleer;
  laadStreken(teken);
}

// Typen (romaji of kana met live omzetting)
function typen(ctx, { placeholder, check, juist, kana }) {
  const blok = h('div', { class: 'invoer-blok' });
  const inp = h('input', { class: 'invoer', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder, 'aria-label': placeholder, lang: kana ? 'ja' : 'nl' });
  const hulp = h('div', { class: 'invoer-hulp' }, kana ? 'Tip: nn voor ん, dubbele medeklinker voor っ, een streepje voor ー.' : 'Druk op Enter om te controleren.');
  if (kana) {
    inp.addEventListener('input', () => {
      const pos = inp.selectionStart === inp.value.length;
      const conv = romajiToKana(inp.value);
      if (conv !== inp.value) { inp.value = conv; if (pos) inp.setSelectionRange(conv.length, conv.length); }
    });
  }
  const controleer = () => {
    if (rit.beantwoord) return;
    const v = kana ? romajiToKana(inp.value, true) : inp.value;
    if (!v.trim()) { hulp.textContent = 'Typ eerst een antwoord, of druk op "Weet ik niet".'; inp.focus(); sfx.tap(); return; }
    inp.value = v;
    const ok = check(v);
    inp.readOnly = true;
    inp.classList.add(ok ? 'goed' : 'fout');
    // Eén teken is goed of fout; 'bijna' bestaat alleen bij een heel woord.
    const lees = (x) => normKana(romajiToKana(x, true));
    const bijna = !ok && [...juist].length > 1 && (kana || Boolean(ctx.woord)) && distance(lees(v), lees(juist)) <= 1;
    beantwoord(ctx, ok, { getypt: v, bijna, ezel: ctx.it.type === 'kana' });
  };
  blok.append(inp, hulp, h('div', { class: 'rij', style: { justifyContent: 'center', marginTop: '12px' } },
    knop(['Controleer', h('span', { class: 'toets' }, 'Enter')], controleer, 'hoofd'),
    knop('Weet ik niet', () => { if (rit.beantwoord) return; inp.readOnly = true; beantwoord(ctx, false, { weetNiet: true, ezel: ctx.it.type === 'kana' }); }, 'stil')));
  ctx.kaart.insertBefore(blok, ctx.onder);
  rit.onEnter = controleer;
  setTimeout(() => inp.focus(), 30);
}

// Uitspreken met de microfoon
function spreken(ctx) {
  const { it, midden } = ctx;
  midden.append(h('div', { class: 'vraag' }, 'Zeg dit hardop in het Japans'), h('div', { class: 'betekenis-groot' }, it.nl));
  const status = h('div', { class: 'invoer-hulp' }, 'Druk op de knop en spreek.');
  const blok = h('div', { class: 'invoer-blok', style: { textAlign: 'center' } });
  const micKnop = knop('Start opnemen', () => {
    micKnop.disabled = true; micKnop.textContent = 'Luistert…';
    listen({
      onResult: (alts) => {
        const ok = alts.some((a) => normKana(a) === normKana(it.kana) || normKana(a) === normKana(it.jp) || a.includes(it.jp));
        status.textContent = 'Gehoord: ' + alts[0];
        beantwoord(ctx, ok, { getypt: alts[0] });
      },
      onError: (msg) => { status.textContent = msg; micKnop.disabled = false; micKnop.textContent = 'Opnieuw proberen'; },
      onEnd: () => { if (!rit.beantwoord) { micKnop.disabled = false; micKnop.textContent = 'Opnieuw proberen'; } },
    });
  }, 'hoofd');
  blok.append(micKnop, status, knop('Ik kan nu niet praten', () => { ctx.card.innerHTML = ''; renderOefening(ctx.card, it, { ...ctx.step, forceFmt: 'vocab-prod' }); }, 'stil'));
  ctx.kaart.insertBefore(blok, ctx.onder);
}

// Grammatica
function grammaticaOefening(ctx, idx) {
  const g = ctx.it.lesson;
  const ex = g.oefeningen[idx];
  const { midden } = ctx;
  if (ex.t === 'kies') {
    const zin = h('div', { class: 'zin-groot', lang: 'ja', html: rubyHTML(ex.q).replace('＿', '<span class="gat">　</span>') });
    midden.append(zin, h('div', { class: 'vraag-sub', style: { marginTop: '8px' } }, ex.nl));
    ctx.naAntwoord = () => { const gat = zin.querySelector('.gat'); gat.innerHTML = ex.opties[ex.a] === '(niets)' ? '　' : rubyHTML(ex.opties[ex.a]); gat.classList.add('gevuld'); };
    ctx.juistTekst = ex.opties[ex.a];
    ctx.ex = ex;
    if (ctx.zonderGokken) {
      const juist = plainJP(ex.opties[ex.a]);
      if (ex.opties[ex.a] !== '(niets)' && jpSleutels(juist).length) {
        // Zelf typen wat er op de lege plek hoort. は mag je als "wa" typen, を als "o" en へ als "e".
        ctx.fmt = 'gram-typ';
        const klank = { を: 'お', へ: 'え' };
        typen(ctx, { placeholder: 'Typ wat er mist', check: (v) => kanaMatches(juist, v) || klank[juist] === normKana(v), juist, kana: true });
      } else {
        ctx.fmt = 'gram-bedenk';
        bedenken(ctx, { hint: 'Bedenk wat er op de lege plek hoort, en draai dan de kaart om.', antwoord: () => [h('div', { class: 'zin-groot', lang: 'ja', html: ex.opties[ex.a] === '(niets)' ? 'Niets: de plek blijft leeg.' : rubyHTML(ex.opties[ex.a]) })], bijOmdraaien: ctx.naAntwoord });
      }
      return;
    }
    const opts = shuffle(ex.opties.map((o, i) => ({ label: o, goed: i === ex.a })));
    keuzes(ctx, opts.map((o) => ({ ...o, sleutels: jpSleutels(o.label), label: h('span', { lang: 'ja', class: 'jp', html: rubyHTML(o.label) }) })));
  } else if (ex.t === 'bet') {
    midden.append(h('div', { class: 'zin-groot', lang: 'ja', html: rubyHTML(ex.jp) }));
    if (ttsSupported()) { const sp = () => speak(readingJP(ex.jp)); rit.speel = sp; midden.append(luisterKnop(sp)); }
    if (ctx.zonderGokken) {
      ctx.fmt = 'gram-bedenk';
      ctx.juistTekst = ex.opties[ex.a];
      ctx.ex = ex;
      bedenken(ctx, { hint: 'Wat betekent deze zin? Zeg het in je eigen woorden, en draai dan de kaart om.', antwoord: () => [h('div', { class: 'betekenis-groot', style: { fontSize: '1.4rem' } }, ex.opties[ex.a])] });
      return;
    }
    keuzes(ctx, shuffle(ex.opties.map((o, i) => ({ label: o, goed: i === ex.a, sleutels: nlSleutels(o) }))));
    ctx.juistTekst = ex.opties[ex.a];
  } else if (ex.t === 'vorm') {
    midden.append(h('div', { class: 'vraag' }, ex.vraag), h('div', { class: 'woord-groot', lang: 'ja', html: rubyHTML(ex.q) }), h('div', { class: 'vraag-sub' }, ex.nl));
    ctx.juistTekst = ex.a;
    typen(ctx, { placeholder: 'Typ in romaji, het wordt kana', check: (v) => varianten(ex.a).some((x) => kanaMatches(x, v)), juist: ex.a, kana: true });
  } else if (ex.t === 'zin') {
    midden.append(h('div', { class: 'vraag' }, 'Zet de blokjes in de goede volgorde'), h('div', { class: 'betekenis-groot', style: { fontSize: '1.4rem' } }, ex.nl));
    const doel = h('div', { class: 'blokjes-doel', 'aria-label': 'Jouw zin' });
    const bron = h('div', { class: 'blokjes-bron' });
    const gekozen = [];
    const bronOrder = shuffle(ex.blokjes.map((b, i) => ({ b, i })));
    const teken = () => {
      doel.innerHTML = ''; bron.innerHTML = '';
      if (!gekozen.length) doel.append(h('span', { class: 'zacht klein-tekst' }, 'Tik de blokjes aan'));
      gekozen.forEach((g2, pos) => doel.append(h('button', { type: 'button', class: 'blokje', lang: 'ja', html: rubyHTML(g2.b), 'aria-label': 'Haal weg: ' + plainJP(g2.b), onclick: () => { if (rit.beantwoord) return; sfx.tap(); gekozen.splice(pos, 1); teken(); } })));
      bronOrder.filter((x) => !gekozen.includes(x)).forEach((x) => bron.append(h('button', { type: 'button', class: 'blokje', lang: 'ja', html: rubyHTML(x.b), onclick: () => { if (rit.beantwoord) return; sfx.tap(); gekozen.push(x); teken(); } })));
    };
    teken();
    const blok = h('div', { class: 'invoer-blok' }, doel, bron);
    const controleer = () => {
      if (rit.beantwoord) return;
      if (gekozen.length !== ex.blokjes.length) { toast('Gebruik alle blokjes.'); sfx.tap(); return; }
      // Sommige zinnen mogen ook in een andere volgorde: die staan bij de oefening (ook).
      const zin = gekozen.map((x) => plainJP(x.b)).join('');
      const ok = [ex.blokjes, ...(ex.ook || []).map((r) => r.map((i) => ex.blokjes[i]))].some((r) => r.map(plainJP).join('') === zin);
      beantwoord(ctx, ok, { getypt: gekozen.map((x) => plainJP(x.b)).join(' ') });
    };
    blok.append(h('div', { class: 'rij', style: { justifyContent: 'center', marginTop: '16px' } }, knop(['Controleer', h('span', { class: 'toets' }, 'Enter')], controleer, 'hoofd'), knop('Opnieuw', () => { if (rit.beantwoord) return; gekozen.length = 0; teken(); }, 'stil')));
    ctx.kaart.insertBefore(blok, ctx.onder);
    rit.onEnter = controleer;
    ctx.juistTekst = ex.blokjes.join(' ');
  }
  ctx.ex = ex;
}

// ---------- Na het antwoord ----------
function beantwoord(ctx, ok, info = {}) {
  if (rit.beantwoord) return;
  rit.beantwoord = true;
  const ms = info.ms ?? (performance.now() - rit.t0);
  // Een woord fout, maar dit teken las je wel goed? Dan telt het voor dit teken niet als vergeten.
  if (!ok && ctx.woord && info.getypt && ctx.it.type === 'kana' && normKana(romajiToKana(info.getypt, true)).includes(normKana(ctx.it.kana))) info.grade = Rating.Hard;
  const { it, fmt, onder } = ctx;
  ok ? sfx.goed() : sfx.fout();
  bewaarGeschiedenis(1);
  const plek = stationVan(it.id);
  const voor = plek ? stationProgress(plek.sts[plek.idx].ids) : null;
  recordAnswer({ id: it.id, fmt, ok, ms, given: info.gegeven, grade: info.grade ?? (info.weetNiet ? Rating.Again : null) });
  ok ? rit.goed++ : rit.fout++;
  const stap = rit.steps[rit.i];
  let regel = null; // deze kaart in de uitslag van een stapel
  if (rit.einde && !stap.nogEens) rit.uitslag.push(regel = { id: it.id, fmt, ok });
  if (plek && !rit.einde) {
    const stId = plek.sts[plek.idx].id;
    const na = stationProgress(plek.sts[plek.idx].ids);
    const sleutel = plek.lijn.id + plek.idx;
    if (stap?.toets) {
      // Toetsvraag: tellen. Laatste vraag van de toets? Dan uitslag.
      const t = (rit.toetsen[stap.toets] ||= { n: 0, fout: 0, totaal: 1 });
      t.n++; if (!ok) t.fout++;
      if (t.n >= t.totaal) {
        if (t.fout === 0 && !isBehaald(stap.toets)) {
          markeerBehaald(stap.toets);
          rit.geschiedenis[rit.geschiedenis.length - 1].storeStappen += 1;
          rit.wachtrij.push({ ...plek, soort: plek.idx === plek.sts.length - 1 ? 'eind' : 'bereikt' });
        } else if (t.fout > 0) rit.wachtrij.push({ soort: 'nietgehaald', stId: stap.toets, fout: t.fout, totaal: t.totaal, plek });
      }
    } else if (voor.started < voor.total && na.started === na.total && !isBehaald(stId)) {
      // Alles van dit station voor het eerst gezien: de stationstoets komt als laatste halte van deze rit.
      voegToetsToe(stId);
    } else if (voor.mastery <= 0.8 && na.mastery > 0.8 && isBehaald(stId) && !rit.gevierd.has(sleutel + 'st')) {
      rit.gevierd.add(sleutel + 'st');
      rit.wachtrij.push({ ...plek, soort: 'stevig' });
    }
  }
  // Reeks goede antwoorden
  rit.reeks = ok ? rit.reeks + 1 : 0;
  rit.besteReeks = Math.max(rit.besteReeks, rit.reeks);
  const reeksPlek = rit.root.querySelector('.reeks-plek');
  if (reeksPlek) reeksPlek.replaceChildren(...(rit.reeks >= 3 ? [reeksPil(rit.reeks)] : []));
  if (ok && rit.reeks >= 5 && rit.reeks % 5 === 0) setTimeout(() => sfx.reeks(), 250);
  ctx.naAntwoord?.();
  ctx.kaart.classList.toggle('is-fout', !ok);

  // Leertrap: goed = de volgende richting komt een paar vragen later; fout = dezelfde trede komt snel terug.
  // Alles blijft vóór een stationstoets, zodat je de toets pas doet als je elke richting gehad hebt.
  const grens = () => { const j = rit.steps.findIndex((x, k) => k > rit.i && (x.toets || x.kind === 'toetsStart')); return j < 0 ? rit.steps.length : j; };
  const zet = (afstand, stapNieuw) => rit.steps.splice(Math.min(grens(), rit.i + 1 + afstand + Math.floor(Math.random() * 2)), 0, stapNieuw);
  const c = get().cards[it.id];
  const n = rit.herhaal[it.id] || 0;
  if (rit.einde) {
    if (!ok && !stap.nogEens) zet(3, { ...stap, nogEens: true });
  } else if (stap?.trap != null) {
    const treden = leertrap(it.id, { ttsOk: ttsSupported() && hasJapaneseVoice() && get().settings.tts, meerkeuze: Boolean(get().settings.meerkeuze) }).length;
    if (ok && stap.trap + 1 < treden) {
      const [oud, ...rest] = stap.mee || [];
      zet(3, { kind: 'ex', id: it.id, trap: stap.trap + 1, mee: rest });
      if (oud) zet(1, { kind: 'ex', id: oud });
    }
    else if (!ok && n < 4) { rit.herhaal[it.id] = n + 1; zet(2, { ...stap }); }
  } else if (c && (c.due - Date.now() < 25 * 60000 || (!ok && isSchrijven(fmt))) && n < 3 && !stap?.toets) {
    // Herhaling die fout ging: in dezelfde rit nog eens terug (kort na elkaar ophalen helpt bij het vastleggen).
    rit.herhaal[it.id] = n + 1;
    zet(ok ? 5 : 3, { kind: 'ex', id: it.id });
  }
  // Zelf beoordeeld en je wist het: het antwoord staat er al, dus meteen door naar de volgende vraag.
  if (info.zelf && ok) {
    rit.onEnter = null;
    const undoBtn = rit.root.querySelector('.rit-voet .rij button'); if (undoBtn) undoBtn.disabled = false;
    setTimeout(() => { if (rit && !rit.klaar && rit.root.isConnected && rit.beantwoord) volgende(); }, 380);
    return;
  }

  // De terugkoppeling heeft altijd dezelfde opbouw: oordeel, het juiste antwoord, uitleg, en onderaan één grote knop
  // met hooguit één andere ernaast. Zelf bijstellen staat er klein onder.
  const bijna = !ok && info.bijna;
  const fb = h('div', { class: 'terugkoppeling' + (ok ? '' : ' fout') + (bijna ? ' is-bijna' : '') + (info.geschreven ? ' is-geschreven' : ''), role: 'status' });
  fb.append(oordeelRegel(ok, ok ? goedTekst(ms) : info.zelf ? 'Goed dat je het eerlijk zegt' : info.weetNiet ? 'Geen probleem, zo leer je het' : bijna ? 'Bijna goed' : 'Nog niet goed'));
  let ernaast = null;
  if (!ok && !info.zelf && !info.weetNiet) { const t = tip('fout', { klein: true }); if (t) fb.append(t); }

  // Het juiste antwoord, altijd zichtbaar bij fout, en bij woorden ook bij goed.
  if (it.type === 'kana') {
    const w = ctx.woord;
    if (w) fb.append(h('p', { class: 'juist-antwoord' }, h('span', { class: 'jp', lang: 'ja' }, w.kana), ' is ', h('b', {}, kanaToRomaji(w.kana)), h('span', { class: 'zacht' }, `, ${w.nl}`),
      !ok && info.getypt ? h('span', { class: 'zacht' }, `. Jij typte "${info.getypt}".`) : null));
    else fb.append(h('p', { class: 'juist-antwoord' }, h('span', { class: 'jp', lang: 'ja' }, it.kana), ' is ', h('b', {}, it.romaji),
      !ok && info.gegeven && info.gegeven !== it.kana ? h('span', { class: 'zacht' }, `. Jij koos ${info.gegeven} (${KANA_BY_ID[Object.keys(KANA_BY_ID).find((k) => KANA_BY_ID[k].kana === info.gegeven)]?.romaji || '?'}).`) : null,
      !ok && info.getypt ? h('span', { class: 'zacht' }, `. Jij typte "${info.getypt}".`) : null));
    // Schrijven: wat jij schreef en hoe het moet, naast elkaar, met uitleg per streek. Daarna kun je blijven oefenen.
    if (w && ttsSupported()) { fb.append(luisterKnop(() => speak(w.kana))); speak(w.kana); }
    if (info.geschreven) {
      fb.append(vergelijking(it.kana, ctx.schrijfStreken || [], ctx.schrijfUitslag || null));
      ernaast = knop('Nog eens schrijven', () => oefenLus(it.kana, { naam: it.romaji }));
    }
    if (!ok && info.ezel) {
      const eigen = get().notes?.[it.id]?.tekst;
      const ezel = h('div', { class: 'ezel-herinnering' }, eigen ? null : ezelBeeld(it, 64), h('p', {}, eigen || ezelFor(it)));
      // Bij schrijven gaat het om de vorm; het ezelsbruggetje (voor de klank) staat dan ingeklapt.
      fb.append(info.geschreven ? h('details', { class: 'fb-ezel' }, h('summary', {}, 'Ezelsbruggetje'), ezel) : ezel);
    }
  } else if (it.type === 'kanji') {
    const w = ctx.woord;
    fb.append(h('p', { class: 'juist-antwoord' }, w ? [h('span', { class: 'jp', lang: 'ja', html: wordHTML(w) }), ' = ', h('b', {}, w.nl), h('span', { class: 'zacht' }, `, met ${it.jp} (${it.nl})`)] : [h('span', { class: 'jp', lang: 'ja' }, it.jp), ' = ', h('b', {}, it.nl)],
      !ok && info.getypt ? h('span', { class: 'zacht' }, `. Jij typte "${info.getypt}".`) : null));
    if (!w) fb.append(kanjiWoordRegel(it));
    if (info.geschreven) {
      fb.append(vergelijking(it.jp, ctx.schrijfStreken || [], ctx.schrijfUitslag || null));
      ernaast = knop('Nog eens schrijven', () => oefenLus(it.jp, { naam: it.nl }));
    } else if (!ok) fb.append(h('div', { class: 'ezel-herinnering' }, h('p', {}, get().notes?.[it.id]?.tekst || it.ezel)));
    if (w && ttsSupported()) { fb.append(luisterKnop(() => speak(w.kana))); if (ok) speak(w.kana); }
  } else if (it.type === 'vocab') {
    fb.append(h('p', { class: 'juist-antwoord' }, h('span', { class: 'jp', lang: 'ja', html: wordHTML(it) }), ' ', h('span', { class: 'jp zacht', lang: 'ja' }, it.jp !== it.kana ? `(${it.kana})` : ''), ' = ', h('b', {}, it.nl),
      !ok && info.getypt ? h('span', { class: 'zacht' }, `. Jij antwoordde "${info.getypt}".`) : null));
    if (ttsSupported()) fb.append(luisterKnop(() => speak(it.kana)));
    if (ok && fmt !== 'vocab-mc') speak(it.kana);
  } else {
    if (!ok) fb.append(h('p', { class: 'juist-antwoord' }, 'Goed is: ', h('b', { class: 'jp', lang: 'ja', html: rubyHTML(ctx.juistTekst || '') })));
    if (ctx.ex?.nl && ctx.ex.t !== 'zin') fb.append(h('p', { class: 'zacht klein-tekst' }, ctx.ex.nl));
    if (!ok) {
      const uitlegBox = h('div', {});
      fb.append(uitlegBox, knop('Leg uit waarom', async (e) => {
        const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="laden"></span> Uitleg ophalen…';
        try {
          const r = await askAI('explain', { lesson: it.lesson.titel, exercise: plainJP(ctx.ex.q || ctx.ex.jp || ctx.ex.blokjes?.join('') || ''), correct: plainJP(ctx.juistTekst || ''), given: info.getypt || info.gegevenLabel?.textContent || info.gegevenLabel || '' });
          b.remove(); uitlegBox.append(h('div', { class: 'ezel-herinnering' }, r.text));
        } catch (err) { b.disabled = false; b.textContent = 'Opnieuw proberen'; uitlegBox.append(h('p', { class: 'melding fout' }, err.message)); }
      }, 'klein'));
    }
  }

  // Zelf bijstellen: de automatische beoordeling corrigeren.
  const bij = h('div', { class: 'bijstellen' });
  const stel = (grade, label, okNieuw) => {
    // Hoort bij dezelfde stap: bij ongedaan maken worden antwoord én aanpassing teruggedraaid.
    rit.geschiedenis[rit.geschiedenis.length - 1].storeStappen += 1;
    regrade(it.id, fmt, okNieuw, ms, grade, ctx.prevCard);
    if (regel && okNieuw) regel.ok = true;
    if (okNieuw && !ok) {
      rit.goed++; rit.fout--;
      // In een toets telt een tikfout die je zelf goedkeurt als goed.
      const t = ctx.step?.toets && rit.toetsen[ctx.step.toets];
      if (t) {
        t.fout = Math.max(0, t.fout - 1);
        const i = rit.wachtrij.findIndex((e) => e.soort === 'nietgehaald' && e.stId === ctx.step.toets);
        if (i >= 0 && t.fout === 0) { rit.wachtrij.splice(i, 1); markeerBehaald(ctx.step.toets); rit.geschiedenis[rit.geschiedenis.length - 1].storeStappen += 1; const pl = stationVan(it.id); rit.wachtrij.push({ ...pl, soort: pl.idx === pl.sts.length - 1 ? 'eind' : 'bereikt' }); }
      }
    }
    sfx.tap();
    toast(`Aangepast: ${label}.`, { actie: () => ritUndo() });
    bij.replaceChildren(h('span', {}, `Aangepast: ${label}.`));
  };
  if (!ok && (info.bijna || info.getypt || info.geschreven) && !info.weetNiet) bij.append(h('span', {}, info.geschreven ? 'Vind je het wel goed?' : 'Was het een tikfout?'), knop('Toch goed rekenen', () => stel(Rating.Good, 'toch goed', true), 'tekstknop'));
  if (ok) bij.append(h('span', {}, 'Klopt dit niet helemaal?'), knop('Ik gokte', () => stel(Rating.Hard, 'gegokt', true), 'tekstknop'), knop('Te makkelijk', () => stel(Rating.Easy, 'te makkelijk', true), 'tekstknop'));
  const verderKnop = knop(['Verder', h('span', { class: 'toets' }, 'Enter')], volgende, 'hoofd');
  fb.append(h('div', { class: 'fb-voet' }, h('div', { class: 'fb-verder' }, verderKnop, ernaast), bij));
  onder.replaceChildren(fb);
  rit.onEnter = volgende;
  setTimeout(() => verderKnop.focus({ preventScroll: true }), 30);
  // Na het schrijven is het tekenvak weg; zet de kaart bovenaan, zodat de uitslag en Verder meteen in beeld staan.
  if (info.geschreven) ctx.kaart.scrollIntoView({ block: 'start', behavior: 'smooth' });
  else fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
function goedTekst(ms) {
  if (ms < 2500) return 'Goed, en snel';
  if (ms > 12000) return 'Goed, al moest je even nadenken';
  return 'Goed';
}

// ---------- Einde ----------
function renderEinde(vroeg = false) {
  stop();
  const { root } = rit;
  root.innerHTML = '';
  if (rit.einde) { rit.einde(root, rit.uitslag, Date.now() - rit.start); return; }
  const s = get();
  const totaal = rit.goed + rit.fout;
  const dag = s.daily[today()] || { reviews: 0 };
  const verdientStempel = (!vroeg || dag.reviews >= 10) && totaal > 0;
  const nieuwStempel = verdientStempel && !s.stamps.includes(today());
  if (nieuwStempel) update((st) => { st.stamps.push(today()); });
  const foutloos = !vroeg && totaal >= 5 && rit.fout === 0;
  const wrap = h('div', { class: 'rit' }, h('div', { class: 'bord einde' + (foutloos ? ' foutloos' : '') }));
  const box = wrap.firstChild;
  // Vaste volgorde: kop, kaartje met stempel, cijfers, wat je nu kunt doen.
  if (foutloos) box.append(h('div', { class: 'foutloos-lint' }, 'Alles goed!'));
  box.append(h('h1', {}, totaal === 0 ? 'Er stond niets klaar' : vroeg ? 'Tussenstop' : foutloos ? 'Foutloos gereden' : 'Rit voltooid'));
  if (verdientStempel) {
    const regel = `${totaal} ${totaal === 1 ? 'antwoord' : 'antwoorden'}, ${Math.round((rit.goed / totaal) * 100)}% goed`;
    box.append(h('div', { class: 'rit-kaartje is-nieuw', html: kaartjeSVG(today(), { titel: rit.titel || 'Rit van vandaag', regel }) }));
    setTimeout(() => { if (box.isConnected) sfx.stempel(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1050); // als de stempel het papier raakt
    if (nieuwStempel) setTimeout(() => { if (box.isConnected) sfx.vertrek(); }, 1700);
  }
  if (totaal) {
    const cijfer = (waarde, naam) => h('div', {}, h('b', {}, waarde), h('span', {}, naam));
    box.append(h('div', { class: 'cijfers' },
      cijfer(Math.round((rit.goed / totaal) * 100) + '%', 'goed'),
      cijfer(String(totaal), totaal === 1 ? 'antwoord' : 'antwoorden'),
      cijfer(String(rit.nieuw), 'nieuw geleerd'),
      cijfer(String(rit.besteReeks), 'langste reeks'),
      cijfer(formatDuur(Date.now() - rit.start).replace(' minuten', ' min').replace(' minuut', ' min'), 'onderweg')));
    box.append(h('p', { class: 'einde-tekst' }, vroeg ? 'Wat je deed is bewaard. Stap weer in wanneer je wilt.' : eindAdvies(rit.goed / totaal)));
  } else {
    box.append(h('p', { class: 'einde-tekst' }, 'Kom later terug, of leer extra nieuwe stof vanaf de pagina Vandaag.'));
  }
  if (vroeg && !verdientStempel && totaal > 0) box.append(h('p', { class: 'zacht klein-tekst', style: { margin: '0 auto 16px' } }, 'Een stempel krijg je na een volledige rit of na tien antwoorden op een dag.'));
  box.append(h('div', { class: 'rij', style: { justifyContent: 'center' } }, knop((rit.terug || 'vandaag') === 'vandaag' ? 'Terug naar Vandaag' : 'Terug', () => { naar(rit.terug || 'vandaag'); }, 'hoofd')));
  root.append(wrap);
  if (foutloos) setTimeout(() => { blaadjes(box, 36); sfx.aankomst(); }, 500);
}
function eindAdvies(score) {
  if (score >= 0.9) return 'Sterk gereden. Zet nu iets Japans op om naar te luisteren: een podcast of video, ook als je nog weinig verstaat. Dat is de andere helft van het leren.';
  if (score >= 0.75) return 'Prima rit. Wat je fout had komt binnenkort vanzelf terug, op het moment dat je het bijna vergeten bent.';
  return 'Dit was een pittige rit, en dat is goed: moeite doen om iets op te halen is precies wat het geheugen sterker maakt. Morgen krijg je wat minder nieuwe stof.';
}
