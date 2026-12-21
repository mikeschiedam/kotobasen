// Lastig: waar je vaak struikelt ("vertragingen"), met gerichte oefening en eigen ezelsbruggetjes.
import { get, update } from '../store.js';
import { troubleItems, topConfusions, item, buildSession, KANA_BY_ID } from '../engine.js';
import { ezelFor } from '../data/kana.js';
import { h, knop, wordHTML, toast } from '../ui.js';
import { startRit } from './rit.js';
import { askAI } from '../ai.js';
import { sfx } from '../audio.js';

export function renderLastig(root) {
  const s = get();
  const items = troubleItems(s).slice(0, 30);
  const conf = topConfusions(s, 8);
  root.style.setProperty('--lijn', 'var(--fout)');
  root.append(h('h1', {}, 'Lastige punten'));
  if (!items.length) {
    root.append(h('div', { class: 'bord' },
      h('p', {}, 'Nog geen vertragingen. Zodra je iets een paar keer vergeet of twee tekens door elkaar haalt, verschijnt het hier.'),
      h('p', { class: 'klein-tekst zacht' }, 'De app houdt bij wat je fout doet en hoe lang je nadenkt. Dingen die vaak misgaan krijgen hier extra aandacht.')));
    return;
  }
  root.append(h('p', { class: 'klein-tekst' }, 'Dit zijn de dingen die het vaakst misgaan. Een eigen ezelsbruggetje bedenken helpt vaak beter dan een kant-en-klare: hoe gekker, hoe beter het blijft hangen.'));
  root.append(h('div', { class: 'rij', style: { margin: '16px 0 24px' } },
    knop(`Oefen deze ${items.length} lastige punten`, () => startRit(root, buildSession({ ids: items.map((x) => x.id) }), { titel: 'Lastige punten', terug: 'lastig' }), 'hoofd')));

  if (conf.length) {
    root.append(h('section', { class: 'bord', style: { marginBottom: '24px' } },
      h('h2', {}, 'Wat je door elkaar haalt'),
      h('ul', { class: 'lastig-lijst' }, conf.map((c) => {
        const it = item(c.id);
        return h('li', {}, h('span', { class: 'groot', lang: 'ja' }, `${it.kana}`),
          h('span', {}, `Je koos ${c.n} keer `, h('b', { lang: 'ja', class: 'jp' }, c.kana), ` terwijl het `, h('b', { lang: 'ja', class: 'jp' }, it.kana), ` (${it.romaji}) was.`),
          knop('Oefen het verschil', () => startRit(root, [{ kind: 'contrast', id: c.id, other: c.kana }, { kind: 'contrast', id: c.id, other: c.kana }], { titel: 'Verschil zien', terug: 'lastig' }), 'klein'));
      }))));
  }

  root.append(h('section', { class: 'bord' }, h('h2', {}, 'Vertragingen'), h('ul', { class: 'lastig-lijst' }, items.map((x) => rijVoor(x)))));
}

function rijVoor(x) {
  const it = item(x.id);
  const s = get();
  const groot = it.type === 'kana' ? h('span', { class: 'groot', lang: 'ja' }, it.kana) : it.type === 'vocab' ? h('span', { class: 'groot', lang: 'ja', style: { fontSize: '1.3rem' }, html: wordHTML(it) }) : h('span', { class: 'groot', lang: 'ja', style: { fontSize: '1rem' } }, it.lesson.titel);
  const titel = it.type === 'kana' ? it.romaji : it.type === 'vocab' ? it.nl : it.lesson.kort;
  const redenen = [];
  if (x.c.lapses) redenen.push(`${x.c.lapses} keer vergeten`);
  if (x.n >= 4) redenen.push(`${Math.round(x.acc * 100)}% goed`);
  if (x.conf) redenen.push(`${x.conf} keer verwisseld`);
  const notitie = s.notes?.[x.id]?.tekst || '';
  const det = h('details', {}, h('summary', {}, 'Ezelsbruggetje'));
  const standaard = it.type === 'kana' ? ezelFor(it) : '';
  if (standaard) det.append(h('p', { class: 'klein-tekst' }, 'Standaard: ' + standaard));
  const ta = h('textarea', { class: 'veld', 'aria-label': 'Je eigen ezelsbruggetje', placeholder: 'Schrijf je eigen ezelsbruggetje…' });
  ta.value = notitie;
  const bewaar = () => {
    const tekst = ta.value.trim();
    update((st) => { st.notes ||= {}; if (tekst) st.notes[x.id] = { tekst, at: Date.now() }; else delete st.notes[x.id]; }, { undo: 'ezelsbruggetje' });
    sfx.tap();
    toast(tekst ? 'Ezelsbruggetje bewaard. Je ziet het voortaan als je dit fout hebt.' : 'Ezelsbruggetje verwijderd.', { actie: () => { import('../app.js').then((m) => m.doUndo()); } });
  };
  const aiKnop = knop('Bedenk er een voor me', async (e) => {
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="laden"></span> Even denken…';
    try {
      const payload = it.type === 'kana' ? { kind: 'kana', kana: it.kana, romaji: it.romaji, script: it.script === 'h' ? 'hiragana' : 'katakana', confusedWith: Object.keys(s.conf[x.id] || {}) } : { kind: 'word', word: it.jp, reading: it.kana, meaning: it.nl };
      const r = await askAI('mnemonic', payload);
      ta.value = r.text; b.disabled = false; b.textContent = 'Nog een idee';
      toast('Voorstel ingevuld. Pas het aan zodat het bij jou past en klik op Bewaren.');
    } catch (err) { b.disabled = false; b.textContent = 'Opnieuw proberen'; toast(err.message, { fout: true }); }
  }, 'klein');
  det.append(ta, h('div', { class: 'rij', style: { marginTop: '8px' } }, knop('Bewaren', bewaar, 'klein'), aiKnop));
  return h('li', {}, groot,
    h('div', {}, h('b', {}, titel), x.leech ? h('span', { class: 'vertraging' }, 'grote vertraging') : null, h('div', { class: 'klein-tekst zacht' }, redenen.join(', ')), det),
    knop('Oefen', () => startRit(document.getElementById('view'), buildSession({ ids: [x.id] }), { titel: 'Gericht oefenen', terug: 'lastig' }), 'klein'));
}
