// Instellingen en account. Elke wijziging is direct zichtbaar en kan ongedaan gemaakt worden.
import { get, update, replaceAll, defaultState, hasBackend, getSession, signOut, getSyncStatus, pushNow, isGast, stopGast } from '../store.js';
import { accountFormulier } from './account.js';
import { h, knop, toast, naar, infoKnop } from '../ui.js';
import { sfx, speak, ttsSupported, hasJapaneseVoice, stemSoort, stemNaam, micSupported } from '../audio.js';

// Uitgebreide uitleg achter het i'tje.
const UITLEG = {
  'Nieuwe stof per dag': [
    'Zoveel nieuwe tekens, woorden en lessen krijg je ongeveer per dag, boven op je herhalingen.',
    'De app stuurt bij. Heb je veel fout of liggen er veel herhalingen, dan komt er minder bij. Gaat het heel goed, dan iets meer. Zolang je de hiragana leert zijn het er 10 tot 15 per dag, omdat je die eerst nodig hebt.',
    'Elk nieuw ding komt de weken erna een aantal keer terug. Meer nieuw betekent dus ook langere ritten. Begin rustig en verhoog het als je tijd over hebt.',
  ],
  'Hoe goed wil je het onthouden?': [
    'Hoe groot moet de kans zijn dat je iets nog weet op het moment dat het terugkomt?',
    'Bij 90% herhaal je iets als je er nog 9 van de 10 zou weten. Bij 95% komt alles eerder terug: je vergeet minder, maar je herhaalt ruim twee keer zo vaak. Bij 85% herhaal je minder en vergeet je vaker iets.',
    'Een nieuwe keuze geldt voor alles wat je vanaf nu oefent.',
  ],
  'Voorkeur bij nieuwe stof': [
    'Bepaalt wat voorrang krijgt als er nieuwe stof bij komt.',
    'Gemengd wisselt kana en woorden af. Kana eerst is handig als je snel alles wilt kunnen lezen. Woorden eerst geeft je sneller iets om te zeggen, maar alleen woorden waarvan je de tekens al kent.',
    'Grammatica en kanji lopen er altijd naast.',
  ],
  'Furigana boven kanji': [
    'Furigana zijn de kleine kana boven een kanji. Ze laten zien hoe je hem uitspreekt.',
    'Altijd is het makkelijkst. Bij Aanwijzen zie je ze pas als je het woord aanwijst of aantikt, zodat je eerst zelf nadenkt. Nooit is het moeilijkst, en lijkt op een echte Japanse tekst.',
  ],
  'Antwoordkeuzes tonen': [
    'Uit: je haalt het antwoord uit je hoofd en typt of schrijft het. Dat kost meer moeite, maar je onthoudt het beter.',
    'Aan: je kiest bij kana, woorden en kanji uit vier antwoorden. Dat gaat sneller, maar je kunt ook goed gokken.',
    'Bij het luisteren naar een kana kies je altijd uit tekens die op elkaar lijken. Daar is het verschil zien juist de oefening.',
  ],
  'Kana in handschrift': [
    'Gedrukte en geschreven kana zien er soms anders uit. Bij さ, き en り zit in druk een streek vast die met de hand vaak los staat.',
    'Zet je dit aan, dan zie je de tekens zoals mensen ze met de hand schrijven.',
  ],
  'Voorlezen in het Japans': [
    'Leest tekens, woorden en zinnen hardop voor. Zonder geluid vallen de luisteroefeningen weg.',
    'Met een stem van de server klinkt het natuurlijk. Anders hoor je de stem van je apparaat.',
  ],
  'Uitspreekoefeningen': [
    'Bij woorden die je goed kent vraagt de app soms om ze hardop te zeggen. Je microfoon luistert mee en kijkt of het klopt.',
    'De spraakherkenning is van je browser en vergist zich soms. Je kunt een oefening altijd overslaan met Ik kan nu niet praten.',
  ],
};

function zet(key, value, label) {
  const oud = get().settings[key];
  if (oud === value) return;
  update((s) => { s.settings[key] = value; s.settings.updatedAt = Date.now(); }, { undo: label });
  document.body.classList.toggle('hand', Boolean(get().settings.handschrift));
  document.body.classList.remove('furi-altijd', 'furi-nooit', 'furi-hover');
  document.body.classList.add('furi-' + get().settings.furigana);
  toast(`${label} aangepast.`, { actie: () => import('../app.js').then((m) => m.doUndo()) });
}

