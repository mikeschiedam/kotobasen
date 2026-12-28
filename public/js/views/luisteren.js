// Luisteren: gesprekken met twee stemmen, in de vier vormen van het examen. Je bedenkt het antwoord zelf, zonder opties.
import { get } from '../store.js';
import { h, rubyHTML, readingJP, rondLuister } from '../ui.js';
import { sfx, speelGesprek, speak, stil, ttsSupported, hasJapaneseVoice } from '../audio.js';
import { TAAK, PUNT, ZEG, SNEL } from '../data/luister.js';
import { startReeks, schud } from '../reeks.js';
import { terugLink, geenStem } from './oefenen.js';

export const LUISTERSOORTEN = [
  { id: 'taak', naam: 'Wat moet er gebeuren?', sub: 'Een gesprek waarin iemand iets gaat doen', lijst: TAAK, n: 5 },
  { id: 'punt', naam: 'Let op één ding', sub: 'Wanneer, waarom, hoeveel?', lijst: PUNT, n: 5 },
  { id: 'zeg', naam: 'Wat zeg je?', sub: 'Je krijgt een situatie en zegt iets passends', lijst: ZEG, n: 6 },
  { id: 'snel', naam: 'Snel antwoorden', sub: 'Iemand zegt iets, jij reageert meteen', lijst: SNEL, n: 8 },
];

let stop = null;
export const stopGeluid = () => { stop?.(); stop = null; };
window.addEventListener('hashchange', () => { if (stop) { stopGeluid(); stil(); } });

export function renderLuisteren(root, [soort]) {
  if (!(ttsSupported() && hasJapaneseVoice())) { root.append(...geenStem('Luisteren')); return; }
  const sl = LUISTERSOORTEN.find((x) => x.id === soort);
  if (sl) {
    // Eerst wat je nog niet (lang niet) hoorde.
    const ga = () => startReeks(root, { titel: sl.naam, soort: 'luister', variant: sl.id, terug: 'luisteren', opnieuw: ga, vragen: kiesNieuw(sl).map((x) => luisterVraag(sl.id, x)) });
    ga();
    return;
  }
  const s = get();
  root.append(terugLink(), h('h1', { class: 'pagina-kop' }, 'Luisteren'),
    h('section', { class: 'bord oefen-groep' }, h('ul', { class: 'oefen-lijst' }, LUISTERSOORTEN.map((x) => {
      const l = (s.oefen || []).filter((o) => o.s === 'luister' && o.v === x.id).pop();
      return h('li', {}, h('a', { href: '#/luisteren/' + x.id, onclick: () => sfx.tap() }, h('span', { class: 'ol-naam' }, x.naam), h('span', { class: 'ol-sub' }, x.sub), l ? h('span', { class: 'ol-stand' }, `Laatst ${l.ok} van ${l.n}`) : null));
    }))));
}

const gehoord = {};
function kiesNieuw(sl) {
  const op = (gehoord[sl.id] ||= new Set());
  let over = sl.lijst.filter((x) => !op.has(x.id));
  if (over.length < sl.n) { op.clear(); over = sl.lijst; }
  const keuze = schud(over).slice(0, sl.n);
  keuze.forEach((x) => op.add(x.id));
  return keuze;
}

const zin = (jp, nl, stem) => h('li', {}, rondLuister(() => speak(readingJP(jp), { stem }), 'Luister naar deze zin'), h('div', {}, h('div', { class: 'zin', lang: 'ja', html: rubyHTML(jp) }), h('div', { class: 'vert' }, nl)));

function luisterVraag(soort, x) {
  const gesprek = soort === 'taak' || soort === 'punt';
  const regels = gesprek ? x.regels.map(([stem, jp]) => ({ tekst: readingJP(jp), stem })) : soort === 'snel' ? [{ tekst: readingJP(x.jp), stem: 1 }] : [];
  const juist = gesprek ? x.a : soort === 'snel' ? rubyHTML(x.opties[0]) : rubyHTML(x.opties[0]);
  return {
    typ: 'zelf', kop: gesprek ? 'Luisteren' : 'Reageren', juist, kort: gesprek ? x.vraag[1] : x.nl,
    vraag: h('div', {}, h('div', { class: 'vraag' }, gesprek ? x.vraag[1] : soort === 'snel' ? 'Wat antwoord je?' : 'Wat zeg je?'), gesprek ? h('p', { class: 'vraag-sub' }, x.sit[1]) : soort === 'zeg' ? h('p', { class: 'vraag-sub' }, x.sit[1]) : null),
    oordeel: gesprek ? 'Had je dat goed gehoord?' : 'Paste jouw antwoord ook?',
    antwoord: () => {
      stopGeluid();
      if (!gesprek) setTimeout(() => speak(readingJP(x.opties[0]), { stem: 2 }), 150);
      return h('div', { class: 'luister-antwoord' }, gesprek ? h('p', { class: 'tekst-antwoord' }, x.a) : null,
        h('ul', { class: 'voorbeelden compact' }, gesprek ? x.regels.map(([stem, jp, nl]) => zin(jp, nl, stem)) : soort === 'snel' ? [zin(x.jp, x.nl, 1), zin(x.opties[0], x.a, 2)] : zin(x.opties[0], x.nl, 2)));
    },
    maak: (blok, { draai }) => {
      const knopSpeel = h('button', { type: 'button', class: 'knop' }, 'Luister');
      const speel = (rate = 0.9) => {
        stopGeluid();
        knopSpeel.textContent = 'Speelt…';
        stop = speelGesprek(regels, { rate, onend: () => { stop = null; knopSpeel.textContent = 'Nog een keer'; } });
      };
      knopSpeel.addEventListener('click', () => speel());
      blok.append(h('p', { class: 'bedenk-hint' }, gesprek ? 'Luister naar het gesprek en bedenk het antwoord, in het Nederlands of Japans.' : 'Zeg het hardop in het Japans en kijk dan pas.'),
        regels.length ? h('div', { class: 'rij knoppen-midden' }, knopSpeel, h('button', { type: 'button', class: 'knop stil', onclick: () => speel(0.7) }, 'Langzamer')) : null,
        h('div', { class: 'rij knoppen-midden', style: { marginTop: '12px' } }, h('button', { type: 'button', class: 'knop hoofd', onclick: draai }, 'Toon antwoord')));
      if (regels.length) setTimeout(() => { if (blok.isConnected) speel(); }, 350);
    },
  };
}
