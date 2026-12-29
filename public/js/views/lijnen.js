// Lijnen: de leerpaden met hun stations. Tik op een station: het klapt open met de stof en wat je nu kunt doen.
import { get } from '../store.js';
import { HOOFDSTUKKEN, LINES, stevig, lijnOpen, kanSchrijven, stations, stationProgress, stationStatus, item, isIntroduced, knownWordsCount, buildSession, vocabReady } from '../engine.js';
import { DAY_MS } from '../srs.js';
import { h, knop, code, wordHTML, toast, naar, infoKnop } from '../ui.js';
import { tip } from '../tips.js';
import { startRit } from './rit.js';
import { speak } from '../audio.js';
// Plek van het aangeklikte station op het scherm, zodat het na het openklappen niet wegspringt.
let anker = null;
export function renderLijnen(root, [lijnId = 'hira', stationId] = []) {
  const s = get();
  const lijn = LINES.find((l) => l.id === lijnId) || LINES[0];
  root.style.setProperty('--lijn', lijn.kleur);
  root.append(h('h1', { class: 'pagina-kop' }, 'Lijnen'));
  { const t = tip('lijnen'); if (t) root.append(t); }
  const sts = stations(lijn.id);
  root.append(h('div', { class: 'tabs', role: 'tablist' }, LINES.map((l) =>
    h('button', { class: 'tab', role: 'tab', 'aria-selected': String(l.id === lijn.id), style: { '--lijn': l.kleur }, onclick: () => { anker = null; naar('lijnen/' + l.id); } },
      code(l.code, stations(l.id).length, l.kleur), h('span', { class: 'tab-lang' }, l.naam), h('span', { class: 'tab-kort' }, l.naam.replace('-lijn', ''))))));

  const status = sts.map((st) => stationStatus(lijn.id, st, s));
  // Standaard open: het station waar je nu bent (eerste dat nog niet behaald is). '~' = alles dicht.
  const nu = Math.max(0, status.findIndex((x) => x !== 'behaald' && x !== 'stevig'));
  const gekozen = stationId === '~' ? null : sts.find((x) => x.id === stationId) || sts[nu];

  // Eén lijst: het gekozen station klapt open met de stof en wat je kunt doen. Geen kaart, geen sprongen.
  let open = null;
  const lijst = h('ol', { class: 'stationslijst' }, sts.map((st, i) => {
    const p = stationProgress(st.ids, s);
    const info = statusTekst(status[i], p, lijn, st, i, sts, s);
    const isOpen = st === gekozen;
    const knopEl = h('button', { type: 'button', class: 'station-knop is-' + status[i], 'aria-expanded': String(isOpen), 'aria-current': String(isOpen),
      onclick: (e) => { anker = { id: st.id, top: e.currentTarget.getBoundingClientRect().top }; naar(`lijnen/${lijn.id}/${isOpen ? '~' : encodeURIComponent(st.id)}`); } },
      code(lijn.code, i + 1, lijn.kleur),
      h('span', {}, h('span', { class: 'station-naam', lang: lijn.id === 'gram' ? 'ja' : null }, st.naam), info && !(isOpen && status[i] === 'dicht') ? h('span', { class: 'station-info' }, info) : null),
      status[i] === 'behaald' || status[i] === 'stevig' ? h('span', { class: 'station-vink', title: status[i] === 'stevig' ? 'Behaald en stevig' : 'Behaald', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' }) : null,
      h('span', { class: 'station-pijl', 'aria-hidden': 'true' }));
    const gehad = (x) => x === 'behaald' || x === 'stevig';
    const li = h('li', { class: [isOpen ? 'is-open' : '', gehad(status[i]) ? 'is-gehad' : '', gehad(status[i - 1]) ? 'na-gehad' : ''].join(' ').trim() || null, 'data-station': st.id }, knopEl, isOpen ? stationDetail(root, lijn, st, i, sts, s, status[i]) : null);
    if (isOpen) open = li;
    return li;
  }));
  root.append(lijst);
  // Het aangeklikte station blijft op dezelfde hoogte staan, ook als er erboven iets dichtklapt.
  if (anker) {
    const li = lijst.querySelector(`[data-station="${CSS.escape(anker.id)}"]`);
    if (li) window.scrollBy(0, li.getBoundingClientRect().top - anker.top);
    anker = null;
  } else if (open && stationId && stationId !== '~') requestAnimationFrame(() => open.scrollIntoView({ block: 'nearest' }));
}

// Wat er in de pop-up van een teken staat: hoe stevig lezen en schrijven elk zitten, en wanneer het terugkomt.
function kanaPop(it, c, s) {
  const kop = h('div', { class: 'kp-kop' }, h('span', { class: 'jp', lang: 'ja' }, it.kana), h('b', {}, it.romaji));
  if (!c?.reps) return h('div', { class: 'kana-pop' }, kop, h('p', {}, 'Nog niet geleerd'));
  const dagen = (n) => (n < 1 ? 'minder dan een dag' : n < 1.5 ? '1 dag' : n < 60 ? `${Math.round(n)} dagen` : `${Math.round(n / 30)} maanden`);
  const over = Math.ceil((c.due - Date.now()) / DAY_MS);
  const log = s.log.filter((e) => e.id === it.id);
  const regel = (a, b) => h('div', {}, h('dt', {}, a), h('dd', {}, b));
  return h('div', { class: 'kana-pop' }, kop,
    balkRegel('Lezen', c), kanSchrijven(it) ? balkRegel('Schrijven', c.w) : null,
    h('dl', {}, regel('Blijft hangen', dagen(c.s)), regel('Komt terug', c.due <= Date.now() ? 'nu' : over <= 1 ? 'binnen een dag' : `over ${over} dagen`),
      log.length ? regel('Goed', `${log.filter((e) => e.ok).length} van ${log.length} keer`) : null));
}

const pct = (c) => Math.round(stevig(c) * 100) + '%';
const balkRegel = (naam, c) => h('div', { class: 'kp-kans' }, h('span', { class: 'kp-naam' }, naam), h('span', { class: 'kp-balk' }, h('span', { style: { width: pct(c) } })), h('b', {}, c?.reps ? pct(c) : 'nog niet'));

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
  if (!lijnOpen(lijnId, s)) { const x = HOOFDSTUKKEN.find((y) => y.lijn === lijnId); return `Hoofdstuk ${x.n}. Opent ${x.opent}`; }
  if (vorige && stationStatus(lijnId, vorige, s) !== 'behaald' && stationStatus(lijnId, vorige, s) !== 'stevig') return `Haal eerst de toets van ${vorige.naam}`;
  if (lijnId === 'woord') return 'Opent als je de kana in deze woorden kent';
  if (lijnId === 'kanji') return 'Opent als je de woorden met deze kanji kunt lezen';
  if (lijnId === 'gram') return `Opent bij ${st.minWoorden} woorden (nu ${knownWordsCount(s)})`;
  return '';
}

function stationDetail(root, lijn, st, idx, sts, s, status) {
  const p = stationProgress(st.ids, s);
  // Compact: code, naam en status op één regel; daaronder de stof en wat je kunt doen.
  const bord = h('section', { class: 'stationsbord is-compact is-ingeklapt', style: { '--lijn': lijn.kleur } },
    st.sub ? h('p', { class: 'sb-sub' }, st.sub) : null,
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
      return h('button', { type: 'button', class: 'kana-vak' + (c?.reps ? ' is-geleerd' : ' is-nieuw'), pop: () => kanaPop(it, c, s), 'aria-label': `${it.kana}, ${it.romaji}${c?.reps ? '' : ', nog niet geleerd'}`, onclick: () => speak(it.kana) },
        h('span', { class: 'k', lang: 'ja' }, it.kana), h('span', { class: 'r' }, it.romaji),
        c?.reps ? [h('span', { class: 'sterk' }, h('span', { style: { width: pct(c) } })), kanSchrijven(it) ? h('span', { class: 'sterk is-schrijf' }, c.w?.reps ? h('span', { style: { width: pct(c.w) } }) : null) : null] : null);
    })));
    if (bekend.length) inhoud.append(h('p', { class: 'raster-uitleg klein-tekst zacht' }, h('span', { class: 'leg' }, 'Lezen'), h('span', { class: 'leg is-schrijf' }, 'Schrijven'), infoKnop('Hoe stevig het zit', [
      'De balkjes laten zien hoe goed een teken in je geheugen zit. Lezen en schrijven zijn apart: een teken herkennen is iets anders dan het uit je hoofd schrijven.',
      'Een vol balkje betekent dat je het ongeveer een maand onthoudt zonder te herhalen. Na de eerste dag is het dus nog kort, ook als je alles goed had. Het groeit als je het na een paar dagen nog weet.',
      'Overtrekken telt niet mee voor schrijven. Alleen uit je hoofd schrijven telt.'])));
  } else if (lijn.id === 'kanji') {
    inhoud.append(h('ul', { class: 'woordlijst' }, st.ids.map((id) => {
      const it = item(id); const c = s.cards[id];
      return h('li', { class: c?.reps ? 'is-geleerd' : 'is-nieuw' }, h('span', {}, h('span', { class: 'jp', lang: 'ja' }, it.jp), ' ', it.nl, ' ', h('span', { class: 'zacht jp klein-tekst', lang: 'ja' }, it.woorden.map((w) => w.jp).join('、'))),
        h('span', { class: 'pct' }, c?.reps ? pct(c) : 'nieuw'));
    })));
  } else if (lijn.id === 'woord') {
    inhoud.append(h('ul', { class: 'woordlijst' }, st.ids.map((id) => {
      const it = item(id); const c = s.cards[id];
      const klaar = vocabReady(it, s);
      return h('li', { class: c?.reps ? 'is-geleerd' : 'is-nieuw' }, h('span', {}, h('span', { class: 'jp', lang: 'ja', html: wordHTML(it) }), ' ', h('span', { class: 'zacht' }, it.nl)),
        h('span', { class: 'pct' }, c?.reps ? pct(c) : klaar ? 'nieuw' : 'kana eerst'));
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