export function renderInstellingen(root) {
  const s = get();
  const st = s.settings;
  root.append(h('div', { class: 'kop-rij' }, h('h1', {}, 'Instellingen'),
    knop('Tips opnieuw tonen', () => import('../tips.js').then((m) => { m.tipsOpnieuw(); toast('De tips verschijnen weer op hun plek.'); }), 'klein')));
  const wrap = h('div', { class: 'instellingen' });
  root.append(wrap);

  wrap.append(account());

  // Leren
  wrap.append(h('section', { class: 'bord' }, h('h2', {}, 'Leren'),
    rij('Nieuwe stof per dag', 'De app stuurt dit bij op hoe het gaat.',
      bereik(5, 20, 1, st.newPerDay, (v) => zet('newPerDay', v, 'Nieuwe stof per dag'))),
    rij('Hoe goed wil je het onthouden?', 'Hoger is vaker herhalen.',
      segment([[0.85, '85%'], [0.9, '90%'], [0.95, '95%']], st.retention, (v) => zet('retention', v, 'Onthoudpercentage'))),
    rij('Voorkeur bij nieuwe stof', 'Wat voorrang krijgt.',
      segment([['gebalanceerd', 'Gemengd'], ['kana', 'Kana eerst'], ['woorden', 'Woorden eerst']], st.focus, (v) => zet('focus', v, 'Voorkeur'))),
    rij('Furigana boven kanji', 'De kleine leestekens boven een kanji.',
      segment([['altijd', 'Altijd'], ['hover', 'Aanwijzen'], ['nooit', 'Nooit']], st.furigana, (v) => zet('furigana', v, 'Furigana'))),
    rij('Antwoordkeuzes tonen', 'Uit is beter om te onthouden.',
      schakel(Boolean(st.meerkeuze), (v) => zet('meerkeuze', v, 'Antwoordkeuzes'))),
    rij('Kana in handschrift', 'Zo herken je ook geschreven さ, き en り.',
      schakel(st.handschrift, (v) => zet('handschrift', v, 'Handschrift'))),
  ));

  // Geluid en spraak
  const soort = stemSoort();
  const stem = !ttsSupported() ? 'Je browser kan niet voorlezen.'
    : soort === 'server' ? 'Je hoort een natuurlijke Japanse stem van de server.'
    : soort === 'browser' ? `Je hoort de stem van je apparaat${stemNaam() ? ' (' + stemNaam() + ')' : ''}. Die klinkt vaak minder natuurlijk. De beheerder van deze website kan een betere stem aanzetten (README, stap 6).`
    : 'Je apparaat heeft geen Japanse stem. Installeer er een via de taalinstellingen van je systeem.';
  wrap.append(h('section', { class: 'bord' }, h('h2', {}, 'Geluid en spraak'),
    rij('Geluidseffecten', '', schakel(st.sound, (v) => { zet('sound', v, 'Geluidseffecten'); if (v) sfx.goed(); })),
    rij('Volume', '', bereik(0, 1, 0.1, st.volume, (v) => { zet('volume', v, 'Volume'); sfx.goed(); })),
    rij('Voorlezen in het Japans', stem, h('span', { class: 'rij' }, schakel(st.tts, (v) => zet('tts', v, 'Voorlezen')), ttsSupported() ? knop('Test', () => speak('こんにちは。日本語を勉強しましょう。'), 'klein') : null)),
    micSupported() ? rij('Uitspreekoefeningen', 'Woorden die je goed kent, soms hardop zeggen.', schakel(st.mic, (v) => zet('mic', v, 'Uitspreekoefeningen'))) : null,
  ));

  // Gegevens
  const bestand = h('input', { type: 'file', accept: 'application/json', class: 'verborgen', 'aria-label': 'Kies een back-upbestand' });
  bestand.addEventListener('change', async () => {
    const f = bestand.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== 'object' || !data.cards) throw new Error('Dit bestand lijkt geen Kotobasen-back-up.');
      replaceAll(data, 'back-up teruggezet');
      toast('Back-up teruggezet.', { actie: () => import('../app.js').then((m) => m.doUndo()) });
    } catch (e) { toast('Terugzetten mislukt: ' + e.message, { fout: true }); }
    bestand.value = '';
  });
  wrap.append(h('section', { class: 'bord' }, h('h2', {}, 'Je gegevens'),
    rij('Back-up downloaden', 'Een bestand met al je voortgang.', knop('Download', () => {
      const blob = new Blob([JSON.stringify(get(), null, 1)], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: `kotobasen-${new Date().toISOString().slice(0, 10)}.json` });
      document.body.append(a); a.click(); a.remove();
      toast('Back-up gedownload.');
    }, 'klein')),
    rij('Back-up terugzetten', 'Vervangt je huidige voortgang. Je kunt dit direct ongedaan maken.', h('span', {}, bestand, knop('Kies bestand', () => bestand.click(), 'klein'))),
    rij('Opnieuw beginnen', 'Wist alle voortgang. Direct daarna kun je dit nog ongedaan maken.', knop('Alles wissen', () => {
      if (!confirm('Alle voortgang wissen? Je kunt dit direct daarna nog ongedaan maken.')) return;
      replaceAll(defaultState(), 'alles wissen');
      toast('Alle voortgang is gewist.', { actie: () => import('../app.js').then((m) => m.doUndo()), ms: 12000 });
    }, 'klein')),
    rij('Plaatsingstoets opnieuw doen', 'Handig als je buiten de app veel geleerd hebt.', knop('Naar de start', () => {
      update((st) => { st.profile.onboarded = false; st.profile.updatedAt = Date.now(); }, { undo: 'terug naar start' });
      naar('start');
    }, 'klein')),
  ));
}

