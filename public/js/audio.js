// Geluid: alle effecten worden live gemaakt met de Web Audio API (geen bestanden, geen auteursrecht).
// Spraak: Web Speech API van de browser voor voorlezen (Japanse stem) en spraakherkenning.
import { get, accessToken } from './store.js';

let ctx = null;
let master = null;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  master.gain.value = get()?.settings?.volume ?? 0.6;
  return ctx;
}
const on = () => get()?.settings?.sound !== false;

// Een belachtige toon (sinus + boventoon, snelle aanzet, langzame uitsterving).
function bell(freq, t0, dur = 0.5, gain = 0.25, type = 'sine') {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  o2.type = 'sine'; o2.frequency.value = freq * 2.76; // inharmonische boventoon, klinkt als metaal/hout
  const g2 = c.createGain(); g2.gain.value = 0.18;
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.05); o2.stop(t0 + dur + 0.05);
}
function noise(t0, dur, freq = 1800, gain = 0.15, q = 1) {
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}

export const sfx = {
  // Zacht houten tikje bij elke knop, zodat je voelt dat je iets hebt aangeraakt.
  tap() { if (!on()) return; const c = ac(); if (!c) return; noise(c.currentTime, 0.035, 2600, 0.12, 3); },
  // Twee heldere tonen omhoog, zoals een poortje dat je doorlaat.
  goed() { if (!on()) return; const c = ac(); if (!c) return; const t = c.currentTime; bell(1318.5, t, 0.35, 0.2); bell(1760, t + 0.09, 0.55, 0.2); },
  // Lage, korte dubbeltoon omlaag. Duidelijk, maar niet straffend.
  fout() { if (!on()) return; const c = ac(); if (!c) return; const t = c.currentTime; bell(392, t, 0.22, 0.16, 'triangle'); bell(311, t + 0.12, 0.35, 0.16, 'triangle'); },
  // Nieuwe kaart: een enkele zachte marimbatoon.
  nieuw() { if (!on()) return; const c = ac(); if (!c) return; bell(880, c.currentTime, 0.6, 0.12); },
  // Stempel: doffe dreun.
  stempel() {
    if (!on()) return; const c = ac(); if (!c) return; const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
    noise(t, 0.06, 900, 0.25, 0.7);
  },
  // Ongedaan maken: kort geruis dat "terugspoelt".
  terug() { if (!on()) return; const c = ac(); if (!c) return; const t = c.currentTime; noise(t, 0.12, 1200, 0.1, 0.8); bell(660, t + 0.05, 0.2, 0.08); },
  // Aankomstmelodie op een nieuw station: een eigen, vrolijk deuntje (zoals de melodietjes op Japanse perrons).
  aankomst() {
    if (!on()) return; const c = ac(); if (!c) return;
    const notes = [784, 987.8, 1174.7, 987.8, 1318.5, 1174.7, 1568, 1318.5, 1174.7, 1568];
    const dur = [0.14, 0.14, 0.14, 0.14, 0.28, 0.14, 0.14, 0.14, 0.14, 0.8];
    let t = c.currentTime + 0.05;
    notes.forEach((f, i) => { bell(f, t, dur[i] + 0.45, 0.14); if (i % 2 === 0) bell(f / 2, t, dur[i] + 0.3, 0.06, 'triangle'); t += dur[i]; });
  },
  // Remmen en sissende deuren: gefilterd geruis dat wegzakt.
  rem() {
    if (!on()) return; const c = ac(); if (!c) return; const t = c.currentTime;
    const len = Math.floor(c.sampleRate * 1.4); const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 2000) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(3400, t); f.frequency.exponentialRampToValueAtTime(900, t + 1.3);
    const g = c.createGain(); g.gain.value = 0.1; src.connect(f); f.connect(g); g.connect(master); src.start(t);
    noise(t + 1.5, 0.5, 5200, 0.07, 0.6); // pssst van de deuren
  },
  // Reeks goede antwoorden: drie snelle tonen omhoog.
  reeks() { if (!on()) return; const c = ac(); if (!c) return; const t = c.currentTime; [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(f, t + i * 0.06, 0.4, 0.12)); },
  // Eigen vertrekmelodie (pentatonisch) als je de rit afmaakt.
  vertrek() {
    if (!on()) return; const c = ac(); if (!c) return;
    const notes = [587.3, 659.3, 784, 880, 784, 987.8, 880, 1174.7];
    const dur = [0.16, 0.16, 0.16, 0.32, 0.16, 0.16, 0.16, 0.7];
    let t = c.currentTime + 0.05;
    notes.forEach((f, i) => { bell(f, t, dur[i] + 0.4, 0.16); t += dur[i]; });
  },
};

