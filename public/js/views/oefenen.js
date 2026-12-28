// Oefenen: alles naast de dagelijkse rit. Trainers, een leraar, lezen, luisteren en het proefexamen, op één pagina.
import { get } from '../store.js';
import { h, knop, naar } from '../ui.js';
import { sfx, ttsSupported, hasJapaneseVoice, stemKlaar } from '../audio.js';
import { isIntroduced, knownWordsCount } from '../engine.js';
import { TEKSTEN } from '../data/teksten.js';
import { startReeks } from '../reeks.js';
import { VORMEN, standaardVormen, vervoegVragen, GETAL_SOORTEN, getalVragen, partikelVragen, zinVragen, nazegVragen } from '../trainers.js';
import { laatsteExamen } from '../n5.js';

// Laatste resultaat van een soort oefening, als korte regel.
const laatst = (soort, s = get()) => { const r = (s.oefen || []).filter((o) => o.s === soort).pop(); return r ? `Laatst ${r.ok} van ${r.n}` : null; };
const sinds = (soort, s) => { const r = (s.oefen || []).filter((o) => o.s === soort).pop(); return r ? (Date.now() - r.t) / 864e5 : 99; };

const GROEPEN = [
  { naam: 'Met AI', items: [
    { id: 'leraar', naam: 'Les van een leraar', sub: 'Uitleg, vragen en verbetering, op jouw tempo', soort: 'les' },
    { id: 'praten', naam: 'Gesprek voeren', sub: 'Praat hardop: bestellen, de weg vragen, kennismaken', soort: 'praten' },
    { id: 'vertalen', naam: 'Zelf zinnen maken', sub: 'Van Nederlands naar Japans, wordt nagekeken', soort: 'vertalen' },
    { id: 'dagboek', naam: 'Dagboek', sub: 'Schrijf een paar zinnen en krijg ze verbeterd terug', soort: 'dagboek' },
  ] },
  { naam: 'Trainen', items: [
    { id: 'train/vervoegen', naam: 'Vervoegen', sub: 'ます, て, ない en de andere vormen', soort: 'vervoegen' },
    { id: 'train/getallen', naam: 'Getallen en tijd', sub: 'Prijzen, klok, datums en tellen', soort: 'getallen' },
    { id: 'train/partikels', naam: 'Partikels', sub: 'は, が, を, に, で', soort: 'partikels' },
    { id: 'train/zinnen', naam: 'Zinnen bouwen', sub: 'De goede volgorde', soort: 'zinnen' },
    { id: 'train/nazeggen', naam: 'Nazeggen', sub: 'Luisteren en hardop herhalen', soort: 'nazeggen' },
  ] },
  { naam: 'Lezen en luisteren', items: [
    { id: 'teksten', naam: 'Teksten', sub: `${TEKSTEN.length} teksten van makkelijk naar examenniveau`, soort: 'lezen' },
    { id: 'luisteren', naam: 'Luisteren', sub: 'Gesprekken met twee stemmen', soort: 'luister' },
    { id: 'lezen', naam: 'Eigen verhaal', sub: 'AI schrijft een verhaal met jouw woorden' },
  ] },
  { naam: 'Examen', items: [{ id: 'examen', naam: 'Proefexamen N5', sub: 'Kort of volledig, met uitslag per onderdeel', soort: 'examen' }] },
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

export function renderOefenen(root) {
  const s = get();
  const ex = laatsteExamen(s);
  root.append(h('h1', { class: 'pagina-kop' }, 'Oefenen'));
  root.append(h('div', { class: 'oefen-groepen' }, GROEPEN.map((g) => h('section', { class: 'bord oefen-groep' },
    h('h2', {}, g.naam),
    h('ul', { class: 'oefen-lijst' }, g.items.map((it) => {
      const stand = it.id === 'examen' ? (ex ? `Laatst ${ex.totaal} van 180` : null) : laatst(it.soort, s);
      return h('li', {}, h('a', { href: '#/' + it.id, onclick: () => sfx.tap() },
        h('span', { class: 'ol-naam' }, it.naam), h('span', { class: 'ol-sub' }, it.sub), stand ? h('span', { class: 'ol-stand' }, stand) : null));
    }))))));
}

// ---------- Trainers ----------
const keuze = { vormen: null, getallen: null };

export function renderTrain(root, [soort]) {
  const s = get();
  const draai = (titel, maak, variant = '') => {
    const ga = () => startReeks(root, { titel, soort, variant, vragen: maak(), opnieuw: ga });
    ga();
  };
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
