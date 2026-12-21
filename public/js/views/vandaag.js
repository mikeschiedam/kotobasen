// Vandaag: het vertrekbord met de rit van vandaag, je niveau, stempelboek en routekaart.
import { get, today } from '../store.js';
import { buildSession, newQuota, dueCards, nextNewItems, item, levelEstimate, streak, topConfusions, knownWordsCount, troubleItems } from '../engine.js';
import { h, knop, stempelSVG, naar } from '../ui.js';
import { startRit } from './rit.js';

export function renderVandaag(root) {
  const s = get();
  const q = newQuota(s);
  const due = dueCards(s);
  const nieuw = nextNewItems(q.quota, s);
  const conf = topConfusions(s, 2);
  const naam = s.profile.name ? `, ${s.profile.name}` : '';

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
  const dag = s.daily[today()] || { reviews: 0, nieuw: 0, correct: 0 };
  const alBezig = dag.reviews > 0;
  const stempelBinnen = s.stamps.includes(today());
  const bord = h('section', { class: 'vertrekbord', 'aria-labelledby': 'vb-titel' },
    h('h1', { id: 'vb-titel' }, leeg ? `Alles gedaan voor nu${naam}` : alBezig ? `Nog een korte rit voor vandaag${naam}` : `Jouw rit van vandaag${naam}`),
    alBezig ? h('p', { class: 'vb-gedaan' }, `Vandaag al gedaan: ${dag.reviews} ${dag.reviews === 1 ? 'antwoord' : 'antwoorden'}, ${dag.nieuw} nieuw geleerd.${stempelBinnen ? ' Je stempel van vandaag heb je binnen.' : ''}`) : null,
    h('p', { class: 'vb-sub' }, leeg ? 'Er staat niets meer klaar. Je herhalingen komen terug op het moment dat je ze bijna vergeet.' : ritSamenvatting(due.length + nieuw.length + conf.length * 2, Math.max(1, Math.round((due.length * 8 + nieuw.length * 25 + conf.length * 30) / 60)))),
    leeg ? slapendeTrein() : null,
    h('table', { class: 'vb-tabel' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Soort'), h('th', {}, 'Wat'), h('th', { style: { textAlign: 'right' } }, 'Aantal'), h('th', { class: 'status' }, 'Status'))),
      h('tbody', {}, leeg
        ? h('tr', { class: 'vb-leeg' }, h('td', { colspan: 4 }, 'Geen vertrekken gepland.'))
        : regels.map(([soort, wat, n, status]) => h('tr', {}, h('td', {}, h('span', { class: 'soort' }, soort)), h('td', { class: 'bestemming' }, wat), h('td', { class: 'aantal' }, String(n)), h('td', { class: 'status' }, status))))),
    h('div', { class: 'vb-acties' },
      leeg ? null : knop('Instappen', () => startRit(root, buildSession()), 'hoofd'),
      knop(leeg ? 'Leer 5 nieuwe dingen' : 'Extra nieuwe stof', () => {
        const steps = buildSession({ extraNew: 5 });
        startRit(root, steps.length ? steps : [], { titel: 'Extra rit' });
      }, leeg ? 'hoofd' : ''),
      knowsEnoughToRead(s) ? knop('Leesverhaal op jouw niveau', () => { naar('lezen'); }, 'stil') : null),
    h('p', { class: 'vb-reden' }, nieuwTekst(q, dag, due.length)),
  );

  // Zijkolom: niveau en stempelboek
  const lv = levelEstimate(s);
  const st = streak(s);
  const niveau = h('section', { class: 'bord met-streep', style: { '--lijn': 'var(--lijn-woord)' } },
    h('h2', {}, 'Waar je nu bent'),
    h('div', { class: 'niveau-label' }, lv.label),
    meter('Kana', lv.kanaKnown, lv.kanaTotal, 'var(--lijn-hira)'),
    meter('Woorden', lv.words, lv.wordsTotal, 'var(--lijn-woord)'),
    meter('Grammatica', lv.gram, lv.gramTotal, 'var(--lijn-gram)'),
    h('p', { class: 'klein-tekst zacht', style: { marginTop: '12px' } }, 'Woorden tellen mee naar hoe goed je ze nu nog weet, niet alleen of je ze ooit zag.'),
  );
  const week = laatsteDagen(7);
  const stempelboek = h('section', { class: 'bord' },
    h('h2', {}, 'Stempelboek'),
    h('p', { class: 'klein-tekst' }, st ? `${st} ${st === 1 ? 'dag' : 'dagen'} op rij gereden.` : (s.stamps.length ? 'Rijd vandaag een rit voor een nieuwe stempel.' : 'Rijd vandaag een rit voor je eerste stempel.')),
    h('div', { class: 'stempels' }, week.map((d) => h('div', { class: 'stempel-vak' + (d === today() ? ' is-vandaag' : ''), title: d, html: s.stamps.includes(d) ? stempelSVG(d, 'var(--lijn-hira)') : `<span>${['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][new Date(d).getDay()]}</span>` }))),
  );
  const lastig = troubleItems(s).length;
  const zij = h('div', { class: 'zijkolom' }, niveau, stempelboek,
    lastig ? h('a', { class: 'bord', href: '#/lastig', style: { textDecoration: 'none', color: 'inherit', display: 'block' } }, h('strong', {}, `${lastig} lastige ${lastig === 1 ? 'punt' : 'punten'}`), h('p', { class: 'klein-tekst', style: { margin: 0 } }, 'Bekijk waar je vaak struikelt en oefen gericht.')) : null);

  root.append(h('div', { class: 'vandaag' }, h('div', { class: 'hoofdkolom' }, bord), zij));
  root.append(h('p', { class: 'klein-tekst zacht', style: { marginTop: '32px' } }, 'Waarom werkt de app zo? ', h('a', { href: '#/methode' }, 'Lees over de methode'), '.'));
}

// Uitleg waarom de rit zo groot of klein is: het dagdoel voor nieuwe stof, hoeveel je al deed en wat er nog bij komt.
function nieuwTekst(q, dag, nHerhalingen) {
  const gedaan = dag.nieuw || 0;
  if (q.quota <= 0 && gedaan > 0) {
    return `Genoeg nieuwe stof voor vandaag: je hebt er ${gedaan} geleerd. ${nHerhalingen ? `Er staan nog ${nHerhalingen} ${nHerhalingen === 1 ? 'herhaling' : 'herhalingen'} klaar. ` : ''}Wil je meer, kies dan "Extra nieuwe stof".`;
  }
  if (gedaan > 0) return `Nieuwe stof vandaag: ${gedaan} van ${q.total} gedaan. ${q.reden}`;
  return `Nieuwe stof vandaag: ${q.total}. ${q.reden}`;
}
function ritSamenvatting(n, min) {
  return `${n} ${n === 1 ? 'kaart' : 'kaarten'}, ongeveer ${min} ${min === 1 ? 'minuut' : 'minuten'}.`;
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
function meter(label, n, total, kleur) {
  return h('div', { class: 'meter', style: { '--lijn': kleur } },
    h('div', { class: 'meter-kop' }, h('span', {}, label), h('b', {}, `${n} van ${total}`)),
    h('div', { class: 'meter-balk' }, h('span', { style: { width: Math.min(100, (n / total) * 100) + '%' } })));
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
