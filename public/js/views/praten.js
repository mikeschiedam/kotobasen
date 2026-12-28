// Praten: een gesprek in het Japans met een AI-gesprekspartner op jouw niveau.
// Het gesprek wordt niet bewaard: het is oefening, geen leerstof. De antwoorden komen van Claude (zie src/claude.js).
import { get } from '../store.js';
import { bekendeStof } from '../niveau.js';
import { bewaarOefening } from '../reeks.js';
import { antwoordVeld } from '../antwoordveld.js';
import { terugLink } from './oefenen.js';
import { h, knop, rubyHTML, plainJP, readingJP, rondLuister, toast, vul } from '../ui.js';
import { sfx, speak, ttsSupported, micSupported, ontgrendel } from '../audio.js';
import { toonBellen } from './bellen.js';
import { askAI } from '../ai.js';

// doelen: wat je in het gesprek zelf voor elkaar krijgt. Na afloop kijkt de AI of dat gelukt is.
const SITUATIES = [
  { id: 'kennis', titel: 'Kennismaken', tekst: 'Je ontmoet Tanaka voor het eerst.', rol: 'Een vriendelijke student, Tanaka, ontmoet de leerder voor het eerst en stelt zich voor.', doelen: ['Zeg hoe je heet en waar je vandaan komt', 'Vertel wat je doet (werk of studie)', 'Vraag iets terug'] },
  { id: 'cafe', titel: 'In het café', tekst: 'Je bestelt iets te drinken en te eten.', rol: 'Een medewerker van een café neemt de bestelling op van de leerder, die klant is.', doelen: ['Bestel iets te drinken en iets te eten', 'Vraag wat het kost', 'Bedank en neem afscheid'] },
  { id: 'station', titel: 'Op het station', tekst: 'Je zoekt de goede trein.', rol: 'Een behulpzame medewerker op een Japans treinstation beantwoordt de vragen van de leerder over treinen, sporen en tijden.', doelen: ['Vraag welke trein naar Kyoto gaat', 'Vraag hoe laat hij vertrekt', 'Vraag hoelang het duurt'] },
  { id: 'winkel', titel: 'Kleren kopen', tekst: 'Je zoekt een shirt in jouw maat.', rol: 'Een verkoper in een kledingwinkel helpt de leerder, die klant is.', doelen: ['Zeg wat je zoekt', 'Vraag om een andere kleur of maat', 'Vraag de prijs en beslis'] },
  { id: 'weg', titel: 'De weg vragen', tekst: 'Je zoekt het postkantoor.', rol: 'Een voorbijganger op straat legt de leerder de weg uit in korte stappen (rechtdoor, links, rechts, naast).', doelen: ['Spreek iemand beleefd aan', 'Vraag waar het postkantoor is', 'Herhaal de route om te controleren'] },
  { id: 'dokter', titel: 'Bij de dokter', tekst: 'Je voelt je niet lekker.', rol: 'Een dokter vraagt de leerder wat er aan de hand is, sinds wanneer, en geeft een eenvoudig advies.', doelen: ['Zeg waar je pijn hebt', 'Zeg sinds wanneer', 'Vraag hoe vaak je het medicijn neemt'] },
  { id: 'afspraak', titel: 'Iets afspreken', tekst: 'Je belt een vriend over het weekend.', rol: 'Yuki, een vriend of vriendin van de leerder, praat aan de telefoon over plannen voor het weekend. Yuki kan zaterdagochtend niet.', doelen: ['Stel voor om samen iets te doen', 'Spreek een dag en tijd af', 'Spreek een plek af'] },
  { id: 'hotel', titel: 'In het hotel', tekst: 'Je komt aan en wilt inchecken.', rol: 'Een receptionist van een klein Japans hotel ontvangt de leerder, die gast is.', doelen: ['Zeg dat je een kamer hebt en hoeveel nachten', 'Vraag hoe laat het ontbijt is', 'Vraag of er wifi is'] },
  { id: 'gisteren', titel: 'Je weekend', tekst: 'Een collega vraagt wat je deed.', rol: 'Een aardige collega vraagt de leerder op maandag naar het weekend en vertelt ook iets over het eigen weekend.', doelen: ['Vertel twee dingen die je deed', 'Zeg hoe het was', 'Vraag naar het weekend van je collega'] },
  { id: 'vrij', titel: 'Vrij praten', tekst: 'Over alles wat je kunt.', rol: 'Een vriendelijke taalpartner praat met de leerder over alledaagse dingen, zoals de dag, eten, familie en hobby\'s.', doelen: [] },
];

