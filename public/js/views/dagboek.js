// Dagboek: een paar zinnen in het Japans schrijven en ze verbeterd terugkrijgen. Je stukjes blijven bewaard in je account.
import { get, update } from '../store.js';
import { h, knop, rubyHTML, readingJP, rondLuister, voegToe } from '../ui.js';
import { sfx, speak, ttsSupported } from '../audio.js';
import { askAI } from '../ai.js';
import { bekendeStof } from '../niveau.js';
import { antwoordVeld } from '../antwoordveld.js';
import { bewaarOefening } from '../reeks.js';
import { terugLink } from './oefenen.js';

const VRAGEN = ['Wat heb je vandaag gegeten en gedronken?', 'Hoe laat stond je op, en wat deed je daarna?', 'Wie is er in je familie? Vertel over één iemand.', 'Wat voor weer is het? Vind je dat fijn?', 'Wat ga je dit weekend doen?', 'Beschrijf je kamer.', 'Waar houd je van, en waar niet van?', 'Hoe ga je naar je werk of school?', 'Wat kocht je de laatste keer, en hoeveel kostte het?', 'Waar wil je naartoe in Japan, en waarom?', 'Wat deed je gisteravond?', 'Welk eten kun je zelf maken?'];
let concept = '';

export function renderDagboek(root) {
  const s = get();
  const begin = Date.now();
  const stukjes = [...(s.schrift || [])].reverse();
  let nr = stukjes.length % VRAGEN.length;
  const idee = h('b', {}, VRAGEN[nr]);
  const uit = h('div', { 'aria-live': 'polite' });
  const status = h('div', { class: 'gesprek-status', 'aria-live': 'polite' });
  const invoer = antwoordVeld({ regels: 4, label: 'Jouw stukje', placeholder: 'Kyou ha …', knopTekst: 'Laat verbeteren', onVerstuur: verstuur, onLeeg: () => { status.textContent = 'Schrijf eerst een zin.'; }, onMelding: (m) => { status.textContent = m; } });
  if (concept) invoer.veld.value = concept;
  invoer.veld.addEventListener('input', () => { concept = invoer.veld.value; });

  async function verstuur(tekst) {
    if (tekst.length > 800) { status.textContent = 'Dat is wat lang. Houd het onder de 800 tekens.'; return; }
    invoer.bezig(true); uit.replaceChildren();
    status.replaceChildren(h('span', { class: 'laden' }), ' Je stukje wordt gelezen…');
    try {
      const stof = bekendeStof(120);
      const r = await askAI('dagboek', { text: tekst, level: stof.level });
      status.replaceChildren();
      if (r.beter.length) {
        update((st) => { (st.schrift ||= []).push({ t: Date.now(), tekst, beter: r.beter.map((x) => [x.jp, x.nl]) }); });
        bewaarOefening({ s: 'dagboek', n: 1, ok: r.punten.length ? 0 : 1, ms: Date.now() - begin });
        concept = '';
      }
      sfx.goed();
      uit.replaceChildren(verbetering(r, () => { invoer.leeg(); uit.replaceChildren(); invoer.zet(''); }));
      uit.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } catch (e) { status.replaceChildren(h('p', { class: 'melding fout' }, e.message)); }
    invoer.bezig(false);
  }

  voegToe(root, terugLink(), h('h1', { class: 'pagina-kop' }, 'Dagboek'),
    h('section', { class: 'bord dagboek-bord' }, h('p', {}, idee, ' ', h('button', { type: 'button', class: 'tekst-knop', onclick: () => { nr = (nr + 1) % VRAGEN.length; idee.textContent = VRAGEN[nr]; } }, 'Iets anders')),
      h('p', { class: 'klein-tekst zacht' }, 'Twee of drie zinnen is genoeg.'), invoer.el, status, uit),
    stukjes.length ? h('section', { class: 'bord dagboek-bord' }, h('h2', {}, 'Eerder geschreven'), stukjes.slice(0, 20).map((x) => h('details', { class: 'dagboek-oud' }, h('summary', {}, h('span', { class: 'zacht klein-tekst' }, new Date(x.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })), ' ', h('span', { class: 'jp', lang: 'ja' }, x.tekst.slice(0, 40) + (x.tekst.length > 40 ? '…' : ''))), zinnen((x.beter || []).map(([jp, nl]) => ({ jp, nl })))))) : null);
}

const zinnen = (l) => h('ul', { class: 'voorbeelden compact' }, l.map((x) => h('li', {}, ttsSupported() ? rondLuister(() => speak(readingJP(x.jp)), 'Lees voor') : h('span'), h('div', {}, h('div', { class: 'zin', lang: 'ja', html: rubyHTML(x.jp) }), h('div', { class: 'vert klein-tekst' }, x.nl)))));

function verbetering(r, nieuw) {
  return h('div', { class: 'verbetering' }, h('p', {}, r.goed),
    r.beter.length ? [h('h2', {}, 'Zo klinkt het natuurlijk'), zinnen(r.beter)] : null,
    r.punten.length ? [h('h2', {}, 'Om te onthouden'), h('ul', { class: 'punten' }, r.punten.map((p) => h('li', {}, h('div', { class: 'jp', lang: 'ja' }, h('s', {}, p.fout), ' ', h('b', { html: rubyHTML(p.goed) })), h('p', { class: 'klein-tekst', html: rubyHTML(p.uitleg) }))))] : r.beter.length ? h('p', {}, 'Niets te verbeteren.') : null,
    r.verder ? h('p', { class: 'dagboek-verder' }, h('span', { class: 'klein-tekst zacht' }, 'Schrijf door: '), h('span', { class: 'jp', lang: 'ja', html: rubyHTML(r.verder) })) : null,
    knop('Nieuw stukje', nieuw, 'klein'));
}
