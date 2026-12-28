// Lezen: een kort verhaal op jouw niveau (gemaakt door Claude met de woorden die jij kent),
// en de uitleg van de methode.
import { get } from '../store.js';
import { VOCAB } from '../data/vocab.js';
import { GRAMMAR } from '../data/grammar.js';
import { isIntroduced, levelEstimate } from '../engine.js';
import { currentR } from '../srs.js';
import { h, knop, rubyHTML, readingJP, toast } from '../ui.js';
import { speak, ttsSupported } from '../audio.js';
import { askAI } from '../ai.js';

export function renderLezen(root) {
  const s = get();
  root.style.setProperty('--lijn', 'var(--lijn-woord)');
  const bekend = VOCAB.filter((v) => isIntroduced(v.id, s)).sort((a, b) => currentR(s.cards[b.id]) - currentR(s.cards[a.id]));
  const lessen = GRAMMAR.filter((g) => isIntroduced('g:' + g.id, s)).map((g) => g.titel);
  root.append(h('h1', {}, 'Leesverhaal op jouw niveau'));
  root.append(h('p', {}, 'Een kort verhaal met vooral woorden die je al kent, plus hooguit twee nieuwe. Lees het eerst zonder vertaling. Begrijp je niet alles? Dat hoort zo: uit de context raden is precies hoe je een taal oppikt.'));
  const uit = h('div', { 'aria-live': 'polite' });
  const onderwerp = h('input', { class: 'veld', id: 'onderwerp', placeholder: 'Bijvoorbeeld: een kat, het weer, de trein' });
  const maak = knop('Maak een verhaal', async (e) => {
    const b = e.currentTarget;
    if (bekend.length < 20) { toast('Leer eerst minstens 20 woorden, dan kan er een leesbaar verhaal gemaakt worden.'); return; }
    b.disabled = true; b.innerHTML = '<span class="laden"></span> Verhaal schrijven…';
    uit.replaceChildren();
    try {
      const r = await askAI('story', { known: bekend.slice(0, 150).map((v) => v.jp), grammar: lessen, topic: onderwerp.value.trim().slice(0, 60), level: levelEstimate(s).label });
      toonVerhaal(uit, r);
    } catch (err) { uit.append(h('p', { class: 'melding fout' }, err.message)); }
    finally { b.disabled = false; b.textContent = 'Nog een verhaal'; }
  }, 'hoofd');
  root.append(h('div', { class: 'bord' },
    h('label', { class: 'naam-veld', for: 'onderwerp' }, 'Waar mag het over gaan? (optioneel)', onderwerp),
    h('div', { class: 'rij' }, maak, h('span', { class: 'klein-tekst zacht' }, `Gebaseerd op ${bekend.length} woorden die je kent.`)),
    uit));
}

function toonVerhaal(box, r) {
  if (r.title) box.append(h('h2', { lang: 'ja', style: { marginTop: '24px' }, html: rubyHTML(r.title) }));
  box.append(h('ul', { class: 'verhaal' }, (r.lines || []).map((l) => h('li', {},
    ttsSupported() ? h('button', { type: 'button', class: 'rond-knop', 'aria-label': 'Lees voor', onclick: () => speak(readingJP(l.jp)), html: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/></svg>' }) : h('span'),
    h('div', {}, h('div', { class: 'zin', lang: 'ja', html: rubyHTML(l.jp) }), h('details', {}, h('summary', {}, 'Vertaling'), h('p', {}, l.nl)))))));
  if (r.new_words?.length) {
    box.append(h('h3', {}, 'Nieuwe woorden in dit verhaal'), h('ul', { class: 'woordlijst' }, r.new_words.map((w) => h('li', {}, h('span', { class: 'jp', lang: 'ja' }, `${w.jp} (${w.kana})`), h('span', {}, w.nl)))));
  }
  if (ttsSupported()) box.append(knop('Lees het hele verhaal voor', () => speak((r.lines || []).map((l) => readingJP(l.jp)).join('。'), { rate: 0.85 }), 'klein'));
}

export function renderMethode(root) {
  root.style.setProperty('--lijn', 'var(--lijn-gram)');
  const blok = (titel, ...p) => h('section', { class: 'bord', style: { marginBottom: '20px' } }, h('h2', {}, titel), ...p.map((t) => h('p', {}, t)));
  root.append(h('article', { class: 'les' },
    h('h1', {}, 'Hoe deze app werkt, en waarom'),
    h('p', {}, 'Kotobasen is gebouwd op wat onderzoek naar geheugen en taalverwerving laat zien. Kort samengevat:'),
    blok('1. Luisteren en lezen doen het meeste werk', 'Je leert een taal vooral door veel Japans te horen en te lezen dat je net een beetje begrijpt. Deze app geeft je de basis (kana, de eerste woorden, zinsbouw) zodat je dat sneller kunt. Zet daarnaast elke dag Japanse podcasts, YouTube of anime zonder ondertitels op, ook als je in het begin weinig verstaat. Dat ongemak hoort erbij.'),
    blok('2. Ophalen werkt beter dan herlezen', 'Iets uit je geheugen proberen op te halen maakt het sterker dan het nog eens bekijken. Daarom stelt de app vooral vragen, en toont hij pas daarna het antwoord.'),
    blok('3. Herhalen op het juiste moment', 'De app gebruikt FSRS, een modern herhaalalgoritme. Het berekent voor elke kaart wanneer je hem waarschijnlijk bijna vergeten bent, en vraagt hem precies dan. Zo herhaal je weinig en onthoud je veel.'),
    blok('4. Zelf bedenken, niet gokken', 'Je kiest niet uit vier antwoorden, want dan ga je gokken. Je bedenkt het antwoord eerst zelf en typt of schrijft het. Kana leer je ook met de hand schrijven, in de goede streekvolgorde: zo moet je de vorm echt ophalen. De app schat met een vaardigheidsmodel in hoe groot de kans is dat je een vraag goed hebt, en kiest daar de vorm op.'),
    blok('5. Een beeld bij elk teken', 'Bij elk kana hoort een ezelsbruggetje met een tekening: een beeld plus de klank helpt je over de eerste drempel. Weet je zelf een beter beeld, schrijf het dan op. Zelf bedachte beelden blijven het best hangen.'),
    blok('6. Door elkaar oefenen', 'Lijkende tekens zoals シ en ツ oefen je beter naast elkaar dan apart. De app houdt bij wat jij door elkaar haalt en zet die paren bewust tegenover elkaar.'),
    blok('7. Je tempo past zich aan', 'Maak je veel fouten of staan er veel herhalingen open, dan komt er minder nieuwe stof bij. Gaat het goed, dan meer. Boven de 20 nieuwe dingen per dag gaan we niet: dat houdt bijna niemand lang vol.'),
    blok('8. Spreken komt later', 'Begin met verstaan. Spreken wordt makkelijker als je eerst veel gehoord hebt. Wil je toch oefenen, zet dan de uitspreekoefeningen aan in de instellingen, of schrijf korte berichtjes in het Japans.'),
    h('p', { class: 'klein-tekst zacht' }, 'De volledige onderbouwing met bronnen staat in ONDERZOEK.md bij de broncode.'),
  ));
}