let metStem = micSupported(); // praten met je stem, of typen
let gesprek = null; // { situatie, spraak, start, beurten: [{ rol, tekst, reply?, feedback?, suggestions? }], verslag? }

export function renderPraten(root) {
  root.style.setProperty('--lijn', 'var(--lijn-woord)');
  if (!gesprek) toonKeuze(root); else if (gesprek.verslag) toonVerslag(root); else if (gesprek.spraak) toonSpraak(root); else toonGesprek(root);
}

const nieuw = (situatie) => ({ situatie, spraak: metStem, beurten: [], start: Date.now() });

// Vraag de volgende beurt van de gesprekspartner en zet hem in het gesprek.
async function volgendeBeurt(g, stof) {
  const { situatie, beurten } = g;
  const r = await askAI('chat', {
    scenario: situatie.rol, goals: situatie.doelen, spraak: g.spraak,
    history: beurten.map((b) => ({ role: b.rol === 'jij' ? 'user' : 'assistant', text: b.rol === 'jij' ? b.tekst : plainJP(b.reply.jp) })),
    known: stof.known, grammar: stof.grammar, level: stof.level,
  });
  const laatste = beurten[beurten.length - 1];
  if (laatste?.rol === 'jij') laatste.feedback = r.feedback;
  beurten.push({ rol: 'ai', reply: r.reply, suggestions: r.suggestions });
  return r;
}

// Verslag: welke doelen lukten, wat ging goed en welke zinnen neem je mee.
async function maakVerslag(g) {
  const { situatie, beurten } = g;
  const r = await askAI('verslag', { scenario: situatie.rol, goals: situatie.doelen, history: beurten.map((b) => ({ role: b.rol === 'jij' ? 'user' : 'assistant', text: b.rol === 'jij' ? b.tekst : plainJP(b.reply.jp) })) });
  if (gesprek !== g) return false;
  const n = situatie.doelen.length || 1, ok = situatie.doelen.length ? situatie.doelen.filter((_, i) => r.doelen[i]).length : 1;
  bewaarOefening({ s: 'praten', v: situatie.id, n, ok, ms: Date.now() - g.start });
  g.verslag = r;
  sfx.vertrek();
  return true;
}

function toonSpraak(root) {
  const g = gesprek;
  const stof = bekendeStof(120);
  toonBellen(root, g, {
    beurt: () => volgendeBeurt(g, stof),
    verslag: async (el) => { if (await maakVerslag(g) && el.isConnected) toonVerslag(root); },
    typen: () => { g.spraak = false; renderPraten(root); },
    stoppen: () => { gesprek = null; renderPraten(root); },
  });
}

