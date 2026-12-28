// De trainers: maken op dit moment vragen uit de stof die je al hebt gehad. Geen vaste lijst, dus nooit hetzelfde rijtje.
// Elke functie geeft een lijst vragen terug voor startReeks (zie reeks.js).
import { get } from './store.js';
import { VOCAB } from './data/vocab.js';
import { GRAMMAR } from './data/grammar.js';
import { isIntroduced } from './engine.js';
import { WW_VORMEN, BN_VORMEN, vervoeg, varianten, regel } from './vervoegen.js';
import { getal, prijs, tijd, datum, tel, TELLERS } from './getallen.js';
import { h, esc, wordHTML, rubyHTML, plainJP, readingJP } from './ui.js';
import { kies, schud } from './reeks.js';
import { micSupported, listen, speak } from './audio.js';
import { normKana, distance } from './kana-util.js';

const ruby = (x) => (x.jp === x.kana ? esc(x.jp) : `<ruby>${esc(x.jp)}<rt>${esc(x.kana)}</rt></ruby>`);
const groot = (html) => h('div', { class: 'woord-groot', lang: 'ja', html });
const lesGehad = (id, s = get()) => isIntroduced('g:' + id, s);
// Neem bij voorkeur woorden die je kent; zijn dat er te weinig, vul dan aan met de eerste van de lijst.
function bekendEerst(lijst, min, s = get()) {
  const ken = lijst.filter((v) => isIntroduced(v.id, s));
  return ken.length >= min ? ken : [...ken, ...lijst.filter((v) => !ken.includes(v)).slice(0, min - ken.length)];
}

// ---------- Vervoegen ----------
export const VORMEN = [...WW_VORMEN.map((v) => ({ ...v, soort: 'ww', sleutel: 'ww-' + v.id })), ...BN_VORMEN.map((v) => ({ ...v, soort: 'bn', sleutel: 'bn-' + v.id }))];
// Welke vormen stel je standaard in: alles waarvan je de les hebt gehad, anders de eerste stap (ます).
export function standaardVormen(s = get()) {
  const gehad = VORMEN.filter((v) => lesGehad(v.les, s)).map((v) => v.sleutel);
  return gehad.length ? gehad : ['ww-masu'];
}
export function vervoegVragen(sleutels, n = 10, s = get()) {
  const vormen = VORMEN.filter((v) => sleutels.includes(v.sleutel));
  const ww = bekendEerst(VOCAB.filter((v) => v.pos === 'ww'), 12, s);
  const bn = bekendEerst(VOCAB.filter((v) => v.pos === 'bn' || v.pos === 'na'), 10, s);
  // De て-vorm oefen je alleen echt als alle uitgangen voorbijkomen: wissel daarom af op laatste klank.
  const perKlank = {};
  for (const w of schud(ww)) (perKlank[w.kana.slice(-1)] ||= []).push(w);
  const klanken = schud(Object.keys(perKlank));
  const gezien = new Set();
  const uit = [];
  let vi = 0;
  const orde = schud(vormen);
  for (let poging = 0; uit.length < n && poging < n * 12 && orde.length; poging++) {
    const vorm = orde[vi++ % orde.length];
    const w = vorm.soort === 'ww' ? kies(perKlank[klanken[poging % klanken.length]]) : kies(bn);
    if (w.kana === 'ある' && ['teiru', 'tai', 'mashou'].includes(vorm.id)) continue;
    if (['できる', '分かる', '要る', '違う'].includes(w.jp) && ['tai', 'mashou', 'teiru'].includes(vorm.id)) continue;
    const k = w.id + vorm.sleutel;
    if (gezien.has(k)) continue;
    gezien.add(k);
    const v = vervoeg(w, vorm.id);
    uit.push({
      typ: 'typ', kop: vorm.naam, vraag: h('div', {}, h('div', { class: 'vraag' }, vorm.uitleg), groot(wordHTML(w))), sub: w.nl,
      goed: varianten(v.kana), juist: ruby(v), uitleg: regel(w, vorm.id), spreek: v.kana, kort: `${w.jp}, ${vorm.naam}`,
    });
  }
  return uit;
}

