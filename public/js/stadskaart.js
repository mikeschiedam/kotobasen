// De stadskaart: een getekende kaart van een Japanse stad (geïnspireerd op Tokio) met jouw vier lijnen.
// Elke lijn heeft een treintje dat op jouw huidige station staat. Is er sinds je laatste bezoek iets bijgekomen,
// dan rijdt het treintje er zichtbaar naartoe. De kaart is plat (2D): stratenblokken per wijk, water, parken en bezienswaardigheden.
import { LINES, stations, stationProgress, domainOf, item } from './engine.js';
import { h } from './ui.js';

const W = 1600, HGT = 1000;
const NS = 'http://www.w3.org/2000/svg';
const KLEUR = { hira: '#12a865', kata: '#ff8a1f', woord: '#3a7bff', gram: '#f0457f' };
const INKT = '#23204a';
const OPSLAG = 'kotobasen:kaart';

// ---------- Geometrie ----------
// Een lijn met afgeronde hoeken, als dichte reeks punten met de afgelegde afstand erbij.
function lijnGeo(punten, r = 46, dicht = false) {
  const P = dicht ? [...punten, punten[0], punten[1]] : punten;
  const pts = [];
  const add = (x, y) => pts.push([x, y]);
  if (!dicht) add(...P[0]);
  for (let i = 1; i < P.length - 1; i++) {
    const [px, py] = P[i - 1], [vx, vy] = P[i], [nx, ny] = P[i + 1];
    const l1 = Math.hypot(px - vx, py - vy), l2 = Math.hypot(nx - vx, ny - vy);
    const d1 = Math.min(r, l1 / 2), d2 = Math.min(r, l2 / 2);
    const a = [vx + ((px - vx) / l1) * d1, vy + ((py - vy) / l1) * d1];
    const b = [vx + ((nx - vx) / l2) * d2, vy + ((ny - vy) / l2) * d2];
    add(...a);
    for (let t = 1; t <= 10; t++) { const u = t / 10, w = 1 - u; add(w * w * a[0] + 2 * w * u * vx + u * u * b[0], w * w * a[1] + 2 * w * u * vy + u * u * b[1]); }
  }
  if (!dicht) add(...P[P.length - 1]);
  else add(...pts[0]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (dicht ? 'Z' : '');
  return { pts, cum, total: cum[cum.length - 1], d, dicht };
}
// Punt en richting op afstand L langs de lijn.
function op(geo, L) {
  const { pts, cum, total, dicht } = geo;
  if (dicht) L = ((L % total) + total) % total; else L = Math.max(0, Math.min(total, L));
  let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= L) lo = m; else hi = m; }
  const seg = cum[hi] - cum[lo] || 1, u = (L - cum[lo]) / seg;
  const [x0, y0] = pts[lo], [x1, y1] = pts[hi];
  return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, hoek: Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI };
}

// De vier lijnen op de kaart. Hiragana is de groene ringlijn rond het centrum.
const ROUTES = {
  hira: lijnGeo([[540, 240], [980, 240], [1070, 330], [1070, 610], [980, 700], [540, 700], [450, 610], [450, 330]], 46, true),
  kata: lijnGeo([[60, 700], [330, 700], [430, 600], [1130, 600], [1270, 460], [1540, 460]]),
  woord: lijnGeo([[940, 40], [940, 740], [800, 880], [520, 880]]),
  gram: lijnGeo([[260, 150], [560, 150], [1250, 840], [1480, 840]]),
};
function stationPos(lijnId, n) {
  const g = ROUTES[lijnId];
  if (g.dicht) return Array.from({ length: n }, (_, i) => (g.total * i) / n);
  return Array.from({ length: n }, (_, i) => (n > 1 ? (g.total * i) / (n - 1) : 0));
}

// Water en groen.
const BAAI = 'M1030 1010 C1070 900 1170 845 1290 825 C1400 808 1470 740 1515 650 C1545 590 1580 560 1610 555 L1610 1010 Z';
const BAAI_POLY = (() => { // grove veelhoek van de baai, zodat er geen stratenblokken in het water komen
  const out = []; const c = [[1030, 1010], [1070, 900], [1170, 845], [1290, 825], [1400, 808], [1470, 740], [1515, 650], [1545, 590], [1580, 560], [1610, 555], [1610, 1010]];
  for (const p of c) out.push(p); return out;
})();
const RIVIER = lijnGeo([[1130, -20], [1100, 120], [1210, 250], [1170, 400], [1225, 560], [1195, 700], [1150, 800], [1165, 880]], 90);
const KANAAL = lijnGeo([[-20, 770], [200, 745], [330, 800], [480, 780], [640, 770], [720, 860], [760, 1020]], 70);
const PARKEN = [
  { x: 600, y: 430, rx: 95, ry: 72, gracht: true },   // kasteelpark met gracht
  { x: 320, y: 330, rx: 105, ry: 80 },                // schrijnbos
  { x: 1340, y: 250, rx: 85, ry: 65 },                // tempeltuin
  { x: 1500, y: 875, rx: 82, ry: 46, eiland: true },  // eiland in de baai
];

const PONDEN = [
  { x: 548, y: 470, rx: 15, ry: 9 },   // vijver bij het kasteel
  { x: 268, y: 312, rx: 19, ry: 11 },  // vijver bij het schrijn
  { x: 1295, y: 232, rx: 17, ry: 10 }, // vijver in de tempeltuin
];

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Vaste willekeur, zodat de stad er elke keer hetzelfde uitziet.
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

