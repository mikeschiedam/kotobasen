// Wat de AI van jou mag weten: je niveau, de woorden die je kent en de lessen die je had. Geen naam, geen e-mail.
import { get } from './store.js';
import { VOCAB } from './data/vocab.js';
import { GRAMMAR } from './data/grammar.js';
import { hoofdstuk, isIntroduced, levelEstimate, troubleItems, item } from './engine.js';
import { currentR } from './srs.js';

export function bekendeStof(max = 150, s = get()) {
  const bekend = VOCAB.filter((v) => isIntroduced(v.id, s)).sort((a, b) => currentR(s.cards[b.id]) - currentR(s.cards[a.id]));
  return {
    known: bekend.slice(0, max).map((v) => v.jp), aantal: bekend.length,
    grammar: GRAMMAR.filter((g) => isIntroduced('g:' + g.id, s)).map((g) => g.titel),
    level: levelEstimate(s).label + (hoofdstuk(s).n === 1 ? ' (kent nog geen katakana)' : ''),
    weak: troubleItems(s).slice(0, 12).map((t) => { const it = item(t.id); return it.type === 'grammar' ? it.lesson.titel : it.jp || it.kana; }),
  };
}
