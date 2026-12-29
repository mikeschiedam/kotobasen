// Oefenen: alles naast de dagelijkse rit. Trainers, een leraar, lezen, luisteren en het proefexamen, op één pagina.
import { get } from '../store.js';
import { h, knop, naar, rubyHTML } from '../ui.js';
import { sfx, ttsSupported, hasJapaneseVoice, stemKlaar } from '../audio.js';
import { inOpenLijn, isIntroduced, knownWordsCount, kanSchrijven, kanaWoorden, shuffle } from '../engine.js';
import { KANA } from '../data/kana.js';
import { currentR } from '../srs.js';
import { startRit } from './rit.js';
import { startVlot } from './vlot.js';
import { TEKSTEN } from '../data/teksten.js';
import { startReeks } from '../reeks.js';
import { VORMEN, standaardVormen, vervoegVragen, GETAL_SOORTEN, getalVragen, partikelVragen, zinVragen, nazegVragen } from '../trainers.js';
import { laatsteExamen } from '../n5.js';

const sinds = (soort, s) => { const r = (s.oefen || []).filter((o) => o.s === soort).pop(); return r ? (Date.now() - r.t) / 864e5 : 99; };

// Elke tegel laat zien wat je gaat doen: een stukje Japans uit de oefening zelf (vb).
const GROEPEN = [
  { naam: 'Tekens', items: [
    { id: 'train/vlot', naam: 'Vlot lezen', sub: 'Eén minuut, zoveel mogelijk tekens', soort: 'vlot', vb: 'あ か さ', eenheid: 'per minuut' },
    { id: 'train/dictee', naam: 'Horen en schrijven', sub: 'Je hoort de klank en tekent het teken', vb: '♪ → す' },
    { id: 'train/zoek', naam: 'Lijkende tekens', sub: 'Vind het goede teken tussen de rest', vb: 'は ほ ま' },
    { id: 'train/woord', naam: 'Woordjes lezen', sub: 'Echte woorden met tekens die je kent', vb: 'ねこ' },
  ] },
  { naam: 'Met AI', items: [
    { id: 'praten', naam: 'Gesprek voeren', sub: 'Praat hardop, de AI praat terug', soort: 'praten', vb: 'もしもし？' },
    { id: 'leraar', naam: 'Les van een leraar', sub: 'Uitleg, vragen en verbetering', soort: 'les', vb: 'なぜ？' },
    { id: 'vertalen', naam: 'Zelf zinnen maken', sub: 'Van Nederlands naar Japans', soort: 'vertalen', vb: 'ik → わたし' },
    { id: 'dagboek', naam: 'Dagboek', sub: 'Schrijf iets en krijg het verbeterd terug', soort: 'dagboek', vb: 'きょうは…' },
  ] },
  { naam: 'Zinnen en vormen', items: [
    { id: 'train/vervoegen', naam: 'Vervoegen', sub: 'ます, て, ない en meer', soort: 'vervoegen', vb: 'たべます' },
    { id: 'train/getallen', naam: 'Getallen en tijd', sub: 'Prijzen, klok, datums, tellen', soort: 'getallen', vb: '3時[じ]半[はん]' },
    { id: 'train/partikels', naam: 'Partikels', sub: 'は, が, を, に, で', soort: 'partikels', vb: '水[みず]＿のむ' },
    { id: 'train/zinnen', naam: 'Zinnen bouwen', sub: 'De goede volgorde', soort: 'zinnen', vb: 'ねこ・が' },
    { id: 'train/nazeggen', naam: 'Nazeggen', sub: 'Luisteren en hardop herhalen', soort: 'nazeggen', vb: 'どうぞ' },
  ] },
  { naam: 'Lezen en luisteren', items: [
    { id: 'teksten', naam: 'Teksten', sub: `${TEKSTEN.length} teksten, van makkelijk naar examen`, soort: 'lezen', vb: '読[よ]む' },
    { id: 'luisteren', naam: 'Luisteren', sub: 'Gesprekken met twee stemmen', soort: 'luister', vb: '聞[き]く' },
    { id: 'lezen', naam: 'Eigen verhaal', sub: 'AI schrijft met jouw woorden', vb: 'むかし…' },
  ] },
];

