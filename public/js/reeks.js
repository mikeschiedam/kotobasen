// Een reeks: een kort rijtje vragen buiten de herhalingen om, voor de trainers op de pagina Oefenen.
// Elke vraag haal je zelf op (typen, bouwen of hardop zeggen). Wat fout ging, komt aan het eind nog één keer terug.
import { update, today } from './store.js';
import { sfx, speak, ttsSupported } from './audio.js';
import { h, knop, luisterKnop, rubyHTML, plainJP, formatDuur, naar } from './ui.js';
import { romajiToKana, kanaMatches } from './kana-util.js';

export const schud = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const kies = (a) => a[Math.floor(Math.random() * a.length)];

// Bewaar wat je oefende. Telt mee als activiteit van vandaag, niet voor het herhaalschema.
export function bewaarOefening({ s, v = '', n, ok, ms = 0 }) {
  if (!n) return;
  update((st) => {
    (st.oefen ||= []).push({ t: Date.now(), s, v, n, ok, ms: Math.round(ms) });
    const d = (st.daily[today()] ||= { reviews: 0, correct: 0, nieuw: 0, ms: 0 });
    d.oefen = (d.oefen || 0) + n; d.ms += Math.min(Math.round(ms), 36e5);
  });
}

// Toetsen voor de lopende reeks: Enter = verder of controleer. Eén luisteraar, die zichzelf opruimt.
let enter = null;
let wortel = null;
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !enter || !wortel?.isConnected || e.isComposing || e.repeat) return;
  if (document.activeElement?.tagName === 'TEXTAREA') return;
  e.preventDefault(); enter();
});
export function zetEnter(el, fn) { wortel = el; enter = fn; }
// Ga je weg uit een oefening, dan mag Enter op de volgende pagina niets meer met de oude doen.
window.addEventListener('hashchange', () => { enter = null; });

// Een invoerveld met live omzetting naar kana.
export function kanaVeld({ placeholder = 'Typ in romaji, het wordt kana', kana = true, modus } = {}) {
  const inp = h('input', { class: 'invoer', type: 'text', inputmode: modus, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder, 'aria-label': placeholder, lang: kana ? 'ja' : 'nl' });
  if (kana) inp.addEventListener('input', () => {
    const eind = inp.selectionStart === inp.value.length;
    const c = romajiToKana(inp.value);
    if (c !== inp.value) { inp.value = c; if (eind) inp.setSelectionRange(c.length, c.length); }
  });
  return inp;
}

