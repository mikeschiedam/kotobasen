// Teksten lezen op niveau, met vragen die je zelf beantwoordt.
import { get } from '../store.js';
import { h, knop, rubyHTML, readingJP, naar, rondLuister } from '../ui.js';
import { sfx, speelGesprek, speak, stil, ttsSupported, hasJapaneseVoice } from '../audio.js';
import { TEKSTEN } from '../data/teksten.js';
import { bewaarOefening } from '../reeks.js';
import { terugLink } from './oefenen.js';

const NIVEAU = { 1: 'Begin', 2: 'Halverwege', 3: 'Examenniveau' };
const gelezen = (id, s = get()) => (s.oefen || []).filter((o) => o.s === 'lezen' && o.v === id).pop();

export function renderTeksten(root) {
  const s = get();
  root.append(terugLink(), h('h1', { class: 'pagina-kop' }, 'Teksten'));
  for (const n of [1, 2, 3]) root.append(h('section', { class: 'bord oefen-groep', style: { marginBottom: '16px' } }, h('h2', {}, NIVEAU[n]),
    h('ul', { class: 'oefen-lijst' }, TEKSTEN.filter((t) => t.niveau === n).map((t) => {
      const g = gelezen(t.id, s);
      return h('li', {}, h('a', { href: '#/tekst/' + t.id }, h('span', { class: 'ol-naam' }, t.titel), h('span', { class: 'ol-sub' }, `${t.regels.length} regels, ${t.vragen.length} ${t.vragen.length === 1 ? 'vraag' : 'vragen'}`), g ? h('span', { class: 'ol-stand' }, `${g.ok} van ${g.n}`) : null));
    }))));
}

export function renderTekst(root, [id]) {
  const t = TEKSTEN.find((x) => x.id === id);
  if (!t) { naar('teksten'); return; }
  const start = Date.now();
  const klank = ttsSupported() && hasJapaneseVoice();
  const lijst = h('ol', { class: 'tekst-regels' });
  const li = t.regels.map(([jp, nl]) => {
    const vert = h('p', { class: 'vert', hidden: true }, nl);
    return h('li', {}, klank ? rondLuister(() => speak(readingJP(jp)), 'Lees deze zin voor') : null,
      h('div', {}, h('button', { type: 'button', class: 'tekst-zin', lang: 'ja', title: 'Tik voor de vertaling', html: rubyHTML(jp), onclick: () => { vert.hidden = !vert.hidden; } }), vert));
  });
  lijst.append(...li);

  let stop = null;
  const voor = klank ? knop('Lees voor', () => {
    if (stop) { stop(); stop = null; voor.textContent = 'Lees voor'; li.forEach((x) => x.classList.remove('is-nu')); return; }
    voor.textContent = 'Stop';
    stop = speelGesprek(t.regels.map(([jp]) => ({ tekst: readingJP(jp).replace(/[：　]+/g, '、'), stem: 1 })), { opRegel: (i) => li.forEach((x, k) => x.classList.toggle('is-nu', k === i)), onend: () => { stop = null; voor.textContent = 'Lees voor'; li.forEach((x) => x.classList.remove('is-nu')); } });
    window.addEventListener('hashchange', () => stil(), { once: true });
  }, 'klein') : null;
  const furi = knop('Leeshulp uit', () => { const uit = lijst.classList.toggle('geen-furi'); furi.textContent = uit ? 'Leeshulp aan' : 'Leeshulp uit'; }, 'klein');

  const vak = h('div', { class: 'tekst-vragen' });
  let i = 0, ok = 0;
  const vraag = () => {
    li.forEach((x) => x.classList.remove('is-bewijs'));
    if (i >= t.vragen.length) {
      bewaarOefening({ s: 'lezen', v: t.id, n: t.vragen.length, ok, ms: Date.now() - start });
      sfx.vertrek();
      const volgende = TEKSTEN[TEKSTEN.indexOf(t) + 1];
      vak.replaceChildren(h('h2', {}, `${ok} van ${t.vragen.length} goed`), h('div', { class: 'rij' }, volgende ? knop('Volgende tekst', () => naar('tekst/' + volgende.id), 'hoofd') : null, knop('Alle teksten', () => naar('teksten'), 'stil')));
      return;
    }
    const v = t.vragen[i];
    const onder = h('div', {}, knop('Toon antwoord', () => {
      li[v.r].classList.add('is-bewijs');
      onder.replaceChildren(h('p', { class: 'tekst-antwoord' }, v.a), h('p', { class: 'bedenk-vraag' }, 'Had je dat?'),
        h('div', { class: 'rij' }, knop('Ja', () => { ok++; i++; sfx.goed(); vraag(); }, 'hoofd'), knop('Niet helemaal', () => { i++; vraag(); })));
    }, 'hoofd'));
    vak.replaceChildren(h('p', { class: 'zacht klein-tekst' }, `Vraag ${i + 1} van ${t.vragen.length}`), h('h2', {}, v.v), onder);
  };
  root.append(terugLink('teksten', 'Teksten'), h('div', { class: 'tekst-vel' },
    h('section', { class: 'bord' }, h('div', { class: 'tekst-kop' }, h('h1', {}, t.titel), h('div', { class: 'rij' }, voor, furi)), h('p', { class: 'klein-tekst zacht' }, 'Tik op een zin voor de vertaling.'), lijst),
    h('section', { class: 'bord' }, vak)));
  vraag();
}
