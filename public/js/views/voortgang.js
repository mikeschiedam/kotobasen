// Voortgang: cijfers en grafieken over wat je geleerd hebt en hoeveel je oefent.
import { get, today } from '../store.js';
import { LINES, stations, isBehaald, isIntroduced, knownWordsCount, troubleItems, streak, KANA_BY_ID, VOCAB_BY_ID } from '../engine.js';
import { h, code } from '../ui.js';
import { tip } from '../tips.js';

let bereik = 30; // dagen in de grafieken

export function renderVoortgang(root) {
  const s = get();
  const kanaIds = Object.keys(KANA_BY_ID);
  const kanaGeleerd = kanaIds.filter((id) => isIntroduced(id, s)).length;
  const woorden = knownWordsCount(s);
  const dagen = Object.values(s.daily);
  const msTotaal = dagen.reduce((n, d) => n + (d.ms || 0), 0);
  const antwoorden = dagen.reduce((n, d) => n + (d.reviews || 0), 0);
  const goed = dagen.reduce((n, d) => n + (d.correct || 0), 0);
  const geredenDagen = dagen.filter((d) => d.reviews > 0).length;

  root.append(h('h1', { class: 'pagina-kop' }, 'Voortgang'));
  { const t = tip('voortgang'); if (t) root.append(t); }

  root.append(h('section', { class: 'kpi-rij', 'aria-label': 'Totalen' },
    kpi(String(woorden), 'woorden geleerd', `van ${Object.keys(VOCAB_BY_ID).length}`, 'var(--lijn-woord)'),
    kpi(String(kanaGeleerd), 'tekens geleerd', `van ${kanaIds.length} kana`, 'var(--lijn-hira)'),
    kpi(duur(msTotaal), 'tijd geoefend', `${geredenDagen} ${geredenDagen === 1 ? 'dag' : 'dagen'}, ${streak(s)} op rij`, 'var(--lijn-kata)'),
    kpi(String(antwoorden), 'antwoorden', antwoorden ? `${Math.round((goed / antwoorden) * 100)}% goed` : 'nog geen', 'var(--lijn-gram)')));

  // Periode kiezen: één rij boven alle grafieken.
  const keuze = h('div', { class: 'periode', role: 'group', 'aria-label': 'Periode' },
    [[7, '7 dagen'], [30, '30 dagen'], [90, '90 dagen']].map(([n, label]) =>
      h('button', { type: 'button', class: 'periode-knop', 'aria-pressed': String(n === bereik), onclick: () => { bereik = n; root.innerHTML = ''; renderVoortgang(root); } }, label)));
  root.append(keuze);

  const reeks = dagenTerug(bereik).map((d) => ({ d, ...(s.daily[d] || {}) }));
  const tot = totaalPerDag(s, reeks);
  root.append(h('div', { class: 'grafieken' },
    grafiek('Totaal geleerd', 'kana, woorden en grammatica samen', tot.map((x) => ({ d: x.d, v: x.totaal })), 'var(--lijn-woord)', { lijn: true, eenheid: 'geleerd' }),
    grafiek('Nieuw per dag', 'nieuwe kana, woorden en grammatica', reeks.map((x) => ({ d: x.d, v: x.nieuw || 0 })), 'var(--lijn-hira)', { eenheid: 'nieuw' }),
    grafiek('Antwoorden per dag', 'herhalingen en nieuwe vragen', reeks.map((x) => ({ d: x.d, v: x.reviews || 0, extra: x.reviews ? `${Math.round(((x.correct || 0) / x.reviews) * 100)}% goed` : '' })), 'var(--lijn-kata)', { eenheid: 'antwoorden' }),
    grafiek('Tijd per dag', 'minuten aan het oefenen', reeks.map((x) => ({ d: x.d, v: Math.round((x.ms || 0) / 60000) })), 'var(--lijn-gram)', { eenheid: 'min' })));

  // Per lijn: hoeveel stations behaald.
  root.append(h('section', { class: 'bord' },
    h('h2', {}, 'Lijnen'),
    h('ul', { class: 'lijn-stand' }, LINES.map((l) => {
      const sts = stations(l.id);
      const b = sts.filter((x) => isBehaald(x.id, s)).length;
      const items = sts.flatMap((x) => x.ids);
      const gezien = items.filter((id) => isIntroduced(id, s)).length;
      return h('li', {}, h('a', { href: '#/lijnen/' + l.id, style: { '--lijn': l.kleur } },
        code(l.code, b, l.kleur),
        h('span', { class: 'ls-naam' }, l.naam.replace('-lijn', '')),
        h('span', { class: 'ls-balk', 'aria-hidden': 'true' }, h('span', { style: { width: (b / sts.length) * 100 + '%' } })),
        h('span', { class: 'ls-getal' }, `${b} van ${sts.length} stations`),
        h('span', { class: 'ls-sub' }, `${gezien} van ${items.length} ${l.id === 'gram' ? 'lessen' : l.id === 'woord' ? 'woorden' : 'tekens'} gezien`)));
    }))));

  const lastig = troubleItems(s).length;
  root.append(h('a', { class: 'bord lastig-link', href: '#/lastig' },
    h('strong', {}, lastig ? `${lastig} lastige ${lastig === 1 ? 'punt' : 'punten'}` : 'Lastige punten'),
    h('span', {}, lastig ? 'Waar je vaak struikelt. Oefen gericht.' : 'Nog niets: alles gaat goed.')));
}

function kpi(waarde, label, sub, kleur) {
  return h('div', { class: 'kpi', style: { '--lijn': kleur } }, h('b', {}, waarde), h('span', { class: 'kpi-label' }, label), h('span', { class: 'kpi-sub' }, sub));
}

