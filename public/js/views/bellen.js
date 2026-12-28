// Praten met je stem: de gesprekspartner spreekt, daarna gaat de microfoon vanzelf open en antwoord je hardop.
import { h, knop, rubyHTML, plainJP, readingJP } from '../ui.js';
import { sfx, speak, stil, listen, ttsSupported, hasJapaneseVoice } from '../audio.js';
import { get } from '../store.js';

let stopAlles = null;
window.addEventListener('hashchange', () => stopAlles?.());

export function toonBellen(root, gesprek, { beurt, verslag, typen, stoppen }) {
  stopAlles?.();
  const { situatie, beurten } = gesprek;
  let oor = null, nr = 0, bezig = false, weg = false, tekstAan = false;
  const klank = ttsSupported() && hasJapaneseVoice() && get().settings.tts !== false;

  const stand = h('p', { class: 'bel-stand', 'aria-live': 'polite' });
  const zin = h('div', { class: 'bel-zin' });
  const onder = h('div', { class: 'bel-onder' });
  const mic = h('button', { type: 'button', class: 'bel-mic', onclick: tik, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' });
  const klaar = knop('Klaar, kijk hoe het ging', afronden, 'klein');

  const laatsteAI = () => [...beurten].reverse().find((b) => b.rol === 'ai');
  const laatsteJij = () => [...beurten].reverse().find((b) => b.rol === 'jij');

  // Eén toestand tegelijk: praat, luister, denk of wacht (op een tik).
  function zet(toestand, tekst) {
    mic.dataset.toestand = toestand;
    mic.disabled = toestand === 'denk';
    mic.setAttribute('aria-label', toestand === 'luister' ? 'Stop met luisteren' : 'Begin met praten');
    stand.textContent = tekst;
  }

  function teken() {
    const ai = laatsteAI(), jij = laatsteJij();
    zin.replaceChildren();
    if (ai && (tekstAan || !klank)) zin.append(h('p', { class: 'zin', lang: 'ja', html: rubyHTML(ai.reply.jp) }), h('p', { class: 'klein-tekst zacht' }, ai.reply.nl));
    onder.replaceChildren();
    if (jij) {
      const f = jij.feedback;
      onder.append(h('p', { class: 'klein-tekst' }, h('span', { class: 'zacht' }, 'Jij zei: '), h('span', { lang: 'ja' }, jij.tekst)));
      if (f?.fout) onder.append(h('p', { class: 'nakijk fout' }, f.uitleg, f.beter ? h('span', { class: 'beter', lang: 'ja', html: ' ' + rubyHTML(f.beter) }) : ''));
    }
    klaar.hidden = beurten.filter((b) => b.rol === 'jij').length < 3;
  }

  function stopOor() { nr++; oor?.abort(); oor = null; }

  function luister() {
    if (weg || bezig) return;
    stopOor(); stil();
    const deze = ++nr;
    let gehoord = false, melding = '';
    zet('luister', 'Ik luister. Praat maar.');
    try {
      oor = listen({
        onResult: (alts) => { if (deze !== nr) return; gehoord = true; oor = null; beurten.push({ rol: 'jij', tekst: alts[0].slice(0, 300) }); vraag(); },
        onError: (m) => { melding = m; },
        onEnd: () => { if (deze !== nr || gehoord) return; oor = null; zet('wacht', melding || 'Tik op de microfoon en praat.'); },
      });
      if (!oor) zet('wacht', melding);
    } catch { zet('wacht', 'Tik op de microfoon en praat.'); }
  }

  function zeg(rate = 0.9) {
    const ai = laatsteAI();
    if (!ai || bezig) return;
    stopOor();
    if (!klank) { zet('wacht', 'Tik op de microfoon en antwoord.'); return; }
    const deze = nr;
    zet('praat', 'Luister… (tik om te antwoorden)');
    speak(readingJP(ai.reply.jp), { rate, onend: () => { if (!weg && deze === nr) luister(); } });
  }

  function tik() {
    sfx.tap();
    if (mic.dataset.toestand === 'luister') { stopOor(); zet('wacht', 'Tik op de microfoon en praat.'); }
    else if (!beurten.length || beurten[beurten.length - 1].rol === 'jij') vraag();
    else luister();
  }

  async function vraag() {
    if (weg) return;
    bezig = true; stopOor(); zet('denk', 'Even denken…'); teken();
    try {
      await beurt();
      bezig = false;
      if (weg) return;
      teken(); zeg();
    } catch (e) {
      bezig = false;
      if (!weg) zet('wacht', e.message + ' Tik om het opnieuw te proberen.');
    }
  }

  async function afronden() {
    if (bezig) return;
    bezig = true; stopOor(); stil(); zet('denk', 'Even terugkijken op het gesprek…');
    try { await verslag(stand); }
    catch (e) { bezig = false; zet('wacht', e.message); }
  }

  function hulp() {
    const ai = laatsteAI();
    if (!ai?.suggestions?.length) return;
    stopOor(); stil(); if (!bezig) zet('wacht', 'Zeg er een na, of iets van jezelf. Tik dan op de microfoon.');
    onder.replaceChildren(h('p', { class: 'klein-tekst zacht' }, 'Je zou kunnen zeggen:'), ...ai.suggestions.slice(0, 2).map((x) => h('button', { type: 'button', class: 'kans', onclick: () => { stopOor(); speak(readingJP(x.jp)); } }, h('span', { lang: 'ja', html: rubyHTML(x.jp) }), h('small', {}, x.nl))));
  }

  const eind = () => { weg = true; stopOor(); stil(); if (stopAlles === eind) stopAlles = null; };
  stopAlles = eind;

  const tekstKnop = knop('Toon tekst', () => { tekstAan = !tekstAan; tekstKnop.textContent = tekstAan ? 'Verberg tekst' : 'Toon tekst'; teken(); }, 'klein', { hidden: !klank });
  root.replaceChildren(h('div', { class: 'rit rit-scherm' },
    h('div', { class: 'rit-balk' }, h('strong', {}, situatie.titel), h('span', { class: 'bel-ruimte' }),
      h('button', { type: 'button', class: 'rit-sluit', 'aria-label': 'Gesprek stoppen', title: 'Gesprek stoppen', onclick: () => { eind(); stoppen(); }, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' })),
    h('div', { class: 'rit-vak' }, h('div', { class: 'kaart bel-kaart' },
      situatie.doelen.length ? h('ol', { class: 'doelen', 'aria-label': 'Wat je wilt bereiken' }, situatie.doelen.map((d) => h('li', {}, d))) : null,
      h('div', { class: 'bel-midden' }, zin, mic, stand, onder),
      h('div', { class: 'bel-knoppen' }, klank ? knop('Nog eens', () => zeg(), 'klein') : null, klank ? knop('Langzamer', () => zeg(0.7), 'klein') : null, tekstKnop, knop('Help', hulp, 'klein'),
        knop('Typen', () => { eind(); typen(); }, 'klein'), klaar)))));
  window.scrollTo(0, 0);
  teken();
  // Terug op deze pagina: niet opnieuw vragen wat er al is.
  if (!beurten.length || beurten[beurten.length - 1].rol === 'jij') vraag(); else zet('wacht', 'Tik op de microfoon en antwoord.');
}
