// Flashcards: je eigen stapel flitskaarten. Jij kiest wat (alleen stof die je al hebt geleerd), hoe en hoeveel.
import { get } from '../store.js';
import { item, inOpenLijn, isIntroduced, kanSchrijven, kanaWoorden, stevig, spreid, shuffle, lijnOpen, HOOFDSTUKKEN } from '../engine.js';
import { KANA } from '../data/kana.js';
import { VOCAB } from '../data/vocab.js';
import { KANJI } from '../data/kanji.js';
import { h, knop, naar, formatDuur } from '../ui.js';
import { sfx, ttsSupported, hasJapaneseVoice } from '../audio.js';
import { startRit } from './rit.js';
import { terugLink } from './oefenen.js';

const SETS = [
  { id: 'hira', naam: 'Hiragana', items: KANA.filter((k) => k.script === 'h') },
  { id: 'kata', naam: 'Katakana', items: KANA.filter((k) => k.script === 'k') },
  { id: 'woord', naam: 'Woorden', items: VOCAB },
  { id: 'kanji', naam: 'Kanji', items: KANJI },
];
// Per manier van oefenen: welke oefenvorm dat is bij kana, woorden en kanji.
const MANIEREN = [
  { id: 'lezen', naam: 'Lezen', sub: 'Zien en zeggen wat het is', kana: 'kana-type', vocab: 'vocab-bedenk', kanji: 'kanji-bedenk' },
  { id: 'andersom', naam: 'Andersom', sub: 'Van klank of Nederlands naar Japans', kana: 'kana-reverse', vocab: 'vocab-prod' },
  { id: 'luisteren', naam: 'Luisteren', sub: 'Horen en aanwijzen of bedenken', kana: 'kana-listen', vocab: 'vocab-hoor', geluid: true },
  { id: 'schrijven', naam: 'Schrijven', sub: 'Uit je hoofd tekenen', kana: 'kana-schrijf', kanji: 'kanji-schrijf' },
  { id: 'dictee', naam: 'Dictee', sub: 'Horen en tekenen', kana: 'kana-dictee', geluid: true },
  { id: 'zoeken', naam: 'Zoeken', sub: 'Tussen tekens die erop lijken', kana: 'kana-zoek' },
  { id: 'woordjes', naam: 'Woordjes lezen', sub: 'Echte woorden met je tekens', kana: 'kana-woord' },
  { id: 'kanjiwoord', naam: 'Kanji in een woord', sub: 'Hoe lees je het?', kanji: 'kanji-lees' },
];
const AANTALLEN = [10, 20, 40, 0]; // 0 = alles één keer
const SLEUTEL = 'kotobasen:mix';

const bekend = (s) => { const open = inOpenLijn(s); return Object.fromEntries(SETS.map((x) => [x.id, x.items.filter((i) => open(i.id) && isIntroduced(i.id, s))])); };
const geluid = (s) => Boolean(s.settings.tts && ttsSupported() && hasJapaneseVoice());

// Kan deze kaart op deze manier? Schrijven kan bij één teken, woordjes pas als je er een kunt lezen.
function vormen(it, manieren, s) {
  return MANIEREN.filter((m) => manieren.includes(m.id) && m[it.type] && (!m.geluid || geluid(s))).map((m) => m[it.type])
    .filter((f) => !/-(schrijf|dictee)$/.test(f) || kanSchrijven(it))
    .filter((f) => f !== 'kana-woord' || kanaWoorden(it, s).length);
}

// De stapel: elke keer anders. Wat minder stevig zit, komt eerder mee; pas als alles een keer erin zit komt iets terug in een andere vorm.
function stapel(keuze, s = get()) {
  const per = bekend(s);
  const kaarten = keuze.wat.flatMap((id) => per[id] || []).map((it) => ({ it, vormen: shuffle(vormen(it, keuze.hoe, s)), w: stevig(s.cards[it.id]) + Math.random() }))
    .filter((k) => k.vormen.length).sort((a, b) => a.w - b.w);
  const max = keuze.n || kaarten.length;
  const uit = [];
  for (let ronde = 0; uit.length < max && kaarten.some((k) => k.vormen[ronde]); ronde++) {
    for (const k of kaarten) { if (uit.length >= max) break; if (k.vormen[ronde]) uit.push({ kind: 'ex', id: k.it.id, forceFmt: k.vormen[ronde] }); }
  }
  return spreid(uit);
}