// Vraagsoorten:
//   { typ: 'typ', kop, vraag: Node|string, sub, spreek, goed: [kana, …], check, juist: html, uitleg, cijfers: bool }
//   { typ: 'blokjes', kop, vraag, blokjes: […], ook, juist, spreek }
//   { typ: 'zelf', kop, vraag, hint, antwoord: () => Node, spreek }
export function startReeks(root, { titel, soort, variant = '', vragen, terug = 'oefenen', opnieuw, klaar }) {
  const lijst = [...vragen];
  const start = Date.now();
  let i = 0, goed = 0, totaal = 0;
  const missers = [];

  const toon = () => {
    if (i >= lijst.length) return einde();
    const v = lijst[i];
    root.innerHTML = '';
    window.scrollTo(0, 0);
    const kaart = h('div', { class: 'kaart' });
    const wrap = h('div', { class: 'rit rit-scherm' },
      h('div', { class: 'rit-balk' }, h('strong', {}, titel),
        h('div', { class: 'spoor', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': lijst.length, 'aria-valuenow': i, 'aria-label': 'Voortgang', style: { '--p': i / lijst.length } }, h('span', { class: 'spoor-bed' }), h('span', { class: 'gereden' })),
        h('span', { class: 'teller' }, `${i} van ${lijst.length}`),
        h('span', { class: 'reeks-plek' }),
        h('button', { type: 'button', class: 'rit-sluit', 'aria-label': 'Stoppen', title: 'Stoppen', onclick: () => (totaal ? einde(true) : naar(terug)), html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' })),
      h('div', { class: 'rit-vak' }, kaart));
    root.append(wrap);
    const midden = h('div', { class: 'kaart-midden' });
    const onder = h('div', {});
    kaart.append(h('div', { class: 'kaart-kop' }, h('span', { class: 'soort' }, v.kop || titel), h('span', {}, v.herkansing ? 'Nog een keer' : '')), midden);
    midden.append(typeof v.vraag === 'string' ? h('div', { class: 'vraag' }, v.vraag) : v.vraag);
    if (v.sub) midden.append(h('div', { class: 'vraag-sub' }, v.sub));
    if (v.spreek && v.typ !== 'zelf' && v.hoor) { midden.append(luisterKnop(() => speak(v.spreek), 'Nog een keer')); setTimeout(() => speak(v.spreek), 200); }

    let af = false;
    const beantwoord = (ok, { gegeven, zelf, juist = v.juist, uitleg = ok ? null : v.uitleg, sterk } = {}) => {
      if (af) return;
      af = true;
      ok ? sfx.goed() : sfx.fout();
      if (!v.herkansing) { totaal++; if (ok) goed++; else missers.push(v); }
      if (!ok && !v.herkansing) lijst.push({ ...v, herkansing: true });
      const verder = () => { i++; toon(); };
      if (zelf && ok) { setTimeout(verder, 350); zetEnter(root, null); return; }
      kaart.classList.toggle('is-fout', !ok);
      const verderKnop = knop(['Verder', h('span', { class: 'toets' }, 'Enter')], verder, 'hoofd');
      const fb = h('div', { class: 'terugkoppeling' + (ok ? '' : ' fout'), role: 'status' },
        h('div', { class: 'oordeel' }, h('span', { class: 'oordeel-stempel', 'aria-hidden': 'true' }, ok ? '正' : '誤'), h('span', { class: 'oordeel-tekst' }, ok ? 'Goed' : 'Nog niet goed')),
        juist ? h('p', { class: 'juist-antwoord' }, ok ? '' : 'Goed is: ', h('b', { class: 'jp', lang: 'ja', html: juist }), !ok && gegeven ? h('span', { class: 'zacht' }, `. Jij gaf "${gegeven}".`) : null) : null,
        uitleg ? h('p', { class: 'reeks-uitleg', html: rubyHTML(uitleg) }) : null,
        sterk ? h('p', { class: 'klein-tekst zacht' }, 'Voorbeeld: ', h('span', { class: 'jp', lang: 'ja', html: sterk })) : null,
        v.nl ? h('p', { class: 'zacht klein-tekst' }, v.nl) : null,
        v.spreek && ttsSupported() ? luisterKnop(() => speak(v.spreek)) : null,
        h('div', { class: 'rij fb-verder' }, verderKnop,
          !ok && gegeven ? knop('Was een tikfout', () => { if (!v.herkansing) { goed++; missers.pop(); lijst.pop(); } else return verder(); verder(); }, 'stil') : null));
      if (ok && v.spreek && !v.hoor) speak(v.spreek);
      onder.replaceChildren(fb);
      zetEnter(root, verder);
      setTimeout(() => verderKnop.focus({ preventScroll: true }), 30);
      fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };

    if (v.typ === 'typ') {
      const inp = kanaVeld({ kana: !v.cijfers, placeholder: v.cijfers ? (v.plaats || 'Typ het in cijfers') : 'Typ in romaji, het wordt kana', modus: v.cijfers ? (v.modus || 'numeric') : undefined });
      const hulp = h('div', { class: 'invoer-hulp' }, v.hulp || (v.cijfers ? '' : 'nn voor ん, dubbele medeklinker voor っ.'));
      const nakijken = () => {
        if (af) return;
        const w = v.cijfers ? inp.value.trim() : romajiToKana(inp.value, true);
        if (!w) { hulp.textContent = 'Typ eerst een antwoord.'; inp.focus(); return; }
        inp.value = w; inp.readOnly = true;
        const uit = v.check ? v.check(w) : v.goed.some((g) => kanaMatches(g, w));
        const klaar = (ok, meer = {}) => { inp.classList.add(ok ? 'goed' : 'fout'); beantwoord(ok, { gegeven: w, ...meer }); };
        if (!(uit instanceof Promise)) { klaar(uit); return; }
        // Nakijken duurt even (AI). Lukt dat niet, dan zie je het voorbeeld en oordeel je zelf.
        zetEnter(root, null);
        hulp.replaceChildren(h('span', { class: 'laden' }), ' Wordt nagekeken…');
        uit.then((r) => {
          if (!root.contains(inp)) return;
          hulp.textContent = '';
          if (r.goed != null) { klaar(r.goed, r); return; }
          onder.replaceChildren(h('div', { class: 'terugkoppeling', role: 'status' }, r.melding ? h('p', { class: 'klein-tekst' }, r.melding) : null,
            h('p', { class: 'juist-antwoord' }, 'Voorbeeld: ', h('b', { class: 'jp', lang: 'ja', html: v.juist })), h('p', { class: 'bedenk-vraag' }, 'Klopt jouw zin ook?'),
            h('div', { class: 'rij fb-verder' }, knop('Ja', () => klaar(true), 'hoofd'), knop('Nee', () => klaar(false)))));
        });
      };
      kaart.append(h('div', { class: 'invoer-blok' }, inp, hulp, h('div', { class: 'rij knoppen-midden', style: { marginTop: '12px' } },
        knop(['Controleer', h('span', { class: 'toets' }, 'Enter')], nakijken, 'hoofd'), knop('Weet ik niet', () => { inp.readOnly = true; beantwoord(false); }, 'stil'))));
      zetEnter(root, nakijken);
      setTimeout(() => inp.focus(), 30);
    } else if (v.typ === 'blokjes') {
      const blok = blokjesVeld(v.blokjes);
      const nakijken = () => {
        if (af) return;
        if (blok.gekozen().length !== v.blokjes.length) { sfx.tap(); return; }
        const zin = blok.gekozen().map(plainJP).join('');
        blok.vast();
        beantwoord([v.blokjes, ...(v.ook || []).map((r) => r.map((x) => v.blokjes[x]))].some((r) => r.map(plainJP).join('') === zin), { gegeven: zin });
      };
      kaart.append(h('div', { class: 'invoer-blok' }, blok.el, h('div', { class: 'rij knoppen-midden', style: { marginTop: '16px' } },
        knop(['Controleer', h('span', { class: 'toets' }, 'Enter')], nakijken, 'hoofd'), knop('Weet ik niet', () => { blok.vast(); beantwoord(false); }, 'stil'))));
      zetEnter(root, nakijken);
    } else {
      const blok = h('div', { class: 'invoer-blok bedenk-blok' });
      const draai = () => {
        blok.replaceChildren(h('div', { class: 'bedenk-antwoord' }, v.antwoord()), h('p', { class: 'bedenk-vraag' }, v.oordeel || 'Wist je het?'),
          h('div', { class: 'keuzes bedenk-keuzes' },
            h('button', { type: 'button', class: 'keuze oordeel-knop is-nee', onclick: () => beantwoord(false, { zelf: true }) }, v.nee || 'Nog niet'),
            h('button', { type: 'button', class: 'keuze oordeel-knop is-ja', onclick: () => beantwoord(true, { zelf: true }) }, v.ja || 'Ja')));
        zetEnter(root, () => beantwoord(true, { zelf: true }));
      };
      v.maak?.(blok, { draai, beantwoord });
      if (!v.maak) {
        blok.append(h('p', { class: 'bedenk-hint' }, v.hint || 'Bedenk het antwoord, en draai dan de kaart om.'), h('div', { class: 'rij knoppen-midden' }, knop(['Toon antwoord', h('span', { class: 'toets' }, 'Enter')], draai, 'hoofd')));
        zetEnter(root, draai);
      }
      kaart.append(blok);
    }
    kaart.append(onder);
  };

  const einde = (vroeg = false) => {
    zetEnter(root, null);
    const ms = Date.now() - start;
    bewaarOefening({ s: soort, v: variant, n: totaal, ok: goed, ms });
    root.innerHTML = '';
    window.scrollTo(0, 0);
    if (klaar) { klaar({ goed, totaal, missers, vroeg, ms }); return; }
    if (!vroeg) sfx.vertrek();
    root.append(h('div', { class: 'rit' }, h('div', { class: 'bord einde' },
      h('h1', {}, goed === totaal ? 'Alles goed' : 'Klaar'),
      h('div', { class: 'cijfers' },
        h('div', {}, h('b', {}, `${goed} van ${totaal}`), h('span', {}, 'in één keer goed')),
        h('div', {}, h('b', {}, formatDuur(ms)), h('span', {}, 'geoefend'))),
      missers.length ? h('div', { class: 'reeks-missers' }, h('h2', {}, 'Nog even naar kijken'), h('ul', {}, missers.slice(0, 8).map((m) => h('li', {}, h('span', { class: 'jp', lang: 'ja', html: m.juist || '' }), ' ', h('span', { class: 'zacht' }, m.kort || m.nl || ''))))) : null,
      h('div', { class: 'rij knoppen-midden' }, opnieuw && !vroeg ? knop('Nog een reeks', opnieuw, 'hoofd') : null, knop('Terug', () => naar(terug), opnieuw && !vroeg ? 'stil' : 'hoofd')))));
    if (!vroeg && opnieuw) zetEnter(root, opnieuw);
  };
  if (!lijst.length) { naar(terug); return; }
  toon();
}

// Blokjes aantikken tot een zin. Geeft het element en wat er gekozen is.
export function blokjesVeld(blokjes, { onWijzig } = {}) {
  const doel = h('div', { class: 'blokjes-doel', 'aria-label': 'Jouw zin' });
  const bron = h('div', { class: 'blokjes-bron' });
  const orde = schud(blokjes.map((b, i) => ({ b, i })));
  const gekozen = [];
  let dicht = false;
  const teken = () => {
    doel.replaceChildren(...(gekozen.length ? gekozen.map((x, pos) => h('button', { type: 'button', class: 'blokje', lang: 'ja', html: rubyHTML(x.b), 'aria-label': 'Haal weg: ' + plainJP(x.b), onclick: () => { if (dicht) return; sfx.tap(); gekozen.splice(pos, 1); teken(); } })) : [h('span', { class: 'zacht klein-tekst' }, 'Tik de blokjes aan')]));
    bron.replaceChildren(...orde.filter((x) => !gekozen.includes(x)).map((x) => h('button', { type: 'button', class: 'blokje', lang: 'ja', html: rubyHTML(x.b), onclick: () => { if (dicht) return; sfx.tap(); gekozen.push(x); teken(); } })));
    onWijzig?.(gekozen.map((x) => x.b));
  };
  teken();
  return { el: h('div', {}, doel, bron), gekozen: () => gekozen.map((x) => x.b), vast: () => { dicht = true; } };
}
