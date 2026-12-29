// Vandaag: één grote knop om in te stappen, met in één regel wat je te wachten staat. Opzij: waar je bent en je week.
import { get, today } from '../store.js';
import { buildSession, newQuota, dueCards, nextNewItems, item, streak, topConfusions, troubleItems, LINES, HOOFDSTUKKEN, hoofdstuk, toetsKlaar, schrijfDue, stations, isBehaald, stationStatus } from '../engine.js';
import { h, knop, code, naar } from '../ui.js';
import { startRit } from './rit.js';
import { tip } from '../tips.js';
import { aanraders } from './oefenen.js';
import { n5Stand } from '../n5.js';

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
  const dueKanji = due.filter((d) => item(d.id).type === 'kanji').length;
  const dueGram = due.filter((d) => item(d.id).type === 'grammar').length;
  if (due.length) regels.push(['Herhalen', bestemming([[dueKana, 'kana'], [dueWoord, 'woorden'], [dueKanji, 'kanji'], [dueGram, 'grammatica']]), due.length, 'Klaar om te vertrekken']);
  const groepen = groepeerNieuw(nieuw);
  for (const g of groepen) regels.push(['Nieuw', g.naam, g.n, due.length ? 'Tussen de herhalingen door' : 'Klaar om te vertrekken']);
  const schrijf = schrijfDue(s);
  if (schrijf.length) regels.push(['Schrijven', schrijf.map((id) => item(id).kana).join(' '), schrijf.length]);
  const toetsen = toetsKlaar(s).slice(0, 2);
  if (toetsen.length) regels.push(['Toets', toetsen.map((t) => t.st.naam).join(', '), toetsen.length]);
  if (conf.length) regels.push(['Verschil zien', conf.map((c) => `${item(c.id).kana} en ${c.kana}`).join(', '), conf.length, 'Onderweg ingevoegd']);

  const leeg = !regels.length;
  const dag = s.daily[today()] || { reviews: 0, nieuw: 0, correct: 0, ms: 0 };
  const min = Math.max(1, Math.round((due.length * 8 + nieuw.length * 40 + conf.length * 30 + schrijf.length * 20 + toetsen.length * 90) / 60));

  // Eén ding valt op: de grote knop. Erboven in één regel wat je te wachten staat, eronder de haltes onderweg.
  const samen = [due.length ? `${due.length} herhalen` : null, nieuw.length ? `${nieuw.length} nieuw` : null, leeg ? null : `ongeveer ${min} min`].filter(Boolean).join(' · ');
  const extra = () => { const steps = buildSession({ extraNew: 5 }); startRit(root, steps.length ? steps : [], { titel: 'Extra rit' }); };
  const bord = h('section', { class: 'vertrek' + (leeg ? ' is-leeg' : ''), 'aria-labelledby': 'vb-titel' },
    h('p', { class: 'vertrek-datum' }, new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })),
    h('h1', { id: 'vb-titel' }, leeg ? 'Alles gedaan' : dag.reviews ? 'Nog een rit' : 'Rit van vandaag'),
    leeg ? h('p', { class: 'vertrek-samen' }, 'Je herhalingen staan morgen weer klaar.') : h('p', { class: 'vertrek-samen' }, samen),
    tip('rit'),
    leeg ? knop('Leer 5 nieuwe dingen', extra, 'hoofd groot') : knop('Instappen', () => startRit(root, buildSession()), 'hoofd groot'),
    leeg ? null : h('ol', { class: 'haltes', 'aria-label': 'Onderweg' },
      regels.map(([soort, wat, n]) => h('li', {}, h('span', { class: 'halte-soort' }, soort), h('span', { class: 'halte-wat' }, wat), h('span', { class: 'halte-n' }, String(n))))),
    h('div', { class: 'vertrek-extra' },
      leeg ? null : knop('Extra nieuwe stof', extra, 'stil'),
      Object.keys(s.cards).length >= 5 ? knop('Door elkaar oefenen', () => naar('mix'), 'stil') : null,
      q.quota <= 0 && !leeg ? h('span', { class: 'klein-tekst zacht', title: q.reden || null }, 'Dagdoel nieuwe stof gehaald') : null),
  );

  // Daarna: hooguit twee dingen die nu het meest opleveren naast de rit. Bij het begin (nog alleen kana) staat hier niets.
  const extraDingen = aanraders(s);
  const daarna = extraDingen.length ? h('section', { class: 'bord daarna-bord' }, h('h2', {}, leeg || dag.reviews ? 'Nog tijd over?' : 'Daarna'),
    h('ul', { class: 'oefen-lijst' }, extraDingen.map((x) => h('li', {}, h('a', { href: '#/' + x.id }, h('span', { class: 'ol-naam' }, x.naam), h('span', { class: 'ol-sub' }, x.reden)))))) : null;

  // Waar je bent: per lijn het station waar je nu staat.
  const waar = h('section', { class: 'bord waar-bord' },
    h('h2', {}, 'Waar je bent'),
    h('div', { class: 'niveau-label' }, `Hoofdstuk ${hoofdstuk(s).n}: ${hoofdstuk(s).naam}`),
    h('a', { class: 'n5-kort', href: '#/voortgang' }, h('span', {}, 'Klaar voor N5'), h('b', {}, Math.round(n5Stand(s).totaal * 100) + '%')),
    h('ul', { class: 'waar-lijst' }, LINES.map((l) => waarRegel(l, s))));

  const st = streak(s);
  const week = h('section', { class: 'bord week-bord' },
    h('div', { class: 'week-kop' }, h('h2', {}, 'Deze week'), h('span', { class: 'week-reeks' }, st ? `${st} ${st === 1 ? 'dag' : 'dagen'} op rij` : 'Nog geen reeks')),
    weekLijn(s),
    h('p', { class: 'week-vandaag' }, dag.reviews || dag.oefen ? `Vandaag ${dag.reviews + (dag.oefen || 0)} ${dag.reviews + (dag.oefen || 0) === 1 ? 'antwoord' : 'antwoorden'} in ${Math.max(1, Math.round((dag.ms || 0) / 60000))} min` : 'Vandaag nog niet gereden'));

  const lastig = troubleItems(s).length;
  const zij = h('div', { class: 'zijkolom' }, waar, week,
    lastig ? h('a', { class: 'bord lastig-link', href: '#/lastig' }, h('strong', {}, `${lastig} lastige ${lastig === 1 ? 'punt' : 'punten'}`), h('span', {}, 'Bekijk en oefen gericht')) : null);

  root.append(h('div', { class: 'vandaag' }, h('div', { class: 'hoofdkolom' }, bord, daarna), zij));
  root.append(h('p', { class: 'klein-tekst zacht', style: { marginTop: '32px' } }, h('a', { href: '#/methode' }, 'Lees over de methode')));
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
      h('span', { class: 'waar-sub' }, dicht ? `Hoofdstuk ${HOOFDSTUKKEN.find((x) => x.lijn === l.id).n}` : eind ? 'Eindstation gehaald' : `${behaald} van ${sts.length} stations`)),
    h('span', { class: 'waar-balk', 'aria-hidden': 'true' }, h('span', { style: { width: (behaald / sts.length) * 100 + '%' } }))));
}

// De week als stukje spoorlijn: elke dag een halte. Gereden dagen zijn gekleurd, en het spoor ertussen ook.
function weekLijn(s) {
  const dagen = laatsteDagen(7);
  const gereden = dagen.map((d) => (s.daily[d]?.reviews || s.daily[d]?.oefen || 0) > 0 || s.stamps.includes(d));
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
    const naam = it.type === 'kana' ? it.rowName : it.type === 'vocab' ? `Woorden: ${it.stationName}` : it.type === 'kanji' ? `Kanji: ${it.stationName}` : `Grammatica: ${it.lesson.titel}`;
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