// ---------- Getallen, prijzen, tijd, datum, tellen ----------
const tussen = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const GETAL_SOORTEN = [
  { id: 'getal', naam: 'Getallen' }, { id: 'prijs', naam: 'Prijzen' }, { id: 'tijd', naam: 'Hoe laat' }, { id: 'datum', naam: 'Datums' }, { id: 'tel', naam: 'Tellen' },
];
function maakGetal(soort) {
  if (soort === 'getal') return getal(kies([tussen(11, 99), tussen(11, 99), tussen(100, 999), tussen(1000, 9999), tussen(1, 9) * 100, tussen(1, 9) * 1000]));
  if (soort === 'prijs') return prijs(kies([tussen(1, 9) * 100, tussen(10, 99) * 10, tussen(10, 99) * 100, tussen(1, 9) * 1000 + tussen(0, 9) * 100, tussen(1, 9) * 10000, tussen(10, 30) * 1000]));
  if (soort === 'tijd') return tijd(tussen(1, 12), kies([0, 30, 5 * tussen(1, 11), tussen(1, 59)]));
  if (soort === 'datum') { const m = tussen(1, 12); return datum(m, kies([tussen(1, 10), tussen(1, 10), 14, 20, 24, tussen(11, 28)])); }
  const t = kies(TELLERS), n = tussen(1, 10), ding = kies(t.dingen);
  return { ...tel(t, n), teller: t, tekst: `${n} ${ding[n === 1 ? 0 : 1]}` };
}
const zelfdeTijd = (a, b) => { const p = (x) => x.replace(/[.\s]/g, ':').split(':').map(Number); const [u, m = 0] = p(a), [u2, m2 = 0] = p(b); return m === m2 && u % 12 === u2 % 12; };
export function getalVragen(soorten, n = 10) {
  const uit = [];
  const gezien = new Set();
  for (let i = 0; uit.length < n && i < n * 8; i++) {
    const soort = soorten[i % soorten.length];
    const g = maakGetal(soort);
    if (gezien.has(soort + g.kana)) continue;
    gezien.add(soort + g.kana);
    // Om en om: horen en het cijfer typen, of het cijfer zien en het Japans typen. Horen is wat je op het examen nodig hebt.
    const hoor = uit.length % 2 === 0;
    const uitleg = soort === 'tel' ? `Teller ${g.teller.naam}.` : null;
    if (hoor) {
      const [kop, plaats, check] = {
        getal: ['Welk getal hoor je?', 'Typ het getal', (w) => Number(w.replace(/[.\s,]/g, '')) === Number(g.cijfers)],
        prijs: ['Hoeveel yen hoor je?', 'Typ het bedrag', (w) => Number(w.replace(/[.\s,¥円]/g, '')) === Number(g.cijfers)],
        tijd: ['Hoe laat is het?', 'Typ de tijd, bv. 3:30', (w) => zelfdeTijd(w, g.cijfers)],
        datum: ['Welke datum hoor je?', 'Typ dag-maand, bv. 5-4', (w) => w.replace(/[\s/.]+/g, '-') === g.cijfers],
        tel: ['Hoeveel hoor je?', 'Typ het aantal', (w) => Number(w) === Number(g.cijfers)],
      }[soort];
      uit.push({ typ: 'typ', cijfers: true, modus: 'text', kop: 'Luisteren', vraag: kop, hoor: true, spreek: g.kana, plaats, check, juist: `${esc(g.cijfers)} <span class="zacht">(${ruby(g)})</span>`, uitleg, kort: g.nl || g.cijfers });
    } else {
      const toon = soort === 'prijs' ? '¥' + Number(g.cijfers).toLocaleString('nl-NL') : soort === 'tel' ? g.tekst : soort === 'datum' ? g.nl : soort === 'getal' ? Number(g.cijfers).toLocaleString('nl-NL') : g.cijfers;
      uit.push({ typ: 'typ', kop: 'Zeg het in het Japans', vraag: h('div', { class: 'betekenis-groot' }, toon), sub: soort === 'tel' ? `gebruik ${g.teller.id}` : null, goed: [g.kana, ...g.ook], juist: ruby(g), spreek: g.kana, uitleg, kort: toon });
    }
  }
  return uit;
}

