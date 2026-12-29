// Kleine hulpmiddelen voor de interface.
import { sfx } from './audio.js';
import { zetPop } from './pop.js';

// Naar een pagina gaan, ook als je er al bent (dan wordt hij opnieuw opgebouwd).
export function naar(path) {
  const doel = '#/' + path.replace(/^#?\/?/, '');
  if (location.hash === doel) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = doel;
}

// h('div', {class:'x', onclick}, kind1, kind2...)
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'title') zetPop(el, v); // eigen pop-up, niet die van de browser
    else if (k === 'pop') zetPop(el, v, { tik: true }); // ook te openen met een tik
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv;
      }
    }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

// Een element opnieuw vullen of aanvullen, waarbij null en false gewoon niets zijn (append zou er tekst van maken).
const echt = (kids) => kids.flat(Infinity).filter((k) => k != null && k !== false);
export const vul = (el, ...kids) => el.replaceChildren(...echt(kids));
export const voegToe = (el, ...kids) => el.append(...echt(kids));

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "学生[がくせい]です" -> HTML met <ruby>.
export function rubyHTML(s) {
  return esc(s).replace(/([\u3005\u3006\u4e00-\u9fff]+)\[([^\]]+)\]/g, '<ruby>$1<rt>$2</rt></ruby>');
}
export function plainJP(s) { return String(s).replace(/\[([^\]]+)\]/g, ''); }
export function readingJP(s) { return String(s).replace(/([\u3005\u3006\u4e00-\u9fff]+)\[([^\]]+)\]/g, '$2'); }

export function wordHTML(v, furi = true) {
  if (v.jp === v.kana || !furi) return esc(v.jp);
  return `<ruby>${esc(v.jp)}<rt>${esc(v.kana)}</rt></ruby>`;
}

// Knop met druk-geluid
export function knop(label, onclick, cls = '', extra = {}) {
  return h('button', { type: 'button', class: 'knop ' + cls, onclick: (e) => { sfx.tap(); onclick?.(e); }, ...extra }, label);
}

const speakerSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export function luisterKnop(onclick, label = 'Luister') {
  const b = h('button', { type: 'button', class: 'luister', html: speakerSVG + `<span>${esc(label)}</span>` });
  b.addEventListener('click', () => onclick(b));
  return b;
}
export function rondLuister(onclick, label = 'Luister') {
  const b = h('button', { type: 'button', class: 'rond-knop', 'aria-label': label, title: label, html: speakerSVG });
  b.addEventListener('click', () => onclick(b));
  return b;
}

