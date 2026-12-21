// Kleine hulpmiddelen voor de interface.
import { sfx } from './audio.js';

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

// Lijncode-rondje zoals bij Japanse stationsnummering (bv. H 03).
export function code(letter, nr, kleur, groot = false) {
  return h('span', { class: 'code' + (groot ? ' groot' : ''), style: kleur ? { '--c': kleur } : null, 'aria-hidden': 'true' },
    h('span', {}, h('b', {}, letter), String(nr).padStart(2, '0')));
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

// ---------- Stationsstempel (eki-stempel) ----------
export function stempelSVG(datum, kleur = 'var(--lijn-hira)', titel = 'ことば線') {
  const [y, m, d] = datum.split('-');
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Stempel van ${d}-${m}-${y}">
  <g fill="none" stroke="${kleur}" stroke-width="3" opacity=".9">
    <circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="47" stroke-width="1.5"/>
    <path d="M22 70h76M22 76h76" stroke-width="2"/>
  </g>
  <g fill="${kleur}">
    <text x="60" y="44" text-anchor="middle" font-family="BIZ UDPGothic, sans-serif" font-weight="700" font-size="17" letter-spacing="2">${titel}</text>
    <text x="60" y="65" text-anchor="middle" font-family="Overpass, sans-serif" font-weight="800" font-size="15">${d}.${m}.${y.slice(2)}</text>
    <text x="60" y="94" text-anchor="middle" font-family="BIZ UDPGothic, sans-serif" font-size="11">乗車記念</text>
    <path d="M44 100h32l-4 6H48z"/>
  </g>
</svg>`;
}

export function formatDuur(ms) {
  const m = Math.round(ms / 60000);
  if (m < 1) return Math.max(1, Math.round(ms / 1000)) + ' sec';
  return m === 1 ? '1 minuut' : `${m} minuten`;
}
