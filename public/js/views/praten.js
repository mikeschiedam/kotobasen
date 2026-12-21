// Praten: een gesprek in het Japans met een AI-gesprekspartner op jouw niveau.
// Het gesprek wordt niet bewaard: het is oefening, geen leerstof. De antwoorden komen van Claude (zie src/claude.js).
import { get } from '../store.js';
import { VOCAB } from '../data/vocab.js';
import { GRAMMAR } from '../data/grammar.js';
import { isIntroduced, levelEstimate } from '../engine.js';
import { currentR } from '../srs.js';
import { romajiToKana } from '../kana-util.js';
import { h, knop, rubyHTML, plainJP, readingJP, rondLuister, toast } from '../ui.js';
import { sfx, speak, ttsSupported, micSupported, listen } from '../audio.js';
import { askAI } from '../ai.js';

const SITUATIES = [
  { id: 'kennis', titel: 'Kennismaken', tekst: 'Je ontmoet iemand voor het eerst: naam, waar je woont, wat je doet.', kleur: 'var(--lijn-hira)', rol: 'Een vriendelijke student, Tanaka, ontmoet de leerder voor het eerst en stelt zich voor.' },
  { id: 'cafe', titel: 'In het café', tekst: 'Je bestelt iets te drinken en iets te eten.', kleur: 'var(--lijn-kata)', rol: 'Een medewerker van een café neemt de bestelling op van de leerder, die klant is.' },
  { id: 'station', titel: 'Op het station', tekst: 'Je vraagt de weg en welke trein je moet nemen.', kleur: 'var(--lijn-woord)', rol: 'Een behulpzame voorbijganger op een Japans treinstation beantwoordt de vragen van de leerder over de weg en de trein.' },
  { id: 'vrij', titel: 'Vrij praten', tekst: 'Over alles wat je kunt: je dag, eten, hobby\'s.', kleur: 'var(--lijn-gram)', rol: 'Een vriendelijke taalpartner praat met de leerder over alledaagse dingen, zoals dag, eten, familie en hobby\'s.' },
];

let gesprek = null; // { situatie, beurten: [{ rol, tekst, reply?, feedback?, suggestions? }] }

export function renderPraten(root) {
  root.style.setProperty('--lijn', 'var(--lijn-woord)');
  if (!gesprek) toonKeuze(root); else toonGesprek(root);
}

function toonKeuze(root) {
  root.replaceChildren(
    h('h1', {}, 'Praten'),
    h('p', {}, 'Oefen een gesprek met een gesprekspartner die Japans met jou spreekt, op jouw niveau. Hij gebruikt vooral woorden die je kent en laat je weten als iets niet klopt. Je mag fouten maken: dat is hier de bedoeling.'),
    h('p', { class: 'klein-tekst zacht' }, 'Je typt in romaji (de app zet het om in kana) of spreekt in met de microfoon. Het gesprek wordt niet bewaard.'),
    h('h2', { style: { margin: '24px 0 12px' } }, 'Waar stap je in?'),
    h('div', { class: 'kaartjes kaartjes-vier' }, SITUATIES.map((sit) => h('button', {
      type: 'button', class: 'kaartje', style: { '--lijn': sit.kleur },
      onclick: () => { sfx.tap(); gesprek = { situatie: sit, beurten: [] }; renderPraten(root); },
    }, h('b', {}, sit.titel), h('span', {}, sit.tekst)))),
  );
}

function bekendeStof() {
  const s = get();
  const bekend = VOCAB.filter((v) => isIntroduced(v.id, s)).sort((a, b) => currentR(s.cards[b.id]) - currentR(s.cards[a.id])).slice(0, 120).map((v) => v.jp);
  const lessen = GRAMMAR.filter((g) => isIntroduced('g:' + g.id, s)).map((g) => g.titel);
  return { known: bekend, grammar: lessen, level: levelEstimate(s).label, aantal: bekend.length };
}