// De kop van de terugkoppeling: een vinkje of kruisje met het oordeel.
export const oordeelRegel = (ok, tekst) => h('div', { class: 'oordeel' },
  h('span', { class: 'oordeel-stempel', 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24"><path d="${ok ? 'M5 12.5l4.5 4.5L19 7.5' : 'M7 7l10 10M17 7 7 17'}"/></svg>` }), h('span', { class: 'oordeel-tekst' }, tekst));

// Een i'tje met uitgebreide uitleg.
export const infoKnop = (over, alineas) => h('button', { type: 'button', class: 'info-knop', 'aria-label': 'Uitleg: ' + over,
  pop: () => h('div', { class: 'pop-uitleg' }, h('strong', {}, over), alineas.map((t) => h('p', {}, t))) }, 'i');

// Lijncode-rondje zoals bij Japanse stationsnummering (bv. H 03).
export function code(letter, nr, kleur, groot = false) {
  return h('span', { class: 'code' + (groot ? ' groot' : ''), style: kleur ? { '--c': kleur } : null, 'aria-hidden': 'true' },
    h('span', {}, h('b', {}, letter), String(nr)));
}

// ---------- Toasts met optionele actie (bv. ongedaan maken) ----------
export function toast(msg, { actie, label = 'Ongedaan maken', ms = 6000, fout = false } = {}) {
  const box = document.getElementById('toasts');
  const t = h('div', { class: 'toast' + (fout ? ' fout' : ''), role: 'status' }, h('span', {}, msg));
  if (actie) {
    t.append(h('button', { type: 'button', onclick: () => { actie(); t.remove(); } }, label));
  }
  box.append(t);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => t.remove(), ms);
  return t;
}

// Treinkaartje als beloning na een rit: datum, wat je reed, en een stempel "済" (gedaan) op het strookje.
export function kaartjeSVG(datum, { titel = 'Rit van vandaag', regel = '', kleur = 'var(--lijn-hira)' } = {}) {
  const [y, m, d] = datum.split('-');
  const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<svg viewBox="0 0 340 160" role="img" aria-label="Kaartje van ${d}-${m}-${y}: ${e(titel)}">
  <defs><clipPath id="kj-vorm"><path d="M14 4h212a12 12 0 0 0 24 0h76a10 10 0 0 1 10 10v132a10 10 0 0 1-10 10h-76a12 12 0 0 0-24 0H14a10 10 0 0 1-10-10V14A10 10 0 0 1 14 4z"/></clipPath></defs>
  <g clip-path="url(#kj-vorm)">
    <rect x="0" y="0" width="340" height="160" fill="#fffaf0"/>
    <rect x="0" y="0" width="340" height="34" fill="${kleur}"/>
    <path d="M0 140h340" stroke="${kleur}" stroke-width="10" opacity=".25"/>
  </g>
  <path d="M14 4h212a12 12 0 0 0 24 0h76a10 10 0 0 1 10 10v132a10 10 0 0 1-10 10h-76a12 12 0 0 0-24 0H14a10 10 0 0 1-10-10V14A10 10 0 0 1 14 4z" fill="none" stroke="var(--inkt)" stroke-width="4"/>
  <path d="M4 34h332" stroke="var(--inkt)" stroke-width="3"/>
  <path d="M238 18v126" stroke="var(--inkt)" stroke-width="2.5" stroke-dasharray="5 6"/>
  <text x="18" y="25" font-family="var(--f-jp)" font-weight="700" font-size="15" fill="#fff" letter-spacing="2">ことば線　乗車券</text>
  <text x="18" y="76" font-family="var(--f-fun)" font-size="34" fill="var(--inkt)" letter-spacing="1">${d}.${m}.${y.slice(2)}</text>
  <text x="18" y="102" font-family="var(--f-ui)" font-weight="800" font-size="16" fill="var(--inkt)">${e(titel)}</text>
  <text x="18" y="124" font-family="var(--f-ui)" font-weight="600" font-size="13" fill="var(--inkt-2)">${e(regel)}</text>
  <circle class="kj-gat" cx="287" cy="56" r="9" fill="var(--bord)" stroke="var(--inkt)" stroke-width="2.5"/>
  <g transform="translate(287 104)">
    <g class="kj-stempel">
      <circle r="24" fill="none" stroke="var(--fout)" stroke-width="3.5"/>
      <circle r="19" fill="none" stroke="var(--fout)" stroke-width="1.2"/>
      <text y="9" text-anchor="middle" font-family="var(--f-jp)" font-weight="700" font-size="24" fill="var(--fout)">済</text>
    </g>
    <g class="kj-hand" aria-hidden="true">
      <path d="M-7 -20c2-14-7-22-7-34a14 14 0 0 1 28 0c0 12-9 20-7 34z" fill="var(--fout)" stroke="var(--inkt)" stroke-width="2.5"/>
      <rect x="-20" y="-22" width="40" height="12" rx="4" fill="var(--inkt)"/>
      <rect x="-27" y="-12" width="54" height="16" rx="4" fill="#fff" stroke="var(--inkt)" stroke-width="2.5"/>
      <path d="M-25 2h50" stroke="var(--fout)" stroke-width="4"/>
    </g>
  </g>
</svg>`;
}

export function formatDuur(ms) {
  const m = Math.round(ms / 60000);
  if (m < 1) return Math.max(1, Math.round(ms / 1000)) + ' sec';
  return m === 1 ? '1 minuut' : `${m} minuten`;
}