// ---------- Voorlezen ----------
// Voorkeur: een natuurlijke stem van de server (/api/tts, zie README stap 6). Is die er niet, of lukt het niet,
// dan gebruiken we de stem van de browser. Zo klinkt het overal zo goed als het kan en werkt het altijd.
let serverStem = null; // null = nog onbekend, true = beschikbaar, false = niet beschikbaar
const ENDPOINT = '/api/tts';
// Klaar zodra bekend is of de natuurlijke stem er is (voor pagina's die niet zonder geluid kunnen).
export const stemKlaar = fetch(ENDPOINT + '?ping=1').then((r) => r.json()).then((d) => { serverStem = d?.ok === true; }).catch(() => { serverStem = false; });

let jaVoice = null;
// Kies de beste Japanse stem van het apparaat: eerst "natuurlijke" (neural) stemmen, dan verbeterde, dan de rest.
function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const score = (v) => {
    const n = v.name;
    let sc = 0;
    if (/natural|neural|online/i.test(n)) sc += 6;
    if (/premium|enhanced|verbeterd/i.test(n)) sc += 5;
    if (/google/i.test(n)) sc += 3;
    if (/nanami|keita|kyoko|otoya|haruka|ayumi|sayaka|o-ren|hattori/i.test(n)) sc += 2;
    if (/compact|espeak/i.test(n)) sc -= 4;
    if (/^ja-JP$/i.test(v.lang)) sc += 1;
    return sc;
  };
  const vs = speechSynthesis.getVoices().filter((v) => /^ja(-|_|$)/i.test(v.lang)).sort((a, b) => score(b) - score(a));
  jaVoice = vs[0] || null;
  return jaVoice;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}
export const ttsSupported = () => 'speechSynthesis' in window || serverStem === true;
export const hasJapaneseVoice = () => serverStem === true || Boolean(jaVoice || pickVoice());
// Welke stem wordt gebruikt? Voor de uitleg bij de instellingen.
export const stemSoort = () => (serverStem === true ? 'server' : jaVoice || pickVoice() ? 'browser' : null);
export const stemNaam = () => (jaVoice || pickVoice())?.name || '';

const klanken = new Map(); // al opgehaalde geluidjes, per tempo en tekst
let spelend = null;
// Eén speler voor alles: een iPhone laat alleen geluid toe van een speler die na een tik is gestart.
let speler = null;
const maakSpeler = () => (speler ||= new Audio());
const STIL = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
// Aanroepen vanuit een tik, vóór een gesprek waarin de app uit zichzelf gaat praten.
export function ontgrendel() {
  const a = maakSpeler();
  a.onended = null; a.onerror = null;
  a.src = STIL;
  a.play().catch(() => {});
  if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}
let spreekNr = 0;
const onderweg = new Map(); // wordt nu opgehaald: niet twee keer hetzelfde vragen
function haalOp(tekst, tempo, stem = 1) {
  const sleutel = stem + '|' + tempo + '|' + tekst;
  if (klanken.has(sleutel)) return Promise.resolve(klanken.get(sleutel));
  if (!onderweg.has(sleutel)) onderweg.set(sleutel, haal(sleutel, tekst, tempo, stem).finally(() => onderweg.delete(sleutel)));
  return onderweg.get(sleutel);
}
async function haal(sleutel, tekst, tempo, stem) {
  const token = await accessToken().catch(() => null);
  const res = await fetch(`${ENDPOINT}?t=${encodeURIComponent(tekst)}&r=${tempo}${stem === 2 ? '&s=2' : ''}`, { headers: token ? { Authorization: 'Bearer ' + token } : {} });
  if (!res.ok) { const e = new Error('tts ' + res.status); e.status = res.status; throw e; }
  const url = URL.createObjectURL(await res.blob());
  if (klanken.size > 150) { const eerste = klanken.keys().next().value; URL.revokeObjectURL(klanken.get(eerste)); klanken.delete(eerste); }
  klanken.set(sleutel, url);
  return url;
}
// Haal een geluidje alvast op, zodat het meteen speelt als je op de knop tikt.
export function voorlaad(tekst, { rate = 0.9, stem = 1 } = {}) {
  if (serverStem === false || get()?.settings?.tts === false) return;
  haalOp(tekst, Math.round(rate * 20) / 20, stem).catch(() => {});
}

