// Invoerveld voor gesprekken: romaji wordt kana (uit te zetten om Nederlands te typen), of je spreekt in.
import { h, knop } from './ui.js';
import { romajiToKana } from './kana-util.js';
import { micSupported, listen } from './audio.js';

let nr = 0;
export function antwoordVeld({ onVerstuur, onLeeg, onMelding, label = 'Jouw antwoord', placeholder = 'Typ in romaji, bv. konnichiwa', regels = 1, knopTekst = 'Verstuur' }) {
  const id = 'kanaaan' + ++nr;
  const veld = h(regels > 1 ? 'textarea' : 'input', { class: 'veld praat-veld', type: regels > 1 ? null : 'text', rows: regels > 1 ? regels : null, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', lang: 'ja', placeholder, 'aria-label': label });
  const kana = h('input', { type: 'checkbox', checked: true, id });
  const stuur = knop(knopTekst, null, 'hoofd', { type: 'submit' });
  const mic = micSupported() ? knop('Spreek in', () => {
    mic.disabled = true; mic.textContent = 'Luistert…';
    listen({
      onResult: (alts) => { kana.checked = true; veld.value = regels > 1 && veld.value ? veld.value.trimEnd() + alts[0] : alts[0]; veld.focus(); },
      onError: (m) => onMelding?.(m),
      onEnd: () => { mic.disabled = false; mic.textContent = 'Spreek in'; },
    });
  }, 'stil', { 'aria-label': 'Antwoord inspreken' }) : null;
  veld.addEventListener('input', () => {
    if (!kana.checked) return;
    const eind = veld.selectionStart === veld.value.length;
    const c = romajiToKana(veld.value);
    if (c !== veld.value) { veld.value = c; if (eind) veld.setSelectionRange(c.length, c.length); }
  });
  const lees = () => (kana.checked ? romajiToKana(veld.value, true).replace(/[^\S\n]+/g, '') : veld.value).trim();
  const el = h('form', { class: 'praat-balk', onsubmit: (e) => { e.preventDefault(); const t = lees(); if (!t) { onLeeg?.(); veld.focus(); return; } onVerstuur(t); } },
    veld, h('div', { class: 'rij' }, stuur, mic),
    h('label', { class: 'klein-tekst praat-kana', for: id }, kana, ' Romaji omzetten naar kana', h('span', { class: 'zacht' }, ' (は typ je als ha, を als wo; zet uit om Nederlands te typen)')));
  return {
    el, veld, lees,
    zet: (t) => { kana.checked = true; veld.value = t; veld.focus(); },
    leeg: () => { veld.value = ''; },
    kana: (aan) => { kana.checked = aan; veld.placeholder = aan ? placeholder : 'Typ in het Nederlands'; },
    bezig: (b) => { stuur.disabled = b; veld.disabled = b; if (mic) mic.disabled = b; },
    focus: () => veld.focus({ preventScroll: true }),
  };
}
