// Tips in context: geen rondleiding vooraf, maar één korte zin op het moment dat je iets voor het eerst ziet.
// Elke tip verschijnt één keer; daarna onthoudt de app (ook via de sync) dat je hem gezien hebt.
import { get, update } from './store.js';
import { h } from './ui.js';

export const TIPS = {
  rit: 'Eén rit per dag is genoeg: wat je moet herhalen en een beetje nieuwe stof. Vijf tot tien minuten.',
  lijnen: 'Elke lijn is een leerpad. Een station gaat open als je de stationstoets van het vorige foutloos maakt.',
  nieuw: 'Lees het ezelsbruggetje en kijk naar het plaatje. Weet je zelf een beter beeld? Schrijf het op, dan zie je dat voortaan.',
  schrijven: 'Schrijf met je vinger of muis in het vak. De volgorde en richting van de streken tellen mee.',
  fout: 'Fout is niet erg: het komt in deze rit nog een keer terug. Was het een tikfout? Kies dan "Toch goed rekenen".',
  toets: 'Stationstoets: alles moet goed zijn. Lukt het niet, dan oefen je wat misging en probeer je het later opnieuw.',
  voortgang: 'Hier zie je wat je kent en waar je vaak struikelt. Tik op een lastig punt om het gericht te oefenen.',
};

export const tipGezien = (sleutel, s = get()) => (s.tips || []).includes(sleutel);

// Geeft een tip-element terug als je deze tip nog niet zag, anders null.
export function tip(sleutel, { tekst = TIPS[sleutel], klein = false } = {}) {
  if (!tekst || tipGezien(sleutel)) return null;
  update((s) => { s.tips = [...new Set([...(s.tips || []), sleutel])]; }, { silent: true });
  const el = h('aside', { class: 'tip' + (klein ? ' is-klein' : ''), role: 'note' },
    h('span', { class: 'tip-teken', 'aria-hidden': 'true' }, '!'),
    h('p', {}, tekst),
    h('button', { type: 'button', class: 'tip-sluit', 'aria-label': 'Tip sluiten', onclick: () => el.remove() }, '×'));
  return el;
}

export function tipsOpnieuw() {
  update((s) => { s.tips = []; }, { silent: true });
}
