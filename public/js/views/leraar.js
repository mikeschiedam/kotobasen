// Les van een leraar: Claude oefent één grammaticales met je, beurt voor beurt, en verbetert wat je zegt.
import { get } from '../store.js';
import { GRAMMAR, GRAMMAR_BY_ID } from '../data/grammar.js';
import { isIntroduced } from '../engine.js';
import { h, knop, rubyHTML, readingJP, naar, rondLuister, voegToe } from '../ui.js';
import { sfx, speak, ttsSupported } from '../audio.js';
import { askAI } from '../ai.js';
import { bekendeStof } from '../niveau.js';
import { antwoordVeld } from '../antwoordveld.js';
import { bewaarOefening } from '../reeks.js';
import { terugLink } from './oefenen.js';

const AANTAL = 8;
let les = null; // { g, beurten: [{ rol: 'jij'|'ai', tekst?, r? }], start, klaar, oordelen: { nummer: 'goed'|'later' } }

export function renderLeraar(root, [id]) {
  if (id && GRAMMAR_BY_ID[id] && les?.g.id !== id) les = { g: GRAMMAR_BY_ID[id], beurten: [], start: Date.now(), oordelen: {} };
  if (id && les) return toonLes(root);
  toonKeuze(root);
}

function toonKeuze(root) {
  const s = get();
  const gehad = GRAMMAR.filter((g) => isIntroduced('g:' + g.id, s));
  const vorige = (gid) => (s.oefen || []).filter((o) => o.s === 'les' && o.v === gid).pop();
  // Eerst de les die je het laatst leerde en nog niet met de leraar deed.
  const nu = [...gehad].reverse().find((g) => !vorige(g.id)) || gehad[gehad.length - 1] || GRAMMAR[0];
  const kaart = (g) => { const v = vorige(g.id); return h('li', {}, h('a', { href: '#/leraar/' + g.id, onclick: () => { sfx.tap(); if (les?.g.id === g.id && les.klaar) les = null; } }, h('span', { class: 'ol-naam', lang: 'ja' }, g.titel), h('span', { class: 'ol-sub' }, g.kort), v ? h('span', { class: 'ol-stand' }, `${v.ok} van ${v.n}`) : null)); };
  voegToe(root, terugLink(), h('h1', { class: 'pagina-kop' }, 'Les van een leraar'),
    h('section', { class: 'bord', style: { marginBottom: '16px' } }, h('p', { class: 'zacht klein-tekst' }, 'Nu het nuttigst'), h('h2', { lang: 'ja' }, nu.titel), h('p', {}, nu.kort),
      h('p', { class: 'klein-tekst zacht' }, `${AANTAL} opdrachten, ongeveer tien minuten. Je mag altijd iets terugvragen.`),
      knop('Begin de les', () => { if (les?.g.id === nu.id && les.klaar) les = null; naar('leraar/' + nu.id); }, 'hoofd')),
    gehad.length > 1 ? h('section', { class: 'bord oefen-groep' }, h('h2', {}, 'Een andere les'), h('ul', { class: 'oefen-lijst' }, gehad.filter((g) => g !== nu).reverse().map(kaart))) : null);
}