// Wat is nu het nuttigst naast je rit? Hooguit twee tips, met de reden erbij. Ook gebruikt op Vandaag.
export function aanraders(s = get(), max = 2) {
  const les = (id) => isIntroduced('g:' + id, s);
  const woorden = knownWordsCount(s);
  const klank = ttsSupported() && hasJapaneseVoice();
  const uit = [];
  const wil = (id, naam, reden, soort, elke, mag) => { const d = sinds(soort, s); if (mag && d >= elke) uit.push({ id, naam, reden, nood: d / elke }); };
  const vormen = VORMEN.filter((v) => les(v.les));
  wil('train/vervoegen', 'Vervoegen', 'De vormen uit je lessen, door elkaar', 'vervoegen', 2, vormen.length > 0);
  wil('luisteren', 'Luisteren', 'Een derde van het examen', 'luister', 2, klank && woorden >= 120);
  wil('teksten', 'Een tekst lezen', 'Je kent genoeg woorden voor een korte tekst', 'lezen', 3, woorden >= 80);
  wil('train/getallen', 'Getallen en tijd', 'Komt elke keer terug, ook op het examen', 'getallen', 4, woorden >= 60);
  wil('leraar', 'Les van een leraar', 'Laat je laatste les nog eens uitleggen en oefen hem hardop', 'les', 3, les('g1'));
  wil('train/partikels', 'Partikels', 'Je hebt er al een paar gehad', 'partikels', 3, les('g3'));
  return uit.sort((a, b) => b.nood - a.nood).slice(0, max);
}

// Alleen tekens uit een hoofdstuk dat open is.
const bekendeKana = (s = get()) => { const open = inOpenLijn(s); return KANA.filter((k) => isIntroduced(k.id, s) && open(k.id)); };

// De ingang van Flashcards, hier en op Vandaag.
export const flashTegel = (s = get()) => h('a', { class: 'mix-tegel', href: '#/flashcards', onclick: () => sfx.tap() },
  h('strong', {}, 'Flashcards'), h('span', {}, Object.keys(s.cards).length ? 'Alles door elkaar: kies wat, hoe en hoeveel' : 'Na je eerste rit oefen je hier alles door elkaar'), h('span', { class: 'mix-vb', lang: 'ja', 'aria-hidden': 'true' }, 'あ ア 語'));