function toonKeuze(root) {
  root.replaceChildren(
    terugLink(), h('h1', { class: 'pagina-kop' }, 'Gesprek voeren'),
    h('p', { class: 'klein-tekst' }, 'Een gesprek op jouw niveau, met een paar dingen die je voor elkaar moet krijgen. Praat hardop of typ. Fouten mogen.'),
    micSupported() ? h('div', { class: 'kies-rij', role: 'group', 'aria-label': 'Hoe wil je praten?', style: { marginBottom: '12px' } }, [[true, 'Met je stem'], [false, 'Typen']].map(([v, naam]) => h('button', { type: 'button', class: 'kies-chip', 'aria-pressed': String(metStem === v), onclick: () => { sfx.tap(); metStem = v; toonKeuze(root); } }, naam))) : h('p', { class: 'klein-tekst zacht' }, 'Met je stem praten werkt in Chrome, Edge en Safari.'),
    h('section', { class: 'bord oefen-groep' }, h('ul', { class: 'oefen-lijst' }, SITUATIES.map((sit) => {
      const l = (get().oefen || []).filter((o) => o.s === 'praten' && o.v === sit.id).pop();
      return h('li', {}, h('a', { href: '#/praten', role: 'button', onclick: (e) => { e.preventDefault(); sfx.tap(); gesprek = nieuw(sit); if (gesprek.spraak) ontgrendel(); renderPraten(root); } },
        h('span', { class: 'ol-naam' }, sit.titel), h('span', { class: 'ol-sub' }, sit.tekst), l ? h('span', { class: 'ol-stand' }, `${l.ok} van ${l.n} doelen`) : null));
    }))),
  );
  window.scrollTo(0, 0);
}

function toonGesprek(root) {
  const s = get();
  const stof = bekendeStof(120);
  const gesprek0 = gesprek;
  const { situatie, beurten } = gesprek0;
  let bezig = false;
  let vertalingAan = false;

  const lijst = h('div', { class: 'gesprek', 'aria-live': 'polite' });
  const status = h('div', { class: 'gesprek-status', 'aria-live': 'polite' });
  const kansen = h('div', {});
  const doelen = situatie.doelen.length ? h('ol', { class: 'doelen', 'aria-label': 'Wat je wilt bereiken' }, situatie.doelen.map((d) => h('li', {}, d))) : null;
  const invoer = antwoordVeld({ onVerstuur: verstuur, onLeeg: () => { status.replaceChildren(h('span', { class: 'klein-tekst' }, 'Typ eerst iets, of kies een van de suggesties.')); }, onMelding: (m) => { status.replaceChildren(h('span', { class: 'klein-tekst' }, m)); } });
  const klaarKnop = knop('Klaar, kijk hoe het ging', afronden, 'klein', { hidden: true });

  function teken() {
    lijst.replaceChildren(...beurten.map(bericht));
    kansen.replaceChildren();
    klaarKnop.hidden = beurten.filter((b) => b.rol === 'jij').length < 3;
    const laatste = beurten[beurten.length - 1];
    if (!bezig && laatste?.rol === 'ai' && laatste.suggestions?.length) {
      // Eerst zelf bedenken: de voorbeelden staan achter een knop.
      kansen.append(h('details', { class: 'kansen-hulp' }, h('summary', {}, 'Ik weet niet wat ik moet zeggen'), h('div', { class: 'kansen' }, laatste.suggestions.map((x) => h('button', {
        type: 'button', class: 'kans', lang: 'ja', title: x.nl,
        onclick: () => { sfx.tap(); invoer.zet(plainJP(x.jp)); },
      }, h('span', { html: rubyHTML(x.jp) }), h('small', {}, x.nl))))));
    }
    // Je ziet het laatste bericht én het invoerveld.
    invoer.el.scrollIntoView({ block: 'end' });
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
    bezig = true; invoer.bezig(true);
    status.replaceChildren(h('span', { class: 'laden' }), ' ', beurten.length ? 'Typt een antwoord…' : 'Zoekt iemand om mee te praten…');
    teken();
    try {
      const r = await volgendeBeurt(gesprek0, stof);
      status.replaceChildren();
      (r.feedback?.fout ? sfx.fout : sfx.nieuw)();
      if (s.settings.tts && ttsSupported()) speak(readingJP(r.reply.jp));
    } catch (err) {
      status.replaceChildren(h('div', { class: 'melding fout' }, err.message, ' ', knop('Opnieuw proberen', vraag, 'klein')));
    } finally {
      bezig = false; invoer.bezig(false); teken(); invoer.focus();
    }
  }

  function verstuur(tekst) {
    if (bezig) return;
    invoer.leeg();
    beurten.push({ rol: 'jij', tekst: tekst.slice(0, 300) });
    sfx.tap();
    vraag();
  }

  async function afronden() {
    if (bezig) return;
    bezig = true; invoer.bezig(true); klaarKnop.disabled = true;
    status.replaceChildren(h('span', { class: 'laden' }), ' Even terugkijken op het gesprek…');
    try {
      if (await maakVerslag(gesprek0) && lijst.isConnected) toonVerslag(root);
    } catch (e) {
      status.replaceChildren(h('div', { class: 'melding fout' }, e.message, ' ', knop('Opnieuw proberen', afronden, 'klein')));
      bezig = false; invoer.bezig(false); klaarKnop.disabled = false;
    }
  }

  function terugdraaien() {
    if (bezig) return;
    let weg = null;
    if (beurten[beurten.length - 1]?.rol === 'ai') beurten.pop();
    if (beurten[beurten.length - 1]?.rol === 'jij') weg = beurten.pop();
    if (!weg) { toast('Er is nog niets om terug te draaien.'); return; }
    sfx.terug(); teken(); invoer.zet(weg.tekst);
    toast('Je laatste beurt is teruggedraaid. Pas je antwoord aan en verstuur opnieuw.');
  }

  const vertaalAan = h('input', { type: 'checkbox', id: 'vertaalaan', onchange: (e) => { vertalingAan = e.target.checked; teken(); } });
  vul(root, h('div', { class: 'praten-kop' },
      h('div', {}, h('h1', {}, situatie.titel), h('p', { class: 'klein-tekst zacht' }, stof.aantal < 20 ? 'Je kent nog weinig woorden. Dat geeft niet: de gesprekspartner houdt het heel simpel.' : `Op jouw niveau, met woorden die je kent (${stof.aantal}).`)),
      h('div', { class: 'rij' },
        knop('Laatste beurt over', terugdraaien, 'klein'),
        knop('Ander gesprek', () => { gesprek = null; renderPraten(root); }, 'klein'))),
    doelen, lijst, status, kansen, invoer.el, klaarKnop,
    h('label', { class: 'klein-tekst', for: 'vertaalaan', style: { display: 'block', marginTop: '12px' } }, vertaalAan, ' Vertalingen altijd tonen'),
  );
  teken();
  if (!beurten.length) vraag(); else invoer.focus();
}

