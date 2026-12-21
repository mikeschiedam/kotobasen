// Lijnen: de leerpaden als treinlijnen met stations. Je kiest zelf welk station je nu leert of oefent.
import { get } from '../store.js';
import { LINES, stations, stationProgress, stationStatus, item, isIntroduced, knownWordsCount, buildSession, vocabReady } from '../engine.js';
import { currentR } from '../srs.js';
import { h, knop, code, wordHTML, toast, naar } from '../ui.js';
import { tip } from '../tips.js';
import { startRit } from './rit.js';
import { speak } from '../audio.js';
import { renderStadskaart } from '../stadskaart.js';

let naarDetail = false;
export function renderLijnen(root, [lijnId = 'hira', stationId] = []) {
  const s = get();
  const lijn = LINES.find((l) => l.id === lijnId) || LINES[0];
  root.style.setProperty('--lijn', lijn.kleur);
  root.append(h('h1', { class: 'pagina-kop' }, 'Lijnen'));
  { const t = tip('lijnen'); if (t) root.append(t); }
  const sts = stations(lijn.id);
  // De netkaart alleen op een groot scherm. Op de telefoon gaat het om: waar ben ik en wat kan ik nu doen.
  if (!matchMedia('(max-width: 720px)').matches) {
    const kaart = renderStadskaart(s, { focus: lijn.id, stationId: (sts.find((x) => x.id === stationId) || {}).id });
    kaart.classList.add('lijnen-kaart');
    kaart.addEventListener('click', (e) => { if (e.target.closest('.sk-halte')) naarDetail = true; });
    root.append(kaart);
  }
  root.append(h('div', { class: 'tabs', role: 'tablist' }, LINES.map((l) =>
    h('button', { class: 'tab', role: 'tab', 'aria-selected': String(l.id === lijn.id), style: { '--lijn': l.kleur }, onclick: () => { naar('lijnen/' + l.id); } },
      code(l.code, stations(l.id).length, l.kleur), h('span', { class: 'tab-lang' }, l.naam), h('span', { class: 'tab-kort' }, l.naam.replace('-lijn', ''))))));

  const status = sts.map((st) => stationStatus(lijn.id, st, s));
  // Standaard: het station waar je nu bent (eerste dat nog niet behaald is).
  const nu = Math.max(0, status.findIndex((x) => x !== 'behaald' && x !== 'stevig'));
  const gekozen = sts.find((x) => x.id === stationId) || sts[nu];

  const lijst = h('ol', { class: 'stationslijst' }, sts.map((st, i) => {
    const p = stationProgress(st.ids, s);
    const info = statusTekst(status[i], p, lijn, st, i, sts, s);
    return h('li', {}, h('button', { type: 'button', class: 'station-knop is-' + status[i], 'aria-current': String(st === gekozen), onclick: () => { if (matchMedia('(max-width: 900px)').matches) naarDetail = true; naar(`lijnen/${lijn.id}/${encodeURIComponent(st.id)}`); } },
      code(lijn.code, i + 1, lijn.kleur),
      h('span', {}, h('span', { class: 'station-naam', lang: lijn.id === 'gram' ? 'ja' : null }, st.naam), info ? h('span', { class: 'station-info' }, info) : null),
      status[i] === 'behaald' || status[i] === 'stevig' ? h('span', { class: 'station-vink', title: status[i] === 'stevig' ? 'Behaald en stevig' : 'Behaald', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' }) : null));
  }));

  const detail = stationDetail(root, lijn, gekozen, sts.indexOf(gekozen), sts, s, status[sts.indexOf(gekozen)]);
  root.append(h('div', { class: 'lijn-layout' }, lijst, detail));
  if (naarDetail) { naarDetail = false; requestAnimationFrame(() => detail.scrollIntoView({ behavior: 'smooth', block: 'start' })); }
}

const STATUS_LABEL = { dicht: 'Dicht', open: 'Open', leren: 'Bezig', toets: 'Toets klaar', behaald: 'Behaald', stevig: 'Stevig' };
function statusTekst(st, p, lijn, station, i, sts, s) {
  if (st === 'stevig' || st === 'behaald') return '';
  if (st === 'toets') return 'Toets klaar';
  if (st === 'leren') return `${p.started} van ${p.total} geleerd`;
  if (st === 'open') return 'Klaar om te leren';
  // Alleen het eerste dichte station krijgt de reden; de rest is gewoon dicht.
  if (i > 0 && STATUS_DICHT(sts[i - 1], lijn, s)) return 'Nog dicht';
  return slotReden(lijn.id, station, s, sts[i - 1]);
}

const STATUS_DICHT = (st, lijn, s) => stationStatus(lijn.id, st, s) === 'dicht';

function slotReden(lijnId, st, s, vorige) {
  if (vorige && stationStatus(lijnId, vorige, s) !== 'behaald' && stationStatus(lijnId, vorige, s) !== 'stevig') return `Haal eerst de toets van ${vorige.naam}`;
  if (lijnId === 'kata') return 'Opent na de basis-hiragana';
  if (lijnId === 'woord') return 'Opent als je de kana in deze woorden kent';
  if (lijnId === 'gram') return `Opent bij ${st.minWoorden} woorden (nu ${knownWordsCount(s)})`;
  return '';
}

function stationDetail(root, lijn, st, idx, sts, s, status) {
  const p = stationProgress(st.ids, s);
  // Compact: code, naam en status op één regel; daaronder de stof en wat je kunt doen.
  const bord = h('section', { class: 'bord stationsbord is-compact', 'aria-live': 'polite', style: { '--lijn': lijn.kleur } },
    h('div', { class: 'sb-kop' },
      code(lijn.code, idx + 1, status === 'dicht' ? 'var(--lijnkl)' : lijn.kleur),
      h('div', { class: 'sb-titel' }, h('div', { class: 'jp sb-naam', lang: 'ja' }, st.naam), st.sub ? h('div', { class: 'sb-sub' }, st.sub) : null),
      h('span', { class: 'status-pil is-' + status }, STATUS_LABEL[status])),
  );
  const inhoud = h('div', { class: 'stationsbord-inhoud' });
  bord.append(inhoud);

  const nieuw = st.ids.filter((id) => !isIntroduced(id, s));
  const bekend = st.ids.filter((id) => isIntroduced(id, s));
  if (status === 'dicht') inhoud.append(h('p', { class: 'melding' }, slotReden(lijn.id, st, s, sts[idx - 1]) + '.'));

  // Inhoud van het station
  if (lijn.id === 'hira' || lijn.id === 'kata') {
    inhoud.append(h('div', { class: 'kana-raster' }, st.ids.map((id) => {
      const it = item(id); const c = s.cards[id];
      const r = c?.reps ? currentR(c) : 0;
      return h('button', { type: 'button', class: 'kana-vak' + (c?.reps ? ' is-geleerd' : ' is-nieuw'), title: c?.reps ? `Kans dat je het nu weet: ${Math.round(r * 100)}%` : 'Nog niet geleerd', 'aria-label': `${it.kana}, ${it.romaji}${c?.reps ? '' : ', nog niet geleerd'}`, onclick: () => speak(it.kana) },
        h('span', { class: 'k', lang: 'ja' }, it.kana), h('span', { class: 'r' }, it.romaji),
        c?.reps ? h('span', { class: 'sterk', style: { width: Math.round(Math.min(1, c.s / 21) * 100) + '%' } }) : null);
    })));
  } else if (lijn.id === 'woord') {
    inhoud.append(h('ul', { class: 'woordlijst' }, st.ids.map((id) => {
      const it = item(id); const c = s.cards[id];
      const klaar = vocabReady(it, s);
      return h('li', { class: c?.reps ? 'is-geleerd' : 'is-nieuw' }, h('span', {}, h('span', { class: 'jp', lang: 'ja', html: wordHTML(it) }), ' ', h('span', { class: 'zacht' }, it.nl)),
        h('span', { class: 'pct' }, c?.reps ? Math.round(currentR(c) * 100) + '%' : klaar ? 'nieuw' : 'kana eerst'));
    })));
  } else {
    const g = item(st.ids[0]).lesson;
    inhoud.append(h('p', {}, g.uitleg[0].replace(/<\/?b>/g, '').replace(/\[[^\]]+\]/g, '')));
  }

  if (status !== 'dicht') inhoud.append(h('div', { class: 'sb-meter' },
    h('div', { class: 'station-meter', 'aria-hidden': 'true' }, h('span', { class: 'geleerd', style: { width: (p.started / p.total) * 100 + '%' } }), h('span', { class: 'stevig', style: { width: p.mastery * 100 + '%' } })),
    h('span', {}, `${p.started} van ${p.total} geleerd`)));

  const acties = h('div', { class: 'rij' });
  const terug = 'lijnen/' + lijn.id;
  const toets = () => startRit(root, buildSession({ toets: st.id }), { titel: 'Toets ' + st.naam, terug });
  if (lijn.id === 'gram') acties.append(knop('Les lezen', () => { naar('les/' + st.ids[0].slice(2)); }, status === 'open' ? 'hoofd' : ''));
  if (status === 'dicht') {
    if (sts[idx - 1]) acties.append(knop(`Naar ${sts[idx - 1].naam}`, () => naar(`lijnen/${lijn.id}/${encodeURIComponent(sts[idx - 1].id)}`), 'hoofd'));
  } else if (status === 'toets') {
    acties.append(knop('Doe de stationstoets', toets, 'hoofd'), knop('Eerst nog oefenen', () => startRit(root, buildSession({ ids: bekend }), { titel: st.naam, terug })));
  } else if (status === 'open' || status === 'leren') {
    acties.append(knop(lijn.id === 'gram' ? 'Leren en oefenen' : `Leer ${nieuw.length === st.ids.length ? 'dit station' : `de ${nieuw.length} nieuwe`}`, () => {
      const ids = lijn.id === 'woord' ? nieuw.filter((id) => vocabReady(item(id), s)) : nieuw;
      if (!ids.length) { toast('Leer eerst de kana die in deze woorden voorkomen.'); return; }
      startRit(root, buildSession({ ids: ids.slice(0, 12) }), { titel: st.naam, terug });
    }, 'hoofd'));
    if (bekend.length) acties.append(knop('Oefen wat je al kent', () => startRit(root, buildSession({ ids: bekend }), { titel: st.naam, terug })));
  } else {
    acties.append(knop('Oefenen', () => startRit(root, buildSession({ ids: st.ids }), { titel: st.naam, terug }), 'hoofd'), knop('Toets nog eens', toets, 'stil'));
  }
  inhoud.append(acties);
  return bord;
}
