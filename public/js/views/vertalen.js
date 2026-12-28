// Zelf zinnen maken: je ziet een Nederlandse zin en maakt de Japanse. Klopt hij met het voorbeeld, dan weet de app het zelf.
// Is hij anders, dan kijkt de AI of jouw zin ook goed is.
import { get } from '../store.js';
import { GRAMMAR } from '../data/grammar.js';
import { isIntroduced } from '../engine.js';
import { h, rubyHTML, plainJP, readingJP } from '../ui.js';
import { kanaMatches } from '../kana-util.js';
import { askAI } from '../ai.js';
import { startReeks, schud } from '../reeks.js';

const kaal = (t) => t.replace(/[。、！？!?,.\s　]/g, '');

export function vertaalVragen(n = 6, s = get()) {
  const gehad = GRAMMAR.filter((g) => isIntroduced('g:' + g.id, s));
  const lessen = gehad.length >= 3 ? gehad : GRAMMAR.slice(0, 3);
  // De laatste lessen komen vaker voorbij dan de eerste.
  const alle = lessen.flatMap((g, i) => [...g.oefeningen.filter((e) => e.t === 'zin').map((e) => ({ jp: e.blokjes.join('') + '。', nl: e.nl, ook: (e.ook || []).map((r) => r.map((x) => e.blokjes[x]).join('')) })), ...g.voorbeelden.map(([jp, nl]) => ({ jp, nl }))].map((z) => ({ ...z, g, w: Math.random() * (1 + i / lessen.length) })));
  const uit = [];
  for (const z of alle.sort((a, b) => b.w - a.w)) { if (uit.length >= n) break; if (kaal(plainJP(z.jp)).length > 26 || /[（(…]/.test(z.jp + z.nl) || uit.some((u) => u.g === z.g && uit.length > lessen.length)) continue; uit.push(z); }
  return schud(uit).map((z) => {
    const goed = [z.jp, ...(z.ook || [])].flatMap((x) => [kaal(readingJP(x)), kaal(plainJP(x))]);
    return {
      typ: 'typ', kop: z.g.titel, vraag: h('div', { class: 'betekenis-groot vertaal-zin' }, z.nl), juist: rubyHTML(z.jp), kort: z.nl, spreek: readingJP(z.jp),
      hulp: 'Typ de hele zin in romaji. は typ je als ha, を als wo.',
      check: (w) => {
        const mijn = kaal(w);
        if (goed.some((g) => g === mijn || kanaMatches(g, mijn))) return true;
        return askAI('nakijk', { nl: z.nl, model: z.jp, given: w }).then((r) => ({ goed: r.goed, uitleg: r.uitleg, juist: rubyHTML(r.beter || z.jp), sterk: r.beter && kaal(plainJP(r.beter)) !== kaal(plainJP(z.jp)) ? rubyHTML(z.jp) : null }))
          .catch((e) => ({ goed: null, melding: e.message }));
      },
    };
  });
}

export function renderVertalen(root) {
  const ga = () => startReeks(root, { titel: 'Zelf zinnen maken', soort: 'vertalen', vragen: vertaalVragen(6), opnieuw: ga });
  ga();
}