// Totaal geleerd per dag: terugrekenen vanaf wat je nu kent met de "nieuw"-telling per dag.
function totaalPerDag(s, reeks) {
  let nu = Object.values(s.cards).filter((c) => c.reps > 0).length;
  const out = [];
  for (let i = reeks.length - 1; i >= 0; i--) { out.unshift({ d: reeks[i].d, totaal: Math.max(0, nu) }); nu -= reeks[i].nieuw || 0; }
  return out;
}

const MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const datumKort = (d) => { const x = new Date(d + 'T12:00'); return `${x.getDate()} ${MAAND[x.getMonth()]}`; };

// Eén grafiek: staafjes per dag (of een lijn voor een totaal), met tooltip bij aanwijzen en een tabel als alternatief.
function grafiek(titel, sub, data, kleur, { lijn = false, eenheid = '' } = {}) {
  const smal = matchMedia('(max-width: 720px)').matches;
  const W = smal ? 360 : 600, H = smal ? 170 : 200, L = 30, R = 8, T = 14, B = 24;
  const max = Math.max(1, ...data.map((x) => x.v));
  const stap = niceStap(max);
  const top = Math.ceil(max / stap) * stap;
  const y = (v) => T + (H - T - B) * (1 - v / top);
  const bw = (W - L - R) / data.length;
  const x = (i) => L + bw * i + bw / 2;
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titel}">`;
  for (let v = 0; v <= top; v += stap) svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gr-raster"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="gr-as">${v}</text>`;
  if (lijn) {
    const pts = data.map((p, i) => `${x(i)},${y(p.v)}`).join(' ');
    svg += `<polygon points="${x(0)},${y(0)} ${pts} ${x(data.length - 1)},${y(0)}" fill="${kleur}" opacity=".15"/>`;
    svg += `<polyline points="${pts}" fill="none" stroke="${kleur}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  } else {
    const breed = Math.max(2, Math.min(28, bw - 2));
    data.forEach((p, i) => {
      if (!p.v) return;
      const hgt = y(0) - y(p.v);
      const r = Math.min(4, breed / 2, hgt);
      const x0 = x(i) - breed / 2, y0 = y(p.v);
      svg += `<path d="M${x0} ${y(0)}V${y0 + r}q0 -${r} ${r} -${r}h${breed - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z" fill="${kleur}"/>`;
    });
  }
  svg += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" class="gr-basis"/>`;
  // Datumlabels: begin, midden, eind
  [0, Math.floor((data.length - 1) / 2), data.length - 1].forEach((i, k) => {
    svg += `<text x="${x(i)}" y="${H - 6}" text-anchor="${k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}" class="gr-as">${data[i].d === today() ? 'vandaag' : datumKort(data[i].d)}</text>`;
  });
  svg += `<line class="gr-wijs" x1="0" x2="0" y1="${T}" y2="${y(0)}" style="display:none"/>`;
  // Onzichtbare raakvlakken, breder dan het staafje
  data.forEach((p, i) => { svg += `<rect class="gr-raak" data-i="${i}" x="${L + bw * i}" y="${T}" width="${bw}" height="${y(0) - T}" fill="transparent"/>`; });
  svg += '</svg>';

  const vak = h('div', { class: 'gr-vak', html: svg });
  const tip = h('div', { class: 'gr-tip', role: 'status' });
  vak.append(tip);
  const wijs = vak.querySelector('.gr-wijs');
  const toon = (i) => {
    const p = data[i];
    tip.replaceChildren(h('span', {}, data[i].d === today() ? 'Vandaag' : datumKort(p.d)), h('b', {}, `${p.v} ${eenheid}`), p.extra ? h('span', {}, p.extra) : '');
    tip.style.display = 'grid';
    const pct = (x(i) / W) * 100;
    tip.style.left = `clamp(0px, calc(${pct}% - 60px), calc(100% - 120px))`;
    wijs.setAttribute('x1', x(i)); wijs.setAttribute('x2', x(i)); wijs.style.display = '';
  };
  const weg = () => { tip.style.display = 'none'; wijs.style.display = 'none'; };
  vak.querySelectorAll('.gr-raak').forEach((r) => {
    r.addEventListener('pointerenter', () => toon(+r.dataset.i));
    r.addEventListener('pointerdown', () => toon(+r.dataset.i));
  });
  vak.addEventListener('pointerleave', weg);

  const som = data.reduce((n, p) => n + p.v, 0);
  const kop = lijn ? `${data[data.length - 1].v}` : eenheid === 'min' ? duur(som * 60000) : String(som);
  const tabel = h('details', { class: 'gr-tabel' }, h('summary', {}, 'Als tabel'),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Dag'), h('th', {}, eenheid))),
      h('tbody', {}, data.slice().reverse().filter((p) => p.v || lijn).map((p) => h('tr', {}, h('td', {}, datumKort(p.d)), h('td', {}, String(p.v)))))));
  return h('section', { class: 'bord grafiek', style: { '--lijn': kleur } },
    h('div', { class: 'gr-kop' }, h('div', {}, h('h2', {}, titel), h('span', { class: 'gr-sub' }, sub)), h('b', { class: 'gr-totaal' }, kop)),
    vak, tabel);
}

function niceStap(max) {
  const ruw = max / 4;
  const m = 10 ** Math.floor(Math.log10(ruw));
  for (const f of [1, 2, 5, 10]) if (f * m >= ruw) return Math.max(1, f * m);
  return Math.max(1, 10 * m);
}
function dagenTerug(n) {
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  for (let i = 0; i < n; i++) { out.push(today(d)); d.setDate(d.getDate() + 1); }
  return out;
}
function duur(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} u ${min % 60} min`;
}
