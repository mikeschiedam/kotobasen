// Vandaag: in één oogopslag wat er nog moet, wat er nog kan en waar je bent. Daaronder het vertrekbord.
import { get, today } from '../store.js';
import { buildSession, newQuota, dueCards, nextNewItems, item, levelEstimate, streak, topConfusions, knownWordsCount, troubleItems, LINES, stations, isBehaald, stationStatus } from '../engine.js';
import { h, knop, code, naar } from '../ui.js';
import { startRit } from './rit.js';
import { toonRondleiding, rondleidingNodig } from '../rondleiding.js';

export function renderVandaag(root) {
  const s = get();
  const q = newQuota(s);
  const due = dueCards(s);
  const nieuw = nextNewItems(q.quota, s);
  const conf = topConfusions(s, 2);

  // Vertrekbord: elke regel is een deel van de rit van vandaag.
  const regels = [];
  const dueKana = due.filter((d) => item(d.id).type === 'kana').length;
  const dueWoord = due.filter((d) => item(d.id).type === 'vocab').length;
  const dueGram = due.filter((d) => item(d.id).type === 'grammar').length;
  if (due.length) regels.push(['Herhalen', bestemming([[dueKana, 'kana'], [dueWoord, 'woorden'], [dueGram, 'grammatica']]), due.length, 'Klaar om te vertrekken']);
  const groepen = groepeerNieuw(nieuw);
  for (const g of groepen) regels.push(['Nieuw', g.naam, g.n, due.length ? 'Tussen de herhalingen door' : 'Klaar om te vertrekken']);
  if (conf.length) regels.push(['Verschil zien', conf.map((c) => `${item(c.id).kana} en ${c.kana}`).join(', '), conf.length, 'Onderweg ingevoegd']);

  const leeg = !regels.length;
  const dag = s.daily[today()] || { reviews: 0, nieuw: 0, correct: 0, ms: 0 };
  const min = Math.max(1, Math.round((due.length * 8 + nieuw.length * 25 + conf.length * 30) / 60));

  // Drie tegels: moet nog, kan nog, gedaan.
  const dagStrip = h('section', { class: 'dag-strip', 'aria-label': 'Je dag' },
    tegel('Te herhalen', due.length ? String(due.length) : 'Klaar', due.length ? `ongeveer ${min} min` : 'tot morgen', due.length ? 'is-moet' : 'is-klaar'),
    tegel('Nieuw', q.quota > 0 ? String(q.quota) : 'Klaar', q.quota > 0 ? `van ${q.total} vandaag` : 'dagdoel gehaald', q.quota > 0 ? 'is-kan' : 'is-klaar', q.reden),
    tegel('Gedaan', String(dag.reviews), `${dag.reviews === 1 ? 'antwoord' : 'antwoorden'}, ${Math.round((dag.ms || 0) / 60000)} min`, 'is-gedaan'));

  const bord = h('section', { class: 'vertrekbord', 'aria-labelledby': 'vb-titel' },
    h('h1', { id: 'vb-titel' }, leeg ? 'Alles gedaan' : dag.reviews ? 'Nog een rit' : 'Rit van vandaag'),
    leeg ? slapendeTrein() : h('table', { class: 'vb-tabel' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Soort'), h('th', {}, 'Wat'), h('th', { style: { textAlign: 'right' } }, 'Aantal'), h('th', { class: 'status' }, 'Status'))),
      h('tbody', {}, regels.map(([soort, wat, n, status]) => h('tr', {}, h('td', {}, h('span', { class: 'soort' }, soort)), h('td', { class: 'bestemming' }, wat), h('td', { class: 'aantal' }, String(n)), h('td', { class: 'status' }, status))))),
    h('div', { class: 'vb-acties' },
      leeg ? null : knop('Instappen', () => startRit(root, buildSession()), 'hoofd'),
      knop(leeg ? 'Leer 5 nieuwe dingen' : 'Extra nieuwe stof', () => {
        const steps = buildSession({ extraNew: 5 });
        startRit(root, steps.length ? steps : [], { titel: 'Extra rit' });
      }, leeg ? 'hoofd' : ''),
      knowsEnoughToRead(s) ? knop('Leesverhaal', () => { naar('lezen'); }, 'stil') : null),
  );

  // Waar je bent: per lijn het station waar je nu staat.
  const lv = levelEstimate(s);
  const waar = h('section', { class: 'bord waar-bord' },
    h('h2', {}, 'Waar je bent'),
    h('div', { class: 'niveau-label' }, lv.label),
    h('ul', { class: 'waar-lijst' }, LINES.map((l) => waarRegel(l, s))));

  const st = streak(s);
  const week = h('section', { class: 'bord week-bord' },
    h('div', { class: 'week-kop' }, h('h2', {}, 'Deze week'), h('span', { class: 'week-reeks' }, st ? `${st} ${st === 1 ? 'dag' : 'dagen'} op rij` : 'Nog geen reeks')),
    weekLijn(s));

  const lastig = troubleItems(s).length;
  const zij = h('div', { class: 'zijkolom' }, waar, week,
    lastig ? h('a', { class: 'bord lastig-link', href: '#/lastig' }, h('strong', {}, `${lastig} lastige ${lastig === 1 ? 'punt' : 'punten'}`), h('span', {}, 'Bekijk en oefen gericht')) : null);

  root.append(h('div', { class: 'vandaag' }, h('div', { class: 'hoofdkolom' }, dagStrip, bord), zij));
  root.append(h('p', { class: 'klein-tekst zacht', style: { marginTop: '32px' } }, h('a', { href: '#/methode' }, 'Lees over de methode')));
  if (rondleidingNodig(s)) setTimeout(() => toonRondleiding(), 300);
}

function tegel(label, waarde, sub, soort, titel) {
  return h('div', { class: 'dag-tegel ' + soort, title: titel || null },
    h('span', { class: 'dag-label' }, label), h('b', { class: 'dag-waarde' }, waarde), h('span', { class: 'dag-sub' }, sub));
}

function waarRegel(l, s) {
  const sts = stations(l.id);
  const behaald = sts.filter((x) => isBehaald(x.id, s)).length;
  const idx = sts.findIndex((x) => !isBehaald(x.id, s));
  const eind = idx < 0;
  const nu = eind ? sts[sts.length - 1] : sts[idx];
  const status = eind ? 'behaald' : stationStatus(l.id, nu, s);
  const dicht = status === 'dicht' && behaald === 0;
  return h('li', {}, h('a', { href: '#/lijnen/' + l.id, class: 'waar-regel' + (dicht ? ' is-dicht' : ''), style: { '--lijn': l.kleur } },
    code(l.code, (eind ? sts.length : idx + 1), dicht ? 'var(--lijnkl)' : l.kleur),
    h('span', { class: 'waar-tekst' },
      h('span', { class: 'waar-naam', lang: l.id === 'gram' ? 'ja' : null }, dicht ? l.naam.replace('-lijn', '') : nu.naam),
      h('span', { class: 'waar-sub' }, dicht ? 'Nog dicht' : eind ? 'Eindstation gehaald' : `${behaald} van ${sts.length} stations${status === 'toets' ? ', toets klaar' : ''}`)),
    h('span', { class: 'waar-balk', 'aria-hidden': 'true' }, h('span', { style: { width: (behaald / sts.length) * 100 + '%' } }))));
}

// De week als stukje spoorlijn: elke dag een halte. Gereden dagen zijn gekleurd, en het spoor ertussen ook.
function weekLijn(s) {
  const dagen = laatsteDagen(7);
  const gereden = dagen.map((d) => (s.daily[d]?.reviews || 0) > 0 || s.stamps.includes(d));
  const W = 320, x = (i) => 20 + i * ((W - 40) / 6);
  let svg = `<svg viewBox="0 0 ${W} 70" role="img" aria-label="Gereden dagen deze week: ${gereden.filter(Boolean).length} van 7">`;
  for (let i = 0; i < 6; i++) {
    const vol = gereden[i] && gereden[i + 1];
    svg += `<line x1="${x(i)}" y1="24" x2="${x(i + 1)}" y2="24" stroke="${vol ? 'var(--lijn-hira)' : 'var(--lijnkl)'}" stroke-width="${vol ? 8 : 4}" stroke-linecap="round"${vol ? '' : ' stroke-dasharray="2 8"'}/>`;
  }
  dagen.forEach((d, i) => {
    const isNu = d === today();
    const r = isNu ? 13 : 11;
    svg += gereden[i]
      ? `<circle cx="${x(i)}" cy="24" r="${r}" fill="var(--lijn-hira)" stroke="var(--inkt)" stroke-width="3"/><path d="M${x(i) - 5} 24l3.5 3.5 6.5-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<circle cx="${x(i)}" cy="24" r="${r}" fill="#fff" stroke="${isNu ? 'var(--inkt)' : 'var(--lijnkl)'}" stroke-width="3"${isNu ? ' stroke-dasharray="4 3"' : ''}/>`;
    svg += `<text x="${x(i)}" y="60" text-anchor="middle" font-size="12" font-weight="${isNu ? 800 : 600}" fill="${isNu ? 'var(--inkt)' : 'var(--grijs)'}">${isNu ? 'nu' : ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][new Date(d + 'T12:00').getDay()]}</text>`;
  });
  return h('div', { class: 'week-lijn', html: svg + '</svg>' });
}

function bestemming(delen) { return delen.filter(([n]) => n).map(([n, w]) => `${n} ${w}`).join(', '); }
function groepeerNieuw(ids) {
  const out = [];
  for (const id of ids) {
    const it = item(id);
    const naam = it.type === 'kana' ? it.rowName : it.type === 'vocab' ? `Woorden: ${it.stationName}` : `Grammatica: ${it.lesson.titel}`;
    const g = out.find((x) => x.naam === naam);
    if (g) g.n++; else out.push({ naam, n: 1 });
  }
  return out;
}
function laatsteDagen(n) {
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  for (let i = 0; i < n; i++) { const z = (x) => String(x).padStart(2, '0'); out.push(`${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`); d.setDate(d.getDate() + 1); }
  return out;
}
const knowsEnoughToRead = (s) => knownWordsCount(s) >= 30;

// Lege toestand: de trein slaapt in de remise tot je herhalingen weer klaarstaan.
function slapendeTrein() {
  const svg = `<svg viewBox="0 0 340 130" role="img" aria-label="Een trein die slaapt in de remise">
    <path d="M10 118h320" stroke="#15123a" stroke-width="6" stroke-linecap="round"/><path d="M10 118h320" stroke="#8a86b4" stroke-width="2" stroke-dasharray="3 9"/>
    <g stroke="#15123a" stroke-width="4" stroke-linejoin="round">
      <path d="M18 44h200c14 0 22 6 30 20l10 40H18z" fill="#f3f4fa"/>
      <path d="M18 84h242l6 20H18z" fill="#3a7bff"/>
      <path d="M32 54h40v22H32zM84 54h40v22H84zM136 54h40v22h-40z" fill="#cdeefa"/>
      <path d="M190 54h36c8 0 12 4 16 12l4 10h-56z" fill="#cdeefa"/>
      <circle cx="62" cy="112" r="10" fill="#cfcce6"/><circle cx="150" cy="112" r="10" fill="#cfcce6"/><circle cx="238" cy="112" r="10" fill="#cfcce6"/>
    </g>
    <path d="M200 64q6 6 12 0M222 64q6 6 12 0" fill="none" stroke="#15123a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M226 76q6 5 12 0" fill="none" stroke="#15123a" stroke-width="3" stroke-linecap="round"/>
    <path d="M196 92h56" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/>
  </svg><span class="vb-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>`;
  return h('div', { class: 'vb-slaap', html: svg });
}