export function renderOefenen(root) {
  const s = get();
  const alle = GROEPEN.flatMap((g) => g.items);
  // Eén voorstel bovenaan: wat nu het meest oplevert. In het begin is dat vlot leren lezen.
  const n = bekendeKana(s).length;
  const top = aanraders(s, 1)[0] || (n >= 5 ? { id: 'train/vlot', naam: 'Vlot lezen', reden: `Je kent ${n} tekens. Lees ze tot je niet meer hoeft na te denken.` } : null);
  root.append(h('h1', { class: 'pagina-kop' }, 'Oefenen'));
  if (top) {
    const vb = alle.find((x) => x.id === top.id)?.vb || '';
    root.append(h('a', { class: 'oefen-top', href: '#/' + top.id, onclick: () => sfx.tap() },
      h('span', { class: 'ot-label' }, 'Nu het nuttigst'), h('strong', {}, top.naam), h('span', { class: 'ot-reden' }, top.reden),
      h('span', { class: 'ot-vb', lang: 'ja', 'aria-hidden': 'true', html: rubyHTML(vb) }), h('span', { class: 'ot-knop' }, 'Beginnen')));
  }
  root.append(flashTegel(s));
  for (const g of GROEPEN) root.append(h('section', { class: 'oefen-deel' }, h('h2', {}, g.naam), h('div', { class: 'tegels' }, g.items.map((it) => {
    const r = it.soort && (s.oefen || []).filter((o) => o.s === it.soort).pop();
    return h('a', { class: 'tegel', href: '#/' + it.id, onclick: () => sfx.tap() },
      h('span', { class: 'tegel-vb', lang: 'ja', 'aria-hidden': 'true', html: rubyHTML(it.vb) }),
      h('span', { class: 'tegel-naam' }, it.naam), h('span', { class: 'tegel-sub' }, it.sub),
      r ? h('span', { class: 'tegel-stand' }, it.eenheid ? `Laatst ${r.ok} ${it.eenheid}` : `Laatst ${r.ok} van ${r.n}`) : null);
  }))));
  const ex = laatsteExamen(s);
  root.append(h('section', { class: 'oefen-deel' }, h('h2', {}, 'Examen'), h('a', { class: 'tegel examen-tegel', href: '#/examen', onclick: () => sfx.tap() },
    h('span', { class: 'tegel-naam' }, 'Proefexamen N5'), h('span', { class: 'tegel-sub' }, 'Kort of volledig, met uitslag per onderdeel'),
    h('span', { class: 'ex-balk', 'aria-hidden': 'true' }, h('span', { class: 'ex-vol', style: { width: ((ex?.totaal || 0) / 180) * 100 + '%' } }), h('span', { class: 'ex-grens' })),
    h('span', { class: 'tegel-stand' }, ex ? `Laatst ${ex.totaal} van 180, geslaagd vanaf 80` : 'Geslaagd vanaf 80 van 180'))));
}

// ---------- Trainers ----------
const keuze = { vormen: null, getallen: null };

// Tekens oefenen in één vaste vorm. De tekens die het verst zijn weggezakt komen het eerst.
const KANA_OEFENING = {
  vlot: { titel: 'Vlot lezen' },
  dictee: { titel: 'Horen en schrijven', vorm: 'kana-dictee', mag: kanSchrijven },
  zoek: { titel: 'Lijkende tekens', vorm: 'kana-zoek' },
  woord: { titel: 'Woordjes lezen', vorm: 'kana-woord', mag: (k) => kanaWoorden(k).length > 0 },
};
function kanaOefening(root, soort) {
  const { titel, vorm, mag = () => true } = KANA_OEFENING[soort];
  const s = get();
  const ken = bekendeKana(s).filter(mag);
  if (ken.length < 3) {
    root.append(terugLink(), h('h1', {}, titel), h('p', { class: 'melding' }, 'Hiervoor moet je eerst een paar tekens kennen. Leer de eerste rij hiragana, dan kun je hier oefenen.'), knop('Naar de hiragana', () => naar('lijnen/hira'), 'hoofd'));
    return;
  }
  if (soort === 'vlot') { startVlot(root, ken); return; }
  const kaart = (k) => (soort === 'dictee' ? s.cards[k.id].w : s.cards[k.id]);
  const kiesTien = [...ken].sort((a, b) => currentR(kaart(a)) - currentR(kaart(b))).slice(0, 10);
  const gehad = new Set();
  const stappen = shuffle(kiesTien).map((k) => {
    if (soort !== 'woord') return { kind: 'ex', id: k.id, forceFmt: vorm };
    const w = shuffle(kanaWoorden(k, s)).find((x) => !gehad.has(x.kana));
    if (!w) return null;
    gehad.add(w.kana);
    return { kind: 'ex', id: k.id, forceFmt: vorm, woord: w };
  }).filter(Boolean);
  startRit(root, stappen, { titel, terug: 'oefenen' });
}