// Punten op een rechte lijn of kubische Bézier, voor de hoofdwegen (zodat we kruisingen met water kunnen vinden).
const rechte = (a, b, n = 400) => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
const kubiek = (a, b, c, d, n = 400) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
});
const WEGEN = [
  { d: 'M0 470 H1600', pts: rechte([0, 470], [1600, 470]) },
  { d: 'M0 150 C400 170 800 120 1600 140', pts: kubiek([0, 150], [400, 170], [800, 120], [1600, 140]) },
  { d: 'M760 0 V1000', pts: rechte([760, 0], [760, 1000]) },
  { d: 'M0 900 C300 880 500 960 1000 940', pts: kubiek([0, 900], [300, 880], [500, 960], [1000, 940]) },
  { d: 'M1380 0 C1360 300 1420 520 1380 640', pts: kubiek([1380, 0], [1360, 300], [1420, 520], [1380, 640]) },
];
// Kleinste afstand van een punt tot een lijn (langs de stukjes, niet alleen de hoekpunten).
function afstandTot(pts, x, y) {
  let m = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2));
    m = Math.min(m, Math.hypot(x - (x0 + t * dx), y - (y0 + t * dy)));
  }
  return m;
}
const naastWeg = (x, y) => Math.min(...WEGEN.map((w) => afstandTot(w.pts, x, y)));
// Waar een weg het water kruist komt een brug.
function bruggen() {
  let out = '';
  for (const w of WEGEN) {
    for (const [water, halve] of [[RIVIER, 31], [KANAAL, 20]]) {
      let start = -1;
      const sluit = (i0, i1) => {
        const a = w.pts[i0], b = w.pts[i1];
        const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
        const hoek = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 30;
        if (cx < 0 || cx > W || cy < 0 || cy > HGT) return;
        out += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${hoek.toFixed(1)})"><rect x="${(-len / 2).toFixed(1)}" y="-17" width="${len.toFixed(1)}" height="34" rx="5" fill="#fff" stroke="${INKT}" stroke-width="4"/><path d="M${(-len / 2 + 5).toFixed(1)} 0H${(len / 2 - 5).toFixed(1)}" stroke="#ffe08a" stroke-width="8" stroke-linecap="round"/><path d="M${(-len / 2 + 5).toFixed(1)} -11H${(len / 2 - 5).toFixed(1)}M${(-len / 2 + 5).toFixed(1)} 11H${(len / 2 - 5).toFixed(1)}" stroke="${INKT}" stroke-width="2" stroke-dasharray="3 5" opacity=".5"/></g>`;
      };
      w.pts.forEach((pt, i) => {
        const nabij = afstandTot(water.pts, pt[0], pt[1]) < halve;
        if (nabij && start < 0) start = i;
        if (!nabij && start >= 0) { sluit(start, i - 1); start = -1; }
      });
      if (start >= 0) sluit(start, w.pts.length - 1);
    }
  }
  return out;
}

