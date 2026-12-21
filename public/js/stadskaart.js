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
  const blok = (x, y, w, hh) => {
    if (inPoly(x + w / 2, y + hh / 2, BAAI_POLY)) return;
    blokken += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="7" fill="${wijkKleur(x + w / 2, y + hh / 2)}"/>`;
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
  // Hoofdwegen: wit met een gele kern
  const wegen = ['M0 470 H1600', 'M0 150 C400 170 800 120 1600 140', 'M760 0 V1000', 'M0 900 C300 880 500 960 1000 940', 'M1380 0 C1360 300 1420 520 1380 640'];
  cacheStad = `
  <defs><clipPath id="sk-baai-clip"><path d="${BAAI}"/></clipPath></defs>
  <rect width="${W}" height="${HGT}" fill="#fafbfd"/>
  <g>${blokken}</g>
  <g fill="none" stroke-linecap="round">${wegen.map((d) => `<path d="${d}" stroke="#fff" stroke-width="22"/><path d="${d}" stroke="#ffe08a" stroke-width="8"/>`).join('')}</g>
  ${PARKEN.filter((p) => !p.eiland).map((p) => `${p.gracht ? `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx + 20}" ry="${p.ry + 18}" fill="${WATER}" stroke="${INKT}" stroke-width="3"/>` : ''}<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}" fill="${GROEN}" stroke="${INKT}" stroke-width="3"/>`).join('')}
  <path d="${KANAAL.d}" fill="none" stroke="${INKT}" stroke-width="30" stroke-linecap="round"/><path d="${KANAAL.d}" fill="none" stroke="${WATER}" stroke-width="23" stroke-linecap="round"/><path d="${KANAAL.d}" fill="none" stroke="${WATER_LICHT}" stroke-width="7" stroke-linecap="round"/>
  <path d="${RIVIER.d}" fill="none" stroke="${INKT}" stroke-width="46" stroke-linecap="round"/><path d="${RIVIER.d}" fill="none" stroke="${WATER}" stroke-width="39" stroke-linecap="round"/><path d="${RIVIER.d}" fill="none" stroke="${WATER_LICHT}" stroke-width="10" stroke-linecap="round"/>
  <path d="${BAAI}" fill="${WATER}"/>
  <path d="${BAAI}" fill="none" stroke="${WATER_LICHT}" stroke-width="34" clip-path="url(#sk-baai-clip)"/>
  <path d="${BAAI}" fill="none" stroke="${INKT}" stroke-width="4"/>
  <ellipse cx="1500" cy="875" rx="82" ry="46" fill="${ZAND}" stroke="${INKT}" stroke-width="4"/><ellipse cx="1500" cy="870" rx="58" ry="28" fill="${GROEN}" stroke="${INKT}" stroke-width="2.5"/>
  <ellipse cx="1260" cy="960" rx="40" ry="20" fill="${ZAND}" stroke="${INKT}" stroke-width="3"/>
  <g class="sk-bootjes" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"><path d="M1440 980h40l-8 10h-26z" fill="#fff"/><path d="M1455 980v-14l12 12z" fill="#f0457f"/><path d="M1350 900h28l-6 8h-17z" fill="#ffd43b"/><path d="M1560 700h30l-6 8h-19z" fill="#fff"/></g>
  <g font-family="BIZ UDPGothic, sans-serif" fill="${INKT}" text-anchor="middle" class="sk-wijken">
    ${[['港', 'minato · haven', 1440, 690], ['川', 'kawa · rivier', 1290, 600], ['城', 'shiro · kasteel', 600, 545], ['森', 'mori · bos', 320, 440], ['寺', 'tera · tempel', 1340, 350], ['山', 'yama · berg', 100, 180], ['島', 'shima · eiland', 1500, 945], ['海', 'umi · zee', 1250, 1000]]
    .map(([k, nl, x, y]) => `<text x="${x}" y="${y}" font-size="30" font-weight="700" opacity=".75">${k}</text><text x="${x}" y="${y + 20}" font-size="14" font-family="Overpass, sans-serif" font-weight="700" opacity=".6">${nl}</text>`).join('')}
  </g>`;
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
      if (Math.hypot(x - p.x, y - p.y) < 40) continue;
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
