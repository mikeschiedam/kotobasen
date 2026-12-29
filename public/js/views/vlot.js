// Vlot lezen: één minuut lang tekens lezen die je kent. Zo worden ze automatisch: je ziet ze en weet meteen de klank.
// Telt niet mee voor het herhaalschema, want zo snel achter elkaar zegt weinig over onthouden.
import { get } from '../store.js';
import { h, knop, naar } from '../ui.js';
import { sfx } from '../audio.js';
import { romajiVarianten } from '../kana-util.js';
import { bewaarOefening, schud, zetEnter } from '../reeks.js';

const DUUR = 60000;

export function startVlot(root, kana) {
  let rij = [], i = 0, goed = 0, mis = 0, start = 0, klok = null, laatFout = false;
  const gemist = new Map();
  // Steeds nieuwe schudbeurten, nooit twee keer hetzelfde teken achter elkaar.
  const vul = () => { while (rij.length < i + 6) { const s = schud(kana); if (rij.length && s[0] === rij.at(-1)) s.push(s.shift()); rij.push(...s); } };
  const groot = h('div', { class: 'kana-groot', lang: 'ja' });
  const straks = h('div', { class: 'vlot-straks', lang: 'ja', 'aria-hidden': 'true' });
  const hulp = h('p', { class: 'invoer-hulp', 'aria-live': 'polite' }, 'Typ de klank. Je hoeft geen Enter te drukken. De minuut begint bij je eerste letter.');
  const teller = h('span', { class: 'teller' }, '0 goed');
  const balk = h('span', { class: 'gereden', 'aria-hidden': 'true' });
  const spoor = h('div', { class: 'spoor vlot-tijd', style: { '--p': 0 } }, h('span', { class: 'spoor-bed', 'aria-hidden': 'true' }), balk);
  const inp = h('input', { class: 'invoer', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Typ de klank in romaji' });

  const toon = () => { vul(); groot.textContent = rij[i].kana; straks.textContent = rij.slice(i + 1, i + 5).map((k) => k.kana).join(' '); inp.value = ''; inp.classList.remove('fout'); laatFout = false; };
  const tik = () => {
    if (!root.contains(inp)) { clearInterval(klok); return; }
    const p = (Date.now() - start) / DUUR;
    spoor.style.setProperty('--p', Math.min(1, p));
    if (p >= 1) einde();
  };
  inp.addEventListener('input', () => {
    const v = inp.value.trim().toLowerCase();
    if (!v) return;
    if (!start) { start = Date.now(); klok = setInterval(tik, 200); hulp.textContent = ''; }
    const mag = romajiVarianten(rij[i].romaji);
    if (mag.includes(v)) {
      if (!laatFout) { goed++; teller.textContent = `${goed} goed`; }
      sfx.tap(); hulp.textContent = ''; i++; toon();
    } else if (!mag.some((x) => x.startsWith(v))) {
      // Mis: laat de klank zien en typ hem alsnog, dan gaat het verder.
      if (!laatFout) { mis++; gemist.set(rij[i], (gemist.get(rij[i]) || 0) + 1); laatFout = true; }
      hulp.replaceChildren(h('span', { class: 'jp', lang: 'ja' }, rij[i].kana), ' is ', h('b', {}, rij[i].romaji), '. Typ het om door te gaan.');
      inp.classList.add('fout'); inp.value = '';
    }
  });

  function einde() {
    clearInterval(klok);
    const eerder = Math.max(0, ...(get().oefen || []).filter((o) => o.s === 'vlot').map((o) => o.ok));
    bewaarOefening({ s: 'vlot', n: goed + mis, ok: goed, ms: DUUR });
    sfx.vertrek();
    const opnieuw = () => startVlot(root, kana);
    root.replaceChildren(h('section', { class: 'bord einde vlot-einde' },
      h('h1', {}, `${goed} tekens in een minuut`),
      h('p', {}, !eerder ? 'Dit is je eerste keer. Probeer dit morgen te verbeteren.' : goed > eerder ? `Je beste tot nu toe. Het was ${eerder}.` : `Je beste is ${eerder}.`),
      gemist.size ? [h('h2', {}, 'Nog even bekijken'), h('ul', { class: 'vlot-gemist' }, [...gemist.keys()].map((k) => h('li', {}, h('span', { class: 'jp', lang: 'ja' }, k.kana), h('span', {}, k.romaji))))] : null,
      h('div', { class: 'rij knoppen-midden' }, knop('Nog een minuut', opnieuw, 'hoofd'), knop('Klaar', () => naar('oefenen'), 'stil'))));
    zetEnter(root, null);
    window.scrollTo(0, 0);
  }

  root.replaceChildren(h('div', { class: 'rit rit-scherm' },
    h('div', { class: 'rit-balk' }, h('strong', {}, 'Vlot lezen'), spoor, teller,
      h('button', { type: 'button', class: 'rit-sluit', 'aria-label': 'Stoppen', onclick: () => { clearInterval(klok); naar('oefenen'); }, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' })),
    h('div', { class: 'rit-vak' }, h('div', { class: 'kaart' }, h('div', { class: 'kaart-midden' }, groot, straks), h('div', { class: 'invoer-blok' }, inp, hulp)))));
  zetEnter(root, null);
  toon();
  setTimeout(() => inp.focus(), 30);
}
