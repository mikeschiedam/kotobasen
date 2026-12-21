// Instellingen en account. Elke wijziging is direct zichtbaar en kan ongedaan gemaakt worden.
import { get, update, replaceAll, defaultState, hasBackend, getSession, signIn, signUp, signOut, resetPassword, getSyncStatus, pushNow } from '../store.js';
import { h, knop, toast, naar } from '../ui.js';
import { sfx, speak, ttsSupported, hasJapaneseVoice, stemSoort, stemNaam, micSupported } from '../audio.js';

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
    knop('Rondleiding bekijken', () => import('../rondleiding.js').then((m) => m.toonRondleiding()), 'klein')));
  const wrap = h('div', { class: 'instellingen' });
  root.append(wrap);

  wrap.append(account());

  // Leren
  wrap.append(h('section', { class: 'bord' }, h('h2', {}, 'Leren'),
    rij('Nieuwe stof per dag', `Nu ${st.newPerDay}. De app past dit elke dag aan: minder als je veel fout doet of er veel herhalingen openstaan, meer als het goed gaat. Meer dan 20 per dag houdt bijna niemand vol.`,
      bereik(5, 20, 1, st.newPerDay, (v) => zet('newPerDay', v, 'Nieuwe stof per dag'))),
    rij('Hoe goed wil je het onthouden?', 'Hoger betekent vaker herhalen. 90% is voor de meeste mensen de beste balans tussen tijd en resultaat.',
      segment([[0.85, '85%'], [0.9, '90%'], [0.95, '95%']], st.retention, (v) => zet('retention', v, 'Onthoudpercentage'))),
    rij('Voorkeur bij nieuwe stof', 'Gebalanceerd mengt kana en woorden. Kies "kana" als je eerst alle tekens wilt kunnen lezen.',
      segment([['gebalanceerd', 'Gebalanceerd'], ['kana', 'Kana eerst'], ['woorden', 'Woorden eerst']], st.focus, (v) => zet('focus', v, 'Voorkeur'))),
    rij('Furigana (leeshulp boven kanji)', 'Laat je de leeshulp weg, dan train je het lezen van kanji. "Bij aanwijzen" toont ze pas als je erover beweegt.',
      segment([['altijd', 'Altijd'], ['hover', 'Bij aanwijzen'], ['nooit', 'Nooit']], st.furigana, (v) => zet('furigana', v, 'Furigana'))),
    rij('Antwoordkeuzes tonen', 'Uit (aanbevolen): je bedenkt eerst zelf het antwoord. Je typt het, of je draait de kaart om en zegt eerlijk of je het wist. Zo kun je niet gokken en leer je het echt. Aan: je kiest uit vier antwoorden, wat makkelijker is maar je minder laat onthouden.',
      schakel(Boolean(st.meerkeuze), (v) => zet('meerkeuze', v, 'Antwoordkeuzes'))),
    rij('Kana in handschrift', 'Toont kana zoals ze met de hand geschreven worden. Sommige tekens (zoals さ, き, り) zien er dan anders uit, en dat is goed om te herkennen.',
      schakel(st.handschrift, (v) => zet('handschrift', v, 'Handschrift'))),
  ));

  // Geluid en spraak
  const soort = stemSoort();
  const stem = !ttsSupported() ? 'Je browser kan niet voorlezen.'
    : soort === 'server' ? 'Je hoort een natuurlijke Japanse stem van de server.'
    : soort === 'browser' ? `Je hoort de stem van je apparaat${stemNaam() ? ' (' + stemNaam() + ')' : ''}. Die klinkt vaak minder natuurlijk. De beheerder van deze website kan een betere stem aanzetten (README, stap 6).`
    : 'Je apparaat heeft geen Japanse stem. Installeer er een via de taalinstellingen van je systeem.';
  wrap.append(h('section', { class: 'bord' }, h('h2', {}, 'Geluid en spraak'),
    rij('Geluidseffecten', 'Korte tonen bij goed, fout en bij elke knop, zodat je altijd hoort dat er iets gebeurt.', schakel(st.sound, (v) => { zet('sound', v, 'Geluidseffecten'); if (v) sfx.goed(); })),
    rij('Volume', '', bereik(0, 1, 0.1, st.volume, (v) => { zet('volume', v, 'Volume'); sfx.goed(); })),
    rij('Voorlezen in het Japans', stem, h('span', { class: 'rij' }, schakel(st.tts, (v) => zet('tts', v, 'Voorlezen')), ttsSupported() ? knop('Test', () => speak('こんにちは。日本語を勉強しましょう。'), 'klein') : null)),
    micSupported() ? rij('Uitspreekoefeningen', 'Bij woorden die je al goed kent, vraagt de app je soms ze hardop te zeggen. Werkt het best in Chrome of Edge.', schakel(st.mic, (v) => zet('mic', v, 'Uitspreekoefeningen'))) : null,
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
        knop('Uitloggen', async () => { await signOut(); toast('Je bent uitgelogd.'); naar('vandaag'); }, 'klein')));
    return box;
  }
  box.append(h('p', { class: 'klein-tekst' }, 'Log in om je voortgang te bewaren en op elk apparaat verder te gaan. Wat je al hebt geleerd zonder account, neem je mee.'));
  const email = h('input', { class: 'veld', type: 'email', autocomplete: 'email', required: true, id: 'acc-email' });
  const pw = h('input', { class: 'veld', type: 'password', autocomplete: 'current-password', minlength: 8, required: true, id: 'acc-pw' });
  const melding = h('div', { 'aria-live': 'polite' });
  const bezig = (b, txt) => { b.disabled = true; b.dataset.label = b.textContent; b.innerHTML = `<span class="laden"></span> ${txt}`; };
  const klaar = (b) => { b.disabled = false; b.textContent = b.dataset.label; };
  const fout = (e) => melding.replaceChildren(h('p', { class: 'melding fout' }, vertaalFout(e.message)));
  const inlog = knop('Inloggen', async (e) => {
    const b = e.currentTarget; if (!email.value || !pw.value) { fout({ message: 'Vul je e-mailadres en wachtwoord in.' }); return; }
    bezig(b, 'Inloggen…');
    try { await signIn(email.value.trim(), pw.value); toast('Ingelogd. Je voortgang wordt samengevoegd.'); naar('vandaag'); }
    catch (err) { fout(err); } finally { klaar(b); }
  }, 'hoofd');
  const reg = knop('Account maken', async (e) => {
    const b = e.currentTarget; if (!email.value || pw.value.length < 8) { fout({ message: 'Kies een wachtwoord van minstens 8 tekens.' }); return; }
    bezig(b, 'Account maken…');
    try {
      const r = await signUp(email.value.trim(), pw.value);
      if (!r.session) melding.replaceChildren(h('p', { class: 'melding' }, 'Bijna klaar: open de bevestigingsmail die we je stuurden en klik op de link. Daarna kun je hier inloggen.'));
      else { toast('Account gemaakt en ingelogd.'); naar('vandaag'); }
    } catch (err) { fout(err); } finally { klaar(b); }
  });
  const vergeten = knop('Wachtwoord vergeten', async () => {
    if (!email.value) { fout({ message: 'Vul eerst je e-mailadres in.' }); return; }
    try { await resetPassword(email.value.trim()); melding.replaceChildren(h('p', { class: 'melding' }, 'Als dit adres bij ons bekend is, staat er een mail klaar om je wachtwoord opnieuw in te stellen.')); }
    catch (err) { fout(err); }
  }, 'stil');
  box.append(
    h('label', { class: 'naam-veld', for: 'acc-email' }, 'E-mailadres', email),
    h('label', { class: 'naam-veld', for: 'acc-pw' }, 'Wachtwoord (minstens 8 tekens)', pw),
    h('div', { class: 'rij' }, inlog, reg, vergeten), melding);
  pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') inlog.click(); });
  return box;
}
function vertaalFout(m) {
  if (/invalid login/i.test(m)) return 'E-mailadres of wachtwoord klopt niet.';
  if (/already registered|already exists/i.test(m)) return 'Er bestaat al een account met dit e-mailadres. Log in, of vraag een nieuw wachtwoord aan.';
  if (/email not confirmed/i.test(m)) return 'Je e-mailadres is nog niet bevestigd. Klik eerst op de link in de bevestigingsmail.';
  if (/rate limit/i.test(m)) return 'Te veel pogingen achter elkaar. Wacht een paar minuten en probeer het opnieuw.';
  if (/fetch|network/i.test(m)) return 'Geen verbinding met de server. Controleer je internet.';
  return m;
}

// ---------- Bouwstenen ----------
function rij(label, uitleg, control) {
  if (!control) return null;
  return h('div', { class: 'instelling' }, h('div', {}, h('span', { class: 'lbl' }, label), uitleg ? h('span', { class: 'uitleg' }, uitleg) : null), control);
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