function account() {
  const box = h('section', { class: 'bord' }, h('h2', {}, 'Account'));
  if (!hasBackend()) {
    box.append(h('p', {}, 'Je voortgang staat nu alleen in deze browser. Wil je inloggen en op meerdere apparaten leren? Koppel dan Supabase (gratis), zie stap 3 in de README.'));
    return box;
  }
  const ses = getSession();
  if (ses) {
    const sync = getSyncStatus();
    box.append(h('p', {}, 'Ingelogd als ', h('b', {}, ses.user.email), '.'),
      h('p', { class: 'klein-tekst zacht' }, sync.msg || 'Je voortgang wordt automatisch opgeslagen in je account.'),
      h('div', { class: 'rij' },
        knop('Nu opslaan', async () => { await pushNow(); toast(getSyncStatus().state === 'ok' ? 'Opgeslagen in je account.' : getSyncStatus().msg, { fout: getSyncStatus().state !== 'ok' }); }, 'klein'),
        knop('Uitloggen', async () => { await signOut(); toast('Je bent uitgelogd.'); naar('welkom'); }, 'klein')));
    return box;
  }
  if (isGast()) box.append(h('p', { class: 'melding' }, 'Je kijkt rond zonder account: je voortgang wordt niet bewaard. Maak een account om hem te bewaren; wat je nu deed, neem je mee.'));
  else box.append(h('p', { class: 'klein-tekst' }, 'Log in om je voortgang te bewaren en op elk apparaat verder te gaan.'));
  box.append(accountFormulier({ modus: isGast() ? 'maken' : 'inloggen', id: 'inst' }));
  if (isGast()) box.append(knop('Stoppen met rondkijken', () => { stopGast(); naar('welkom'); }, 'stil klein'));
  return box;
}
// ---------- Bouwstenen ----------
function rij(label, uitleg, control) {
  if (!control) return null;
  return h('div', { class: 'instelling' }, h('div', {}, h('span', { class: 'lbl' }, label), UITLEG[label] ? infoKnop(label, UITLEG[label]) : null, uitleg ? h('span', { class: 'uitleg' }, uitleg) : null), control);
}
function schakel(waarde, onchange) {
  const inp = h('input', { type: 'checkbox', role: 'switch' });
  inp.checked = Boolean(waarde);
  inp.addEventListener('change', () => { sfx.tap(); onchange(inp.checked); });
  return h('label', { class: 'schakel' }, inp, h('span', {}));
}
function segment(opties, waarde, onchange) {
  const box = h('div', { class: 'segment', role: 'group' });
  for (const [v, l] of opties) {
    const b = h('button', { type: 'button', 'aria-pressed': String(v === waarde) }, l);
    b.addEventListener('click', () => { sfx.tap(); box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onchange(v); });
    box.append(b);
  }
  return box;
}
function bereik(min, max, step, waarde, onchange) {
  const out = h('output', { style: { minWidth: '2.5em', display: 'inline-block', textAlign: 'right', fontVariantNumeric: 'tabular-nums' } }, fmt(waarde, step));
  const inp = h('input', { type: 'range', min, max, step, value: waarde, 'aria-label': 'Waarde' });
  inp.addEventListener('input', () => { out.textContent = fmt(Number(inp.value), step); });
  inp.addEventListener('change', () => onchange(Number(inp.value)));
  return h('span', { class: 'rij' }, inp, out);
}
const fmt = (v, step) => (step < 1 ? Math.round(v * 100) + '%' : String(v));