// ---------- Bezienswaardigheden (platte tekeningen) ----------
const POP = {
  berg: `<svg viewBox="0 0 220 130"><path d="M8 126 88 24h44l80 102z" fill="#7f8fe6" stroke="${INKT}" stroke-width="5" stroke-linejoin="round"/><path d="M88 24h44l22 28-14-6-12 12-10-12-12 12-10-12-14 8z" fill="#fff" stroke="${INKT}" stroke-width="5" stroke-linejoin="round"/><path d="M150 10c8-10 26-8 28 4 12-2 18 12 8 16h-40c-10-2-8-18 4-20z" fill="#fff" stroke="${INKT}" stroke-width="4"/></svg>`,
  kasteel: `<svg viewBox="0 0 130 140"><path d="M14 136l8-34h86l8 34z" fill="#b9b6d6" stroke="${INKT}" stroke-width="4" stroke-linejoin="round"/><path d="M28 102V80h74v22z" fill="#fff" stroke="${INKT}" stroke-width="4"/><path d="M12 84c18-4 30-14 36-22h34c6 8 18 18 36 22z" fill="#2f9d93" stroke="${INKT}" stroke-width="4" stroke-linejoin="round"/><path d="M40 62V44h50v18z" fill="#fff" stroke="${INKT}" stroke-width="4"/><path d="M26 48c14-4 24-12 28-20h22c4 8 14 16 28 20z" fill="#2f9d93" stroke="${INKT}" stroke-width="4" stroke-linejoin="round"/><path d="M50 30V18h30v12z" fill="#fff" stroke="${INKT}" stroke-width="4"/><path d="M40 20c10-2 16-8 20-14h10c4 6 10 12 20 14z" fill="#2f9d93" stroke="${INKT}" stroke-width="4" stroke-linejoin="round"/><circle cx="65" cy="4" r="4" fill="#ffd43b" stroke="${INKT}" stroke-width="2"/><path d="M58 102V90h14v12z" fill="${INKT}"/></svg>`,
  torii: `<svg viewBox="0 0 110 96"><path d="M4 14c30 6 72 6 102 0l-4 12c-28 4-66 4-94 0z" fill="${INKT}" stroke="${INKT}" stroke-width="3" stroke-linejoin="round"/><path d="M14 26h82v9H14z" fill="#ee4136" stroke="${INKT}" stroke-width="3"/><path d="M12 44h86v9H12z" fill="#ee4136" stroke="${INKT}" stroke-width="3"/><path d="M24 26h11v68H24zM75 26h11v68H75z" fill="#ee4136" stroke="${INKT}" stroke-width="3"/><path d="M50 35h10v9H50z" fill="#ee4136" stroke="${INKT}" stroke-width="3"/></svg>`,
  pagode: `<svg viewBox="0 0 90 170"><path d="M45 2v26" stroke="${INKT}" stroke-width="3"/><g stroke="${INKT}" stroke-width="3.5" stroke-linejoin="round">${[0, 1, 2, 3, 4].map((i) => { const y = 26 + i * 27, w = 22 + i * 5; return `<path d="M${45 - w + 9} ${y + 12}h${(w - 9) * 2}v15h-${(w - 9) * 2}z" fill="#ee4136"/><path d="M${45 - w} ${y + 15}Q45 ${y - 4} ${45 + w} ${y + 15}l-5 4H${45 - w + 5}z" fill="#3b3784"/>`; }).join('')}<path d="M22 160h46v8H22z" fill="#b9b6d6"/></g></svg>`,
  toren: `<svg viewBox="0 0 80 200"><g stroke="${INKT}" stroke-width="4" stroke-linejoin="round"><path d="M40 4v20" /><path d="M34 24h12l6 50H28z" fill="#ee4136"/><path d="M26 74h28v10H26z" fill="#fff"/><path d="M28 84h24l10 46H18z" fill="#fff"/><path d="M14 130h52v12H14z" fill="#ee4136"/><path d="M16 142h48l12 54H4z" fill="#ee4136"/><path d="M24 196l16-36 16 36" fill="#dcf0f7"/></g><path d="M30 92h20M26 108h28M22 122h36" stroke="#ee4136" stroke-width="4"/></svg>`,
  torens: `<svg viewBox="0 0 150 170"><g stroke="${INKT}" stroke-width="4" stroke-linejoin="round"><path d="M8 168V60h38v108z" fill="#a9c4ff"/><path d="M52 168V14l22-10 22 10v154z" fill="#cfd6f7"/><path d="M102 168V44h40v124z" fill="#ffd7e4"/></g><g fill="${INKT}" opacity=".55">${Array.from({ length: 18 }, (_, i) => `<rect x="${60 + (i % 3) * 10}" y="${26 + Math.floor(i / 3) * 22}" width="6" height="10"/>`).join('')}${Array.from({ length: 8 }, (_, i) => `<rect x="${14 + (i % 2) * 16}" y="${72 + Math.floor(i / 2) * 24}" width="9" height="12"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<rect x="${108 + (i % 2) * 16}" y="${56 + Math.floor(i / 2) * 22}" width="10" height="11"/>`).join('')}</g></svg>`,
  rad: `<svg viewBox="0 0 130 150"><path d="M65 64 34 146M65 64l31 82M26 146h78" stroke="${INKT}" stroke-width="5" stroke-linecap="round"/><g class="rad-draai"><circle cx="65" cy="64" r="52" fill="none" stroke="${INKT}" stroke-width="5"/><circle cx="65" cy="64" r="40" fill="none" stroke="${INKT}" stroke-width="2"/>${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; const x = 65 + Math.cos(a) * 52, y = 64 + Math.sin(a) * 52; const kl = ['#f0457f', '#ffd43b', '#3a7bff', '#12a865', '#ff8a1f'][i % 5]; return `<path d="M65 64L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${INKT}" stroke-width="2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${kl}" stroke="${INKT}" stroke-width="3"/>`; }).join('')}<circle cx="65" cy="64" r="8" fill="#ffd43b" stroke="${INKT}" stroke-width="3"/></g></svg>`,
  boom: (kl) => `<svg viewBox="0 0 40 48"><path d="M20 30v16" stroke="${INKT}" stroke-width="4"/><circle cx="20" cy="20" r="16" fill="${kl}" stroke="${INKT}" stroke-width="3.5"/><circle cx="14" cy="15" r="4" fill="#fff" opacity=".5"/></svg>`,
  vuurtoren: `<svg viewBox="0 0 50 110"><g stroke="${INKT}" stroke-width="4" stroke-linejoin="round"><path d="M16 106l4-70h10l4 70z" fill="#fff"/><path d="M18 64h14l1 16H17z" fill="#ee4136"/><path d="M17 88h16l1 18H16z" fill="#ee4136"/><path d="M14 22h22v14H14z" fill="#ffd43b"/><path d="M12 22l13-14 13 14z" fill="#ee4136"/></g></svg>`,
};

// ---------- Opbouw ----------
// Wijken: elke wijk heeft een eigen zachte kleur voor de stratenblokken. Een blok krijgt de kleur van de dichtstbijzijnde wijk.
const WIJKEN = [
  { x: 600, y: 430, kl: '#eeeadf' },   // kasteelwijk: warm
  { x: 1340, y: 270, kl: '#ebeaf3' },  // tempelwijk: lavendel
  { x: 880, y: 140, kl: '#ebeaf3' },   // noordwijk: lavendel
  { x: 230, y: 470, kl: '#e8eef4' },   // westwijk: lichtblauw
  { x: 1000, y: 560, kl: '#e8eef4' },  // centrum: lichtblauw
  { x: 560, y: 830, kl: '#e8eee6' },   // zuidwijk: saliegroen
];
const WATER = '#a6d9f0', WATER_LICHT = '#cdeefa', GROEN = '#bfe3b0', GROEN_DONKER = '#a5d494', ZAND = '#f6e7b0';
const wijkKleur = (x, y) => WIJKEN.reduce((m, w) => { const d = (w.x - x) ** 2 + (w.y - y) ** 2; return d < m.d ? { d, kl: w.kl } : m; }, { d: Infinity, kl: '#e8ecf4' }).kl;

