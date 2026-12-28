// Schrijven: een kana met je vinger (of muis) natekenen, automatisch nakijken per streek,
// en de streekvolgorde laten zien. Streekdata: KanjiVG (zie data/streken.js), in een vak van 109 x 109.
import { h } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const VAK = 109;
let STREKEN = null;
let kanjiKlaar = false;
// Zonder teken: alleen de kana. Met een kanji erbij komt ook dat bestand binnen (los, want het is even groot).
export async function laadStreken(teken = '') {
  if (!STREKEN) STREKEN = { ...(await import('./data/streken.js')).STREKEN };
  if (!kanjiKlaar && /[\u4e00-\u9fff]/.test(teken)) { Object.assign(STREKEN, (await import('./data/kanjistreken.js')).KANJISTREKEN); kanjiKlaar = true; }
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

// ---------- Het teken uit het lettertype ----------
// Wat je ziet als voorbeeld is hetzelfde strakke teken als overal in de app (Zen Kaku Gothic New), niet de
// getekende middellijnen. De streekdata (KanjiVG) gebruiken we alleen voor de volgorde, de nummers en het nakijken:
// het lettertype-teken wordt zo geplaatst dat het precies over die streken valt.
const GLYF_FONT = "'Zen Kaku Gothic New', 'Hiragino Sans', 'Yu Gothic', 'Noto Sans JP', sans-serif";
const GLYF_DIK = 7.5; // dikte van een streek in het lettertype, in vak-eenheden (ongeveer)
const glyfCache = new Map();
let maskerNr = 0;

function strekenKader(paden) {
  const svg = svgEl('svg', { width: 0, height: 0, style: 'position:absolute' });
  document.body.append(svg);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const d of paden) {
    const b = svg.appendChild(svgEl('path', { d })).getBBox();
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
  }
  svg.remove();
  return { x0, y0, x1, y1 };
}

// Plaats van het lettertype-teken in het vak: { x, y, grootte } voor een <text> met de basislijn op y.
export async function glyfMaat(teken) {
  if (glyfCache.has(teken)) return glyfCache.get(teken);
  await laadStreken(teken);
  const paden = strekenVan(teken);
  try { await document.fonts?.load(`400 100px "Zen Kaku Gothic New"`, teken); } catch { /* dan het reservelettertype */ }
  const c = document.createElement('canvas').getContext('2d');
  c.font = `400 100px ${GLYF_FONT}`;
  const m = c.measureText(teken);
  const g = { x0: -m.actualBoundingBoxLeft, x1: m.actualBoundingBoxRight, y0: -m.actualBoundingBoxAscent, y1: m.actualBoundingBoxDescent };
  let maat;
  if (paden && g.x1 > g.x0) {
    // Het kader van de streken (middellijnen) plus een halve streekdikte rondom = het kader van het lettertype-teken.
    const k = strekenKader(paden), r = GLYF_DIK / 2;
    const kw = k.x1 - k.x0 + 2 * r, kh = k.y1 - k.y0 + 2 * r, gw = g.x1 - g.x0, gh = g.y1 - g.y0;
    const sch = Math.sqrt((kw * kh) / (gw * gh)); // één schaal, zodat het teken niet vervormt
    maat = { grootte: 100 * sch, x: (k.x0 + k.x1) / 2 - sch * (g.x0 + g.x1) / 2, y: (k.y0 + k.y1) / 2 - sch * (g.y0 + g.y1) / 2 };
  } else {
    maat = { grootte: 88, x: VAK / 2 - (88 / 100) * (g.x0 + g.x1) / 2, y: VAK / 2 + 30 };
  }
  glyfCache.set(teken, maat);
  return maat;
}

// Een <text> met het teken uit het lettertype, op de juiste plek.
export function glyfEl(teken, maat, klasse = 'sv-glyf') {
  const t = svgEl('text', { x: maat.x.toFixed(2), y: maat.y.toFixed(2), 'font-size': maat.grootte.toFixed(2), class: klasse });
  t.textContent = teken;
  return t;
}