function browserStem(text, { rate = 0.9, stem = 1, onend } = {}) {
  if (!('speechSynthesis' in window)) { onend?.(); return false; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  if (jaVoice || pickVoice()) u.voice = jaVoice;
  u.rate = rate;
  // Tweede spreker in een gesprek: een andere Japanse stem als die er is, anders dezelfde stem wat lager.
  if (stem === 2) {
    const ander = speechSynthesis.getVoices().find((v) => /^ja(-|_|$)/i.test(v.lang) && v.name !== jaVoice?.name);
    if (ander) u.voice = ander; else u.pitch = 0.7;
  }
  u.onend = () => onend?.();
  u.onerror = () => onend?.();
  speechSynthesis.speak(u);
  return true;
}

export function speak(text, { rate = 0.9, stem = 1, onend } = {}) {
  if (!ttsSupported() || get()?.settings?.tts === false) { onend?.(); return false; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (spelend) { spelend.pause(); spelend = null; }
  if (serverStem === false) return browserStem(text, { rate, stem, onend });
  const nr = ++spreekNr;
  const tempo = Math.round(rate * 20) / 20;
  const terug = () => { if (nr === spreekNr) browserStem(text, { rate, stem, onend }); };
  haalOp(text, tempo, stem).then((url) => {
    if (nr !== spreekNr) return;
    const a = maakSpeler();
    a.src = url;
    spelend = a;
    a.onended = () => { if (spelend === a) spelend = null; onend?.(); };
    a.onerror = terug;
    a.play().catch(terug);
  }).catch((e) => {
    // De server is niet ingesteld of je bent niet ingelogd: dan blijven we bij de stem van de browser.
    if (e.status === 503 || e.status === 404 || e.status === 401) serverStem = false;
    terug();
  });
  return true;
}

export function stil() {
  spreekNr++;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (spelend) { spelend.pause(); spelend = null; }
}
// Een gesprek afspelen: regels met een spreker (1 of 2), met een korte pauze ertussen. Geeft een functie om te stoppen.
export function speelGesprek(regels, { rate = 0.9, pauze = 450, opRegel, onend } = {}) {
  let gestopt = false, i = 0, t = null;
  regels.slice(0, 3).forEach((r) => voorlaad(r.tekst, { rate, stem: r.stem }));
  const volgende = () => {
    if (gestopt) return;
    if (i >= regels.length) { onend?.(); return; }
    const r = regels[i];
    opRegel?.(i++);
    if (regels[i + 1]) voorlaad(regels[i + 1].tekst, { rate, stem: regels[i + 1].stem });
    const gelukt = speak(r.tekst, { rate, stem: r.stem, onend: () => { t = setTimeout(volgende, r.pauze ?? pauze); } });
    if (!gelukt) return;
  };
  volgende();
  return () => { gestopt = true; clearTimeout(t); stil(); };
}

// ---------- Spraakherkenning ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const micSupported = () => Boolean(SR);

export function listen({ onResult, onError, onEnd } = {}) {
  if (!SR) { onError?.('Je browser ondersteunt geen spraakherkenning. Chrome en Edge doen dat wel.'); return null; }
  const r = new SR();
  r.lang = 'ja-JP';
  r.interimResults = false;
  r.maxAlternatives = 5;
  r.onresult = (e) => {
    const alts = [...e.results[0]].map((a) => a.transcript);
    onResult?.(alts);
  };
  r.onerror = (e) => onError?.(e.error === 'not-allowed' ? 'Geef de browser toestemming om je microfoon te gebruiken.' : e.error === 'no-speech' ? 'Ik hoorde niets. Probeer het nog eens, iets dichter bij de microfoon.' : 'Spraakherkenning lukte niet (' + e.error + ').');
  r.onend = () => onEnd?.();
  r.start();
  return r;
}
