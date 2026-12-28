// Hoe ver ben je op weg naar JLPT N5, en wanneer ben je er ongeveer?
// Dit is een schatting op basis van wat je in de app hebt laten zien, geen belofte. Zie ONDERZOEK.md.
import { get, today } from './store.js';
import { ITEMS, isIntroduced, KANA_BY_ID, VOCAB_BY_ID, KANJI_BY_ID } from './engine.js';
import { GRAMMAR } from './data/grammar.js';
import { currentR } from './srs.js';

const DAG = 864e5;
// Een item telt voor hoeveel je er op dit moment van zou weten (de kans dat je het nu goed hebt), niet voor "ooit gezien".
const kent = (ids, s) => ids.reduce((n, id) => n + (isIntroduced(id, s) ? currentR(s.cards[id]) : 0), 0) / ids.length;

export function n5Stand(s = get()) {
  const delen = [
    { id: 'kana', naam: 'Kana', deel: kent(Object.keys(KANA_BY_ID), s), gewicht: 1, link: 'lijnen/hira' },
    { id: 'woord', naam: 'Woorden', deel: kent(Object.keys(VOCAB_BY_ID), s), gewicht: 3, link: 'lijnen/woord' },
    { id: 'kanji', naam: 'Kanji', deel: kent(Object.keys(KANJI_BY_ID), s), gewicht: 1, link: 'lijnen/kanji' },
    { id: 'gram', naam: 'Grammatica', deel: kent(GRAMMAR.map((g) => 'g:' + g.id), s), gewicht: 2.5, link: 'lijnen/gram' },
  ];
  // Luisteren en lezen kun je alleen meten door het te doen: de laatste 40 antwoorden, en je moet er genoeg gedaan hebben.
  const vaardig = (soorten, nodig) => {
    const rijen = (s.oefen || []).filter((o) => soorten.includes(o.s)).slice(-20);
    const n = rijen.reduce((a, o) => a + o.n, 0), ok = rijen.reduce((a, o) => a + o.ok, 0);
    return n ? (ok / n) * Math.min(1, n / nodig) : 0;
  };
  delen.push({ id: 'lezen', naam: 'Lezen', deel: vaardig(['lezen'], 25), gewicht: 1, link: 'teksten' });
  delen.push({ id: 'luister', naam: 'Luisteren', deel: vaardig(['luister'], 40), gewicht: 1.5, link: 'luisteren' });
  const som = delen.reduce((a, d) => a + d.gewicht, 0);
  return { totaal: delen.reduce((a, d) => a + d.deel * d.gewicht, 0) / som, delen, ...prognose(s) };
}

// Wanneer heb je alle stof een keer gehad, in het tempo van de laatste twee weken? Pas zinnig na een paar dagen oefenen.
export function prognose(s = get()) {
  const alle = Object.keys(ITEMS);
  const over = alle.filter((id) => !isIntroduced(id, s)).length;
  const dagen = [];
  const d = new Date();
  for (let i = 0; i < 14; i++) { dagen.push(s.daily[today(d)]?.nieuw || 0); d.setDate(d.getDate() - 1); }
  const actief = dagen.filter((n) => n > 0).length;
  const begin = s.profile.createdAt || Date.now();
  const venster = Math.max(1, Math.min(14, Math.ceil((Date.now() - begin) / DAG)));
  const perDag = dagen.reduce((a, b) => a + b, 0) / venster;
  if (!over) return { over, perDag, klaar: null, zeker: true };
  if (actief < 3 || perDag < 0.3) return { over, perDag: null, klaar: null, zeker: false };
  // Na de laatste nieuwe stof nog twee weken herhalen voor het erin zit.
  return { over, perDag, klaar: new Date(Date.now() + (over / perDag + 14) * DAG), zeker: true };
}

// Het laatste proefexamen met een totaal (kort of volledig).
export const laatsteExamen = (s = get()) => (s.examens || []).filter((x) => x.totaal != null).pop() || null;
