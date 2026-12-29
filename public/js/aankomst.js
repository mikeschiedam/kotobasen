// Aankomst op een nieuw station: een treintje rijdt het perron op, het stationsbord zwaait naar beneden,
// de deuren gaan open en er dwarrelen kersenbloesemblaadjes. Ook gebruikt voor een foutloze rit.
import { h } from './ui.js';
import { sfx } from './audio.js';

const INKT = '#23204a';
const KLEUR = { hira: '#12a865', kata: '#ff8a1f', woord: '#3a7bff', kanji: '#d9a400', gram: '#f0457f' };

// Kersenbloesem die over het scherm dwarrelt (3D: elk blaadje draait om zijn eigen as).
export function blaadjes(doel, n = 28, { kleuren = ['#ffb3cf', '#ffd0e0', '#ff8fb8', '#ffffff'] } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const laag = h('div', { class: 'blaadjes', 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) {
    const kl = kleuren[i % kleuren.length];
    const b = h('span', { class: 'blaadje', style: {
      left: Math.random() * 100 + '%', '--duur': 4 + Math.random() * 4 + 's', '--wacht': Math.random() * 2.5 + 's',
      '--zwaai': (Math.random() * 120 - 60).toFixed(0) + 'px', '--maat': (10 + Math.random() * 12).toFixed(0) + 'px',
    } }, h('i', { style: { background: kl, '--draai': (Math.random() * 2 + 1.2).toFixed(2) + 's' } }));
    laag.append(b);
  }
  doel.append(laag);
  setTimeout(() => laag.remove(), 11000);
}

function treinSVG(kleur) {
  // Zijaanzicht: zilveren wagons met een streep in de lijnkleur, de neus links (hij komt van rechts).
  const wagon = (x, kop) => {
    const deuren = [70, 190].map((dx) => `<g transform="translate(${x + dx} 30)"><rect x="2" y="2" width="30" height="82" fill="#2b2766"/><rect x="6" y="50" width="22" height="34" fill="#4b4872"/><g class="deur-l"><rect x="0" y="0" width="17" height="86" fill="#dfe2f0" stroke="${INKT}" stroke-width="3"/><rect x="4" y="10" width="9" height="30" rx="2" fill="#3b3784"/></g><g class="deur-r"><rect x="17" y="0" width="17" height="86" fill="#dfe2f0" stroke="${INKT}" stroke-width="3"/><rect x="21" y="10" width="9" height="30" rx="2" fill="#3b3784"/></g></g>`).join('');
    const ramen = [18, 116, 236].map((dx) => `<rect x="${x + dx}" y="40" width="${dx === 116 ? 64 : 22}" height="30" rx="4" fill="#3b3784" stroke="${INKT}" stroke-width="3"/><path d="M${x + dx + 5} 66l12-22" stroke="#fff" stroke-width="3" opacity=".5"/>`).join('');
    const neus = kop ? `<path d="M${x} 22 C${x - 34} 26 ${x - 42} 70 ${x - 36} 118 H${x} Z" fill="#f3f4fa" stroke="${INKT}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 2} 34 C${x - 24} 38 ${x - 30} 56 ${x - 30} 72 H${x - 2}Z" fill="#3b3784" stroke="${INKT}" stroke-width="3"/><circle cx="${x - 24}" cy="98" r="6" fill="#ffd43b" stroke="${INKT}" stroke-width="3"/><rect x="${x - 40}" y="84" width="40" height="10" fill="${kleur}"/>` : '';
    return `${neus}<rect x="${x}" y="18" width="290" height="104" rx="10" fill="#f3f4fa" stroke="${INKT}" stroke-width="4"/>
      <rect x="${x}" y="82" width="290" height="14" fill="${kleur}"/><rect x="${x}" y="98" width="290" height="4" fill="${kleur}" opacity=".6"/>
      ${ramen}${deuren}
      <g transform="translate(${x + 50} 126)"><rect x="-26" y="-6" width="52" height="10" rx="4" fill="${INKT}"/><g class="wiel"><circle r="13" fill="#4b4872" stroke="${INKT}" stroke-width="3"/><path d="M-9 0H9M0 -9V9" stroke="#cfcce6" stroke-width="3"/></g></g>
      <g transform="translate(${x + 240} 126)"><rect x="-26" y="-6" width="52" height="10" rx="4" fill="${INKT}"/><g class="wiel"><circle r="13" fill="#4b4872" stroke="${INKT}" stroke-width="3"/><path d="M-9 0H9M0 -9V9" stroke="#cfcce6" stroke-width="3"/></g></g>`;
  };
  return `<svg viewBox="-50 0 950 145" class="ak-trein-svg" aria-hidden="true">
    <path d="M170 18 l14-14 h40 l14 14" fill="none" stroke="${INKT}" stroke-width="4"/>
    ${wagon(0, true)}${wagon(300, false)}${wagon(600, false)}
  </svg>`;
}

// Laat de aankomst zien. Geeft een Promise die klaar is als je verder klikt.
export function toonAankomst({ lijn, sts, idx, soort = 'bereikt' }) {
  return new Promise((klaar) => {
    const kl = KLEUR[lijn.id] || '#12a865';
    const st = sts[idx];
    const vorige = sts[idx - 1], volgende = sts[idx + 1];
    const nog = sts.length - 1 - idx;
    const code = lijn.code + String(idx + 1);
    const titel = soort === 'eind' ? 'Eindstation!' : soort === 'stevig' ? 'Station stevig!' : 'Station bereikt!';
    const tekst = soort === 'eind' ? `Laatste stationstoets gehaald met 100%. Je hebt de hele ${lijn.naam} gereden.${lijn.id === 'hira' ? ' Hoofdstuk 2 begint: je eerste woorden.' : lijn.id === 'kata' ? ' Hoofdstuk 4 begint: zinnen maken.' : ''}`
      : soort === 'stevig' ? `Alles van ${st.naam} zit nu stevig in je geheugen. Het station krijgt een gouden ster op de kaart.`
        : `Stationstoets van ${st.naam} gehaald met 100%.${volgende ? ` ${volgende.naam} is nu open.` : ''} Nog ${nog} ${nog === 1 ? 'station' : 'stations'} tot het eindpunt.`;

    const verder = h('button', { type: 'button', class: 'knop hoofd' }, 'Verder rijden', h('span', { class: 'toets' }, 'Enter'));
    const scherm = h('div', { class: 'aankomst' + (soort === 'eind' ? ' is-eind' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ak-titel', style: { '--kl': kl } },
      h('div', { class: 'ak-scene', 'aria-hidden': 'true' },
        h('div', { class: 'ak-lucht' }, h('div', { class: 'ak-zon' }), h('div', { class: 'ak-stad' }), h('div', { class: 'ak-wolk w1' }), h('div', { class: 'ak-wolk w2' })),
        h('div', { class: 'ak-dak' }),
        h('div', { class: 'ak-bord-ophang' },
          h('div', { class: 'ak-bord' },
            h('div', { class: 'ak-bord-naam', lang: 'ja' }, st.naam),
            h('div', { class: 'ak-bord-code' }, `${code}, ${lijn.naam}`),
            h('div', { class: 'ak-bord-band' }, h('span', {}, vorige ? '← ' + vorige.naam : ''), h('span', {}, volgende ? volgende.naam + ' →' : '終点')))),
        h('div', { class: 'ak-spoor' }),
        h('div', { class: 'ak-trein', html: treinSVG(kl) }),
        h('div', { class: 'ak-perron' }),
        h('div', { class: 'ak-paal p1' }), h('div', { class: 'ak-paal p2' })),
      h('div', { class: 'ak-kaart' },
        h('div', { class: 'ak-code' }, code),
        h('h2', { id: 'ak-titel' }, titel),
        h('p', {}, tekst),
        verder));
    document.body.append(scherm);
    document.body.classList.add('kaart-open');
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = [];
    if (!rustig) {
      timers.push(setTimeout(() => sfx.rem(), 500));
      timers.push(setTimeout(() => { sfx.aankomst(); blaadjes(scherm, soort === 'eind' ? 60 : 30); }, 2100));
    } else { sfx.aankomst(); }
    timers.push(setTimeout(() => verder.focus({ preventScroll: true }), rustig ? 50 : 2300));

    const sluit = () => {
      document.removeEventListener('keydown', toets, true);
      timers.forEach(clearTimeout);
      sfx.tap();
      scherm.classList.add('weg');
      setTimeout(() => { scherm.remove(); document.body.classList.remove('kaart-open'); klaar(); }, rustig ? 0 : 280);
    };
    const t0 = performance.now();
    const toets = (e) => {
      if (['Enter', 'Escape', ' '].includes(e.key)) {
        e.preventDefault(); e.stopPropagation();
        // Even wachten, zodat een snelle Enter van de vorige vraag het feestje niet meteen wegklikt.
        if (!e.repeat && (e.key === 'Escape' || performance.now() - t0 > 1200 || rustig)) sluit();
      }
      else if (e.key === 'Tab') { e.preventDefault(); verder.focus(); }
    };
    document.addEventListener('keydown', toets, true);
    verder.addEventListener('click', sluit);
  });
}