function bewaar(keuze) { try { localStorage.setItem(SLEUTEL, JSON.stringify(keuze)); } catch { /* niet erg */ } }
function vorige() { try { return JSON.parse(localStorage.getItem(SLEUTEL)); } catch { return null; } }

export function renderMix(root) {
  const s = get();
  const per = bekend(s);
  const kan = SETS.filter((x) => per[x.id].length).map((x) => x.id);
  const oud = vorige();
  const keuze = {
    wat: oud?.wat?.filter((id) => kan.includes(id)) || kan,
    hoe: oud?.hoe || ['lezen', 'andersom', 'luisteren'],
    n: AANTALLEN.includes(oud?.n) ? oud.n : 20,
  };
  if (!keuze.wat.length) keuze.wat = kan;
  const scherm = h('div', { class: 'mix' });
  root.append(scherm);

  let laatste = null; // laatst aangeklikte manier, voor een reeks met Shift
  const teken = () => {
    const had = document.activeElement?.dataset?.k;
    scherm.innerHTML = '';
    scherm.append(terugLink(), h('h1', { class: 'pagina-kop' }, 'Flashcards'));
    if (!kan.length) {
      scherm.append(h('p', { class: 'melding' }, 'Je stapel is nog leeg. Doe eerst je eerste rit, dan kun je hier stampen.'), knop('Naar Vandaag', () => naar('vandaag'), 'hoofd'));
      return;
    }
    const doe = (klik) => (e) => { sfx.tap(); klik(e); bewaar(keuze); teken(); };
    const chip = (id, aan, inhoud, klik, uit = false) => h('button', { type: 'button', class: 'mix-knop', 'data-k': id, 'aria-pressed': String(aan), disabled: uit || null, onclick: doe(klik) }, inhoud);
    const wissel = (lijst, id) => (lijst.includes(id) ? lijst.filter((x) => x !== id) : [...lijst, id]);
    const dicht = (id) => (lijnOpen(id, s) ? 'nog niets geleerd' : `hoofdstuk ${HOOFDSTUKKEN.find((x) => x.lijn === id).n}`);
    // Alleen manieren die bij je gekozen stof passen.
    const soorten = new Set(keuze.wat.flatMap((id) => per[id].slice(0, 1).map((i) => i.type)));
    const passend = MANIEREN.filter((m) => [...soorten].some((t) => m[t]) && (!m.geluid || geluid(s)));
    const aantal = stapel(keuze, s).length;
    scherm.append(
      h('section', {}, h('h2', {}, 'Wat'), h('div', { class: 'mix-keuzes' }, SETS.map((x) => chip('wat-' + x.id, keuze.wat.includes(x.id),
        [h('b', {}, x.naam), h('span', {}, per[x.id].length ? `${per[x.id].length} geleerd` : dicht(x.id))],
        () => { keuze.wat = wissel(keuze.wat, x.id); }, !per[x.id].length)))),
      h('section', {}, h('div', { class: 'mix-kop' }, h('h2', {}, 'Hoe'),
        h('button', { type: 'button', class: 'tekstknop', 'data-k': 'alles', onclick: doe(() => { keuze.hoe = MANIEREN.map((m) => m.id); }) }, 'Alles aan'),
        h('button', { type: 'button', class: 'tekstknop', 'data-k': 'niets', onclick: doe(() => { keuze.hoe = []; }) }, 'Alles uit')),
      h('div', { class: 'mix-keuzes' }, passend.map((m, i) => chip('hoe-' + m.id, keuze.hoe.includes(m.id),
        [h('b', {}, m.naam), h('span', {}, m.sub)], (e) => {
          // Met Shift: alles tussen de vorige klik en deze krijgt dezelfde stand.
          const van = e.shiftKey ? passend.findIndex((x) => x.id === laatste) : -1;
          const aan = !keuze.hoe.includes(m.id);
          const reeks = van < 0 ? [m.id] : passend.slice(Math.min(van, i), Math.max(van, i) + 1).map((x) => x.id);
          keuze.hoe = aan ? [...new Set([...keuze.hoe, ...reeks])] : keuze.hoe.filter((x) => !reeks.includes(x));
          laatste = m.id;
        })))),
      h('section', {}, h('h2', {}, 'Hoeveel'), h('div', { class: 'mix-keuzes is-klein' }, AANTALLEN.map((n) => chip('n-' + n, keuze.n === n, h('b', {}, n ? String(n) : 'Alles'), () => { keuze.n = n; })))),
      h('div', { class: 'mix-start' }, h('button', { type: 'button', class: 'knop hoofd groot', disabled: aantal ? null : true, onclick: () => speel(root, stapel(keuze, get()), keuze) },
        aantal ? `Schud en begin · ${aantal} ${aantal === 1 ? 'kaart' : 'kaarten'}` : 'Kies wat en hoe')));
    if (had) scherm.querySelector(`[data-k="${had}"]`)?.focus({ preventScroll: true });
  };
  teken();
}

