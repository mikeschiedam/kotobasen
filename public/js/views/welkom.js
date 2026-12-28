// Welkom: wat de app is en wat hij doet, met inloggen of een account maken. Rondkijken zonder account kan ook,
// maar dan wordt er niets bewaard; dat staat er eerlijk bij.
import { hasBackend, getSession, isGast, startGast, get } from '../store.js';
import { h, knop, naar } from '../ui.js';
import { sfx } from '../audio.js';
import { accountFormulier } from './account.js';

const DINGEN = [
  ['あ', 'Kana lezen en schrijven', 'Alle hiragana en katakana, met een ezelsbruggetje en tekening per teken. Je schrijft ze ook zelf, met je vinger of muis, en de app kijkt na of de streken en de volgorde kloppen.'],
  ['日', 'Herhalen op het juiste moment', 'Wat je leert komt terug vlak voordat je het vergeet: na een dag, na een paar dagen, na weken. Zo onthoud je veel met weinig tijd.'],
  ['話', 'Woorden, zinnen en praten', 'Daarna bijna 800 woorden, 100 kanji en de grammatica tot en met niveau N5. Met een AI-leraar oefen je lessen en gesprekken.'],
  ['10', 'Tien minuten per dag', 'Elke dag staat er één rit klaar: je herhalingen plus een beetje nieuwe stof. Geen gokken uit vier antwoorden: je bedenkt het zelf.'],
];

export function renderWelkom(root) {
  const gast = isGast();
  const oudeVoortgang = !gast && Object.keys(get().cards || {}).length > 0;
  const formulier = hasBackend() && !getSession()
    ? h('section', { class: 'welkom-account', 'aria-labelledby': 'acc-kop' },
      h('h2', { id: 'acc-kop' }, gast ? 'Bewaar je voortgang' : 'Begin met een account'),
      h('p', { class: 'klein-tekst' }, gast
        ? 'Maak een account of log in. Wat je net als gast deed, neem je mee.'
        : 'Met een account wordt je voortgang bewaard en ga je op elk apparaat verder waar je was. Gratis.'),
      oudeVoortgang ? h('p', { class: 'melding' }, 'Er staat al voortgang in deze browser. Log in of maak een account, dan neem je die mee.') : null,
      accountFormulier({ modus: 'maken', id: 'welkom' }),
      gast ? null : h('div', { class: 'welkom-gast' },
        knop('Eerst rondkijken zonder account', () => { sfx.tap(); startGast(); naar(get().profile.onboarded ? 'vandaag' : 'start'); }, 'stil'),
        h('p', { class: 'klein-tekst zacht' }, 'Je kunt alles proberen, maar je voortgang wordt niet bewaard. Sluit je de pagina, dan begin je opnieuw.')))
    : h('section', { class: 'welkom-account' },
      h('h2', {}, 'Beginnen'),
      h('p', { class: 'klein-tekst' }, 'Je voortgang staat in deze browser.'),
      knop('Begin', () => naar('start'), 'hoofd groot'));

  root.append(h('div', { class: 'welkom' },
    h('section', { class: 'welkom-held' },
      h('p', { class: 'welkom-merk' }, h('span', { lang: 'ja' }, 'ことば線'), ' Kotobasen'),
      h('h1', {}, 'Leer Japans lezen en schrijven, tien minuten per dag'),
      h('p', { class: 'welkom-intro' }, 'Een Nederlandstalige app voor beginners. Je begint bij nul met de kana, en de app past zich aan: wat je lastig vindt komt vaker terug, wat je goed kent zie je minder.'),
      h('div', { class: 'welkom-voorbeeld', 'aria-hidden': 'true' },
        h('span', { class: 'wv-kana', lang: 'ja' }, 'か'), h('span', { class: 'wv-romaji' }, 'ka'),
        h('span', { class: 'wv-ezel' }, 'Een mug (ka) met vleugels: “Ka(p) ermee, rotmug!”'))),
    formulier,
    h('section', { class: 'welkom-dingen', 'aria-label': 'Wat de app doet' },
      DINGEN.map(([teken, titel, tekst]) => h('article', { class: 'welkom-ding' },
        h('span', { class: 'wd-teken', lang: /\d/.test(teken) ? null : 'ja', 'aria-hidden': 'true' }, teken),
        h('h3', {}, titel), h('p', {}, tekst)))),
    h('p', { class: 'welkom-voet klein-tekst zacht' }, 'Waarom het zo werkt: ', h('a', { href: '#/methode' }, 'lees over de methode'), '.'),
  ));
}
