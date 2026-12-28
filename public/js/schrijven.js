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
  await laadStreken();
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

// Een masker uit dikke streken: daarmee laat je (een deel van) het lettertype-teken zien, streek voor streek.
function streekMasker(svg, paden, { dik = GLYF_DIK + 6 } = {}) {
  const id = 'sv-m' + (++maskerNr);
  const masker = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: VAK, height: VAK });
  const lijnen = paden.map((d) => svgEl('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': dik, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  masker.append(...lijnen);
  let defs = svg.querySelector('defs');
  if (!defs) { defs = svgEl('defs'); svg.prepend(defs); }
  defs.append(masker);
  return { id, lijnen, masker };
}

// ---------- Streekvolgorde als animatie ----------
// Elke streek wordt na elkaar getekend, met een nummer bij het begin. Opnieuw afspelen kan met .speel().
export function streekVolgorde(teken, { grootte = 160, nummers = true, klein = false } = {}) {
  const wrap = h('div', { class: 'streekvolgorde' + (klein ? ' is-klein' : ''), role: 'img', 'aria-label': `Streekvolgorde van ${teken}` });
  const svg = svgEl('svg', { viewBox: `0 0 ${VAK} ${VAK}`, width: grootte, height: grootte, focusable: 'false' });
  rooster(svg);
  wrap.append(svg);
  let timers = [];
  // Het lettertype-teken staat er heel licht; daarna verschijnt het streek voor streek in het zwart.
  const teken_ = (maat) => {
    timers.forEach(clearTimeout); timers = [];
    [...svg.querySelectorAll('.sv-glyf, .sv-glyf-licht, .sv-nr, defs')].forEach((x) => x.remove());
    const paden = strekenVan(teken);
    if (!paden) { svg.append(glyfEl(teken, maat)); return; }
    const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
    svg.append(glyfEl(teken, maat, 'sv-glyf-licht'));
    const { id, lijnen } = streekMasker(svg, paden);
    const zwart = glyfEl(teken, maat);
    zwart.setAttribute('mask', `url(#${id})`);
    svg.append(zwart);
    lijnen.forEach((p, i) => {
      const len = p.getTotalLength() + GLYF_DIK;
      p.style.strokeDasharray = `${len} ${len}`;
      p.style.strokeDashoffset = stil ? 0 : len;
      if (nummers) {
        const start = p.getPointAtLength(0);
        const nr = svgEl('text', { x: start.x - 7, y: start.y - 3, class: 'sv-nr' });
        nr.textContent = String(i + 1);
        nr.style.opacity = stil ? 1 : 0;
        svg.append(nr);
        if (!stil) timers.push(setTimeout(() => { nr.style.opacity = 1; }, i * 650 + 100));
      }
      if (!stil) timers.push(setTimeout(() => { p.style.transition = 'stroke-dashoffset .55s ease-in-out'; p.style.strokeDashoffset = 0; }, i * 650 + 120));
    });
    // Aan het eind het hele teken, zonder masker: dan is het precies het teken dat je ook groot ziet.
    timers.push(setTimeout(() => zwart.removeAttribute('mask'), stil ? 0 : paden.length * 650 + 700));
  };
  wrap.speel = () => glyfMaat(teken).then(teken_);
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
  if (voorbeeld) glyfMaat(teken).then((maat) => laagVoorbeeld.append(glyfEl(teken, maat, 'sv-glyf-voorbeeld')));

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
  if (Math.max(n, m) > 7) { // gulzig, voor de zekerheid; kana hebben er nooit zo veel
    const bezet = new Set();
    return kosten.map((rij) => { let best = -1; rij.forEach((c, j) => { if (!bezet.has(j) && (best < 0 || c < rij[best])) best = j; }); if (best >= 0) bezet.add(best); return best; });
  }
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
    await laadStreken();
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
  laadStreken();
}
