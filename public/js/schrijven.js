// Schrijven: een kana met je vinger (of muis) natekenen, automatisch nakijken per streek,
// en de streekvolgorde laten zien. Streekdata: KanjiVG (zie data/streken.js), in een vak van 109 x 109.
import { h } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const VAK = 109;
let STREKEN = null;
export async function laadStreken() {
  if (!STREKEN) STREKEN = (await import('./data/streken.js')).STREKEN;
  return STREKEN;
}
export const strekenVan = (teken) => STREKEN?.[teken] || null;

const svgEl = (naam, attrs = {}) => {
  const el = document.createElementNS(NS, naam);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  return el;
};

// Rooster zoals op Japans schrijfpapier: een kader met een stippellijn door het midden.
function rooster(svg) {
  svg.append(
    svgEl('rect', { x: 1, y: 1, width: VAK - 2, height: VAK - 2, rx: 6, class: 'sv-kader' }),
    svgEl('path', { d: `M${VAK / 2} 4V${VAK - 4}M4 ${VAK / 2}H${VAK - 4}`, class: 'sv-hulplijn' }),
  );
}

// ---------- Streekvolgorde als animatie ----------
// Elke streek wordt na elkaar getekend, met een nummer bij het begin. Opnieuw afspelen kan met .speel().
export function streekVolgorde(teken, { grootte = 160, nummers = true, klein = false } = {}) {
  const wrap = h('div', { class: 'streekvolgorde' + (klein ? ' is-klein' : ''), role: 'img', 'aria-label': `Streekvolgorde van ${teken}` });
  const svg = svgEl('svg', { viewBox: `0 0 ${VAK} ${VAK}`, width: grootte, height: grootte, focusable: 'false' });
  rooster(svg);
  wrap.append(svg);
  let timers = [];
  const teken_ = () => {
    timers.forEach(clearTimeout); timers = [];
    [...svg.querySelectorAll('.sv-streek, .sv-nr')].forEach((x) => x.remove());
    const paden = strekenVan(teken);
    if (!paden) return;
    const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
    paden.forEach((d, i) => {
      const p = svgEl('path', { d, class: 'sv-streek' });
      svg.append(p);
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len} ${len}`;
      p.style.strokeDashoffset = stil ? 0 : len;
      if (nummers) {
        const start = p.getPointAtLength(0);
        const nr = svgEl('text', { x: start.x - 5, y: start.y - 3, class: 'sv-nr' });
        nr.textContent = String(i + 1);
        nr.style.opacity = stil ? 1 : 0;
        svg.append(nr);
        if (!stil) timers.push(setTimeout(() => { nr.style.opacity = 1; }, i * 650 + 100));
      }
      if (!stil) timers.push(setTimeout(() => { p.style.transition = 'stroke-dashoffset .55s ease-in-out'; p.style.strokeDashoffset = 0; }, i * 650 + 120));
    });
  };
  wrap.speel = () => laadStreken().then(teken_);
  wrap.speel();
  return wrap;
}

// ---------- Tekenvak ----------
// opties.voorbeeld: het teken heel licht op de achtergrond (natekenen). onKlaar(streken) krijgt de getekende streken
// als lijsten met punten in vak-coördinaten (0 tot 109).
export function tekenVak({ teken, voorbeeld = false, onWijzig } = {}) {
  const wrap = h('div', { class: 'tekenvak' });
  const svg = svgEl('svg', { viewBox: `0 0 ${VAK} ${VAK}`, class: 'tv-svg', 'aria-label': 'Schrijf hier het teken met je vinger of muis', role: 'img' });
  rooster(svg);
  const laagVoorbeeld = svgEl('g', { class: 'tv-voorbeeld' });
  const laagInkt = svgEl('g', { class: 'tv-inkt' });
  const laagNakijk = svgEl('g', { class: 'tv-nakijk' });
  svg.append(laagVoorbeeld, laagInkt, laagNakijk);
  wrap.append(svg);
  if (voorbeeld) laadStreken().then(() => (strekenVan(teken) || []).forEach((d) => laagVoorbeeld.append(svgEl('path', { d }))));

  const streken = [];
  let huidig = null, pad = null;
  const punt = (e) => {
    const r = svg.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * VAK, ((e.clientY - r.top) / r.height) * VAK];
  };
  const dPad = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  svg.addEventListener('pointerdown', (e) => {
    if (wrap.classList.contains('is-klaar')) return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    huidig = [punt(e)];
    pad = svgEl('path', { d: dPad(huidig) });
    laagInkt.append(pad);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!huidig) return;
    e.preventDefault();
    const p = punt(e), q = huidig[huidig.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.8) return;
    huidig.push(p);
    pad.setAttribute('d', dPad(huidig));
  });
  const einde = () => {
    if (!huidig) return;
    if (huidig.length === 1) huidig.push([huidig[0][0] + 0.5, huidig[0][1] + 0.5]); // een tikje is een stip
    streken.push(huidig);
    huidig = null; pad = null;
    onWijzig?.(streken.length);
  };
  svg.addEventListener('pointerup', einde);
  svg.addEventListener('pointercancel', einde);
  // Op een touchscherm mag de pagina niet meescrollen terwijl je schrijft.
  svg.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  wrap.streken = streken;
  wrap.wisLaatste = () => { streken.pop(); laagInkt.lastChild?.remove(); onWijzig?.(streken.length); };
  wrap.wisAlles = () => { streken.length = 0; laagInkt.replaceChildren(); onWijzig?.(0); };
  // Na het nakijken: het goede teken eroverheen, met per streek een kleur (goed of niet goed) en een nummer.
  wrap.toonNakijk = (uitslag) => {
    wrap.classList.add('is-klaar');
    laagNakijk.replaceChildren();
    (strekenVan(teken) || []).forEach((d, i) => {
      const goed = uitslag?.perStreek?.[i]?.goed;
      laagNakijk.append(svgEl('path', { d, class: 'tv-juist' + (goed === false ? ' is-mis' : goed ? ' is-goed' : '') }));
      const tmp = svgEl('path', { d });
      laagNakijk.append(tmp);
      const s0 = tmp.getPointAtLength(0);
      tmp.remove();
      const nr = svgEl('text', { x: s0.x - 5, y: s0.y - 3, class: 'sv-nr' });
      nr.textContent = String(i + 1);
      laagNakijk.append(nr);
    });
  };
  return wrap;
}

// ---------- Nakijken ----------
// Vergelijk je streken met de echte: zelfde aantal, en elke streek ongeveer op dezelfde plek en in dezelfde richting.
// Je tekening wordt eerst geschaald en verschoven naar het vak van het voorbeeld, dus groot of klein schrijven maakt niet uit.
const N = 24;
function resample(pts, n = N) {
  const len = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(tot); }
  if (!tot) return Array.from({ length: n }, () => [...pts[0]]);
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const t = (k / (n - 1)) * tot;
    while (j < len.length - 1 && len[j] < t) j++;
    const vorige = j ? len[j - 1] : 0;
    const f = len[j] === vorige ? 0 : (t - vorige) / (len[j] - vorige);
    const a = pts[j], b = pts[j + 1];
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}
function padPunten(d) {
  const p = svgEl('path', { d });
  const tmp = svgEl('svg'); tmp.append(p);
  tmp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.append(tmp);
  const L = p.getTotalLength();
  const pts = [];
  for (let k = 0; k < 64; k++) { const q = p.getPointAtLength((k / 63) * L); pts.push([q.x, q.y]); }
  tmp.remove();
  return pts;
}
const kader = (lijsten) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const l of lijsten) for (const [x, y] of l) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
};
const gemAfstand = (a, b) => a.reduce((t, p, i) => t + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / a.length;

export function nakijken(teken, getekend) {
  const paden = strekenVan(teken);
  if (!paden) return { ok: false, onbekend: true };
  const voorbeeld = paden.map(padPunten);
  const uitslag = { ok: false, aantal: getekend.length, verwacht: paden.length, perStreek: [] };
  if (!getekend.length) return uitslag;
  // Schalen: het grootste van breedte en hoogte gelijk maken, en de middens op elkaar.
  const kv = kader(voorbeeld), kj = kader(getekend);
  const schaal = Math.max(kv.w, kv.h, 20) / Math.max(kj.w, kj.h, 8);
  const genorm = getekend.map((l) => l.map(([x, y]) => [kv.cx + (x - kj.cx) * schaal, kv.cy + (y - kj.cy) * schaal]));
  const GRENS = 17; // gemiddelde afstand in vak-eenheden (van 109) waaronder een streek goed is
  paden.forEach((_, i) => {
    const jij = genorm[i];
    if (!jij) { uitslag.perStreek.push({ goed: false, reden: 'mist' }); return; }
    const a = resample(jij), b = resample(voorbeeld[i]);
    const vooruit = gemAfstand(a, b), achteruit = gemAfstand([...a].reverse(), b);
    const goed = vooruit < GRENS;
    uitslag.perStreek.push({ goed, afstand: vooruit, omgekeerd: !goed && achteruit < GRENS });
  });
  uitslag.ok = getekend.length === paden.length && uitslag.perStreek.every((x) => x.goed);
  uitslag.omgekeerd = uitslag.perStreek.some((x) => x.omgekeerd);
  return uitslag;
}

// Korte uitleg bij de uitslag, in gewone taal.
export function nakijkTekst(u) {
  if (u.onbekend) return '';
  if (u.ok) return 'Alle streken kloppen.';
  if (u.aantal !== u.verwacht) return `Dit teken heeft ${u.verwacht} ${u.verwacht === 1 ? 'streek' : 'streken'}; jij schreef er ${u.aantal}.`;
  if (u.omgekeerd) return 'De vorm klopt bijna, maar minstens één streek ging de verkeerde kant op. Kijk naar de nummers: die staan waar een streek begint.';
  const mis = u.perStreek.map((x, i) => (x.goed ? null : i + 1)).filter(Boolean);
  return `Streek ${mis.join(' en ')} ${mis.length === 1 ? 'zit' : 'zitten'} nog niet goed. De rode lijnen laten zien hoe het moet.`;
}
