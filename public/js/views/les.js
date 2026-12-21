// Een grammaticales rustig nalezen.
import { GRAMMAR_BY_ID } from '../data/grammar.js';
import { buildSession, isIntroduced } from '../engine.js';
import { h, knop, rubyHTML } from '../ui.js';
import { voorbeeldLijst, startRit } from './rit.js';

export function renderLes(root, [id]) {
  const g = GRAMMAR_BY_ID[id];
  if (!g) { root.append(h('p', {}, 'Deze les bestaat niet. '), h('a', { href: '#/lijnen/gram' }, 'Naar de grammatica-lijn')); return; }
  root.style.setProperty('--lijn', 'var(--lijn-gram)');
  root.append(h('article', { class: 'les' },
    h('p', {}, h('a', { href: '#/lijnen/gram/' + encodeURIComponent('g:' + id) }, 'Grammatica-lijn')),
    h('h1', { lang: 'ja' }, g.titel),
    h('p', { class: 'klein-tekst zacht' }, g.kort),
    h('div', { class: 'uitleg' }, g.uitleg.map((p) => h('p', { html: rubyHTML(p).replace(/&lt;(\/?b)&gt;/g, '<$1>') }))),
    h('h2', { style: { marginTop: '24px' } }, 'Voorbeelden'),
    voorbeeldLijst(g.voorbeelden),
    h('div', { class: 'rij' }, knop(isIntroduced('g:' + id) ? 'Oefenen' : 'Leren en oefenen', () => startRit(root, buildSession({ ids: ['g:' + id] }), { titel: g.titel, terug: 'les/' + id }), 'hoofd')),
  ));
}
