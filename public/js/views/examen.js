// Proefexamen N5: drie delen met een klok, vragen zoals op het echte examen, en een geschatte uitslag.
import { get, update } from '../store.js';
import { h, knop, rubyHTML, readingJP, plainJP, naar, formatDuur } from '../ui.js';
import { sfx, speelGesprek, stil, ttsSupported, hasJapaneseVoice, stemKlaar } from '../audio.js';
import { maakExamen, kijkNa, VORM, DEELNAAM, GRENS, GROEPNAAM, GROEPLINK } from '../examen.js';
import { terugLink } from './oefenen.js';

let ex = null; // het lopende examen: { examen, deel, vraag, antwoorden, eind, start, fase: 'pauze' | 'bezig' | 'uitslag' }
let klok = null, stop = null;
const stopGeluid = () => { stop?.(); stop = null; };
const opruimen = () => { clearInterval(klok); klok = null; if (stop) { stopGeluid(); stil(); } };
window.addEventListener('hashchange', opruimen);

// ⟦woord⟧ wordt een onderstreept woord zonder leeshulp.
const vraagHTML = (t) => rubyHTML(t).replace(/⟦(.+?)⟧/g, '<u class="onderstreept">$1</u>');

export async function renderExamen(root) {
  if (ex?.fase === 'bezig') return toonVraag(root);
  if (ex?.fase === 'pauze') return toonPauze(root);
  if (ex?.fase === 'uitslag') return toonUitslag(root);
  toonBegin(root);
}

function toonBegin(root) {
  const s = get();
  const eerder = (s.examens || []).slice(-5).reverse();
  const begin = async (soort) => {
    await stemKlaar;
    const klank = ttsSupported() && hasJapaneseVoice() && s.settings.tts !== false;
    const oud = (s.examens || []).slice(-1)[0]?.ids || [];
    ex = { examen: maakExamen(soort, oud, klank), deel: 0, vraag: 0, antwoorden: {}, ms: 0, fase: 'pauze', klank };
    toonPauze(root);
  };
  const opties = (soort, tekst) => { const v = VORM[soort]; const min = Object.values(v.min).reduce((a, b) => a + b); return h('button', { type: 'button', class: 'kaartje', onclick: () => { sfx.tap(); begin(soort); } }, h('b', {}, `${v.naam}, ongeveer ${min} minuten`), h('span', {}, tekst)); };
  root.replaceChildren(terugLink(), h('h1', { class: 'pagina-kop' }, 'Proefexamen N5'),
    h('p', {}, 'Dezelfde opbouw als het echte examen: woorden, grammatica en lezen, luisteren. Alleen hier kies je uit antwoorden, omdat het examen dat ook doet. Je ziet pas aan het eind wat goed was.'),
    h('div', { class: 'kaartjes kaartjes-vier' }, opties('kort', 'Een snelle peiling, ook halverwege nuttig.'), opties('vol', 'Net als op de examendag. Je kunt tussen de delen pauze nemen.')),
    h('p', { class: 'klein-tekst zacht', style: { marginTop: '16px' } }, `Geslaagd is ${GRENS.totaal} van de 180 punten, met minstens ${GRENS.taal} van 120 voor taal en lezen en ${GRENS.luister} van 60 voor luisteren. Het echte examen gebruikt een eigen puntenschaal; de uitslag hier is een schatting.`),
    eerder.length ? h('section', { class: 'bord oefen-groep', style: { marginTop: '16px' } }, h('h2', {}, 'Eerder gemaakt'), h('ul', { class: 'examen-lijst' }, eerder.map((e) => h('li', {}, h('span', {}, new Date(e.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })), h('span', { class: 'zacht' }, e.vol ? 'volledig' : 'kort'), h('b', {}, e.totaal == null ? `${e.taal} van 120` : `${e.totaal} van 180`))))) : null);
}