function toonVerslag(root) {
  const { situatie, verslag: r } = gesprek;
  root.replaceChildren(terugLink('praten', 'Gesprekken'), h('section', { class: 'bord dagboek-bord' },
    h('h1', {}, situatie.titel),
    situatie.doelen.length ? h('ul', { class: 'doelen-af' }, situatie.doelen.map((d, i) => h('li', { class: r.doelen[i] ? 'is-af' : '' }, h('span', { 'aria-hidden': 'true' }, r.doelen[i] ? '✓' : '–'), h('span', {}, d, h('span', { class: 'verborgen' }, r.doelen[i] ? ' (gelukt)' : ' (nog niet)'))))) : null,
    h('p', {}, r.goed), h('p', {}, r.tip),
    r.zinnen.length ? [h('h2', {}, 'Zinnen om mee te nemen'), h('ul', { class: 'voorbeelden compact' }, r.zinnen.map((x) => h('li', {}, ttsSupported() ? rondLuister(() => speak(readingJP(x.jp)), 'Lees voor') : h('span'), h('div', {}, h('div', { class: 'zin', lang: 'ja', html: rubyHTML(x.jp) }), h('div', { class: 'vert klein-tekst' }, x.nl)))))] : null,
    h('div', { class: 'rij', style: { marginTop: '16px' } }, knop('Nog een keer', () => { metStem = gesprek.spraak; gesprek = nieuw(situatie); if (gesprek.spraak) ontgrendel(); renderPraten(root); }, 'hoofd'), knop('Ander gesprek', () => { gesprek = null; renderPraten(root); }, 'stil'))));
  window.scrollTo(0, 0);
}