// ---------- Het lettertype-teken verdeeld over de streken ----------
// Elk stukje (pixel) van het lettertype-teken hoort bij de streek die er het dichtst bij ligt. Zo kun je het teken
// streek voor streek laten verschijnen, en is het eindbeeld precies het teken uit het lettertype, zonder sprong.
const RES = 4; // pixels per vak-eenheid
const regioCache = new Map();
export async function glyfRegios(teken) {
  if (regioCache.has(teken)) return regioCache.get(teken);
  const maat = await glyfMaat(teken);
  const paden = strekenVan(teken);
  if (!paden) { regioCache.set(teken, null); return null; }
  const N = VAK * RES;
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.font = `400 ${maat.grootte * RES}px ${GLYF_FONT}`;
  c.fillStyle = '#000';
  c.fillText(teken, maat.x * RES, maat.y * RES);
  const inkt = c.getImageData(0, 0, N, N).data;
  // Punten langs elke streek (in pixels).
  const tmpSvg = svgEl('svg', { width: 0, height: 0, style: 'position:absolute' });
  document.body.append(tmpSvg);
  const punten = paden.map((d) => {
    const el = tmpSvg.appendChild(svgEl('path', { d }));
    const L = el.getTotalLength();
    const n = Math.max(2, Math.ceil(L / 1.2));
    const ps = Array.from({ length: n + 1 }, (_, i) => { const q = el.getPointAtLength((L * i) / n); return [q.x * RES, q.y * RES]; });
    // Het lettertype tekent een streek vaak iets langer dan de lijn van de streekvolgorde: verleng hem aan beide kanten.
    const verleng = (a, b) => {
      const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1;
      return Array.from({ length: 8 }, (_, i) => [a[0] + (dx / l) * (i + 1) * 1.2 * RES, a[1] + (dy / l) * (i + 1) * 1.2 * RES]);
    };
    const k = Math.min(3, ps.length - 1);
    return [...ps, ...verleng(ps[0], ps[k]), ...verleng(ps[ps.length - 1], ps[ps.length - 1 - k])];
  });
  const lengtes = [...tmpSvg.children].map((el) => el.getTotalLength());
  tmpSvg.remove();
  // Elke inktpixel: welke streek ligt het dichtst bij?
  const bij = new Int8Array(N * N).fill(-1);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (inkt[(y * N + x) * 4 + 3] < 8) continue;
      let best = 0, bestD = Infinity;
      for (let k = 0; k < punten.length; k++) {
        const ps = punten[k];
        for (let j = 0; j < ps.length; j++) {
          const dx = ps[j][0] - x, dy = ps[j][1] - y, dd = dx * dx + dy * dy;
          if (dd < bestD) { bestD = dd; best = k; }
        }
      }
      bij[y * N + x] = best;
    }
  }
  // Een los stuk van het teken (niet verbonden met de rest) hoort meestal helemaal bij één streek:
  // geef het dan in zijn geheel aan die streek, zodat er geen snippers bij een andere streek terechtkomen.
  const gezien = new Uint8Array(N * N);
  for (let i0 = 0; i0 < N * N; i0++) {
    if (bij[i0] < 0 || gezien[i0]) continue;
    const deel = [i0], tel = new Array(paden.length).fill(0);
    gezien[i0] = 1;
    for (let q = 0; q < deel.length; q++) {
      const i = deel[q], x = i % N;
      tel[bij[i]]++;
      for (const j of [i - 1, i + 1, i - N, i + N]) {
        if (j < 0 || j >= N * N || gezien[j] || bij[j] < 0) continue;
        if ((j === i - 1 && x === 0) || (j === i + 1 && x === N - 1)) continue;
        gezien[j] = 1; deel.push(j);
      }
    }
    const top = tel.indexOf(Math.max(...tel));
    if (tel[top] >= deel.length * 0.85) for (const i of deel) bij[i] = top;
  }
  const alfa = paden.map(() => new Uint8ClampedArray(N * N));
  const start = paden.map(() => ({ d: Infinity, x: 0, y: 0 }));
  for (let i = 0; i < N * N; i++) {
    const k = bij[i];
    if (k < 0) continue;
    alfa[k][i] = inkt[i * 4 + 3];
    // Het beginpunt van de streek op het teken zelf: het inktpunt het dichtst bij het begin van de streek.
    const x = i % N, y = (i - x) / N, [sx, sy] = punten[k][0], ds = (sx - x) ** 2 + (sy - y) ** 2;
    if (ds < start[k].d) start[k] = { d: ds, x: x / RES, y: y / RES };
  }
  // Laat aangrenzende streken een paar pixels overlappen, zodat er geen dunne naad zichtbaar is waar ze elkaar raken.
  for (let i = 0; i < N * N; i++) {
    if (bij[i] < 0) continue;
    const x = i % N, y = (i - x) / N;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
      const k = bij[yy * N + xx];
      if (k >= 0 && k !== bij[i]) alfa[k][i] = inkt[i * 4 + 3];
    }
  }
  // Ook de lichte randpixels (anti-aliasing) die net onder de drempel vielen: bij de buurpixel.
  for (let i = 0; i < N * N; i++) {
    const a = inkt[i * 4 + 3];
    if (!a || bij[i] >= 0) continue;
    const j = [i - 1, i + 1, i - N, i + N].find((j) => j >= 0 && j < N * N && bij[j] >= 0);
    if (j != null) alfa[bij[j]][i] = a;
  }
  const urls = new Map();
  const url = (k, kleur) => {
    const sleutel = k + kleur;
    if (!urls.has(sleutel)) {
      const [r, g, b] = kleur.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16));
      const img = c.createImageData(N, N);
      for (let i = 0; i < N * N; i++) { const a = alfa[k][i]; if (a) { img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = a; } }
      c.clearRect(0, 0, N, N);
      c.putImageData(img, 0, 0);
      urls.set(sleutel, cv.toDataURL());
    }
    return urls.get(sleutel);
  };
  const regio = { maat, url, starts: start.map((p, k) => (p.d < Infinity ? p : { x: punten[k][0][0] / RES, y: punten[k][0][1] / RES })), lengtes, aantal: paden.length };
  regioCache.set(teken, regio);
  return regio;
}
// Kleuren uit de stijl (voor de plaatjes van de regio's).
export function kleur(naam, reserve) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(naam).trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v : reserve;
}
// Een nummer bij het begin van een streek, net linksboven het teken zelf.
function nummerEl(i, p, klasse = 'sv-nr') {
  const nr = svgEl('text', { x: Math.max(2, p.x - 6).toFixed(1), y: Math.max(8, p.y - 2).toFixed(1), class: klasse });
  nr.textContent = String(i + 1);
  return nr;
}

