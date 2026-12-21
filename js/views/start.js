// Start: kennismaken, een instappunt kiezen en (optioneel) een korte, adaptieve plaatsingstoets.
import { get, update } from '../store.js';
import { stations, item, applyPlacement, kanaDistractors, vocabDistractors, shuffle } from '../engine.js';
import { h, knop, wordHTML, rubyHTML, toast, naar } from '../ui.js';
import { sfx } from '../audio.js';

export function renderStart(root) {
  const s = get();
  root.style.setProperty('--lijn', 'var(--lijn-hira)');
  const naam = h('input', { class: 'veld', id: 'naam', autocomplete: 'given-name', placeholder: 'Optioneel' });
  naam.value = s.profile.name || '';
  const bewaarNaam = () => update((st) => { st.profile.name = naam.value.trim().slice(0, 40); st.profile.updatedAt = Date.now(); }, { silent: true });

  root.append(h('div', { class: 'start' },
    h('div', { class: 'start-held' },
      h('div', {},
        h('h1', {}, 'Japans leren, één rit per dag'),
        h('p', {}, 'Elke dag zet de app een korte rit voor je klaar: wat je bijna vergeet, plus een beetje nieuwe stof. Hoe beter je iets kent, hoe moeilijker de vraag. Waar je vaak struikelt, krijg je extra hulp.'),
        h('p', { class: 'klein-tekst zacht' }, 'Je leert hier de basis: kana, de eerste woorden en zinsbouw. Daarnaast is luisteren naar echt Japans (podcasts, video’s) het belangrijkste wat je kunt doen.')),
      h('div', { class: 'groot-bord', 'aria-hidden': 'true' },
        h('div', { class: 'jp', lang: 'ja' }, 'しゅっぱつ'),
        h('div', { class: 'streep' }),
        h('div', { class: 'stationsbord-buren' }, h('span', {}, '← nul'), h('span', {}, 'Japans →')),
        h('div', { class: 'nl' }, 'shuppatsu: vertrek'))),
    h('label', { class: 'naam-veld', for: 'naam' }, 'Hoe mogen we je noemen?', naam),
    h('h2', {}, 'Waar stap je in?'),
    h('div', { class: 'kaartjes' },
      kaartje('Ik begin bij nul', 'Je begint met de eerste vijf hiragana. Binnen een paar weken lees je alle kana.', 'var(--lijn-hira)', () => {
        bewaarNaam(); applyPlacement([], 'nul'); sfx.vertrek(); naar('vandaag');
      }),
      kaartje('Ik ken hiragana al', 'Een snelle controle van de hiragana. Gaat dat goed, dan testen we ook katakana en woorden.', 'var(--lijn-kata)', () => { bewaarNaam(); plaatsingstoets(root, 'hira'); }),
      kaartje('Test mijn niveau', 'Een adaptieve toets van ongeveer vijf minuten: hij stopt zodra hij weet waar je staat.', 'var(--lijn-woord)', () => { bewaarNaam(); plaatsingstoets(root, 'test'); }),
    )));
}

function kaartje(titel, tekst, kleur, onclick) {
  return h('button', { type: 'button', class: 'kaartje', style: { '--lijn': kleur }, onclick: () => { sfx.tap(); onclick(); } }, h('b', {}, titel), h('span', {}, tekst));
}

// ---------- Plaatsingstoets ----------
let toetsHandler = () => {};
function bouwToets() {
  const kanaUnits = (lijn) => stations(lijn).map((st) => ({ soort: 'kana', naam: st.naam, ids: st.ids, probes: shuffle(st.ids).slice(0, item(st.ids[0]).extra ? 1 : 2), extra: item(st.ids[0]).extra }));
  const hira = kanaUnits('hira');
  const kata = kanaUnits('kata');
  return [
    { naam: 'Hiragana', units: hira, nodig: null },
    { naam: 'Katakana', units: kata, nodig: (r) => r.Hiragana >= 8 },
    { naam: 'Woorden', units: stations('woord').map((st) => ({ soort: 'vocab', naam: st.naam, ids: st.ids, probes: shuffle(st.ids).slice(0, 2) })), nodig: (r) => r.Hiragana >= 9 },
    { naam: 'Grammatica', units: stations('gram').map((st) => ({ soort: 'grammar', naam: st.naam, ids: st.ids, probes: [st.ids[0]] })), nodig: (r) => r.Woorden >= 2 },
  ];
}