let cacheStad = null; // statische stad: maar één keer berekenen
function stadSVG() {
  if (cacheStad) return cacheStad;
  // Stratenblokken op een vast raster, met wisselende breedtes en hoogtes (dus geen willekeur): zo ontstaat een stadsplattegrond.
  const KOLOMMEN = [84, 54, 100, 66, 90, 58, 74], RIJEN = [62, 88, 54, 76, 94, 58], STRAAT = 14;
  let blokken = '';
  let nBlok = 0;
  const INK_LICHT = 'rgba(35,32,74,.07)', INK_RAND = 'rgba(35,32,74,.13)';
  // Gebouwen in een blok: een net rooster van daken met een nok, geen losse vlekken.
  const gebouwen = (x, y, w, hh, n) => {
    const pad = 7, iw = w - 2 * pad, ih = hh - 2 * pad, gap = 5;
    if (iw < 18 || ih < 18) return '';
    const cols = iw >= 60 ? 2 : 1, rows = ih >= 50 ? 2 : 1;
    const bw = (iw - gap * (cols - 1)) / cols, bh = (ih - gap * (rows - 1)) / rows;
    let o = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x0 = x + pad + c * (bw + gap), y0 = y + pad + r * (bh + gap);
      o += `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${INK_LICHT}" stroke="${INK_RAND}" stroke-width="1.5"/>`;
      if ((n + r + c) % 3 !== 0) o += bw >= bh ? `<path d="M${(x0 + 4).toFixed(1)} ${(y0 + bh / 2).toFixed(1)}H${(x0 + bw - 4).toFixed(1)}" stroke="${INK_RAND}" stroke-width="1.5" stroke-linecap="round"/>` : `<path d="M${(x0 + bw / 2).toFixed(1)} ${(y0 + 4).toFixed(1)}V${(y0 + bh - 4).toFixed(1)}" stroke="${INK_RAND}" stroke-width="1.5" stroke-linecap="round"/>`;
    }
    return o;
  };
  const blok = (x, y, w, hh) => {
    if (inPoly(x + w / 2, y + hh / 2, BAAI_POLY)) return;
    const n = nBlok++;
    blokken += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="7" fill="${wijkKleur(x + w / 2, y + hh / 2)}"/>`;
    if (w < 40 || hh < 40) return;
    if (n % 17 === 5) { // sportveld met baan
      blokken += `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${hh - 12}" rx="${Math.min(w, hh) / 2 - 6}" fill="${GROEN}" stroke="rgba(35,32,74,.25)" stroke-width="1.5"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${hh - 28}" rx="${Math.max(2, Math.min(w, hh) / 2 - 14)}" fill="${GROEN_DONKER}" stroke="#fff" stroke-width="1.5"/>`;
    } else if (n % 11 === 3) { // plantsoen met bomen
      const bomen = [[0.3, 0.35], [0.68, 0.45], [0.42, 0.72]];
      blokken += `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${hh - 10}" rx="5" fill="${GROEN}"/>` + bomen.map(([u, v], i) => `<circle cx="${(x + w * u).toFixed(1)}" cy="${(y + hh * v).toFixed(1)}" r="${(5 + (i % 2) * 1.5)}" fill="${i === 1 ? '#ffb3cf' : '#7fd18a'}" stroke="${INKT}" stroke-width="2"/>`).join('');
    } else blokken += gebouwen(x, y, w, hh, n);
  };
  for (let y = 12, ri = 0; y < HGT; ri++) {
    const hh = RIJEN[ri % RIJEN.length];
    for (let x = 12, ci = 0; x < W; ci++) {
      const w = KOLOMMEN[ci % KOLOMMEN.length];
      if (w >= 84 && (ri + ci) % 3 === 0) { const half = (w - STRAAT) / 2; blok(x, y, half, hh); blok(x + half + STRAAT, y, half, hh); } // brede blokken in tweeën
      else blok(x, y, w, hh);
      x += w + STRAAT;
    }
    y += hh + STRAAT;
  }
  // Hoofdwegen: wit met een gele kern en een gestippelde middenlijn
  const wegen = WEGEN.map((w) => w.d);
  // Bomen langs de rivier (sakura en groen) en, kleiner, langs het kanaal
  const oever = (geo, afstand, stap, r) => {
    let o = '';
    for (let L = stap / 2, i = 0; L < geo.total; L += stap, i++) {
      const p = op(geo, L), rad = (p.hoek * Math.PI) / 180;
      for (const kant of [-1, 1]) {
        const x = p.x - Math.sin(rad) * afstand * kant, y = p.y + Math.cos(rad) * afstand * kant;
        if (x < 8 || x > W - 8 || y < 8 || y > HGT - 8 || inPoly(x, y, BAAI_POLY) || naastWeg(x, y) < 20) continue;
        const sakura = (i + (kant > 0 ? 1 : 0)) % 3 === 0;
        o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${sakura ? '#ffb3cf' : '#7fd18a'}" stroke="${INKT}" stroke-width="2.2"/>`;
      }
    }
    return o;
  };
  // Parkpaden en vijvers
  const paden = PARKEN.filter((p) => !p.eiland).map((p) => `<path d="M${p.x - p.rx * 0.85} ${p.y + p.ry * 0.35}Q${p.x} ${p.y - p.ry * 0.8} ${p.x + p.rx * 0.85} ${p.y + p.ry * 0.25}" fill="none" stroke="#f1e4b9" stroke-width="7" stroke-linecap="round"/><path d="M${p.x - p.rx * 0.2} ${p.y - p.ry * 0.62}Q${p.x + p.rx * 0.1} ${p.y} ${p.x - p.rx * 0.1} ${p.y + p.ry * 0.9}" fill="none" stroke="#f1e4b9" stroke-width="5" stroke-linecap="round"/>`).join('');
  const vijvers = PONDEN.map((v) => `<ellipse cx="${v.x}" cy="${v.y}" rx="${v.rx}" ry="${v.ry}" fill="${WATER}" stroke="${INKT}" stroke-width="2.5"/><ellipse cx="${v.x - v.rx * 0.2}" cy="${v.y - v.ry * 0.2}" rx="${v.rx * 0.5}" ry="${v.ry * 0.35}" fill="${WATER_LICHT}"/>`).join('');
  // Golfjes in de baai, op een vast raster (zonder het eiland, de spoorbrug en de rand)
  const golfR = rng(11);
  let golven = '';
  for (let gy = 585; gy < 1000; gy += 34) for (let gx = 1040 + ((gy / 34) % 2) * 24; gx < 1600; gx += 48) {
    const x = gx + (golfR() - 0.5) * 14, y = gy + (golfR() - 0.5) * 8;
    const water = [[-16, 0], [16, 0], [0, -14], [0, 14]].every(([dx, dy]) => inPoly(x + dx, y + dy, BAAI_POLY));
    if (!water || y > 975 || x > 1585) continue;
    if (((x - 1500) / 112) ** 2 + ((y - 875) / 66) ** 2 < 1 || ((x - 1260) / 66) ** 2 + ((y - 960) / 38) ** 2 < 1) continue;
    if (y > 812 && y < 868 && x > 1230 && x < 1510) continue;
    if (x > 1480 && x < 1575 && y > 690 && y < 780) continue;
    golven += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q5-5 10 0t10 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>`;
  }
  // Kade met containers, een steiger en boeien
  const kleuren = ['#ee4136', '#3a7bff', '#ffd43b', '#ff8a1f', '#12a865'];
  const containers = [0, 1, 2, 3, 4].map((i) => `<rect x="${1398 + i * 13}" y="722" width="12" height="9" rx="1.5" fill="${kleuren[i]}" stroke="${INKT}" stroke-width="1.8"/>`).join('') + [0, 1, 2, 3].map((i) => `<rect x="${1398 + i * 13}" y="734" width="12" height="9" rx="1.5" fill="${kleuren[(i + 2) % 5]}" stroke="${INKT}" stroke-width="1.8"/>`).join('');
  const haven = `<rect x="1388" y="716" width="82" height="32" rx="4" fill="#dfe2ee" opacity=".9"/>${containers}
    <path d="M1482 714L1552 750" stroke="${INKT}" stroke-width="15" stroke-linecap="round"/><path d="M1482 714L1552 750" stroke="#e9c98a" stroke-width="9" stroke-linecap="round"/><path d="M1482 714L1552 750" stroke="#c9a25e" stroke-width="2" stroke-dasharray="3 8"/>
    <g stroke="${INKT}" stroke-width="2.5">${[[1115, 962], [1335, 918], [1425, 968], [1075, 935]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ee4136"/><path d="M${x - 7} ${y}h14" stroke="#fff"/>`).join('')}</g>`;
  const veer = `<g class="sk-veer" stroke="${INKT}" stroke-width="3" stroke-linejoin="round"><path d="M-22-9h40l9 9-9 9h-40z" fill="#fff"/><path d="M-12-5h20v10h-20z" fill="#3a7bff"/><path d="M-4-12h8v-6h-8z" fill="#ee4136"/></g>`;
  // Kompas en kaartbordje
  const kompas = `<g transform="translate(1520 96)"><circle r="40" fill="#fff" stroke="${INKT}" stroke-width="4"/><circle r="32" fill="none" stroke="${INKT}" stroke-width="1.5" opacity=".3"/><path d="M-32 0L0-8 32 0 0 8z" fill="#dcd9f2" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0-34L8 0H-8z" fill="#ee4136" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 34L8 0H-8z" fill="#fff" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"/><circle r="3.5" fill="${INKT}"/><text y="-48" text-anchor="middle" font-family="BIZ UDPGothic, sans-serif" font-weight="700" font-size="22" fill="${INKT}">北</text></g>`;
  const bordje = `<g><rect x="22" y="922" width="316" height="62" rx="14" fill="#fff" stroke="${INKT}" stroke-width="4"/>${['#12a865', '#ff8a1f', '#3a7bff', '#f0457f'].map((k, i) => `<rect x="38" y="${934 + i * 11}" width="58" height="7" rx="3.5" fill="${k}" stroke="${INKT}" stroke-width="1.5"/>`).join('')}<text x="112" y="954" font-family="BIZ UDPGothic, sans-serif" font-weight="700" font-size="26" fill="${INKT}">ことば路線図</text><text x="112" y="974" font-family="Overpass, sans-serif" font-weight="800" font-size="14" fill="${INKT}" opacity=".7">Kotobasen netkaart</text></g>`;
  cacheStad = `
  <defs><clipPath id="sk-baai-clip"><path d="${BAAI}"/></clipPath></defs>
  <rect width="${W}" height="${HGT}" fill="#fafbfd"/>
  <g>${blokken}</g>
  <g fill="none" stroke-linecap="round">${wegen.map((d) => `<path d="${d}" stroke="#fff" stroke-width="22"/><path d="${d}" stroke="#ffe08a" stroke-width="8"/><path d="${d}" stroke="#fff" stroke-width="2" stroke-dasharray="9 9" opacity=".9"/>`).join('')}</g>
  ${PARKEN.filter((p) => !p.eiland).map((p) => `${p.gracht ? `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx + 20}" ry="${p.ry + 18}" fill="${WATER}" stroke="${INKT}" stroke-width="3"/>` : ''}<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="${GROEN}" stroke="${INKT}" stroke-width="3"/>`).join('')}
  ${paden}${vijvers}
  <path d="${KANAAL.d}" fill="none" stroke="${INKT}" stroke-width="30" stroke-linecap="round"/><path d="${KANAAL.d}" fill="none" stroke="${WATER}" stroke-width="23" stroke-linecap="round"/><path d="${KANAAL.d}" fill="none" stroke="${WATER_LICHT}" stroke-width="7" stroke-linecap="round"/>
  <path d="${RIVIER.d}" fill="none" stroke="${INKT}" stroke-width="46" stroke-linecap="round"/><path d="${RIVIER.d}" fill="none" stroke="${WATER}" stroke-width="39" stroke-linecap="round"/><path d="${RIVIER.d}" fill="none" stroke="${WATER_LICHT}" stroke-width="10" stroke-linecap="round"/>
  <g class="sk-oever">${oever(RIVIER, 35, 58, 7.5)}${oever(KANAAL, 25, 46, 5.5)}</g>
  <g class="sk-bruggen">${bruggen()}</g>
  <path d="${BAAI}" fill="${WATER}"/>
  <path d="${BAAI}" fill="none" stroke="${WATER_LICHT}" stroke-width="34" clip-path="url(#sk-baai-clip)"/>
  <path d="${BAAI}" fill="none" stroke="${INKT}" stroke-width="4"/>
  ${golven}
  <path d="M1552 750C1600 800 1592 905 1556 942C1500 975 1390 972 1312 962" fill="none" stroke="${INKT}" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round" opacity=".55"/>
  ${haven}
  <ellipse cx="1500" cy="875" rx="82" ry="46" fill="${ZAND}" stroke="${INKT}" stroke-width="4"/><ellipse cx="1500" cy="870" rx="58" ry="28" fill="${GROEN}" stroke="${INKT}" stroke-width="2.5"/>
  <ellipse cx="1260" cy="960" rx="40" ry="20" fill="${ZAND}" stroke="${INKT}" stroke-width="3"/>
  ${veer}
  <g class="sk-bootjes" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"><path d="M1440 980h40l-8 10h-26z" fill="#fff"/><path d="M1455 980v-14l12 12z" fill="#f0457f"/><path d="M1350 900h28l-6 8h-17z" fill="#ffd43b"/><path d="M1560 700h30l-6 8h-19z" fill="#fff"/></g>
  <g font-family="BIZ UDPGothic, sans-serif" fill="${INKT}" text-anchor="middle" class="sk-wijken">
    ${[['港', 'minato · haven', 1440, 690], ['川', 'kawa · rivier', 1290, 600], ['城', 'shiro · kasteel', 600, 545], ['森', 'mori · bos', 320, 440], ['寺', 'tera · tempel', 1340, 350], ['山', 'yama · berg', 100, 180], ['島', 'shima · eiland', 1500, 945], ['海', 'umi · zee', 1250, 1000]]
    .map(([k, nl, x, y]) => `<text x="${x}" y="${y}" font-size="30" font-weight="700" opacity=".75">${k}</text><text x="${x}" y="${y + 20}" font-size="14" font-family="Overpass, sans-serif" font-weight="700" opacity=".6">${nl}</text>`).join('')}
  </g>
  ${kompas}${bordje}`;
  return cacheStad;
}

// Waar sta je op elke lijn?
export function lijnStand(s) {
  return LINES.map((l) => {
    const sts = stations(l.id);
    const prog = sts.map((st) => stationProgress(st.ids, s));
    let idx = prog.findIndex((p) => p.started < p.total);
    const klaar = idx < 0;
    if (klaar) idx = sts.length - 1;
    const begonnen = prog.some((p) => p.started > 0);
    return { lijn: l, sts, prog, idx, klaar, begonnen, bereikt: klaar ? sts.length : idx };
  });
}
function actieveLijn(s) {
  const last = [...s.log].reverse().find((e) => item(e.id));
  if (!last) return 'hira';
  const it = item(last.id);
  if (it.type === 'kana') return it.script === 'h' ? 'hira' : 'kata';
  return domainOf(last.id) === 'vocab' ? 'woord' : 'gram';
}

function trein(kleur) {
  // Drie wagonnetjes van bovenaf gezien: zilver met een streep in de lijnkleur.
  const wagon = (x, kop) => `<g transform="translate(${x} 0)"><rect x="-17" y="-8" width="38" height="22" rx="6" fill="${INKT}" opacity=".25"/><rect x="-19" y="-11" width="38" height="22" rx="${kop ? 10 : 4}" fill="#f3f4fa" stroke="${INKT}" stroke-width="3"/><rect x="-16" y="-4" width="32" height="8" fill="${kleur}"/>${kop ? `<rect x="10" y="-8" width="5" height="16" rx="2.5" fill="${INKT}"/><circle cx="17" cy="-6" r="2" fill="#ffd43b"/><circle cx="17" cy="6" r="2" fill="#ffd43b"/>` : ''}</g>`;
  return `<g class="sk-trein">${wagon(-58, false)}${wagon(-29, false)}${wagon(0, true)}</g>`;
}

export function renderStadskaart(s, { groot = false, focus = null, stationId = null } = {}) {
  const stand = lijnStand(s);
  const actief = actieveLijn(s);
  let vorig = {};
  try { vorig = JSON.parse(localStorage.getItem(OPSLAG) || '{}'); } catch { /* leeg */ }

  // Lijnen en stations
  const bovenLabels = [];
  const lijnenSVG = stand.map(({ lijn, sts, prog, idx, klaar }) => {
    const g = ROUTES[lijn.id], kl = KLEUR[lijn.id];
    const pos = stationPos(lijn.id, sts.length);
    const gereden = g.dicht ? null : pos[Math.min(idx, sts.length - 1)];
    const haltes = sts.map((st, i) => {
      const p = op(g, pos[i]);
      const status = i < idx || klaar ? 'bereikt' : i === idx ? 'nu' : 'later';
      const stevig = prog[i].mastery > 0.8;
      const toon = i === idx;
      if (toon) bovenLabels.push(`<g class="sk-label vast" data-lijn="${lijn.id}" transform="translate(${p.x.toFixed(1)} ${(p.y - 28).toFixed(1)})"><text text-anchor="middle" font-size="20" font-weight="800">${esc(lijn.code + String(i + 1).padStart(2, '0'))} ${esc(st.naam)}</text></g>`);
      return `<a href="#/lijnen/${lijn.id}/${encodeURIComponent(st.id)}" class="sk-halte is-${status}${st.id === stationId && focus === lijn.id ? ' gekozen' : ''}" aria-label="${lijn.naam}, station ${i + 1}: ${esc(st.naam)}">
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${status === 'later' ? 12 : 17}" fill="${status === 'bereikt' ? kl : '#fff'}" stroke="${status === 'later' ? '#7d7aa8' : INKT}" stroke-width="${status === 'later' ? 3.5 : 5}"/>
        ${status === 'bereikt' && !stevig ? `<path d="M${(p.x - 7).toFixed(1)} ${p.y.toFixed(1)}l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${status === 'nu' ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="8" fill="${kl}"/>` : ''}
        ${stevig ? `<path d="M${p.x.toFixed(1)} ${(p.y - 11).toFixed(1)}l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1z" fill="#ffd43b" stroke="${INKT}" stroke-width="2" stroke-linejoin="round"/>` : ''}
        <g class="sk-label" transform="translate(${p.x.toFixed(1)} ${(p.y - 26).toFixed(1)})"><text text-anchor="middle" font-size="19" font-weight="800">${esc(lijn.code + String(i + 1).padStart(2, '0'))} ${esc(st.naam)}</text></g>
      </a>`;
    }).join('');
    return `<g class="sk-lijn${focus === lijn.id ? ' focus' : ''}" data-lijn="${lijn.id}">
      <path d="${g.d}" fill="none" stroke="rgba(0,0,0,0)" stroke-width="44" pointer-events="stroke"/>
      <path d="${g.d}" fill="none" stroke="${INKT}" stroke-width="28" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${g.d}" fill="none" stroke="#fff" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${g.d}" fill="none" stroke="${kl}" stroke-width="6" stroke-linejoin="round" stroke-dasharray="3 13" stroke-linecap="round" opacity=".9"/>
      ${g.dicht ? `<path d="${g.d}" fill="none" stroke="${kl}" stroke-width="20" stroke-linejoin="round" stroke-dasharray="${(g.total * Math.min(idx + (klaar ? 1 : 0), sts.length)) / sts.length} ${g.total}"/>`
        : `<path d="${g.d}" fill="none" stroke="${kl}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${klaar ? g.total : gereden} ${g.total}"/>`}
      ${haltes}
    </g>`;
  }).join('');

  const treinen = stand.map(({ lijn }) => `<g class="sk-trein-plek" data-lijn="${lijn.id}">${trein(KLEUR[lijn.id])}</g>`).join('');

  const svg = `<svg class="sk-svg" viewBox="0 0 ${W} ${HGT}" role="img" aria-label="Kaart van de stad met je vier lijnen" font-family="Overpass, sans-serif">
    ${stadSVG()}
    <g class="sk-brug" stroke="${INKT}" stroke-width="4"><path d="M1255 832h230v16h-230z" fill="#fff"/></g>
    ${lijnenSVG}
    ${treinen}
    ${bovenLabels.join('')}
  </svg>`;

  // Bezienswaardigheden
  const pct = (x, y) => ({ left: (x / W) * 100 + '%', top: (y / HGT) * 100 + '%' });
  const pops = [
    ['berg', 105, 140, 12], ['kasteel', 600, 445, 8.4], ['torii', 320, 360, 6.2], ['pagode', 1340, 275, 5], ['toren', 1045, 840, 4.6],
    ['torens', 230, 610, 8], ['rad', 1330, 770, 7.5], ['vuurtoren', 1525, 870, 2.8],
  ].map(([k, x, y, w]) => h('div', { class: 'sk-pop sk-' + k, style: { ...pct(x, y), width: w + '%' }, 'aria-hidden': 'true', html: POP[k] }));
  const boomR = rng(3);
  for (const p of PARKEN.slice(0, 3)) {
    for (let i = 0; i < 7; i++) {
      const a = boomR() * Math.PI * 2, d = 0.45 + boomR() * 0.5;
      const x = p.x + Math.cos(a) * p.rx * d, y = p.y + Math.sin(a) * p.ry * d;
      if (Math.hypot(x - p.x, y - p.y) < 40 || PONDEN.some((v) => Math.hypot(x - v.x, y - v.y) < v.rx + 16)) continue;
      pops.push(h('div', { class: 'sk-pop sk-boom', style: { ...pct(x, y), width: '2.1%' }, 'aria-hidden': 'true', html: POP.boom(boomR() < 0.45 ? '#ffb3cf' : '#5cc46a') }));
    }
  }
  // Eindstations: een vlaggetje met 終点 (eindpunt)
  for (const { lijn } of stand) {
    if (ROUTES[lijn.id].dicht) continue;
    const e = op(ROUTES[lijn.id], ROUTES[lijn.id].total);
    pops.push(h('div', { class: 'sk-pop sk-vlag', style: { ...pct(e.x + 10, e.y - 12), '--kl': KLEUR[lijn.id] }, 'aria-hidden': 'true' }, h('span', { lang: 'ja' }, '終点'), h('i')));
  }
  // "Je bent hier": standaard bij de lijn waar je het laatst mee bezig was (of de lijn die je op Lijnen hebt gekozen).
  // Beweeg je over een andere lijn (op de kaart of in de legenda), dan staat het bordje even bij die lijn.
  const basis = focus || actief;
  const hierKlein = h('small', {});
  const hier = h('div', { class: 'sk-pop sk-hier', 'aria-hidden': 'true' }, h('span', {}, 'Je bent hier', hierKlein), h('i'));
  pops.push(hier);

  const bord = h('div', { class: 'sk-bord', html: svg });
  bord.append(...pops);
  const tafel = h('div', { class: 'sk-tafel' }, bord);
  const viewport = h('div', { class: 'sk-viewport' }, tafel);

  // Legenda: waar je bent en hoe ver nog
  const legenda = h('div', { class: 'sk-legenda' }, stand.map(({ lijn, sts, idx, klaar, begonnen, bereikt }) => {
    const nog = klaar ? 0 : sts.length - idx;
    const tekst = klaar ? 'Eindstation bereikt' : !begonnen ? `Nog niet vertrokken, ${sts.length} stations` : `Nu bij station ${idx + 1}: ${sts[idx].naam}`;
    return h('a', { class: 'sk-leg', href: '#/lijnen/' + lijn.id, 'data-lijn': lijn.id, style: { '--lijn': KLEUR[lijn.id] } },
      h('span', { class: 'sk-leg-code' }, lijn.code),
      h('span', { class: 'sk-leg-tekst' }, h('b', {}, lijn.naam), h('span', {}, tekst)),
      h('span', { class: 'sk-leg-balk' }, h('span', { style: { width: (bereikt / sts.length) * 100 + '%' } })),
      h('span', { class: 'sk-leg-nog' }, klaar ? '終点' : `nog ${nog}`));
  }));

  const knopGroot = h('button', { type: 'button', class: 'knop klein sk-groot-knop' }, groot ? 'Sluit kaart' : 'Grote kaart');
  const sectie = h('section', { class: 'stadskaart bord' + (groot ? ' is-groot' : '') + (focus ? ' heeft-focus' : '') },
    h('div', { class: 'sk-kop' },
      h('div', {}, h('h2', {}, 'Netkaart'), h('p', { class: 'klein-tekst zacht' }, 'Elke lijn is een leerpad door de stad. Het bordje staat bij de lijn waar je het laatst mee bezig was. Wijs een andere lijn aan om te zien waar je daar bent.')),
      h('div', { class: 'rij' }, knopGroot)),
    viewport, legenda);

  knopGroot.addEventListener('click', () => {
    const aan = sectie.classList.toggle('is-groot');
    knopGroot.textContent = aan ? 'Sluit kaart' : 'Grote kaart';
    document.body.classList.toggle('kaart-open', aan);
    if (aan) knopGroot.focus();
  });
  sectie.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sectie.classList.contains('is-groot')) knopGroot.click(); });

  // Treintjes neerzetten en, als je verder bent dan vorige keer, laten rijden.
  const nieuw = {};
  const animaties = [];
  for (const { lijn, sts, idx, begonnen } of stand) {
    const g = ROUTES[lijn.id];
    const pos = stationPos(lijn.id, sts.length);
    const doel = pos[idx];
    const van = vorig[lijn.id] != null && vorig[lijn.id] < idx ? pos[vorig[lijn.id]] : doel;
    nieuw[lijn.id] = idx;
    const el = bord.querySelector(`.sk-trein-plek[data-lijn="${lijn.id}"]`);
    if (!begonnen) el.classList.add('wacht');
    zet(el, g, van);
    if (van !== doel) animaties.push({ el, g, van, doel, lijn: lijn.id });
  }
  // Het bordje en de uitgelichte lijn volgen de lijn waar je overheen beweegt.
  const groepen = [...bord.querySelectorAll('.sk-lijn')];
  const labels = [...bord.querySelectorAll('.sk-label.vast')];
  const legItems = Object.fromEntries([...legenda.querySelectorAll('.sk-leg')].map((el) => [el.dataset.lijn, el]));
  const zetHier = (id, uitlichten = false) => {
    const st = stand.find((x) => x.lijn.id === id);
    const p = op(ROUTES[id], stationPos(id, st.sts.length)[st.idx]);
    // Dicht bij de bovenrand zou het bordje worden afgesneden: dan hangt het onder het station.
    const beneden = p.y < 130;
    hier.classList.toggle('beneden', beneden);
    Object.assign(hier.style, pct(p.x, beneden ? p.y + 26 : p.y - 26));
    hier.style.setProperty('--kl', KLEUR[id]);
    hierKlein.textContent = `${st.lijn.code}${String(st.idx + 1).padStart(2, '0')} ${st.sts[st.idx].naam}`;
    labels.forEach((l) => l.classList.toggle('onder-hier', l.dataset.lijn === id));
    // Op de pagina Lijnen is de gekozen lijn altijd uitgelicht; elders alleen tijdens het aanwijzen.
    const licht = uitlichten ? id : focus;
    groepen.forEach((g) => g.classList.toggle('focus', g.dataset.lijn === licht));
    sectie.classList.toggle('heeft-focus', Boolean(licht));
    Object.entries(legItems).forEach(([k, el]) => el.classList.toggle('aan', uitlichten && k === id));
  };
  zetHier(basis);
  const aanwijzen = (id) => () => zetHier(id, true);
  const loslaten = () => zetHier(basis);
  for (const { lijn } of stand) {
    const doelen = [bord.querySelector(`.sk-lijn[data-lijn="${lijn.id}"]`), legItems[lijn.id]];
    for (const el of doelen) {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') aanwijzen(lijn.id)(); });
      el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') loslaten(); });
    }
    legItems[lijn.id].addEventListener('focus', aanwijzen(lijn.id));
    legItems[lijn.id].addEventListener('blur', loslaten);
  }
  try { localStorage.setItem(OPSLAG, JSON.stringify(nieuw)); } catch { /* geen opslag */ }

  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animaties.length && !rustig) {
    setTimeout(() => {
      for (const a of animaties) rijd(a.el, a.g, a.van, a.doel, 1400 + (a.doel - a.van) * 2.2);
      sectie.classList.add('rijdt');
    }, 900);
  }
  // Op een smal scherm naar je treintje scrollen.
  requestAnimationFrame(() => {
    if (viewport.scrollWidth > viewport.clientWidth) viewport.scrollLeft = (parseFloat(hier.style.left) / 100) * viewport.scrollWidth - viewport.clientWidth / 2;
  });
  return sectie;
}

function zet(el, g, L) {
  // Het treintje bestaat uit drie wagons die elk de bocht volgen.
  const wagons = el.querySelectorAll('.sk-trein > g');
  const offs = [-82, -41, 0];
  wagons.forEach((w, i) => {
    const p = op(g, L + offs[i]);
    w.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.hoek.toFixed(1)})`);
  });
}
function rijd(el, g, van, doel, ms) {
  const t0 = performance.now();
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const stap = (now) => {
    if (!el.isConnected) return;
    const t = Math.min(1, (now - t0) / ms);
    zet(el, g, van + (doel - van) * ease(t));
    if (t < 1) requestAnimationFrame(stap);
  };
  requestAnimationFrame(stap);
}
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