// ---------- Partikels ----------
const PARTIKELS = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'より', 'や'];
const KLANK = { は: 'わ', を: 'お', へ: 'え' };
// Zinnen uit lessen die je hebt gehad; heb je er nog weinig, dan de eerste lessen.
function lessenKlaar(min, s = get()) {
  const gehad = GRAMMAR.filter((g) => lesGehad(g.id, s));
  return gehad.length >= min ? gehad : GRAMMAR.slice(0, min);
}
export function partikelVragen(n = 10, s = get()) {
  const alle = [];
  for (const g of lessenKlaar(6, s)) for (const e of g.oefeningen) {
    if (e.t !== 'zin') continue;
    e.blokjes.forEach((b, i) => { if (PARTIKELS.includes(b)) alle.push({ g, e, i, p: b }); });
  }
  // Ook de gaten uit de lessen zelf doen mee.
  for (const g of lessenKlaar(6, s)) for (const e of g.oefeningen) if (e.t === 'kies' && PARTIKELS.includes(e.opties[e.a])) alle.push({ g, q: e.q, nl: e.nl, p: e.opties[e.a] });
  // Verdeel over de partikels, zodat は en を niet alles vullen.
  const perP = {};
  for (const x of schud(alle)) (perP[x.p] ||= []).push(x);
  const uit = [];
  const ps = schud(Object.keys(perP));
  const gebruikt = new Set();
  for (let i = 0; uit.length < n && i < 200; i++) {
    const x = perP[ps[i % ps.length]].pop();
    if (!x) continue;
    const bron = x.q || x.e;
    if (gebruikt.has(bron)) continue;
    gebruikt.add(bron);
    const zinHtml = x.q ? rubyHTML(x.q).replace('＿', '<span class="gat">　</span>') : x.e.blokjes.map((b, j) => (j === x.i ? '<span class="gat">　</span>' : rubyHTML(b))).join('') + '。';
    const heel = x.q ? x.q.replace('＿', x.p) : x.e.blokjes.join('') + '。';
    // に en へ zijn bij een richting allebei goed.
    const goed = [x.p, KLANK[x.p], ...(x.p === 'へ' || (x.p === 'に' && /(行|帰|来)\[/.test(heel)) ? ['に', 'へ', 'え'] : [])].filter(Boolean);
    uit.push({ typ: 'typ', kop: 'Welk partikel mist er?', vraag: h('div', { class: 'zin-groot', lang: 'ja', html: zinHtml }), sub: x.nl || x.e.nl, goed: [...new Set(goed)], juist: rubyHTML(heel), spreek: readingJP(heel), uitleg: `Zie de les ${x.g.titel}.`, kort: x.nl || x.e.nl, hulp: 'は mag je ook als "wa" typen, を als "o" en へ als "e".' });
  }
  return uit;
}

// ---------- Zinnen bouwen en nazeggen ----------
export function zinVragen(n = 8, s = get()) {
  const alle = lessenKlaar(6, s).flatMap((g) => g.oefeningen.filter((e) => e.t === 'zin' && e.blokjes.length >= 3).map((e) => ({ g, e })));
  return schud(alle).slice(0, n).map(({ g, e }) => ({
    typ: 'blokjes', kop: g.titel, vraag: h('div', { class: 'betekenis-groot', style: { fontSize: '1.4rem' } }, e.nl), blokjes: e.blokjes, ook: e.ook,
    juist: e.blokjes.map(rubyHTML).join(''), spreek: readingJP(e.blokjes.join('')), nl: e.nl, kort: e.nl,
  }));
}
export function nazegVragen(n = 8, s = get()) {
  const alle = lessenKlaar(6, s).flatMap((g) => g.voorbeelden.map(([jp, nl]) => ({ jp, nl })));
  return schud(alle).slice(0, n).map(({ jp, nl }) => {
    const klank = readingJP(jp);
    return {
      typ: 'zelf', kop: 'Nazeggen', vraag: 'Luister, en zeg het hardop na.', spreek: klank, juist: rubyHTML(jp), kort: nl, nl,
      oordeel: 'Klonk het hetzelfde?', ja: 'Ja', nee: 'Nog niet',
      antwoord: () => h('div', {}, h('div', { class: 'zin-groot', lang: 'ja', html: rubyHTML(jp) }), h('p', { class: 'zacht' }, nl)),
      maak: (blok, acties) => nazegBlok(blok, { jp, klank, ...acties }),
    };
  });
}
function nazegBlok(blok, { jp, klank, draai, beantwoord }) {
  const status = h('p', { class: 'invoer-hulp', 'aria-live': 'polite' }, 'Eerst alleen luisteren, zonder te lezen.');
  const speel = (rate) => speak(klank, { rate });
  const rij = h('div', { class: 'rij knoppen-midden' },
    h('button', { type: 'button', class: 'knop', onclick: () => speel(0.9) }, 'Nog een keer'),
    h('button', { type: 'button', class: 'knop stil', onclick: () => speel(0.65) }, 'Langzaam'));
  blok.append(rij, status);
  if (micSupported() && get().settings.mic) {
    const mic = h('button', { type: 'button', class: 'knop hoofd' }, 'Spreek na');
    mic.addEventListener('click', () => {
      mic.disabled = true; mic.textContent = 'Luistert…';
      listen({
        onResult: (alts) => {
          // De herkenning schrijft kanji of kana: vergelijk met allebei, en wees mild bij één teken verschil.
          const doel = [normKana(klank), normKana(plainJP(jp))];
          const raak = alts.some((a) => doel.some((d) => distance(normKana(a), d) <= Math.max(1, Math.floor(d.length * 0.15))));
          status.textContent = 'Gehoord: ' + alts[0];
          if (raak) beantwoord(true, { gegeven: alts[0] }); else { mic.disabled = false; mic.textContent = 'Nog eens inspreken'; }
        },
        onError: (m) => { status.textContent = m; mic.disabled = false; mic.textContent = 'Opnieuw proberen'; },
        onEnd: () => { mic.disabled = false; if (mic.textContent === 'Luistert…') mic.textContent = 'Spreek na'; },
      });
    });
    rij.append(mic);
  }
  blok.append(h('div', { class: 'rij knoppen-midden' }, h('button', { type: 'button', class: 'knop' + (micSupported() && get().settings.mic ? ' stil' : ' hoofd'), onclick: draai }, 'Laat de zin zien')));
  setTimeout(() => speel(0.9), 250);
}