function speel(root, stappen, keuze) {
  sfx.tap();
  root.innerHTML = '';
  startRit(root, stappen, { titel: 'Flashcards', terug: 'flashcards', einde: (el, uitslag, ms) => toonUitslag(el, uitslag, ms, keuze) });
}

// De uitslag: hoe het in één keer ging, per manier en per soort, en wat er fout ging.
function toonUitslag(root, uitslag, ms, keuze) {
  const goed = uitslag.filter((u) => u.ok).length;
  const fout = uitslag.filter((u) => !u.ok);
  const tel = (naamVan) => [...uitslag.reduce((m, u) => { const k = naamVan(u); const x = m.get(k) || [0, 0]; m.set(k, [x[0] + (u.ok ? 1 : 0), x[1] + 1]); return m; }, new Map())];
  const manier = (u) => MANIEREN.find((m) => m[item(u.id).type] === u.fmt)?.naam || 'Anders';
  const soort = (u) => SETS.find((x) => x.items.some((i) => i.id === u.id))?.naam;
  const tabel = (titel, rijen) => h('section', {}, h('h2', {}, titel), h('ul', { class: 'mix-stand' }, rijen.map(([naam, [ok, n]]) =>
    h('li', {}, h('span', {}, naam), h('span', { class: 'mix-balk', 'aria-hidden': 'true' }, h('span', { style: { width: (ok / n) * 100 + '%' } })), h('b', {}, `${ok} van ${n}`)))));
  const terug = () => { root.innerHTML = ''; renderMix(root); };
  const nieuw = () => speel(root, stapel(keuze, get()), keuze);
  const opnieuw = () => speel(root, spreid(fout.map((u) => ({ kind: 'ex', id: u.id, forceFmt: u.fmt }))), keuze);
  const hoofd = knop(fout.length ? `De ${fout.length === 1 ? 'fout' : `${fout.length} fouten`} nog eens` : 'Nieuwe stapel', fout.length ? opnieuw : nieuw, 'hoofd');
  root.append(h('div', { class: 'mix mix-uitslag' },
    h('h1', { class: 'pagina-kop' }, uitslag.length ? `${goed} van ${uitslag.length} goed` : 'Niets beantwoord'),
    uitslag.length ? h('p', { class: 'zacht' }, `${Math.round((goed / uitslag.length) * 100)}% in één keer, in ${formatDuur(ms)}.`) : null,
    uitslag.length ? tabel('Per manier', tel(manier)) : null,
    uitslag.length ? tabel('Per soort', tel(soort)) : null,
    fout.length ? h('section', {}, h('h2', {}, 'Deze gingen fout'), h('ul', { class: 'mix-fouten' }, fout.map((u) => {
      const it = item(u.id);
      return h('li', {}, h('span', { class: 'jp', lang: 'ja' }, it.kana && it.type === 'kana' ? it.kana : it.jp), h('span', {}, it.type === 'kana' ? it.romaji : it.nl), h('span', { class: 'zacht' }, manier(u)));
    }))) : null,
    h('div', { class: 'rij mix-start' }, hoofd, fout.length ? knop('Nieuwe stapel', nieuw) : null, knop('Andere keuze', terug, 'stil'))));
  window.scrollTo(0, 0);
  setTimeout(() => hoofd.focus({ preventScroll: true }), 30);
}
