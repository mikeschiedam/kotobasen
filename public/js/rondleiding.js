// Rondleiding: één keer bij de start, zodat de schermen zelf geen uitlegtekst nodig hebben.
// Later terug te zien via Instellingen.
import { get, update } from './store.js';
import { h } from './ui.js';
import { sfx } from './audio.js';

export const TOUR_VERSIE = 1;
export const rondleidingNodig = (s = get()) => s.profile.onboarded && (s.tour || 0) < TOUR_VERSIE && !document.querySelector('.rondleiding');

const DIA = [
  {
    titel: 'Elke dag één rit',
    tekst: 'Op Vandaag staat je rit klaar: wat je moet herhalen en een beetje nieuwe stof. Vijf tot tien minuten per dag is genoeg.',
    beeld: `<svg viewBox="0 0 220 120"><rect x="10" y="10" width="200" height="100" rx="14" fill="#2b2766" stroke="#15123a" stroke-width="4"/>
      <text x="26" y="40" font-family="var(--f-fun)" font-size="15" fill="#fff">Rit van vandaag</text>
      <g font-size="12" font-weight="700"><text x="26" y="66" fill="#bdb9e6">Herhalen</text><text x="190" y="66" text-anchor="end" fill="#ffd43b" font-family="var(--f-led)" font-size="17">12</text>
      <text x="26" y="92" fill="#bdb9e6">Nieuw</text><text x="190" y="92" text-anchor="end" fill="#ffd43b" font-family="var(--f-led)" font-size="17">5</text></g>
      <path d="M26 74h164M26 100h164" stroke="#3d3880" stroke-width="2" stroke-dasharray="4 4"/></svg>`,
  },
  {
    titel: 'Lijnen zijn je leerpad',
    tekst: 'Hiragana, katakana, woorden en grammatica zijn elk een lijn. Je rijdt station voor station; de app kiest zelf wat er vandaag bij komt.',
    beeld: `<svg viewBox="0 0 220 120">${[['var(--lijn-hira)', 22], ['var(--lijn-kata)', 48], ['var(--lijn-woord)', 74], ['var(--lijn-gram)', 100]].map(([c, y], i) =>
      `<path d="M20 ${y}h180" stroke="${c}" stroke-width="9" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map((j) => `<circle cx="${32 + j * 39}" cy="${y}" r="7" fill="${j <= 3 - i ? c : '#fff'}" stroke="#23204a" stroke-width="3"/>`).join('')}`).join('')}</svg>`,
  },
  {
    titel: 'Pas verder bij 100%',
    tekst: 'Je oefent alles elke kant op: zien en kiezen, horen en kiezen, zelf typen. Daarna volgt een stationstoets. Alles goed? Dan gaat het volgende station open.',
    beeld: `<svg viewBox="0 0 220 120"><rect x="40" y="16" width="140" height="62" rx="10" fill="#fff" stroke="#23204a" stroke-width="4"/>
      <text x="110" y="54" text-anchor="middle" font-family="var(--f-jp)" font-size="26" fill="#23204a">か-rij</text>
      <rect x="40" y="66" width="140" height="12" fill="var(--lijn-hira)" stroke="#23204a" stroke-width="4"/>
      <rect x="70" y="88" width="80" height="26" rx="13" fill="#ffd43b" stroke="#23204a" stroke-width="3"/>
      <text x="110" y="106" text-anchor="middle" font-family="var(--f-fun)" font-size="15" fill="#23204a">100%</text></svg>`,
  },
  {
    titel: 'Herhalen op het goede moment',
    tekst: 'Eén keer stampen blijft niet hangen. Wat je leert komt terug vlak voordat je het vergeet: na een dag, dan na een paar dagen, dan na weken. Elke keer blijft het langer zitten.',
    beeld: `<svg viewBox="0 0 220 120"><path d="M14 70h192" stroke="#23204a" stroke-width="5" stroke-linecap="round"/>
      ${[14, 30, 56, 98, 170].map((x, i) => `<circle cx="${x + 10}" cy="70" r="${7 + i}" fill="var(--lijn-woord)" stroke="#23204a" stroke-width="3"/>`).join('')}
      <g font-size="11" font-weight="700" fill="#6b6894" text-anchor="middle"><text x="40" y="104">1 dag</text><text x="66" y="40">3</text><text x="108" y="104">1 week</text><text x="180" y="40">1 maand</text></g></svg>`,
  },
  {
    titel: 'Fouten horen erbij',
    tekst: 'Fout? Dan komt het in dezelfde rit nog eens terug. Was het een tikfout, kies dan "Toch goed rekenen". Moeite doen om iets op te halen is juist wat het geheugen sterker maakt.',
    beeld: `<svg viewBox="0 0 220 120"><g transform="rotate(-10 70 60)"><circle cx="70" cy="60" r="34" fill="#fff" stroke="#e5484d" stroke-width="6"/><text x="70" y="72" text-anchor="middle" font-family="var(--f-jp)" font-size="32" font-weight="700" fill="#e5484d">誤</text></g>
      <path d="M112 60h22m-8-8 8 8-8 8" fill="none" stroke="#23204a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="rotate(-10 170 60)"><circle cx="170" cy="60" r="34" fill="#fff" stroke="#12a865" stroke-width="6"/><text x="170" y="72" text-anchor="middle" font-family="var(--f-jp)" font-size="32" font-weight="700" fill="#12a865">正</text></g></svg>`,
  },
  {
    titel: 'Zie je voortgang',
    tekst: 'Onder Voortgang staan grafieken: hoeveel woorden en tekens je kent, je tijd en je antwoorden per dag, en waar je vaak struikelt.',
    beeld: `<svg viewBox="0 0 220 120"><path d="M20 104h184" stroke="#23204a" stroke-width="4" stroke-linecap="round"/>
      ${[22, 34, 30, 48, 58, 54, 74].map((v, i) => `<rect x="${28 + i * 25}" y="${100 - v}" width="16" height="${v}" rx="4" fill="${i === 6 ? 'var(--lijn-hira)' : 'var(--lijn-kata)'}" stroke="#23204a" stroke-width="3"/>`).join('')}</svg>`,
  },
];

