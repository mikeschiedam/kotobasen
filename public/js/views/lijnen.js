// Lijnen: de leerpaden als treinlijnen met stations. Je kiest zelf welk station je nu leert of oefent.
import { get } from '../store.js';
import { LINES, stations, stationProgress, stationOpen, item, isIntroduced, knownWordsCount, buildSession, vocabReady } from '../engine.js';
import { currentR } from '../srs.js';
import { h, knop, code, wordHTML, toast, naar } from '../ui.js';
import { startRit } from './rit.js';
import { speak } from '../audio.js';
import { renderStadskaart } from '../stadskaart.js';

let naarDetail = false;
export function renderLijnen(root, [lijnId = 'hira', stationId] = []) {
  const s = get();
  const lijn = LINES.find((l) => l.id === lijnId) || LINES[0];
  root.style.setProperty('--lijn', lijn.kleur);
  root.append(h('h1', {}, 'Lijnen'));
  root.append(h('p', { class: 'klein-tekst' }, 'Elke lijn is een leerpad. De app kiest elke dag zelf wat er nieuw bijkomt, maar je kunt hier ook zelf een station kiezen.'));
  // De netkaart bovenaan, met de gekozen lijn uitgelicht.
  const sts0 = stations(lijn.id);
  const kaart = renderStadskaart(s, { focus: lijn.id, stationId: (sts0.find((x) => x.id === stationId) || {}).id });
  kaart.classList.add('lijnen-kaart');
  kaart.addEventListener('click', (e) => { if (e.target.closest('.sk-halte')) naarDetail = true; });
  root.append(kaart);
  root.append(h('div', { class: 'tabs', role: 'tablist' }, LINES.map((l) =>
    h('button', { class: 'tab', role: 'tab', 'aria-selected': String(l.id === lijn.id), style: { '--lijn': l.kleur }, onclick: () => { naar('lijnen/' + l.id); } }, code(l.code, stations(l.id).length, l.kleur), l.naam))));

  const sts = stations(lijn.id);
  const gekozen = sts.find((x) => x.id === stationId) || sts.find((x) => stationProgress(x.ids, s).started < x.ids.length && stationOpen(lijn.id, x, s)) || sts[0];

  const lijst = h('ol', { class: 'stationslijst' }, sts.map((st, i) => {
    const p = stationProgress(st.ids, s);
    const open = stationOpen(lijn.id, st, s);
    const info = !open ? slotReden(lijn.id, st, s) : p.started === 0 ? 'Nog niet begonnen' : p.started < p.total ? `${p.started} van ${p.total} geleerd` : p.mastery > 0.8 ? 'Stevig in je geheugen' : 'Alles geleerd, nog aan het vastzetten';
    return h('li', {}, h('button', { type: 'button', class: 'station-knop' + (open ? '' : ' dicht'), 'aria-current': String(st === gekozen), onclick: () => { if (matchMedia('(max-width: 900px)').matches) naarDetail = true; naar(`lijnen/${lijn.id}/${encodeURIComponent(st.id)}`); } },
      code(lijn.code, i + 1, lijn.kleur),
      h('span', {}, h('span', { class: 'station-naam', lang: lijn.id === 'gram' ? 'ja' : null }, st.naam), h('span', { class: 'station-info' }, info))));
  }));

  const detail = stationDetail(root, lijn, gekozen, sts.indexOf(gekozen), sts, s);
  root.append(h('div', { class: 'lijn-layout' }, lijst, detail));
  // Kwam je hier via een klik op de kaart? Dan meteen naar de uitleg van dat station.
  if (naarDetail) { naarDetail = false; requestAnimationFrame(() => detail.scrollIntoView({ behavior: 'smooth', block: 'start' })); }
}

function slotReden(lijnId, st, s) {
  if (lijnId === 'kata') return 'Opent na de basis-hiragana';
  if (lijnId === 'woord') return 'Opent als je de kana in deze woorden kent';
  if (lijnId === 'gram') return `Opent bij ${st.minWoorden} woorden (nu ${knownWordsCount(s)})`;
  return '';
}