function toonLes(root) {
  const { g } = les;
  const s = get();
  const stof = bekendeStof(150, s);
  const lijst = h('div', { class: 'gesprek', 'aria-live': 'polite' });
  const status = h('div', { class: 'gesprek-status', 'aria-live': 'polite' });
  const stand = h('p', { class: 'klein-tekst zacht' });
  const invoer = antwoordVeld({ onVerstuur: verstuur, onLeeg: () => { status.textContent = 'Typ eerst een antwoord.'; }, onMelding: (m) => { status.textContent = m; } });
  const weetniet = knop('Weet ik niet', () => verstuur('Ik weet het niet.'), 'stil');

  const bericht = (b) => b.rol === 'jij' ? h('div', { class: 'bericht jij' }, h('div', { class: 'bel' }, b.tekst)) : h('div', { class: 'bericht ai' }, h('div', { class: 'bel les-bel' + (b.r.oordeel !== 'geen' ? ' is-' + b.r.oordeel : '') },
    b.r.zeg ? h('p', { html: rubyHTML(b.r.zeg) }) : null,
    b.r.beter ? h('div', { class: 'nakijk beter-zin' }, h('span', { class: 'jp', lang: 'ja', html: rubyHTML(b.r.beter) }), ttsSupported() ? rondLuister(() => speak(readingJP(b.r.beter)), 'Luister') : null) : null,
    b.r.opdracht && !b.r.klaar ? h('p', { class: 'les-opdracht', html: rubyHTML(b.r.opdracht) }) : null));

  function teken() {
    lijst.replaceChildren(...les.beurten.map(bericht));
    const nr = Math.min(AANTAL, les.beurten.filter((b) => b.rol === 'ai').pop()?.r.nummer || 1);
    stand.textContent = les.klaar ? 'Les klaar' : `Opdracht ${nr} van ${AANTAL}`;
    invoer.el.hidden = Boolean(les.klaar); weetniet.hidden = Boolean(les.klaar);
    // Je ziet het laatste bericht én het invoerveld.
    (les.klaar ? lijst.lastElementChild : invoer.el)?.scrollIntoView({ block: les.klaar ? 'nearest' : 'end' });
  }

  async function vraag() {
    const deze = les;
    invoer.bezig(true); weetniet.disabled = true;
    status.replaceChildren(h('span', { class: 'laden' }), ' ', les.beurten.length ? 'De leraar kijkt ernaar…' : 'De leraar bereidt de les voor…');
    teken();
    try {
      const r = await askAI('les', {
        lesson: { titel: g.titel, kort: g.kort, uitleg: g.uitleg.map((t) => t.replace(/<\/?b>/g, '')).join('\n'), voorbeelden: g.voorbeelden.map(([jp, nl]) => `${jp} (${nl})`) },
        history: les.beurten.map((b) => ({ role: b.rol === 'jij' ? 'user' : 'assistant', text: b.rol === 'jij' ? b.tekst : JSON.stringify(b.r) })),
        known: stof.known, grammar: stof.grammar, level: stof.level, weak: stof.weak,
      });
      if (les !== deze) return;
      // Goed in één keer telt; een opdracht die eerst misging niet.
      const vorige = les.beurten.filter((b) => b.rol === 'ai').pop()?.r.nummer;
      if (vorige && r.oordeel !== 'geen' && !(vorige in les.oordelen)) les.oordelen[vorige] = r.oordeel === 'goed' ? 'goed' : 'later';
      les.beurten.push({ rol: 'ai', r });
      status.replaceChildren();
      if (r.oordeel === 'goed') sfx.goed(); else if (r.oordeel === 'fout') sfx.fout();
      if (r.klaar) klaar();
      invoer.kana(r.taal !== 'nl');
    } catch (err) {
      if (les !== deze) return;
      status.replaceChildren(h('div', { class: 'melding fout' }, err.message, ' ', knop('Opnieuw proberen', vraag, 'klein')));
    }
    invoer.bezig(false); weetniet.disabled = false;
    if (lijst.isConnected) { teken(); if (!les.klaar) invoer.focus(); }
  }

  function klaar() {
    les.klaar = true;
    const o = Object.values(les.oordelen);
    bewaarOefening({ s: 'les', v: g.id, n: o.length, ok: o.filter((x) => x === 'goed').length, ms: Date.now() - les.start });
    sfx.vertrek();
    status.replaceChildren(h('div', { class: 'rij' }, knop('Andere les', () => { les = null; naar('leraar'); }, 'hoofd'), knop('Terug naar Oefenen', () => { les = null; naar('oefenen'); }, 'stil')));
  }

  function verstuur(t) {
    les.beurten.push({ rol: 'jij', tekst: t.slice(0, 400) });
    invoer.leeg(); sfx.tap();
    vraag();
  }

  root.replaceChildren(terugLink('leraar', 'Lessen'),
    h('div', { class: 'praten-kop' }, h('div', {}, h('h1', { lang: 'ja' }, g.titel), stand),
      h('div', { class: 'rij' }, h('a', { class: 'knop klein', href: '#/les/' + g.id }, 'Uitleg nalezen'), knop('Opnieuw beginnen', () => { les = { g, beurten: [], start: Date.now(), oordelen: {} }; toonLes(root); }, 'klein'))),
    lijst, status, invoer.el, weetniet);
  teken();
  if (!les.beurten.length) vraag(); else if (les.klaar) klaarKnoppen(); else { invoer.kana(les.beurten[les.beurten.length - 1].r?.taal !== 'nl'); if (les.beurten[les.beurten.length - 1].rol === 'jij') vraag(); }
  function klaarKnoppen() { status.replaceChildren(h('div', { class: 'rij' }, knop('Andere les', () => { les = null; naar('leraar'); }, 'hoofd'))); }
}
