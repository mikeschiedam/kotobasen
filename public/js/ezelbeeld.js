// Plaatjes bij de ezelsbruggetjes: het echte teken (streken uit KanjiVG) met eromheen een eenvoudige tekening
// van het beeld uit het ezelsbruggetje, zoals de vleugels van de mug bij か. Eigen tekeningen, vrij naar de beelden van Tofugu.
// Per teken: a = streken die in de accentkleur komen, s = tekening achter het teken, v = tekening ervoor. Vak: 109 x 109.
import { laadStreken, strekenVan } from './schrijven.js';

const golf = (y) => `<path class="eb-lijn eb-zacht" d="M6 ${y}q8-5 16 0t16 0t16 0t16 0t16 0t16 0"/>`;
const ster = (x, y, r = 5) => `<path class="eb-vlak" d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z"/>`;
const oog = (x, y, r = 2.2) => `<circle class="eb-stip" cx="${x}" cy="${y}" r="${r}"/>`;

const BEELD = {
  h: {
    // De verstopte A: lang, open aan de onderkant en in de accentkleur, zodat je hem echt ziet.
    a: { s: '<path class="eb-lijn eb-accentlijn eb-a" d="M22 106 54 4l32 102M35 68h38"/>' },
    i: { s: golf(100), v: oog(26, 38) + oog(79, 48) + '<path class="eb-lijn" d="M22 44q4 3 8 0M76 54q4 3 7 0"/>' },
    u: { a: [0], s: '<path class="eb-lijn eb-streep" d="M36 46v22q0 28 24 28t24-28V46"/>', v: '<path class="eb-vlak" d="M45 3h16v11H45z"/><path class="eb-lijn" d="M38 15h30"/>' },
    e: { a: [0], s: '<ellipse class="eb-vlak" cx="93" cy="92" rx="6" ry="8"/>', v: oog(60, 47) },
    o: { s: '<circle class="eb-lijn eb-streep" cx="33" cy="76" r="15"/><circle class="eb-lijn eb-streep" cx="84" cy="26" r="9"/>' },
    ka: { s: '<ellipse class="eb-vlak" cx="40" cy="12" rx="11" ry="5" transform="rotate(-25 40 12)"/><ellipse class="eb-vlak" cx="63" cy="10" rx="11" ry="5" transform="rotate(20 63 10)"/>', v: oog(52, 20, 2) },
    ki: { s: '<circle class="eb-lijn" cx="37" cy="9" r="6"/><path class="eb-lijn" d="M78 30h8v5"/>' },
    ku: { s: '<circle class="eb-lijn eb-streep" cx="66" cy="54" r="24"/>', v: oog(66, 42, 2.6) },
    ke: { s: '<circle class="eb-lijn" cx="92" cy="20" r="3"/><circle class="eb-lijn" cx="99" cy="31" r="2"/><circle class="eb-lijn" cx="86" cy="9" r="2"/>' + golf(102) },
    ko: { v: oog(38, 26, 2) + oog(31, 61, 2) + '<path class="eb-vlak" d="M78 52c-3-4-9-1-6 3l6 6 6-6c3-4-3-7-6-3z"/>' },
    sa: { s: '<path class="eb-vlak" d="M16 94h76q-6 14-38 14t-38-14z"/>' },
    shi: { s: '<ellipse class="eb-vlak" cx="84" cy="62" rx="11" ry="8"/><path class="eb-lijn" d="M79 70v8M89 70v8"/>', v: oog(97, 58, 3.6) },
    su: { v: '<circle class="eb-lijn" cx="91" cy="80" r="4"/><path class="eb-lijn eb-zacht" d="M72 72l10 4M70 82l11 1M74 92l9-4"/>' },
    se: { a: [1], v: '<path class="eb-vlak" d="M66 70q-5 7 0 10 5-3 0-10z"/>' },
    so: { s: '<path class="eb-vlak" d="M84 62h16l-2 34H86z"/><path class="eb-lijn" d="M80 46l12 22"/>' },
    ta: { s: '<path class="eb-vlak" d="M60 94a20 20 0 0 1 40 0z"/><circle class="eb-vlak" cx="96" cy="50" r="6"/>' },
    chi: { s: '<rect class="eb-lijn" x="80" y="6" width="22" height="15" rx="3"/><circle class="eb-lijn" cx="91" cy="13.5" r="4"/><path class="eb-lijn eb-zacht" d="M76 4l-4-3M98 26l4 3"/>' },
    tsu: { s: golf(100) + golf(92), v: '<circle class="eb-stip" cx="92" cy="44" r="1.6"/><circle class="eb-stip" cx="98" cy="38" r="1.3"/><circle class="eb-stip" cx="88" cy="36" r="1.2"/>' },
    te: { s: '<circle class="eb-lijn" cx="16" cy="28" r="6"/>' + ster(92, 78, 6) },
    to: { a: [0], v: '<path class="eb-lijn eb-zacht" d="M28 10l-6-4M30 20l-7 1M48 6l3-5"/>' },
    na: { a: [0, 1], s: '<path class="eb-vlak" d="M88 22l10-15 7 15z"/>' },
    ni: { a: [0], s: '<path class="eb-lijn eb-streep" d="M25 18q16-16 32 8"/>', v: '<ellipse class="eb-gat" cx="25" cy="22" rx="1.4" ry="3"/>' },
    nu: { s: '<path class="eb-vlak" d="M8 96h94q-8 14-47 14T8 96z"/><path class="eb-lijn eb-zacht" d="M90 12q-4 4 0 8t0 8M98 8q-4 4 0 8t0 8"/>' },
    ne: { v: '<path class="eb-vlak" d="M66 47l3-9 5 7zM78 45l5-8 2 9z"/>' + oog(71, 56, 1.8) + oog(81, 56, 1.8) },
    no: { s: '<path class="eb-slash" d="M24 28l70 70"/>' },
    ha: { a: [0, 1] },
    hi: { v: oog(42, 10) + oog(62, 10) + '<path class="eb-lijn" d="M42 100q14 6 28 0"/>' },
    fu: { s: '<ellipse class="eb-lijn eb-accentlijn" cx="56" cy="74" rx="40" ry="8" transform="rotate(-6 56 74)"/>' },
    he: { s: '<circle class="eb-vlak" cx="38" cy="22" r="5"/><circle class="eb-vlak" cx="46" cy="12" r="6"/><circle class="eb-vlak" cx="56" cy="6" r="4"/>' },
    ho: { a: [0], s: '<circle class="eb-vlak" cx="26" cy="9" r="4"/><circle class="eb-vlak" cx="34" cy="4" r="3"/>' },
    ma: { s: ster(86, 22, 7) + ster(18, 36, 5) + ster(94, 70, 4) },
    mi: { s: '<rect class="eb-vlak" x="80" y="6" width="14" height="19" rx="2" transform="rotate(-12 87 15)"/><rect class="eb-vlak" x="90" y="9" width="14" height="19" rx="2" transform="rotate(10 97 18)"/>' },
    mu: { s: '<path class="eb-lijn" d="M47 8q-8-6-14-2M58 8q8-6 14-2"/><path class="eb-lijn eb-zacht" d="M96 18q5 5 0 10M101 14q7 8 0 18"/>' },
    me: { v: '<path class="eb-lijn" d="M48 26l-3-8M58 23l0-9M68 25l3-8"/><path class="eb-vlak" d="M30 96q-4 6 0 9 4-3 0-9z"/>' },
    mo: { a: [1, 2], s: '<path class="eb-vlak" d="M84 74q8-8 16 0-8 8-16 0zM84 74l-6-5v10z"/>' },
    ya: { s: golf(100) },
    yu: { v: '<circle class="eb-stip" cx="62" cy="52" r="5"/>', s: '<circle class="eb-lijn" cx="94" cy="20" r="3"/><circle class="eb-lijn" cx="100" cy="10" r="2"/>' },
    yo: { s: '<circle class="eb-vlak" cx="31" cy="88" r="10"/>' },
    ra: { a: [0], v: oog(74, 67) },
    ri: { s: '<ellipse class="eb-vlak" cx="37" cy="22" rx="3.5" ry="7"/><ellipse class="eb-vlak" cx="73" cy="17" rx="3.5" ry="7"/><path class="eb-lijn eb-zacht" d="M8 50h12M6 60h16M10 70h10"/>' },
    ru: { v: '<path class="eb-lijn" d="M80 94V74l12 4-12 4"/>' },
    re: { s: '<ellipse class="eb-vlak" cx="90" cy="101" rx="11" ry="3"/>' },
    ro: { s: '<path class="eb-lijn" d="M94 34V16"/><rect class="eb-vlak" x="86" y="6" width="16" height="10" rx="2"/>' },
    wa: { s: '<ellipse class="eb-vlak" cx="70" cy="40" rx="9" ry="5" transform="rotate(-30 70 40)"/><ellipse class="eb-vlak" cx="86" cy="40" rx="9" ry="5" transform="rotate(30 86 40)"/>' },
    wo: { s: '<path class="eb-vlak" d="M92 28q8-12 15-3-8-2-15 3z"/><path class="eb-lijn eb-zacht" d="M80 32h7M82 38h6"/>' },
    n: { s: '<path class="eb-lijn eb-streep" d="M34 98V58q0-16 16-16t16 16v40"/>' },
  },
  k: {
    a: { s: '<path class="eb-lijn eb-streep" d="M22 96 50 12l28 84M34 62h32"/>' },
    i: { v: oog(60, 26) + '<path class="eb-vlak" d="M50 22l-8 3 8 3z"/>' },
    e: { s: '<path class="eb-lijn eb-zacht" d="M54 30v56"/>' },
    o: { v: '<circle class="eb-lijn" cx="76" cy="40" r="5"/>' + '<path class="eb-lijn eb-zacht" d="M88 34q5 6 0 12M94 30q8 10 0 20"/>' },
    ku: { s: '<path class="eb-vlak" d="M30 22q-2-16 16-14 4-8 14-2 14-4 14 12z"/>' },
    ko: { s: '<path class="eb-lijn eb-streep" d="M80 20h-8v8M80 84h-8v-8"/>' },
    sa: { s: '<path class="eb-vlak" d="M70 40q12-8 24 0-12 8-24 0zM70 40l-6-5v10z"/>' },
    shi: { v: '<path class="eb-lijn eb-zacht" d="M78 18q8 4 0 10"/>' },
    su: { s: '<path class="eb-vlak" d="M80 10l-6 12h12z"/>' },
    so: { s: '<path class="eb-lijn eb-streep" d="M60 4q20 10 6 26"/>' },
    ta: { s: '<path class="eb-lijn eb-zacht" d="M30 96q10-6 4-16t6-16"/>' },
    chi: { s: ster(18, 18, 5) + ster(94, 24, 5) },
    tsu: { s: '<path class="eb-lijn eb-streep" d="M30 4q20 10 6 26M50 0q20 10 6 26"/>' },
    te: { s: '<path class="eb-lijn eb-zacht" d="M8 40q40-12 92 0"/>' },
    na: { s: golf(96) + golf(104), v: oog(42, 52) },
    nu: { s: '<path class="eb-vlak" d="M14 94h80q-6 12-40 12t-40-12z"/>' },
    ne: { s: '<rect class="eb-vlak" x="70" y="86" width="26" height="6" rx="2"/><path class="eb-lijn" d="M74 92v10M92 92v10"/>' },
    no: { v: oog(70, 30) },
    ha: { s: '<path class="eb-vlak" d="M20 70L54 34l36 36z"/>' },
    hi: { v: oog(30, 28) + oog(44, 28) },
    fu: { s: '<path class="eb-lijn" d="M86 20v84"/>' },
    ho: { s: '<path class="eb-lijn eb-zacht" d="M54 2v6M30 10l4 5M78 10l-4 5M14 34h6M88 34h6"/>' },
    ma: { s: '<path class="eb-lijn eb-zacht" d="M14 96h80M20 96v-4M34 96v-6M48 96v-4M62 96v-6M76 96v-4M90 96v-6"/>' },
    mi: { s: '<path class="eb-vlak" d="M86 30l12 4-12 4zM88 56l12 4-12 4zM84 84l12 4-12 4z"/>' },
    mu: { v: oog(42, 30, 2) + oog(62, 30, 2) },
    me: { s: '<ellipse class="eb-lijn eb-streep" cx="52" cy="56" rx="26" ry="16"/>' },
    yu: { s: '<circle class="eb-lijn" cx="24" cy="30" r="8"/>' },
    yo: { v: '<circle class="eb-stip" cx="88" cy="12" r="5"/>' },
    ra: { s: '<rect class="eb-vlak" x="30" y="12" width="40" height="8" rx="4"/>' },
    ru: { s: '<path class="eb-lijn eb-streep" d="M14 104q20-4 30-20M60 104q30-4 40-24"/>' },
    re: { s: '<path class="eb-lijn eb-zacht" d="M56 20q-10 30 6 60M70 24q-6 24 8 50"/>' },
    ro: { s: '<path class="eb-lijn eb-streep" d="M30 30h52v54H30z"/>' },
    wa: { v: '<circle class="eb-stip" cx="62" cy="100" r="3.5"/>' },
    wo: { s: '<path class="eb-vlak" d="M86 60q14 2 12 18-6-10-12-12z"/>' },
    n: { v: oog(32, 34, 3) },
  },
};