export function toonRondleiding() {
  if (document.querySelector('.rondleiding')) return;
  let i = 0;
  const vorigFocus = document.activeElement;
  const beeld = h('div', { class: 'rl-beeld', 'aria-hidden': 'true' });
  const titel = h('h2', { id: 'rl-titel' });
  const tekst = h('p', {});
  const stops = h('div', { class: 'rl-lijn', 'aria-hidden': 'true' }, DIA.map(() => h('span')));
  const terug = h('button', { type: 'button', class: 'knop stil' }, 'Vorige');
  const verder = h('button', { type: 'button', class: 'knop hoofd' });
  const sla = h('button', { type: 'button', class: 'rl-sluit', 'aria-label': 'Rondleiding overslaan' }, 'Overslaan');
  const kaart = h('div', { class: 'rl-kaart', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rl-titel' },
    sla, beeld, stops, titel, tekst, h('div', { class: 'rl-knoppen' }, terug, verder));
  const scherm = h('div', { class: 'rondleiding' }, kaart);

  const toon = () => {
    const d = DIA[i];
    beeld.innerHTML = d.beeld;
    titel.textContent = d.titel;
    tekst.textContent = d.tekst;
    [...stops.children].forEach((el, j) => { el.className = j < i ? 'gereden' : j === i ? 'hier' : ''; });
    terug.style.visibility = i ? 'visible' : 'hidden';
    verder.textContent = i === DIA.length - 1 ? 'Instappen' : 'Volgende';
    kaart.classList.remove('wissel'); void kaart.offsetWidth; kaart.classList.add('wissel');
  };
  const klaar = () => {
    update((s) => { s.tour = TOUR_VERSIE; }, { silent: true });
    document.removeEventListener('keydown', toets, true);
    scherm.remove();
    vorigFocus?.focus?.({ preventScroll: true });
  };
  const volgende = () => { sfx.tap(); if (i < DIA.length - 1) { i++; toon(); } else klaar(); };
  const vorige = () => { if (i > 0) { sfx.tap(); i--; toon(); } };
  function toets(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); klaar(); }
    else if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); volgende(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); vorige(); }
  }
  verder.addEventListener('click', volgende);
  terug.addEventListener('click', vorige);
  sla.addEventListener('click', klaar);
  scherm.addEventListener('click', (e) => { if (e.target === scherm) klaar(); });
  // Vegen op de telefoon
  let x0 = null;
  kaart.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  kaart.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (dx < -50) volgende(); else if (dx > 50) vorige(); x0 = null; });
  document.addEventListener('keydown', toets, true);
  document.body.append(scherm);
  toon();
  verder.focus({ preventScroll: true });
}