function toonPauze(root) {
  opruimen();
  const d = ex.examen.delen[ex.deel];
  const start = () => { ex.fase = 'bezig'; ex.vraag = 0; ex.antwoorden[d.id] ||= []; ex.start = Date.now(); ex.eind = Date.now() + d.min * 60000; toonVraag(root); };
  root.replaceChildren(h('div', { class: 'rit' }, h('div', { class: 'bord einde' },
    h('p', { class: 'zacht' }, `Deel ${ex.deel + 1} van ${ex.examen.delen.length}`), h('h1', {}, DEELNAAM[d.id]),
    h('p', { class: 'midden-tekst' }, d.id === 'luister' ? `${d.vragen.length} vragen, ongeveer ${d.min} minuten. Je hoort alles één keer. Zet je geluid aan.` : `${d.vragen.length} vragen in ${d.min} minuten. Je mag terugbladeren.`),
    !ex.klank && ex.deel === 0 ? h('p', { class: 'melding' }, 'Er is geen Japanse stem gevonden, dus het luisterdeel valt weg. Je krijgt dan alleen een uitslag voor taal en lezen.') : null,
    h('div', { class: 'rij knoppen-midden' }, knop('Begin', start, 'hoofd groot'), knop('Stoppen', () => { ex = null; naar('examen'); }, 'stil')))));
}

function sluitDeel(root) {
  opruimen();
  ex.ms += Date.now() - ex.start;
  if (ex.deel + 1 < ex.examen.delen.length) { ex.deel++; ex.fase = 'pauze'; return toonPauze(root); }
  const r = kijkNa(ex.examen, ex.antwoorden);
  ex.uitslag = r; ex.fase = 'uitslag';
  update((s) => { (s.examens ||= []).push({ t: Date.now(), vol: ex.examen.soort === 'vol', delen: r.delen, taal: r.taal, luister: r.luister, totaal: r.totaal, geslaagd: r.geslaagd, ms: ex.ms, ids: ex.examen.ids }); });
  sfx.vertrek();
  toonUitslag(root);
}