function plaatsingstoets(root, path) {
  const fases = bouwToets();
  // reeks: aantal units achter elkaar goed. Vanaf 3 toetst de toets sneller:
  // één vraag per unit en telkens één unit overslaan. Gaat de volgende goed,
  // dan telt de overgeslagen unit ook als bekend.
  const state = { f: 0, u: 0, p: 0, juist: 0, fouten: 0, opeenvolgendFout: 0, reeks: 0, overgeslagen: null, bekend: [], resultaat: { Hiragana: 0, Katakana: 0, Woorden: 0, Grammatica: 0 }, totaal: 0 };
  const vlot = () => state.reeks >= 3;
  const probesVan = (unit) => (vlot() ? unit.probes.slice(0, 1) : unit.probes);
  const volgendeFase = () => { state.f++; state.u = 0; state.p = 0; state.juist = 0; state.opeenvolgendFout = 0; state.reeks = 0; state.overgeslagen = null; };
  const volgendeVraag = () => {
    const fase = fases[state.f];
    if (!fase) return einde();
    if (fase.nodig && !fase.nodig(state.resultaat)) { volgendeFase(); return volgendeVraag(); }
    const unit = fase.units[state.u];
    if (!unit || state.opeenvolgendFout >= 2) { volgendeFase(); return volgendeVraag(); }
    const probes = probesVan(unit);
    if (state.p >= probes.length) {
      // Beoordeel deze unit: alle vragen moeten goed zijn
      const telMee = (u) => { state.bekend.push(...u.ids); state.resultaat[fase.naam]++; };
      if (state.juist >= probes.length) {
        telMee(unit);
        if (state.overgeslagen) telMee(state.overgeslagen);
        state.opeenvolgendFout = 0; state.reeks++;
      } else { state.opeenvolgendFout++; state.reeks = 0; }
      state.overgeslagen = null;
      if (vlot() && fase.units[state.u + 2]) { state.overgeslagen = fase.units[state.u + 1]; state.u += 2; }
      else state.u++;
      state.p = 0; state.juist = 0;
      return volgendeVraag();
    }
    vraag(fase, unit, probes[state.p]);
  };
  const beantwoord = (ok) => { state.totaal++; if (ok) state.juist++; state.p++; setTimeout(volgendeVraag, ok ? 350 : 700); };

  function vraag(fase, unit, id) {
    root.innerHTML = '';
    const it = item(id);
    const kaart = h('div', { class: 'kaart' });
    const midden = h('div', { class: 'kaart-midden' });
    kaart.append(h('div', { class: 'kaart-kop' }, h('span', { class: 'soort' }, `Plaatsingstoets: ${fase.naam}`), h('span', {}, `vraag ${state.totaal + 1}`)), midden);
    let opties;
    if (it.type === 'kana') {
      midden.append(h('div', { class: 'kana-groot', lang: 'ja' }, it.kana), h('div', { class: 'vraag-sub' }, 'Hoe klinkt dit?'));
      opties = shuffle([it, ...kanaDistractors(it, 3)]).map((k) => ({ label: k.romaji, goed: k.id === it.id }));
    } else if (it.type === 'vocab') {
      midden.append(h('div', { class: 'woord-groot', lang: 'ja', html: wordHTML(it) }), h('div', { class: 'vraag-sub' }, 'Wat betekent dit?'));
      opties = shuffle([it, ...vocabDistractors(it, 3)]).map((v) => ({ label: v.nl, goed: v.id === it.id }));
    } else {
      const ex = it.lesson.oefeningen.find((e) => e.t === 'kies') || it.lesson.oefeningen[0];
      midden.append(h('div', { class: 'zin-groot', lang: 'ja', html: rubyHTML(ex.q || ex.jp).replace('＿', '<span class="gat">　</span>') }), h('div', { class: 'vraag-sub' }, ex.nl || 'Kies wat er in het gat hoort.'));
      opties = shuffle(ex.opties.map((o, i) => ({ label: h('span', { lang: 'ja', class: 'jp', html: rubyHTML(o) }), goed: i === ex.a })));
    }
    const box = h('div', { class: 'keuzes' });
    const knoppen = opties.map((o, i) => h('button', { type: 'button', class: 'keuze' + (it.type === 'kana' ? '' : ''), onclick: (e) => {
      knoppen.forEach((k, j) => { k.disabled = true; if (opties[j].goed) k.classList.add('goed'); });
      if (!o.goed) e.currentTarget.classList.add('fout');
      o.goed ? sfx.goed() : sfx.fout();
      beantwoord(o.goed);
    } }, h('span', { class: 'nr' }, String(i + 1)), o.label));
    const weetNiet = h('button', { type: 'button', class: 'keuze weetniet', onclick: () => { knoppen.forEach((k) => { k.disabled = true; }); sfx.tap(); beantwoord(false); } }, 'Weet ik niet');
    box.append(...knoppen, weetNiet);
    kaart.append(box);
    root.append(h('div', { class: 'rit' },
      h('div', { class: 'rit-balk' }, h('strong', {}, 'Plaatsingstoets'), h('div', { class: 'spoor' }, h('span', { class: 'gereden', style: { width: ((state.f + state.u / Math.max(1, fases[state.f].units.length)) / fases.length) * 100 + '%' } })), h('span', { class: 'teller' }, fase.naam)),
      h('p', { class: 'klein-tekst zacht' }, 'Gok niet: "Weet ik niet" geeft een eerlijker beeld, en dan sla je niets over wat je nog moet leren.'),
      kaart,
      h('div', { class: 'rit-voet' }, knop('Stop de toets en bekijk de uitslag', einde, 'stil'))));
    document.removeEventListener('keydown', toetsHandler);
    toetsHandler = (e) => { if (!root.isConnected || !kaart.isConnected) { document.removeEventListener('keydown', toetsHandler); return; } if (/^[1-4]$/.test(e.key)) knoppen[Number(e.key) - 1]?.click(); };
    document.addEventListener('keydown', toetsHandler);
  }

  function einde() {
    root.innerHTML = '';
    const r = state.resultaat;
    const regels = [
      ['Hiragana', `${r.Hiragana} van ${fases[0].units.length} rijen`],
      ['Katakana', `${r.Katakana} van ${fases[1].units.length} rijen`],
      ['Woorden', `${state.bekend.filter((id) => id.startsWith('v:')).length} woorden`],
      ['Grammatica', `${r.Grammatica} lessen`],
    ];
    const instap = r.Grammatica ? 'Grammatica-lijn' : r.Woorden ? 'Woorden-lijn' : r.Katakana >= 8 ? 'Woorden-lijn' : r.Hiragana >= 8 ? 'Katakana-lijn' : 'Hiragana-lijn';
    root.append(h('div', { class: 'rit' }, h('div', { class: 'bord' },
      h('h1', {}, 'Je instappunt'),
      h('p', {}, `Je stapt in op de ${instap}. Wat je al kende, komt de komende dagen een keer langs ter controle. Weet je het dan nog, dan zie je het daarna veel minder vaak.`),
      h('table', { class: 'vb-tabel', style: { color: 'inherit' } }, h('tbody', {}, regels.map(([a, b]) => h('tr', {}, h('td', {}, h('b', {}, a)), h('td', {}, b))))),
      h('div', { class: 'rij', style: { marginTop: '24px' } },
        knop('Zo stap ik in', () => {
          applyPlacement(state.bekend, path);
          // Beginvaardigheid inschatten uit de toets
          update((s) => {
            s.skill.theta.kana = r.Hiragana >= 8 ? (r.Katakana >= 8 ? 1.5 : 0.8) : 0;
            s.skill.theta.vocab = Math.min(2, r.Woorden * 0.3);
            s.skill.theta.grammar = Math.min(2, r.Grammatica * 0.25);
            s.skill.updatedAt = Date.now();
          });
          sfx.vertrek();
          toast('Je instappunt is opgeslagen.', { actie: () => import('../app.js').then((m) => m.doUndo()) });
          naar('vandaag');
        }, 'hoofd'),
        knop('Toets opnieuw doen', () => plaatsingstoets(root, path)),
        knop('Toch bij nul beginnen', () => { applyPlacement([], 'nul'); naar('vandaag'); }, 'stil')))));
  }

  volgendeVraag();
}