// ---------- Streekvolgorde als animatie ----------
// Elke streek wordt na elkaar getekend, met een nummer bij het begin. Opnieuw afspelen kan met .speel().
export function streekVolgorde(teken, { grootte = 160, nummers = true, klein = false } = {}) {
  const wrap = h('div', { class: 'streekvolgorde' + (klein ? ' is-klein' : ''), role: 'img', 'aria-label': `Streekvolgorde van ${teken}` });
  const svg = svgEl('svg', { viewBox: `0 0 ${VAK} ${VAK}`, width: grootte, height: grootte, focusable: 'false' });
  rooster(svg);
  wrap.append(svg);
  let timers = [];
  // Het lettertype-teken staat er heel licht. Dan verschijnt het streek voor streek: de streek die je nu ziet
  // ontstaan is rood, daarna wordt hij zwart. Het eindbeeld is precies het teken uit het lettertype.
  const teken_ = (regio) => {
    timers.forEach(clearTimeout); timers = [];
    [...svg.querySelectorAll('.sv-glyf, .sv-glyf-licht, .sv-nr, .sv-regio, defs')].forEach((x) => x.remove());
    const maat = glyfCache.get(teken);
    if (!regio) { if (maat) svg.append(glyfEl(teken, maat)); return; }
    const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const zwart = kleur('--inkt', '#141414'), rood = kleur('--shu', '#d9443f');
    svg.append(glyfEl(teken, regio.maat, 'sv-glyf-licht'));
    if (stil) {
      svg.append(glyfEl(teken, regio.maat));
      if (nummers) regio.starts.forEach((p, i) => svg.append(nummerEl(i, p)));
      return;
    }
    const paden = strekenVan(teken);
    const defs = svgEl('defs');
    svg.prepend(defs);
    let t = 250;
    paden.forEach((d, i) => {
      const id = 'sv-b' + (++maskerNr);
      const band = svgEl('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const masker = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: -10, y: -10, width: VAK + 20, height: VAK + 20 });
      masker.append(band);
      defs.append(masker);
      const img = svgEl('image', { href: regio.url(i, rood), x: 0, y: 0, width: VAK, height: VAK, class: 'sv-regio', mask: `url(#${id})`, preserveAspectRatio: 'none' });
      img.style.opacity = 0;
      svg.append(img);
      const len = regio.lengtes[i] + 30;
      band.style.strokeDasharray = `${len} ${len}`;
      band.style.strokeDashoffset = len;
      const duur = 300 + regio.lengtes[i] * 6;
      const begin = t;
      timers.push(setTimeout(() => {
        img.style.opacity = 1;
        if (nummers) svg.append(nummerEl(i, regio.starts[i]));
        band.style.transition = `stroke-dashoffset ${duur}ms cubic-bezier(.45,.05,.55,.95)`;
        band.style.strokeDashoffset = 0;
      }, begin));
      // Klaar met deze streek: helemaal zichtbaar, en zwart.
      timers.push(setTimeout(() => { img.removeAttribute('mask'); img.setAttribute('href', regio.url(i, zwart)); }, begin + duur + 60));
      t = begin + duur + 260;
    });
    // Aan het eind het scherpe lettertype-teken zelf (zelfde vorm, dus geen sprong).
    timers.push(setTimeout(() => {
      svg.append(glyfEl(teken, regio.maat));
      [...svg.querySelectorAll('.sv-regio')].forEach((x) => x.remove());
    }, t + 200));
  };
  wrap.speel = () => glyfRegios(teken).then(teken_);
  wrap.speel();
  return wrap;
}

// ---------- Tekenvak ----------
// opties.voorbeeld: het teken heel licht op de achtergrond (natekenen). onKlaar(streken) krijgt de getekende streken
// als lijsten met punten in vak-coördinaten (0 tot 109).
export function tekenVak({ teken, voorbeeld = false, nummers = false, onWijzig } = {}) {
  const wrap = h('div', { class: 'tekenvak' });
  const svg = svgEl('svg', { viewBox: `0 0 ${VAK} ${VAK}`, class: 'tv-svg', 'aria-label': 'Schrijf hier het teken met je vinger of muis', role: 'img' });
  rooster(svg);
  const laagVoorbeeld = svgEl('g', { class: 'tv-voorbeeld' });
  const laagInkt = svgEl('g', { class: 'tv-inkt' });
  const laagNakijk = svgEl('g', { class: 'tv-nakijk' });
  svg.append(laagVoorbeeld, laagInkt, laagNakijk);
  wrap.append(svg);
  if (voorbeeld) glyfRegios(teken).then((regio) => {
    const maat = regio?.maat || glyfCache.get(teken);
    if (maat) laagVoorbeeld.append(glyfEl(teken, maat, 'sv-glyf-voorbeeld'));
    // Bij overtrekken: de nummers bij het begin van elke streek, zodat je ook de volgorde volgt.
    if (nummers && regio) regio.starts.forEach((p, i) => laagVoorbeeld.append(nummerEl(i, p, 'sv-nr tv-voorbeeld-nr')));
  });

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
  // Ctrl+Z (of Cmd+Z): de laatste streek terug, zolang het vak op het scherm staat en nog niet is nagekeken.
  const ongedaan = (e) => {
    if (!wrap.isConnected) { document.removeEventListener('keydown', ongedaan, true); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !wrap.classList.contains('is-klaar') && streken.length && !wrap.closest('[hidden]')) {
      e.preventDefault(); e.stopImmediatePropagation();
      wrap.wisLaatste();
    }
  };
  document.addEventListener('keydown', ongedaan, true);
  wrap.wisLaatste = () => { streken.pop(); laagInkt.lastChild?.remove(); onWijzig?.(streken.length); };
  wrap.wisAlles = () => { streken.length = 0; laagInkt.replaceChildren(); onWijzig?.(0); };
  // Na het nakijken: jouw eigen streken krijgen een kleur (goed, bijna, fout) en het nummer waarmee je ze schreef.
  // Het goede voorbeeld staat ernaast in de terugkoppeling, niet eroverheen.
  wrap.toonNakijk = (uitslag) => {
    wrap.classList.add('is-klaar');
    kleurStreken(laagInkt, laagNakijk, streken, uitslag);
  };
  wrap.opnieuw = () => { wrap.classList.remove('is-klaar'); laagNakijk.replaceChildren(); wrap.wisAlles(); };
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

// Jouw streken in kleur, met het nummer waarmee je ze schreef bij het begin.
function kleurStreken(laagInkt, laagNakijk, streken, uitslag) {
  laagNakijk.replaceChildren();
  [...laagInkt.children].forEach((pad, j) => {
    const st = uitslag?.jouw?.[j] || 'mis';
    pad.setAttribute('class', 'tv-jij is-' + st);
    const p0 = streken[j]?.[0];
    if (p0) {
      const nr = svgEl('text', { x: p0[0] - 6, y: p0[1] - 3, class: 'sv-nr tv-nr is-' + st });
      nr.textContent = String(j + 1);
      laagNakijk.append(nr);
    }
  });
}

// Vergelijk je streken met de echte. Elke getekende streek wordt gekoppeld aan de echte streek die er het best op lijkt,
// zodat we ook zien of je de goede volgorde aanhield en of je de goede kant op schreef.
// Je tekening wordt eerst geschaald en verschoven naar het vak van het voorbeeld: groot of klein schrijven maakt niet uit.
export const GOED = 15;  // gemiddelde afstand (in vak-eenheden van 109) waaronder een streek netjes is
export const BIJNA = 23; // daaronder lijkt hij er genoeg op om goed te rekenen

function afstanden(a, b) {
  const A = resample(a), B = resample(b);
  return { vooruit: gemAfstand(A, B), achteruit: gemAfstand([...A].reverse(), B) };
}
const lengte = (pts) => pts.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
const midden = (pts) => [pts.reduce((t, p) => t + p[0], 0) / pts.length, pts.reduce((t, p) => t + p[1], 0) / pts.length];

// Beste koppeling: elke echte streek krijgt hoogstens één getekende streek, zo dat de totale afstand het kleinst is.
function koppel(kosten, n, m) {
  if (Math.max(n, m) > 7) return koppelGroot(kosten, n, m); // kanji: te veel streken om alles te proberen
  let beste = null, besteKosten = Infinity;
  const kies = (i, gebruikt, toewijzing, totaal) => {
    if (totaal >= besteKosten) return;
    if (i === n) { besteKosten = totaal; beste = [...toewijzing]; return; }
    const overN = n - i, vrij = m - gebruikt.size;
    for (let j = 0; j < m; j++) if (!gebruikt.has(j)) { gebruikt.add(j); toewijzing.push(j); kies(i + 1, gebruikt, toewijzing, totaal + kosten[i][j]); toewijzing.pop(); gebruikt.delete(j); }
    if (vrij < overN) { toewijzing.push(-1); kies(i + 1, gebruikt, toewijzing, totaal + 60); toewijzing.pop(); } // streek ontbreekt
  };
  kies(0, new Set(), [], 0);
  return beste;
}

// Dezelfde koppeling voor veel streken, met de Hongaarse methode. Een ontbrekende streek kost 60, een streek te veel niets.
function koppelGroot(kosten, n, m) {
  const N = Math.max(n, m);
  const K = (i, j) => (i < n ? (j < m ? kosten[i][j] : 60) : 0);
  const u = Array(N + 1).fill(0), v = Array(N + 1).fill(0), p = Array(N + 1).fill(0), weg = Array(N + 1).fill(0);
  for (let i = 1; i <= N; i++) {
    p[0] = i;
    let j0 = 0;
    const min = Array(N + 1).fill(Infinity), klaar = Array(N + 1).fill(false);
    do {
      klaar[j0] = true;
      const i0 = p[j0];
      let delta = Infinity, j1 = 0;
      for (let j = 1; j <= N; j++) if (!klaar[j]) {
        const c = K(i0 - 1, j - 1) - u[i0] - v[j];
        if (c < min[j]) { min[j] = c; weg[j] = j0; }
        if (min[j] < delta) { delta = min[j]; j1 = j; }
      }
      for (let j = 0; j <= N; j++) if (klaar[j]) { u[p[j]] += delta; v[j] -= delta; } else min[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = weg[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const uit = Array(n).fill(-1);
  for (let j = 1; j <= m; j++) if (p[j] <= n) uit[p[j] - 1] = j - 1;
  return uit;
}

export function nakijken(teken, getekend) {
  const paden = strekenVan(teken);
  if (!paden) return { ok: false, onbekend: true };
  const voorbeeld = paden.map(padPunten);
  const n = paden.length, m = getekend.length;
  const u = { ok: false, aantal: m, verwacht: n, perStreek: [], jouw: Array(m).fill('extra'), volgordeFout: false, omgekeerd: false, punten: [] };
  if (!m) return u;
  const kv = kader(voorbeeld), kj = kader(getekend);
  const schaal = Math.max(kv.w, kv.h, 20) / Math.max(kj.w, kj.h, 8);
  const genorm = getekend.map((l) => l.map(([x, y]) => [kv.cx + (x - kj.cx) * schaal, kv.cy + (y - kj.cy) * schaal]));

  const af = voorbeeld.map((v) => genorm.map((g) => afstanden(g, v)));
  const kosten = af.map((rij) => rij.map((d) => Math.min(d.vooruit, d.achteruit + 4)));
  const toewijzing = koppel(kosten, n, m);

  toewijzing.forEach((j, i) => {
    if (j < 0) { u.perStreek.push({ status: 'mist', goed: false }); return; }
    const d = af[i][j];
    const omgekeerd = d.achteruit + 4 < d.vooruit && d.achteruit < BIJNA;
    const afstand = omgekeerd ? d.achteruit : d.vooruit;
    const status = afstand < GOED ? 'goed' : afstand < BIJNA ? 'bijna' : 'mis';
    const r = { status: omgekeerd ? 'omgekeerd' : status, goed: !omgekeerd && status !== 'mis', j, afstand };
    if (r.status === 'mis') r.reden = waarom(genorm[j], voorbeeld[i]);
    if (r.status === 'bijna') r.reden = waarom(genorm[j], voorbeeld[i], true);
    u.perStreek.push(r);
    u.jouw[j] = r.goed ? (r.j === i ? status : 'volgorde') : r.status === 'omgekeerd' ? 'omgekeerd' : 'mis';
  });
  u.omgekeerd = u.perStreek.some((r) => r.status === 'omgekeerd');
  // Volgorde alleen beoordelen als het aantal klopt; anders schuift alles op en zegt het niets.
  u.volgordeFout = n === m && u.perStreek.some((r, i) => r.j != null && r.j >= 0 && r.j !== i);
  u.vormGoed = n === m && u.perStreek.every((r) => r.goed);
  u.ok = u.vormGoed && !u.volgordeFout;
  u.netjes = u.ok && u.perStreek.every((r) => r.status === 'goed');
  u.punten = uitlegPunten(u);
  return u;
}

// Waarom een streek niet klopt, in gewone woorden: plek, lengte of vorm.
function waarom(jij, echt, zacht = false) {
  const [jx, jy] = midden(jij), [ex, ey] = midden(echt);
  const dx = jx - ex, dy = jy - ey;
  const ver = zacht ? 9 : 13;
  const kanten = [];
  if (dy < -ver) kanten.push('te hoog'); else if (dy > ver) kanten.push('te laag');
  if (dx < -ver) kanten.push('te ver naar links'); else if (dx > ver) kanten.push('te ver naar rechts');
  if (kanten.length) return 'staat ' + kanten.join(' en ');
  const lj = lengte(jij), le = lengte(echt);
  if (lj < le * (zacht ? 0.75 : 0.6)) return 'is te kort';
  if (lj > le * (zacht ? 1.3 : 1.6)) return 'is te lang';
  return zacht ? 'mag iets netter (kijk naar de bocht)' : 'heeft een andere vorm';
}

const rang = (k) => ['eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde', 'zevende'][k] || `${k + 1}e`;
function uitlegPunten(u) {
  const out = [];
  if (u.aantal < u.verwacht) out.push({ soort: 'fout', tekst: `Dit teken heeft ${u.verwacht} streken; jij schreef er ${u.aantal}.` });
  if (u.aantal > u.verwacht) out.push({ soort: 'fout', tekst: `Dit teken heeft ${u.verwacht} ${u.verwacht === 1 ? 'streek' : 'streken'}; jij schreef er ${u.aantal}. Zet je pen pas neer als een streek klaar is.` });
  u.perStreek.forEach((r, i) => {
    const nr = `Streek ${i + 1}`;
    if (r.status === 'mist') out.push({ soort: 'fout', tekst: `${nr} mist.` });
    else if (r.status === 'omgekeerd') out.push({ soort: 'fout', tekst: `${nr} schreef je de verkeerde kant op. Begin bij het nummer.` });
    else if (r.status === 'mis') out.push({ soort: 'fout', tekst: `${nr} ${r.reden}.` });
  });
  if (u.volgordeFout) {
    const verkeerd = u.perStreek.map((r, i) => (r.j >= 0 && r.j !== i && r.goed ? `streek ${i + 1} schreef je als ${rang(r.j)}` : null)).filter(Boolean);
    out.push({ soort: 'fout', tekst: `De volgorde klopt niet: ${verkeerd.join(', ') || 'de streken staan in een andere volgorde'}. Schrijf van boven naar beneden en van links naar rechts.` });
  }
  if (u.ok) {
    const bijna = u.perStreek.map((r, i) => (r.status === 'bijna' ? `streek ${i + 1} ${r.reden}` : null)).filter(Boolean);
    out.unshift({ soort: 'goed', tekst: u.netjes ? 'Alle streken kloppen, in de goede volgorde en richting.' : 'Goed: het aantal, de volgorde en de richting kloppen.' });
    if (bijna.length) out.push({ soort: 'tip', tekst: `Tip: ${bijna.join('; ')}.` });
  }
  return out;
}

// Korte samenvatting in één zin (voor plekken zonder ruimte voor een lijstje).
export function nakijkTekst(u) {
  if (!u || u.onbekend) return '';
  return (u.punten || []).map((p) => p.tekst).join(' ');
}

// Naast elkaar: wat jij schreef (in kleur, met jouw volgorde) en hoe het moet (animatie, opnieuw af te spelen).
export function vergelijking(teken, getekend, uitslag, { grootte = 132 } = {}) {
  const jij = svgEl('svg', { viewBox: `0 0 ${VAK} ${VAK}`, width: grootte, height: grootte, class: 'vg-svg', role: 'img', 'aria-label': 'Wat jij schreef' });
  rooster(jij);
  const laagInkt = svgEl('g', { class: 'tv-inkt' }), laagNr = svgEl('g');
  jij.append(laagInkt, laagNr);
  const dPad = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  for (const st of getekend || []) laagInkt.append(svgEl('path', { d: dPad(st) }));
  if (uitslag) kleurStreken(laagInkt, laagNr, getekend || [], uitslag);
  const voorbeeld = streekVolgorde(teken, { grootte });
  const speel = h('button', { type: 'button', class: 'knop klein stil vg-speel', onclick: () => voorbeeld.speel() }, '↻ Opnieuw afspelen');
  const lijst = uitslag?.punten?.length ? h('ul', { class: 'vg-punten' }, uitslag.punten.map((p) => h('li', { class: 'is-' + p.soort }, p.tekst))) : null;
  return h('div', { class: 'vergelijk' },
    h('div', { class: 'vg-paar' },
      h('figure', { class: 'vg-vak' }, getekend?.length ? jij : h('div', { class: 'vg-leeg', style: { width: grootte + 'px', height: grootte + 'px' } }, 'Niets geschreven'), h('figcaption', {}, 'Jij')),
      h('figure', { class: 'vg-vak' }, voorbeeld, h('figcaption', {}, 'Zo schrijf je het', speel))),
    getekend?.length ? h('p', { class: 'vg-legenda klein-tekst zacht' }, h('span', { class: 'vg-stip is-goed' }), 'goed ', h('span', { class: 'vg-stip is-bijna' }), 'bijna ', h('span', { class: 'vg-stip is-mis' }), 'nog niet goed') : null,
    lijst);
}

// Oefenlus: net zo vaak schrijven als je wilt, met het voorbeeld ernaast. Telt niet mee voor je herhalingen.
export function oefenLus(teken, { naam = teken } = {}) {
  if (document.querySelector('.oefenlus')) return;
  const vorigFocus = document.activeElement;
  let goedOpRij = 0;
  let metHulp = false;
  const voorbeeld = streekVolgorde(teken, { grootte: 120 });
  const teller = h('span', { class: 'tv-teller' });
  const reeks = h('p', { class: 'ol-reeks', 'aria-live': 'polite' }, 'Schrijf het teken. De volgorde telt mee.');
  const uitkomst = h('div', { class: 'ol-uitkomst', 'aria-live': 'polite' });
  let vak;
  const vakPlek = h('div', { class: 'ol-vakplek' });
  const nieuwVak = () => {
    vak = tekenVak({ teken, voorbeeld: metHulp, onWijzig: (k) => { teller.textContent = k ? `${k} ${k === 1 ? 'streek' : 'streken'}` : ''; } });
    vakPlek.replaceChildren(vak);
    uitkomst.replaceChildren();
    teller.textContent = '';
    controleer.hidden = false; nogEens.hidden = true;
  };
  const controleer = h('button', { type: 'button', class: 'knop hoofd', onclick: async () => {
    if (!vak.streken.length) { reeks.textContent = 'Schrijf eerst het teken.'; return; }
    await laadStreken(teken);
    const u = nakijken(teken, vak.streken);
    vak.toonNakijk(u);
    goedOpRij = u.ok ? goedOpRij + 1 : 0;
    reeks.textContent = u.ok ? (goedOpRij > 1 ? `Goed, ${goedOpRij} keer op rij!` : 'Goed!') : 'Nog niet goed. Kijk wat er anders moet en probeer het opnieuw.';
    reeks.className = 'ol-reeks ' + (u.ok ? 'is-goed' : 'is-fout');
    uitkomst.replaceChildren(vergelijking(teken, vak.streken, u, { grootte: 110 }));
    controleer.hidden = true; nogEens.hidden = false; nogEens.focus();
  } }, 'Controleer');
  const nogEens = h('button', { type: 'button', class: 'knop hoofd', hidden: true, onclick: () => { nieuwVak(); reeks.textContent = 'Nog een keer.'; reeks.className = 'ol-reeks'; } }, 'Nog een keer schrijven');
  const hulp = h('label', { class: 'ol-hulp' }, h('input', { type: 'checkbox', onchange: (e) => { metHulp = e.target.checked; nieuwVak(); } }), ' Voorbeeld licht in het vak (natekenen)');
  const sluit = () => { document.removeEventListener('keydown', toets, true); scherm.remove(); vorigFocus?.focus?.({ preventScroll: true }); };
  const kaart = h('div', { class: 'ol-kaart', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ol-titel' },
    h('div', { class: 'ol-kop' }, h('h2', { id: 'ol-titel' }, 'Oefen ', h('span', { lang: 'ja' }, teken), ' ', h('span', { class: 'zacht' }, naam)),
      h('button', { type: 'button', class: 'ol-sluit', 'aria-label': 'Sluiten', onclick: sluit }, '×')),
    h('div', { class: 'ol-raam' },
      h('div', { class: 'ol-voorbeeld' }, voorbeeld, h('button', { type: 'button', class: 'knop klein stil', onclick: () => voorbeeld.speel() }, '↻ Afspelen')),
      h('div', { class: 'ol-schrijf' }, vakPlek,
        h('div', { class: 'tv-acties' }, teller,
          h('button', { type: 'button', class: 'knop klein stil', onclick: () => vak.wisLaatste() }, 'Streek terug'),
          h('button', { type: 'button', class: 'knop klein stil', onclick: () => vak.wisAlles() }, 'Wis')))),
    hulp, reeks,
    h('div', { class: 'rij knoppen-midden' }, controleer, nogEens, h('button', { type: 'button', class: 'knop', onclick: sluit }, 'Klaar met oefenen')),
    uitkomst);
  const scherm = h('div', { class: 'oefenlus' }, kaart);
  function toets(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sluit(); }
    else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); e.stopPropagation(); (controleer.hidden ? nogEens : controleer).click(); }
    else e.stopPropagation();
  }
  document.addEventListener('keydown', toets, true);
  scherm.addEventListener('click', (e) => { if (e.target === scherm) sluit(); });
  document.body.append(scherm);
  nieuwVak();
  laadStreken(teken);
}