// Katakana die (bijna) gelijk zijn aan hun hiragana: toon die hiragana klein in de hoek.
const LIJKT_OP = { 'k:u': 'う', 'k:ka': 'か', 'k:ki': 'き', 'k:se': 'せ', 'k:he': 'へ', 'k:mo': 'も', 'k:ya': 'や', 'k:ri': 'り' };

export function heeftBeeld(it) {
  if (it.type !== 'kana' || it.extra) return false;
  return Boolean(BEELD[it.script]?.[it.romaji] || LIJKT_OP[it.id]);
}

// Bouwt de SVG; de streken komen er (na het laden van de streekdata) vanzelf in.
export function ezelBeeldEl(it, { grootte = 132 } = {}) {
  if (!heeftBeeld(it)) return null;
  const b = BEELD[it.script]?.[it.romaji] || {};
  const wrap = document.createElement('div');
  wrap.className = 'ezel-beeld';
  wrap.setAttribute('aria-hidden', 'true');
  const hoek = LIJKT_OP[it.id] ? `<text class="eb-hoek" x="104" y="104" text-anchor="end" lang="ja">${LIJKT_OP[it.id]}</text>` : '';
  const teken = (paden) => (paden || []).map((d, i) => `<path class="eb-teken${(b.a || []).includes(i) ? ' is-accent' : ''}" d="${d}"/>`).join('');
  const zet = () => { wrap.innerHTML = `<svg viewBox="0 0 109 109" width="${grootte}" height="${grootte}" focusable="false">${b.s || ''}${teken(strekenVan(it.kana))}${b.v || ''}${hoek}</svg>`; };
  laadStreken().then(zet);
  return wrap;
}