function toonVraag(root) {
  opruimen();
  const d = ex.examen.delen[ex.deel], v = d.vragen[ex.vraag], ant = (ex.antwoorden[d.id] ||= []);
  const luister = d.id === 'luister';
  const laatste = ex.vraag === d.vragen.length - 1;
  const klokEl = h('span', { class: 'teller examen-klok', role: 'timer' });
  const tik = () => {
    if (!root.isConnected || ex?.fase !== 'bezig') { clearInterval(klok); return; }
    const over = Math.max(0, ex.eind - Date.now());
    klokEl.textContent = `${Math.floor(over / 60000)}:${String(Math.floor(over / 1000) % 60).padStart(2, '0')}`;
    klokEl.classList.toggle('is-krap', over < 60000);
    // Bij luisteren loopt de klok mee, maar mag je de laatste vragen afmaken.
    if (!over && !luister) sluitDeel(root);
  };
  tik(); klok = setInterval(tik, 1000);

  const ga = (n) => { ex.vraag = n; toonVraag(root); };
  const verder = () => {
    if (!laatste) return ga(ex.vraag + 1);
    const open = d.vragen.findIndex((_, i) => ant[i] == null);
    if (open >= 0 && !luister && !verder.zeker) { verder.zeker = true; hint.textContent = `Nog ${d.vragen.filter((_, i) => ant[i] == null).length} open. Tik nog eens om toch af te ronden.`; ganaar.hidden = false; ganaar.onclick = () => ga(open); return; }
    sluitDeel(root);
  };
  const hint = h('p', { class: 'invoer-hulp', 'aria-live': 'polite' });
  const ganaar = h('button', { type: 'button', class: 'knop klein', hidden: true }, 'Naar de open vraag');
  const lang = !v.gesproken && v.opties.some((o) => plainJP(o).length > 9);
  const keuzes = h('div', { class: 'keuzes examen-keuzes' + (lang ? ' is-lang' : ' kort'), role: 'radiogroup', 'aria-label': 'Antwoorden' }, v.opties.map((o, i) => h('button', { type: 'button', class: 'keuze' + (ant[ex.vraag] === i ? ' is-gekozen' : ''), role: 'radio', 'aria-checked': String(ant[ex.vraag] === i), lang: v.gesproken ? null : 'ja',
    onclick: (e) => { sfx.tap(); ant[ex.vraag] = i; keuzes.querySelectorAll('.keuze').forEach((k) => { const zelf = k === e.currentTarget; k.classList.toggle('is-gekozen', zelf); k.setAttribute('aria-checked', String(zelf)); }); }, html: v.gesproken ? String(i + 1) : rubyHTML(o) })));

  const midden = h('div', { class: 'examen-midden' }, h('p', { class: 'examen-opdracht' }, v.opdracht),
    v.tekst ? h('div', { class: 'examen-tekst' + (v.info ? ' is-info' : ''), lang: 'ja' }, v.tekst.map((r) => h('p', { html: vraagHTML(r) }))) : null,
    v.zin ? h('p', { class: 'examen-zin', lang: 'ja', html: vraagHTML(v.zin) }) : null);
  if (luister) {
    const status = h('p', { class: 'examen-status', 'aria-live': 'polite' }, 'Luister…');
    midden.append(status);
    const regels = v.geluid.map((g) => ({ tekst: readingJP(g.jp), stem: g.stem, pauze: g.pauze }));
    const nr = ex.vraag;
    setTimeout(() => { if (ex?.fase === 'bezig' && ex.vraag === nr && status.isConnected) stop = speelGesprek(regels, { rate: 0.95, onend: () => { stop = null; status.textContent = 'Kies je antwoord.'; } }); }, 500);
  }
  const kaart = h('div', { class: 'kaart examen-kaart' }, h('div', { class: 'examen-rol' }, midden, keuzes), h('div', { class: 'examen-voet' }, hint, h('div', { class: 'rij' }, ganaar, !luister && ex.vraag ? knop('Vorige', () => ga(ex.vraag - 1)) : null, knop(laatste ? 'Deel afronden' : 'Volgende', verder, 'hoofd'))));
  root.replaceChildren(h('div', { class: 'rit rit-scherm' },
    h('div', { class: 'rit-balk' }, h('strong', {}, DEELNAAM[d.id]),
      h('div', { class: 'spoor', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': d.vragen.length, 'aria-valuenow': ex.vraag + 1, 'aria-label': 'Voortgang', style: { '--p': (ex.vraag + 1) / d.vragen.length } }, h('span', { class: 'spoor-bed' }), h('span', { class: 'gereden' })),
      h('span', { class: 'teller' }, `${ex.vraag + 1} van ${d.vragen.length}`), h('span', { class: 'reeks-plek' }, klokEl),
      h('button', { type: 'button', class: 'rit-sluit', 'aria-label': 'Examen stoppen', title: 'Examen stoppen', onclick: () => stopVraag(root), html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' })),
    h('div', { class: 'rit-vak' }, kaart)));
  window.scrollTo(0, 0);
}

function stopVraag(root) {
  opruimen();
  const over = Math.max(0, ex.eind - Date.now());
  root.replaceChildren(h('div', { class: 'rit' }, h('div', { class: 'bord einde' }, h('h1', {}, 'Examen stoppen?'), h('p', { class: 'midden-tekst' }, 'Je antwoorden worden dan niet bewaard.'),
    h('div', { class: 'rij knoppen-midden' }, knop('Verder met het examen', () => { ex.eind = Date.now() + over; toonVraag(root); }, 'hoofd'), knop('Stoppen', () => { ex = null; naar('oefenen'); }, 'stil')))));
}

function toonUitslag(root) {
  opruimen();
  const r = ex.uitslag, e = ex.examen;
  const balk = (naam, n, max, grens) => h('div', { class: 'uitslag-balk' }, h('span', {}, naam), h('span', { class: 'ub-getal' }, `${n} van ${max}`),
    h('span', { class: 'ub-spoor', role: 'img', 'aria-label': `${n} van ${max}, nodig is ${grens}` }, h('span', { style: { width: (n / max) * 100 + '%' } }), h('i', { style: { left: (grens / max) * 100 + '%' } })), h('span', { class: 'ub-grens' }, n >= grens ? `Genoeg (minstens ${grens})` : `Nodig: ${grens}`));
  const zwak = Object.entries(r.per).map(([g, [ok, n]]) => ({ g, ok, n, d: ok / n })).sort((a, b) => a.d - b.d);
  const fouten = e.delen.flatMap((d) => d.vragen.map((v, i) => ({ v, a: ex.antwoorden[d.id]?.[i], d })).filter((x) => x.a !== x.v.goed));
  const klaar = () => { ex = null; naar('examen'); };
  root.replaceChildren(h('div', { class: 'rit' },
    h('section', { class: 'bord' }, h('p', { class: 'zacht klein-tekst' }, `${e.soort === 'vol' ? 'Volledig' : 'Kort'} proefexamen in ${formatDuur(ex.ms)}`),
      h('h1', {}, r.geslaagd == null ? `${r.taal} van 120 voor taal en lezen` : r.geslaagd ? 'Hiermee was je geslaagd' : 'Nog niet geslaagd'),
      r.totaal != null ? balk('Totaal', r.totaal, 180, GRENS.totaal) : null, balk('Taal en lezen', r.taal, 120, GRENS.taal), r.luister != null ? balk('Luisteren', r.luister, 60, GRENS.luister) : null,
      h('p', { class: 'klein-tekst zacht', style: { marginTop: '12px' } }, e.soort === 'kort' ? 'Een schatting op weinig vragen: één vraag meer of minder goed scheelt al veel punten.' : 'Een schatting: het echte examen gebruikt een eigen puntenschaal.')),
    h('section', { class: 'bord', style: { marginTop: '16px' } }, h('h2', {}, 'Per onderdeel'), h('ul', { class: 'examen-lijst' }, zwak.map((z) => h('li', {}, h('span', {}, GROEPNAAM[z.g]), h('b', {}, `${z.ok} van ${z.n}`), z.d < 0.7 ? h('a', { href: '#/' + GROEPLINK[z.g] }, 'Oefenen') : h('span'))))),
    fouten.length ? h('details', { class: 'bord examen-fouten', style: { marginTop: '16px' } }, h('summary', {}, `Bekijk je ${fouten.length} ${fouten.length === 1 ? 'fout' : 'fouten'}`), h('ol', {}, fouten.map(({ v, a }) => h('li', {},
      h('p', { class: 'klein-tekst zacht' }, `${GROEPNAAM[v.groep]}. ${v.opdracht}`),
      v.vraag ? h('p', { lang: 'ja', html: rubyHTML(v.vraag[0]) }) : v.zin ? h('p', { class: 'jp', lang: 'ja', html: vraagHTML(v.zin) }) : null,
      v.tekst ? h('details', {}, h('summary', {}, 'Tekst'), v.tekst.map((t, i) => h('p', { class: 'jp', lang: 'ja' }, h('span', { html: vraagHTML(t) }), v.vertaling ? h('span', { class: 'klein-tekst zacht', lang: 'nl' }, ' ' + v.vertaling[i]) : null))) : null,
      v.script ? h('details', {}, h('summary', {}, 'Wat er gezegd werd'), v.script.map(([jp, nl]) => h('p', { class: 'jp', lang: 'ja' }, h('span', { html: rubyHTML(jp) }), h('span', { class: 'klein-tekst zacht', lang: 'nl' }, ' ' + nl)))) : null,
      h('p', {}, 'Goed: ', h('b', { class: 'jp', lang: 'ja', html: rubyHTML(v.opties[v.goed]) }), a != null ? h('span', { class: 'zacht' }, '. Jij koos ', h('span', { class: 'jp', lang: 'ja', html: rubyHTML(v.opties[a]) })) : h('span', { class: 'zacht' }, '. Niet ingevuld')),
      v.nl ? h('p', { class: 'klein-tekst zacht' }, v.nl) : null, v.les ? h('a', { class: 'klein-tekst', href: '#/les/' + v.les }, 'Bekijk de les') : null)))) : null,
    h('div', { class: 'rij', style: { marginTop: '20px' } }, knop('Klaar', klaar, 'hoofd'))));
  window.scrollTo(0, 0);
}