export function renderTrain(root, [soort]) {
  const s = get();
  const draai = (titel, maak, variant = '') => {
    const ga = () => startReeks(root, { titel, soort, variant, vragen: maak(), opnieuw: ga });
    ga();
  };
  if (KANA_OEFENING[soort]) return kanaOefening(root, soort);
  if (soort === 'partikels') return draai('Partikels', () => partikelVragen(10));
  if (soort === 'zinnen') return draai('Zinnen bouwen', () => zinVragen(8));
  if (soort === 'nazeggen') {
    return metStem(root, 'Nazeggen', () => draai('Nazeggen', () => nazegVragen(8)));
  }
  if (soort === 'getallen') {
    keuze.getallen ||= new Set(GETAL_SOORTEN.map((x) => x.id));
    return kiezer(root, { titel: 'Getallen en tijd', uitleg: 'De helft hoor je, de helft zeg je zelf in het Japans.', set: keuze.getallen, opties: [{ opties: GETAL_SOORTEN.map((x) => ({ id: x.id, naam: x.naam })) }],
      start: () => draai('Getallen en tijd', () => getalVragen([...keuze.getallen], 10), [...keuze.getallen].join('+')) });
  }
  if (soort === 'vervoegen') {
    keuze.vormen ||= new Set(standaardVormen(s));
    const groep = (naam, t) => ({ naam, opties: VORMEN.filter((v) => v.soort === t).map((v) => ({ id: v.sleutel, naam: v.naam, sub: isIntroduced('g:' + v.les, s) ? null : 'les nog niet gehad' })) });
    return kiezer(root, { titel: 'Vervoegen', uitleg: 'Je krijgt een woord en maakt er de gevraagde vorm van.', set: keuze.vormen, opties: [groep('Werkwoorden', 'ww'), groep('Bijvoeglijke naamwoorden', 'bn')],
      start: () => draai('Vervoegen', () => vervoegVragen([...keuze.vormen], 10), keuze.vormen.size === 1 ? [...keuze.vormen][0] : '') });
  }
  naar('oefenen');
}

function kiezer(root, { titel, uitleg, set, opties, start }) {
  const begin = knop('Beginnen', () => { root.innerHTML = ''; start(); }, 'hoofd groot');
  const bij = () => { begin.disabled = !set.size; };
  root.append(terugLink(), h('section', { class: 'bord kies-bord' },
    h('h1', {}, titel), h('p', { class: 'klein-tekst' }, uitleg),
    opties.map((g) => h('fieldset', { class: 'kies-groep' }, g.naam ? h('legend', {}, g.naam) : h('legend', { class: 'verborgen' }, titel),
      h('div', { class: 'kies-rij' }, g.opties.map((o) => h('button', { type: 'button', class: 'kies-chip' + (o.sub ? ' is-later' : ''), 'aria-pressed': String(set.has(o.id)), title: o.sub,
        onclick: (e) => { sfx.tap(); set.has(o.id) ? set.delete(o.id) : set.add(o.id); e.currentTarget.setAttribute('aria-pressed', String(set.has(o.id))); bij(); } }, o.naam))))),
    h('div', { class: 'rij', style: { marginTop: '20px' } }, begin)));
  bij();
}

export const terugLink = (naarWat = 'oefenen', label = 'Oefenen') => h('p', { class: 'terug-link' }, h('a', { href: '#/' + naarWat }, '‹ ' + label));
// Pas beslissen of er een stem is als de server heeft geantwoord; anders zegt de pagina na herladen onterecht van niet.
export async function metStem(root, titel, maak) {
  if (!hasJapaneseVoice()) { const plek = h('p', { class: 'klein-tekst zacht' }, 'Even geduld…'); root.append(plek); await stemKlaar; if (!root.contains(plek)) return; plek.remove(); }
  if (ttsSupported() && hasJapaneseVoice()) maak(); else root.append(...geenStem(titel));
}
const geenStem = (titel) => [terugLink(), h('h1', {}, titel), h('p', { class: 'melding' }, 'Hiervoor is een Japanse stem nodig, en die is op dit apparaat niet gevonden. In de README staat hoe je de natuurlijke stem instelt. Op een telefoon kun je ook bij de spraakinstellingen Japans toevoegen.')];