function stationDetail(root, lijn, st, idx, sts, s) {
  const p = stationProgress(st.ids, s);
  const open = stationOpen(lijn.id, st, s);
  const vorige = sts[idx - 1], volgende = sts[idx + 1];
  const bord = h('section', { class: 'bord stationsbord', 'aria-live': 'polite' },
    h('div', { class: 'stationsbord-kop' },
      h('div', { class: 'jp', lang: 'ja' }, st.naam),
      h('div', { class: 'nl' }, `${lijn.naam}, station ${idx + 1}${st.sub ? ': ' + st.sub : ''}`)),
    h('div', { class: 'streep' }),
    h('div', { class: 'stationsbord-buren' }, h('span', {}, vorige ? `← ${vorige.naam}` : ''), h('span', {}, volgende ? `${volgende.naam} →` : 'Eindstation')),
  );
  const inhoud = h('div', { class: 'stationsbord-inhoud' });
  bord.append(inhoud);

  const nieuw = st.ids.filter((id) => !isIntroduced(id, s));
  const bekend = st.ids.filter((id) => isIntroduced(id, s));
  if (!open) inhoud.append(h('p', { class: 'melding' }, slotReden(lijn.id, st, s) + '. Je kunt het toch alvast leren als je wilt.'));

  // Inhoud van het station
  if (lijn.id === 'hira' || lijn.id === 'kata') {
    inhoud.append(h('div', { class: 'kana-raster' }, st.ids.map((id) => {
      const it = item(id); const c = s.cards[id];
      const r = c?.reps ? currentR(c) : 0;
      return h('button', { type: 'button', class: 'kana-vak', title: c?.reps ? `Kans dat je het nu weet: ${Math.round(r * 100)}%` : 'Nog niet geleerd', onclick: () => speak(it.kana), style: { cursor: 'pointer' } },
        h('span', { class: 'k', lang: 'ja' }, it.kana), h('span', { class: 'r' }, it.romaji),
        c?.reps ? h('span', { class: 'sterk', style: { width: Math.round(Math.min(1, c.s / 21) * 100) + '%' } }) : null);
    })));
  } else if (lijn.id === 'woord') {
    inhoud.append(h('ul', { class: 'woordlijst' }, st.ids.map((id) => {
      const it = item(id); const c = s.cards[id];
      const klaar = vocabReady(it, s);
      return h('li', {}, h('span', {}, h('span', { class: 'jp', lang: 'ja', html: wordHTML(it) }), ' ', h('span', { class: 'zacht' }, it.nl)),
        h('span', { class: 'pct' }, c?.reps ? Math.round(currentR(c) * 100) + '%' : klaar ? 'nieuw' : 'kana eerst'));
    })));
  } else {
    const g = item(st.ids[0]).lesson;
    inhoud.append(h('p', {}, g.uitleg[0].replace(/<\/?b>/g, '').replace(/\[[^\]]+\]/g, '')));
  }

  inhoud.append(h('p', { class: 'klein-tekst zacht' }, `${p.started} van ${p.total} geleerd. Stevigheid: ${Math.round(p.mastery * 100)}%.`));

  const acties = h('div', { class: 'rij' });
  if (lijn.id === 'gram') {
    acties.append(knop('Les lezen', () => { naar('les/' + st.ids[0].slice(2)); }, nieuw.length ? '' : 'hoofd'));
    if (nieuw.length) acties.append(knop('Leren en oefenen', () => startRit(root, buildSession({ ids: st.ids }), { titel: st.naam, terug: 'lijnen/gram' }), 'hoofd'));
    else acties.append(knop('Oefenen', () => startRit(root, buildSession({ ids: st.ids }), { titel: st.naam, terug: 'lijnen/gram' })));
  } else {
    if (nieuw.length) acties.append(knop(`Leer ${nieuw.length === st.ids.length ? 'dit station' : `de ${nieuw.length} nieuwe`} nu`, () => {
      const ids = lijn.id === 'woord' ? nieuw.filter((id) => vocabReady(item(id), s)) : nieuw;
      if (!ids.length) { toast('Leer eerst de kana die in deze woorden voorkomen.'); return; }
      startRit(root, buildSession({ ids: ids.slice(0, 12) }), { titel: st.naam, terug: 'lijnen/' + lijn.id });
    }, 'hoofd'));
    if (bekend.length) acties.append(knop('Oefen wat je al kent', () => startRit(root, buildSession({ ids: bekend }), { titel: st.naam, terug: 'lijnen/' + lijn.id })));
  }
  inhoud.append(acties);
  return bord;
}