function toonGesprek(root) {
  const s = get();
  const stof = bekendeStof();
  const { situatie, beurten } = gesprek;
  let bezig = false;
  let vertalingAan = false;

  const lijst = h('div', { class: 'gesprek', 'aria-live': 'polite' });
  const status = h('div', { class: 'gesprek-status', 'aria-live': 'polite' });
  const veld = h('input', { class: 'veld praat-veld', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', lang: 'ja', placeholder: 'Typ in romaji, bv. konnichiwa', 'aria-label': 'Jouw antwoord' });
  const kanaAan = h('input', { type: 'checkbox', checked: true, id: 'kanaaan' });
  const kansen = h('div', { class: 'kansen' });
  const stuur = knop('Verstuur', null, 'hoofd', { type: 'submit' });
  const micKnop = micSupported() ? knop('Spreek in', spreek, 'stil', { 'aria-label': 'Antwoord inspreken' }) : null;

  veld.addEventListener('input', () => {
    if (!kanaAan.checked) return;
    const eind = veld.selectionStart === veld.value.length;
    const conv = romajiToKana(veld.value);
    if (conv !== veld.value) { veld.value = conv; if (eind) veld.setSelectionRange(conv.length, conv.length); }
  });
  const form = h('form', { class: 'praat-balk', onsubmit: (e) => { e.preventDefault(); verstuur(); } },
    veld, h('div', { class: 'rij' }, stuur, micKnop),
    h('label', { class: 'klein-tekst praat-kana', for: 'kanaaan' }, kanaAan, ' Romaji omzetten naar kana', h('span', { class: 'zacht' }, ' (は typ je als ha, を als wo; zet uit om Nederlands te typen)')));

  function teken() {
    lijst.replaceChildren(...beurten.map(bericht));
    kansen.replaceChildren();
    const laatste = beurten[beurten.length - 1];
    if (!bezig && laatste?.rol === 'ai' && laatste.suggestions?.length) {
      kansen.append(h('span', { class: 'klein-tekst zacht' }, 'Je zou kunnen zeggen:'), ...laatste.suggestions.map((x) => h('button', {
        type: 'button', class: 'kans', lang: 'ja', title: x.nl,
        onclick: () => { sfx.tap(); kanaAan.checked = true; veld.value = plainJP(x.jp); veld.focus(); },
      }, h('span', { html: rubyHTML(x.jp) }), h('small', {}, x.nl))));
    }
    const bodem = lijst.lastElementChild;
    bodem?.scrollIntoView({ block: 'nearest' });
  }

  function bericht(b, i) {
    if (b.rol === 'jij') {
      const f = b.feedback;
      return h('div', { class: 'bericht jij' },
        h('div', { class: 'bel', lang: 'ja' }, b.tekst),
        f ? (f.fout
          ? h('div', { class: 'nakijk fout' }, h('b', {}, 'Bijna. '), f.uitleg, f.beter ? h('div', { class: 'beter', lang: 'ja' }, h('span', { class: 'klein-tekst zacht' }, 'Zo zeg je het: '), h('span', { html: rubyHTML(f.beter) }), ttsSupported() ? rondLuister(() => speak(readingJP(f.beter)), 'Luister naar de verbeterde zin') : null) : null)
          : h('div', { class: 'nakijk goed' }, 'Goed gezegd.')) : null);
    }
    const r = b.reply;
    return h('div', { class: 'bericht ai' },
      h('div', { class: 'bel' },
        ttsSupported() ? rondLuister(() => speak(readingJP(r.jp)), 'Lees voor') : null,
        h('div', {},
          h('div', { class: 'zin', lang: 'ja', html: rubyHTML(r.jp) }),
          vertalingAan ? h('p', { class: 'klein-tekst vertaling' }, r.nl) : h('details', {}, h('summary', {}, 'Vertaling'), h('p', { class: 'klein-tekst vertaling' }, r.nl)))));
  }

  async function vraag() {
    bezig = true; stuur.disabled = true; veld.disabled = true;
    status.replaceChildren(h('span', { class: 'laden' }), ' ', beurten.length ? 'Typt een antwoord…' : 'Zoekt iemand om mee te praten…');
    teken();
    try {
      const r = await askAI('chat', {
        scenario: situatie.rol,
        history: beurten.map((b) => ({ role: b.rol === 'jij' ? 'user' : 'assistant', text: b.rol === 'jij' ? b.tekst : plainJP(b.reply.jp) })),
        known: stof.known, grammar: stof.grammar, level: stof.level,
      });
      const laatsteJij = [...beurten].reverse().find((b) => b.rol === 'jij');
      if (laatsteJij && beurten[beurten.length - 1] === laatsteJij) laatsteJij.feedback = r.feedback;
      beurten.push({ rol: 'ai', reply: r.reply, suggestions: r.suggestions });
      status.replaceChildren();
      (r.feedback?.fout ? sfx.fout : sfx.nieuw)();
      if (s.settings.tts && ttsSupported()) speak(readingJP(r.reply.jp));
    } catch (err) {
      status.replaceChildren(h('div', { class: 'melding fout' }, err.message, ' ', knop('Opnieuw proberen', vraag, 'klein')));
    } finally {
      bezig = false; stuur.disabled = false; veld.disabled = false; teken(); veld.focus();
    }
  }

  function verstuur() {
    if (bezig) return;
    // Romaji met spaties ('watashi ha ...') wordt gewone Japanse tekst zonder spaties.
    const tekst = (kanaAan.checked ? romajiToKana(veld.value, true).replace(/\s+/g, '') : veld.value).trim();
    if (!tekst) { status.replaceChildren(h('span', { class: 'klein-tekst' }, 'Typ eerst iets, of kies een van de suggesties.')); veld.focus(); return; }
    veld.value = '';
    beurten.push({ rol: 'jij', tekst: tekst.slice(0, 300) });
    sfx.tap();
    vraag();
  }

  function spreek() {
    micKnop.disabled = true; micKnop.textContent = 'Luistert…';
    listen({
      onResult: (alts) => { kanaAan.checked = true; veld.value = alts[0]; veld.focus(); status.replaceChildren(); },
      onError: (msg) => { status.replaceChildren(h('span', { class: 'klein-tekst' }, msg)); },
      onEnd: () => { micKnop.disabled = false; micKnop.textContent = 'Spreek in'; },
    });
  }

  function terugdraaien() {
    if (bezig) return;
    let weg = null;
    if (beurten[beurten.length - 1]?.rol === 'ai') beurten.pop();
    if (beurten[beurten.length - 1]?.rol === 'jij') weg = beurten.pop();
    if (!weg) { toast('Er is nog niets om terug te draaien.'); return; }
    veld.value = weg.tekst; kanaAan.checked = true;
    sfx.terug(); teken(); veld.focus();
    toast('Je laatste beurt is teruggedraaid. Pas je antwoord aan en verstuur opnieuw.');
  }

  const vertaalAan = h('input', { type: 'checkbox', id: 'vertaalaan', onchange: (e) => { vertalingAan = e.target.checked; teken(); } });
  root.replaceChildren(
    h('div', { class: 'praten-kop' },
      h('div', {}, h('h1', {}, situatie.titel), h('p', { class: 'klein-tekst zacht' }, stof.aantal < 20 ? 'Je kent nog weinig woorden. Dat geeft niet: de gesprekspartner houdt het heel simpel.' : `Op jouw niveau, met woorden die je kent (${stof.aantal}).`)),
      h('div', { class: 'rij' },
        knop('Beurt terugdraaien', terugdraaien, 'klein'),
        knop('Ander gesprek', () => { gesprek = null; renderPraten(root); }, 'klein'))),
    lijst, status, kansen, form,
    h('label', { class: 'klein-tekst', for: 'vertaalaan', style: { display: 'block', marginTop: '12px' } }, vertaalAan, ' Vertalingen altijd tonen'),
  );
  teken();
  if (!beurten.length) vraag(); else veld.focus();
}
