// Het "brein" van de app: welke stof is beschikbaar, wat is vandaag nieuw, welke oefenvorm past bij jou,
// hoe goed ben je (vaardigheidsmodel), en waar heb je moeite mee.
import { KANA, KANA_ROWS, KANA_BY_ID, KANA_CHAR_TO_ID, VERWARRING, LEESWOORDEN, toHiragana } from './data/kana.js';
import { VOCAB, VOCAB_STATIONS, VOCAB_BY_ID } from './data/vocab.js';
import { KANJI, KANJI_STATIONS, KANJI_BY_ID } from './data/kanji.js';
import { GRAMMAR, GRAMMAR_BY_ID } from './data/grammar.js';
import { newCard, review, seedKnown, currentR, State, Rating, DAY_MS } from './srs.js';
import { get, update, today } from './store.js';

// ---------- Catalogus ----------
const GRAM_ITEMS = GRAMMAR.map((g, i) => ({ id: `g:${g.id}`, type: 'grammar', lesson: g, order: i }));
export const ITEMS = Object.fromEntries([...KANA, ...VOCAB, ...KANJI, ...GRAM_ITEMS].map((x) => [x.id, x]));
export const item = (id) => ITEMS[id];
export const domainOf = (id) => (id.startsWith('v:') ? 'vocab' : id.startsWith('g:') ? 'grammar' : id.startsWith('j:') ? 'kanji' : 'kana');

export const LINES = [
  { id: 'hira', naam: 'Hiragana-lijn', code: 'H', kleur: 'var(--lijn-hira)' },
  { id: 'woord', naam: 'Woorden-lijn', code: 'W', kleur: 'var(--lijn-woord)' },
  { id: 'kata', naam: 'Katakana-lijn', code: 'K', kleur: 'var(--lijn-kata)' },
  { id: 'gram', naam: 'Grammatica-lijn', code: 'G', kleur: 'var(--lijn-gram)' },
  { id: 'kanji', naam: 'Kanji-lijn', code: 'J', kleur: 'var(--lijn-kanji)' },
];

// Stations per lijn: groepjes stof die je samen leert.
export function stations(lineId) {
  if (lineId === 'hira') return KANA_ROWS.filter((r) => r.script === 'h').map((r) => ({ id: r.id, naam: r.naam, ids: r.items.map((i) => i.id) }));
  if (lineId === 'kata') return KANA_ROWS.filter((r) => r.script === 'k').map((r) => ({ id: r.id, naam: r.naam, ids: r.items.map((i) => i.id) }));
  if (lineId === 'woord') return VOCAB_STATIONS.map((s) => ({ id: 'w:' + s.id, naam: s.naam, ids: s.items.map((i) => i.id) }));
  if (lineId === 'kanji') return KANJI_STATIONS.map((s) => ({ id: 'kj:' + s.id, naam: s.naam, ids: s.items.map((i) => i.id) }));
  return GRAM_ITEMS.map((g) => ({ id: g.id, naam: g.lesson.titel, sub: g.lesson.kort, ids: [g.id], minWoorden: g.lesson.minWoorden }));
}

// ---------- Status van items ----------
export const isIntroduced = (id, s = get()) => Boolean(s.cards[id] && s.cards[id].reps > 0);
export const knownWordsCount = (s = get()) => VOCAB.reduce((n, v) => n + (isIntroduced(v.id, s) ? 1 : 0), 0);

// Een woord is pas beschikbaar als je alle kana in de lezing hebt geleerd.
export const vocabReady = (v, s = get()) => kanaKlaar(v.kana, s);
function kanaKlaar(tekst, s) {
  for (const ch of tekst) {
    if ('ゃゅょぁぃぅぇぉっャュョァィゥェォッー'.includes(ch)) continue;
    let id = KANA_CHAR_TO_ID[ch];
    if (!id) { const h = toHiragana(ch); id = KANA_CHAR_TO_ID[ch] || KANA_CHAR_TO_ID[h]; }
    if (!id) continue;
    if (!isIntroduced(id, s)) return false;
  }
  return true;
}
// Kanji leer je in woorden: een kanji komt pas als je minstens één van zijn woorden kunt lezen.
export const kanjiWoorden = (k, s = get()) => k.woorden.filter((w) => kanaKlaar(w.kana, s));
export function kanjiReady(k, s = get()) { return lijnOpen('kanji', s) && kanjiWoorden(k, s).length > 0; }
export function grammarReady(g, s = get()) { return knownWordsCount(s) >= g.lesson.minWoorden; }

// Mastery van een station: 0 = nog niets, 1 = alles stevig (stabiliteit > 21 dagen telt als stevig).
export function stationProgress(ids, s = get()) {
  let started = 0, solid = 0;
  for (const id of ids) {
    const c = s.cards[id];
    if (c && c.reps > 0) { started++; if (c.s >= 21) solid++; else solid += Math.min(c.s / 21, 0.9); }
  }
  return { started, total: ids.length, mastery: ids.length ? solid / ids.length : 0 };
}

// ---------- Hoofdstukken ----------
// Eén ding tegelijk: elk hoofdstuk voegt één lijn toe, en die gaat pas open als het vorige hoofdstuk af is. Wat bij een
// dichte lijn hoort staat stil: geen nieuwe stof, geen herhalingen, geen toets. Het gaat verder zodra de lijn opengaat.
export const HOOFDSTUKKEN = [
  { n: 1, lijn: 'hira', naam: 'Hiragana' },
  { n: 2, lijn: 'woord', naam: 'Eerste woorden', opent: 'als je alle hiragana-toetsen hebt gehaald' },
  { n: 3, lijn: 'kata', naam: 'Katakana', opent: 'als je 40 woorden kent' },
  { n: 4, lijn: 'gram', naam: 'Zinnen maken', opent: 'als je alle katakana-toetsen hebt gehaald' },
  { n: 5, lijn: 'kanji', naam: 'Kanji', opent: 'bij 100 woorden' },
];
// Zoveel woorden (allemaal in hiragana te lezen) voordat katakana begint. En wie er al veel meer kent, hoeft niet terug.
const WOORDEN_VOOR_KATA = 40, VER_GEVORDERD = 150;
const lijnKlaar = (lijn, s) => { const b = behaaldMap(s); return stations(lijn).every((st) => b[st.id]); };
export function lijnOpen(lijn, s = get()) {
  if (lijn === 'hira') return true;
  const woorden = knownWordsCount(s), ver = woorden >= VER_GEVORDERD;
  if (lijn === 'woord') return ver || lijnKlaar('hira', s);
  // Wie katakana al kent (plaatsingstoets) houdt die lijn, ook met weinig woorden.
  if (lijn === 'kata') return ver || lijnKlaar('kata', s) || (woorden >= WOORDEN_VOOR_KATA && lijnKlaar('hira', s));
  if (lijn === 'gram') return ver || (woorden >= WOORDEN_VOOR_KATA && lijnKlaar('kata', s));
  return lijnOpen('gram', s) && (woorden >= 100 || KANJI.some((k) => isIntroduced(k.id, s)));
}
// Waar je nu bent: het verste hoofdstuk dat open is.
export const hoofdstuk = (s = get()) => HOOFDSTUKKEN.filter((x) => lijnOpen(x.lijn, s)).at(-1);
const lijnVan = (id) => { const x = ITEMS[id]; return x.type === 'kana' ? (x.script === 'h' ? 'hira' : 'kata') : { vocab: 'woord', kanji: 'kanji', grammar: 'gram' }[x.type]; };
// Test voor veel items tegelijk: hoort dit bij een lijn die open is?
export function inOpenLijn(s = get()) {
  const open = new Set(LINES.filter((l) => lijnOpen(l.id, s)).map((l) => l.id));
  return (id) => Boolean(ITEMS[id]) && open.has(lijnVan(id));
}

export function stationOpen(lineId, st, s = get()) {
  if (!lijnOpen(lineId, s)) return false;
  if (lineId === 'hira' || lineId === 'kata') return true;
  if (lineId === 'woord') return st.ids.some((id) => vocabReady(VOCAB_BY_ID[id], s));
  if (lineId === 'kanji') return stationProgress(st.ids, s).started > 0 || st.ids.some((id) => kanjiReady(KANJI_BY_ID[id], s));
  return knownWordsCount(s) >= st.minWoorden;
}

// ---------- Stations behalen (stationstoets) ----------
// Een station is pas "behaald" als je de stationstoets in één keer foutloos maakt (100%).
// Pas dan gaat het volgende station op die lijn open. Daarna houdt het herhaalschema (FSRS) de stof vast:
// een behaald station wordt "stevig" (ster) als de stof ook na weken nog goed zit.
let _stationVanItem = null;
export function stationVanItem(id) {
  if (!_stationVanItem) {
    _stationVanItem = {};
    for (const l of LINES) stations(l.id).forEach((st, idx) => { for (const x of st.ids) _stationVanItem[x] ||= { lijnId: l.id, idx, st }; });
  }
  return _stationVanItem[id] || null;
}
// Voortgang van vóór de stationstoets bestond: alles wat je toen al helemaal had geleerd, telt als behaald.
function oudeStand(s) {
  const m = {};
  for (const l of LINES) for (const st of stations(l.id)) if (st.ids.every((id) => isIntroduced(id, s))) m[st.id] = { t: 0 };
  return m;
}
export const behaaldMap = (s = get()) => s.behaald ?? oudeStand(s);
export const isBehaald = (stId, s = get()) => Boolean(behaaldMap(s)[stId]);
// Mag dit item nu nieuw geleerd worden? Alleen als het vorige station op de lijn behaald is (of je al met dit station bezig bent).
function poortOpen(id, s) {
  const plek = stationVanItem(id);
  if (!plek || plek.idx === 0) return true;
  if (stationProgress(plek.st.ids, s).started > 0) return true;
  return isBehaald(stations(plek.lijnId)[plek.idx - 1].id, s);
}
// Status van een station: dicht, open, leren, toets, behaald of stevig.
export function stationStatus(lineId, st, s = get()) {
  const sts = stations(lineId);
  const i = sts.findIndex((x) => x.id === st.id);
  const p = stationProgress(st.ids, s);
  if (isBehaald(st.id, s)) return p.mastery > 0.8 ? 'stevig' : 'behaald';
  if (!lijnOpen(lineId, s)) return 'dicht';
  if (p.total && p.started === p.total) return 'toets';
  if (p.started > 0) return 'leren';
  const vorigeOk = i <= 0 || isBehaald(sts[i - 1].id, s);
  return vorigeOk && stationOpen(lineId, st, s) ? 'open' : 'dicht';
}
// Stations waarvan je alles hebt geleerd maar de toets nog niet hebt gehaald.
export function toetsKlaar(s = get()) {
  const out = [];
  for (const l of LINES) stations(l.id).forEach((st, idx) => { if (stationStatus(l.id, st, s) === 'toets') out.push({ lijn: l, st, idx }); });
  return out;
}
// De toets zelf: elk item één keer, in een oefenvorm waarbij je niet kunt gokken. Bij grote stations de tien zwakste.
export function toetsStappen(stId, s = get(), { ttsOk = kanLuisteren(s) } = {}) {
  const lijn = LINES.find((l) => stations(l.id).some((x) => x.id === stId));
  if (!lijn) return [];
  const plek = { lijnId: lijn.id, st: stations(lijn.id).find((x) => x.id === stId) };
  const now = Date.now();
  let ids = [...plek.st.ids];
  if (ids.length > 10) ids = ids.map((id) => ({ id, r: s.cards[id] ? currentR(s.cards[id], now) : 0 })).sort((a, b) => a.r - b.r).slice(0, 10).map((x) => x.id);
  // Twee rondes, elk in een andere richting en niet te raden: alles moet twee keer goed.
  // Bij kana gaat de toets over lezen en horen. Schrijven heeft zijn eigen schema (zie schrijfDue) en houdt je hier niet tegen.
  const richting = (it, ronde) => {
    if (it.type === 'kana') return ronde === 0 ? (ttsOk ? 'kana-listen' : 'kana-reverse') : 'kana-type';
    if (it.type === 'vocab') return ronde === 0 ? 'vocab-rev' : (ttsOk ? 'vocab-listen' : 'vocab-mc');
    if (it.type === 'kanji') return ronde === 0 ? 'kanji-lees' : 'kanji-mc';
    return null;
  };
  // Grammatica: één les per station, dus de toets is een greep uit alle oefeningen van die les.
  if (lijn.id === 'gram') {
    const vragen = plek.st.ids.flatMap((id) => shuffle(ITEMS[id].lesson.oefeningen.map((_, i) => i)).slice(0, 5).map((exIdx) => ({ kind: 'ex', id, toets: stId, exIdx })));
    return [{ kind: 'toetsStart', toets: stId, lijnId: plek.lijnId, aantal: vragen.length }, ...vragen];
  }
  const rondes = [0, 1].map((ronde) => shuffle(ids).map((id) => {
    const f = richting(ITEMS[id], ronde);
    return f ? { kind: 'ex', id, toets: stId, forceFmt: f } : { kind: 'ex', id, toets: stId };
  }));
  // Niet twee keer achter elkaar hetzelfde item op de naad tussen de rondes.
  if (rondes[0].length > 1 && rondes[0].at(-1).id === rondes[1][0].id) rondes[1].push(rondes[1].shift());
  const stappen = [...rondes[0], ...rondes[1]];
  return [{ kind: 'toetsStart', toets: stId, lijnId: plek.lijnId, aantal: stappen.length }, ...stappen];
}
export function markeerBehaald(stId) {
  update((s) => {
    s.behaald = { ...behaaldMap(s) };
    s.behaald[stId] ||= { t: Date.now() };
  }, { silent: true, undo: 'station behaald' });
}

// ---------- Vaardigheidsmodel (Elo / Rasch) ----------
// Kans op een goed antwoord = sigmoid(vaardigheid - moeilijkheid item + gemak van de oefenvorm).
const FMT_EASE = { 'kana-overtrek': 0.8, 'kana-schrijf': 0.1, 'kana-dictee': 0, 'kana-mc': 1.2, 'kana-reverse': 0.7, 'kana-listen': 0.4, 'kana-type': 0, 'vocab-mc': 1.0, 'vocab-rev': 0.7, 'vocab-listen': 0.4, 'vocab-read': 0, 'vocab-prod': -0.8, 'vocab-speak': -0.4, 'gram-kies': 0.6, 'gram-bet': 0.7, 'gram-zin': -0.2, contrast: 0.5, 'kana-zoek': 0.8, 'kana-woord': -0.2, 'vocab-bedenk': 0.3, 'vocab-hoor': 0.1, 'gram-typ': 0.1, 'gram-bedenk': 0.4, 'gram-vorm': -0.1, 'kanji-mc': 1.0, 'kanji-bedenk': 0.4, 'kanji-lees': 0, 'kanji-overtrek': 0.8, 'kanji-schrijf': -0.6 };
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
function itemB(id, s) {
  if (s.skill.b[id] != null) return s.skill.b[id];
  const it = ITEMS[id];
  if (it?.type === 'vocab') return -0.6 + (it.rank / VOCAB.length) * 1.4 + (it.jp !== it.kana ? 0.3 : 0);
  if (it?.type === 'kana') return it.extra ? 0.2 : (it.script === 'k' ? 0.15 : -0.1);
  if (it?.type === 'kanji') return -0.4 + (it.rank / KANJI.length) * 1.1;
  if (it?.type === 'grammar') return -0.2 + it.order * 0.03;
  return 0;
}
export function pCorrect(id, fmt, s = get()) {
  const dom = domainOf(id);
  const c = s.cards[id];
  const mem = c && c.reps > 0 ? (currentR(c) - 0.85) * 3 : 0; // geheugen telt mee
  return sigmoid((s.skill.theta[dom] ?? 0) - itemB(id, s) + (FMT_EASE[fmt] ?? 0) + mem);
}
function updateSkill(s, id, fmt, ok) {
  const dom = domainOf(id);
  const p = pCorrect(id, fmt, s);
  const n = s.skill.n[dom] || 0;
  const kT = 0.5 / (1 + n / 40);
  const kB = 0.25;
  s.skill.theta[dom] = Math.max(-4, Math.min(4, (s.skill.theta[dom] ?? 0) + kT * ((ok ? 1 : 0) - p)));
  s.skill.b[id] = Math.max(-4, Math.min(4, itemB(id, s) - kB * ((ok ? 1 : 0) - p)));
  s.skill.n[dom] = n + 1;
  s.skill.updatedAt = Date.now();
}

// ---------- Oefenvorm kiezen ----------
// Hoe beter je iets kent, hoe moeilijker de oefenvorm (wenselijke moeilijkheid: herkennen → zelf ophalen → produceren).
// Is er een Japanse stem? Dat weet audio.js; app.js geeft het hier door, zodat de luistervormen alleen komen als ze kunnen.
let geluid = () => false;
export function zetGeluid(fn) { geluid = fn; }
const kanLuisteren = (s) => Boolean(s.settings.tts && geluid());

// ---------- Leertrap ----------
// Een nieuw item is pas "geleerd in deze rit" als je het in elke richting één keer goed had. Fout? Dan komt dezelfde trede snel terug.
// Kana zonder meerkeuze (standaard): eerst veel herkennen, dan pas schrijven. Je leest het teken (klank typen), hoort de klank
// en wijst het teken aan tussen tekens die erop lijken, zoekt het in verschillende lettertypes, leest het nog eens, en
// trekt het dan over. Uit je hoofd schrijven, het dictee en woorden lezen komen bij het herhalen, als je de klank kent.
// Met meerkeuze: zien en kiezen, horen en kiezen, de klank zien en het teken kiezen, en zien en typen.
// Zonder geluid valt de luistertrede weg.
export function leertrap(id, { ttsOk = kanLuisteren(get()), meerkeuze = Boolean(get().settings.meerkeuze) } = {}) {
  const it = ITEMS[id];
  const hasKanji = it.type === 'vocab' && it.jp !== it.kana;
  if (it.type === 'kana') {
    if (meerkeuze) return ['kana-mc', ...(ttsOk ? ['kana-listen'] : []), 'kana-reverse', 'kana-type'];
    return ['kana-type', ttsOk ? 'kana-listen' : 'kana-reverse', 'kana-zoek', 'kana-type', ...(kanSchrijven(it) ? ['kana-overtrek'] : [])];
  }
  if (it.type === 'vocab') {
    if (meerkeuze) return ['vocab-mc', ...(ttsOk ? ['vocab-listen'] : []), 'vocab-rev', hasKanji ? 'vocab-read' : 'vocab-prod'];
    return ['vocab-bedenk', ...(ttsOk ? ['vocab-hoor'] : []), ...(hasKanji ? ['vocab-read'] : []), 'vocab-prod'];
  }
  if (it.type === 'kanji') return [meerkeuze ? 'kanji-mc' : 'kanji-bedenk', 'kanji-overtrek', 'kanji-lees'];
  return [null, null, null]; // grammatica: de eerste drie oefeningen uit de les
}
// Kun je dit teken met de hand schrijven in de app? Eén teken met bekende streekvolgorde.
export const kanSchrijven = (it) => it.type === 'kanji' || (it.type === 'kana' && [...it.kana].length === 1);

// Zonder meerkeuze wordt een kiesvorm een vorm waarin je het antwoord zelf ophaalt: typen, schrijven of eerst bedenken.
// Uitzondering: van klank naar kana. Daar is tekens uit elkaar houden juist wat je oefent.
const ZONDER_GOKKEN = { 'kana-mc': 'kana-type', contrast: 'kana-type', 'vocab-mc': 'vocab-bedenk', 'vocab-rev': 'vocab-prod', 'vocab-listen': 'vocab-hoor', 'kanji-mc': 'kanji-bedenk' };

// De oefenvorm voor een stap in de rit. Eén plek die alles beslist: vaste vorm (toets, verschil zien),
// een trede van de leertrap, of de app kiest op basis van hoe goed je het kent.
export function oefenvorm(id, step = {}, s = get(), { ttsOk = kanLuisteren(s), micOk = false } = {}) {
  const it = ITEMS[id];
  const meerkeuze = Boolean(s.settings.meerkeuze);
  let fmt, exIdx;
  if (it.type === 'grammar') {
    // De leertrap loopt de eerste drie oefeningen langs, een toets geeft zelf aan welke; bij herhalen kiest het toeval.
    const ex = it.lesson.oefeningen;
    exIdx = step.exIdx ?? (step.trap != null ? step.trap % ex.length : Math.floor(Math.random() * ex.length));
    return { fmt: 'gram-' + ex[exIdx].t, exIdx };
  }
  if (step.forceFmt) fmt = step.forceFmt;
  else if (step.trap != null) fmt = leertrap(id, { ttsOk, meerkeuze })[step.trap] || null;
  if (!fmt) ({ fmt } = chooseFormat(id, s, { ttsOk, micOk }));
  if (!meerkeuze) fmt = ZONDER_GOKKEN[fmt] || fmt;
  // Schrijven kan alleen bij één teken; anders typen. Dictee zonder stem kan niet.
  if (['kana-schrijf', 'kana-dictee', 'kana-overtrek'].includes(fmt) && !kanSchrijven(it)) fmt = 'kana-type';
  if (fmt === 'kana-dictee' && !ttsOk) fmt = 'kana-schrijf';
  // Dictee pas als je de klank echt kent (een paar dagen onthouden); daarvoor eerst horen en aanwijzen.
  if (fmt === 'kana-dictee' && !step.forceFmt && (s.cards[id]?.s || 0) < 3) fmt = ttsOk ? 'kana-listen' : 'kana-reverse';
  if (fmt === 'kana-woord' && !kanaWoorden(it, s).length) fmt = 'kana-type';
  return { fmt, exIdx };
}

export function chooseFormat(id, s = get(), opts = {}) {
  const it = ITEMS[id];
  const c = s.cards[id];
  const st = c?.s || 0;
  const learning = !c || c.st === State.New || c.st === State.Learning || c.st === State.Relearning;
  const tts = s.settings.tts && opts.ttsOk;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let fmt;
  if (it.type === 'kana' && !s.settings.meerkeuze) {
    // Lezen is het doel, dus dat komt het vaakst: eerst losse tekens, daarna in echte woorden. Een teken dat je net leert
    // hoef je nog niet uit je hoofd te schrijven. Dat komt erbij als je de klank kent (de rit begrenst het ook nog).
    const terug = tts ? 'kana-listen' : 'kana-reverse';
    const woord = kanaWoorden(it, s).length ? 1 : 0;
    const kansen = learning || st < 3 ? [['kana-type', 5], [terug, 3], ['kana-zoek', 1.5], ['kana-woord', 1.5 * woord]]
      : st < 6 ? [['kana-type', 4], ['kana-woord', 2 * woord], [terug, 1.5], ['kana-zoek', 0.5], [tts ? 'kana-dictee' : 'kana-schrijf', 2]]
      : [['kana-type', 3], ['kana-woord', 3 * woord], [terug, 1], ['kana-schrijf', 1], [tts ? 'kana-dictee' : 'kana-schrijf', 2]];
    // Is het schrijven zelf net nog goed gegaan, dan hoeft het nu niet.
    if (c?.w?.due > Date.now()) for (const x of kansen) if (isSchrijven(x[0])) x[1] *= 0.2;
    let r = Math.random() * kansen.reduce((t, [, w]) => t + w, 0);
    fmt = kansen.find(([, w]) => (r -= w) < 0)?.[0] || 'kana-type';
  } else if (it.type === 'kana') {
    // Wisselende oefenvormen: lezen, zelf typen, terugzoeken en luisteren, zodat je het op meer manieren kent.
    if (learning || st < 1.5) fmt = pick(['kana-mc', 'kana-reverse', 'kana-type', ...(tts ? ['kana-listen', 'kana-listen'] : [])]);
    else if (st < 6) fmt = pick(['kana-type', 'kana-type', 'kana-reverse', ...(tts ? ['kana-listen', 'kana-listen'] : ['kana-mc'])]);
    else fmt = pick(['kana-type', 'kana-type', 'kana-reverse', ...(tts ? ['kana-listen'] : [])]);
  } else if (it.type === 'vocab') {
    const hasKanji = it.jp !== it.kana;
    if (learning && (c?.step || 0) === 0) fmt = 'vocab-mc';
    else if (learning || st < 3) fmt = pick(['vocab-mc', 'vocab-rev', ...(tts ? ['vocab-listen'] : []), ...(hasKanji ? ['vocab-read'] : [])]);
    else if (st < 12) fmt = pick([hasKanji ? 'vocab-read' : 'vocab-prod', 'vocab-prod', 'vocab-rev', ...(tts ? ['vocab-listen'] : [])]);
    else fmt = pick(['vocab-prod', ...(tts ? ['vocab-listen'] : []), ...(opts.micOk && s.settings.mic ? ['vocab-speak'] : [])]);
    // Adaptief: als je dit vrijwel zeker goed hebt, maak het moeilijker; bij grote twijfel juist makkelijker.
    const p = pCorrect(id, fmt, s);
    if (p > 0.93 && fmt === 'vocab-mc') fmt = hasKanji ? 'vocab-read' : 'vocab-prod';
    if (p < 0.45 && (fmt === 'vocab-prod' || fmt === 'vocab-speak')) fmt = 'vocab-mc';
  } else if (it.type === 'kanji') {
    // Lezen in een woord is het doel. Schrijven helpt om lijkende kanji uit elkaar te houden, maar het examen vraagt er niet om.
    fmt = learning || st < 4 ? pick(['kanji-lees', 'kanji-mc', 'kanji-mc', 'kanji-overtrek'])
      : st < 15 ? pick(['kanji-lees', 'kanji-lees', 'kanji-mc', 'kanji-overtrek'])
      : pick(['kanji-lees', 'kanji-lees', 'kanji-lees', 'kanji-mc', 'kanji-schrijf']);
  }
  return { fmt };
}

// Echte woorden met dit teken, waarvan je alle tekens al kent. Zo lees je in plaats van losse tekens te herkennen.
export function kanaWoorden(it, s = get()) {
  const lijst = Object.values(LEESWOORDEN[it.script] || {}).flat().map(([kana, nl]) => ({ kana, nl }));
  const uitLes = VOCAB.filter((v) => v.jp === v.kana && [...v.kana].length > 1).map((v) => ({ kana: v.kana, nl: v.nl }));
  const zien = new Set();
  return [...lijst, ...uitLes].filter((w) => w.kana.includes(it.kana) && !zien.has(w.kana) && zien.add(w.kana) && kanaKlaar(w.kana, s));
}

// ---------- Afleiders voor meerkeuze ----------
const confusionMap = (() => {
  const m = {};
  for (const [a, b] of VERWARRING) { (m[a] ||= new Set()).add(b); (m[b] ||= new Set()).add(a); }
  return m;
})();
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export { shuffle };

// Foute antwoorden bij tekens: uit het hele schrift, met hooguit één uit de eigen rij. Anders weet je
// door welke rij je oefent al bijna welk teken het is. Nooit twee tekens die hetzelfde klinken.
const klank = (k) => (k.romaji === 'wo' ? 'o' : k.romaji);
const zonderPuntjes = (kana) => kana.normalize('NFD').replace(/[\u3099\u309a]/g, '');
const GEWONE_RIJEN = new Set(['a', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w']);
export function kanaDistractors(it, n = 3, s = get()) {
  const gewoon = GEWONE_RIJEN.has(it.row);
  const pool = shuffle(KANA.filter((k) => k.script === it.script && klank(k) !== klank(it) && k.kana.length === it.kana.length
    && (!gewoon || GEWONE_RIJEN.has(k.row) || isIntroduced(k.id, s)))); // tekens met puntjes pas als je ze kent
  const uit = [];
  const neem = (lijst, max) => {
    for (const k of lijst) {
      if (max <= 0 || uit.length >= n) return;
      if (uit.some((x) => klank(x) === klank(k)) || (k.row === it.row && uit.some((x) => x.row === it.row))) continue;
      uit.push(k); max--;
    }
  };
  // 1) Wat jij eerder verwarde, en daarna tekens die erop lijken.
  const conf = s.conf[it.id] || {};
  const lijkt = (k) => confusionMap[it.kana]?.has(k.kana) || zonderPuntjes(k.kana) === zonderPuntjes(it.kana);
  neem([...pool.filter((k) => conf[k.kana]).sort((a, b) => conf[b.kana] - conf[a.kana]), ...pool.filter(lijkt)], n > 3 ? 2 : 1);
  // 2) Eén uit de eigen rij, 3) één uit een andere rij die je al kent, 4) de rest uit alles.
  const ander = pool.filter((k) => k.row !== it.row);
  neem(pool.filter((k) => k.row === it.row), 1);
  neem(ander.filter((k) => isIntroduced(k.id, s)), 1);
  neem(ander, n);
  return uit;
}

export function vocabDistractors(it, n = 3, s = get()) {
  const theta = s.skill.theta.vocab;
  const others = VOCAB.filter((v) => v.id !== it.id && v.nl !== it.nl);
  const samePos = shuffle(others.filter((v) => v.pos === it.pos));
  const sameStation = shuffle(others.filter((v) => v.station === it.station));
  const known = shuffle(others.filter((v) => isIntroduced(v.id, s)));
  // Sterkere leerders krijgen lastigere (meer gelijkende) afleiders.
  const order = theta > 0.5 ? [...samePos, ...sameStation, ...known, ...shuffle(others)] : [...known, ...samePos, ...shuffle(others)];
  const out = [];
  for (const v of order) { if (!out.find((o) => o.nl === v.nl)) out.push(v); if (out.length >= n) break; }
  return out;
}

export function kanjiDistractors(it, n = 3, s = get()) {
  const anders = KANJI.filter((k) => k.id !== it.id && k.nl !== it.nl);
  const volgorde = [...shuffle(anders.filter((k) => k.station === it.station)), ...shuffle(anders.filter((k) => isIntroduced(k.id, s))), ...shuffle(anders)];
  return [...new Set(volgorde)].slice(0, n);
}

// ---------- Beoordelen ----------
function medianMs(fmt, s) {
  const xs = s.log.filter((e) => e.f === fmt && e.ok).slice(-60).map((e) => e.ms).sort((a, b) => a - b);
  if (xs.length < 8) return { 'kana-mc': 2500, 'kana-type': 3500, 'kana-reverse': 3000, 'kana-zoek': 9000, 'kana-woord': 7000, 'vocab-mc': 4000, 'vocab-read': 6000, 'vocab-prod': 8000 }[fmt] || 5000;
  return xs[Math.floor(xs.length / 2)];
}
// Bepaal automatisch Again/Hard/Good/Easy uit goed/fout en reactietijd.
export function autoGrade(id, fmt, ok, ms, s = get()) {
  if (!ok) return Rating.Again;
  const med = medianMs(fmt, s);
  if (ms > med * 2.3) return Rating.Hard;
  const productive = ['kana-type', 'kana-woord', 'kana-schrijf', 'kana-dictee', 'vocab-read', 'vocab-prod', 'vocab-speak', 'gram-zin', 'gram-typ', 'gram-vorm', 'kanji-lees', 'kanji-schrijf'].includes(fmt);
  const c = s.cards[id];
  if (productive && ms < med * 0.55 && c && c.st === State.Review) return Rating.Easy;
  return Rating.Good;
}

// Lezen en schrijven zijn bij kana twee dingen, elk met een eigen geheugenkaart: de kaart zelf is lezen, `w` is schrijven.
// Uit je hoofd goed schrijven telt ook voor lezen (je wist welk teken bij de klank hoort). Fout schrijven zegt niets over
// lezen, en overtrekken zegt niets over wat je weet.
export const isSchrijven = (fmt) => fmt === 'kana-schrijf' || fmt === 'kana-dictee';
function verwerk(prev, fmt, g, now, retention) {
  if (fmt === 'kana-overtrek' && prev.reps) return prev;
  if (!isSchrijven(fmt)) return review(prev, g, now, retention);
  const w = review(prev.w || newCard(), g, now, retention);
  return { ...(g === Rating.Again && prev.reps ? prev : review(prev, g, now, retention)), w };
}
// Hoe stevig zit iets, van 0 tot 1? Vol is: je onthoudt het ongeveer een maand zonder te herhalen. Vlak na het leren is
// dat dus nog laag, ook als je het op dat moment weet. Is iets ver weggezakt, dan telt het minder mee.
export const STEVIG_DAGEN = 30;
export function stevig(c, now = Date.now()) { return c?.reps ? Math.min(1, c.s / STEVIG_DAGEN) * Math.min(1, currentR(c, now) / 0.85) : 0; }
// Tekens om vandaag uit je hoofd te schrijven: wat aan herhaling toe is, en wat je goed leest maar nog nooit schreef.
export function schrijfDue(s = get(), now = Date.now(), max = 5) {
  const open = inOpenLijn(s);
  const kan = KANA.filter((k) => { const c = s.cards[k.id]; return kanSchrijven(k) && open(k.id) && c?.reps && c.due > now && c.st === State.Review; });
  const terug = kan.filter((k) => { const w = s.cards[k.id].w; return w && w.due <= now; }).sort((a, b) => currentR(s.cards[a.id].w, now) - currentR(s.cards[b.id].w, now));
  // Nooit geschreven: pas als het lezen een week blijft hangen.
  const eerste = kan.filter((k) => !s.cards[k.id].w && s.cards[k.id].s >= 7);
  return [...terug, ...eerste].slice(0, max).map((k) => k.id);
}

// Registreer een antwoord. Geeft het label voor 'ongedaan maken' terug via store.update.
export function recordAnswer({ id, fmt, ok, ms, grade, given }) {
  update((s) => {
    const now = Date.now();
    const prev = s.cards[id] || newCard();
    const g = grade || autoGrade(id, fmt, ok, ms, s);
    const isNew = !prev.reps;
    s.cards[id] = verwerk(prev, fmt, g, now, s.settings.retention);
    updateSkill(s, id, fmt, ok);
    if (!ok && given && ITEMS[id]?.type === 'kana') {
      const m = (s.conf[id] ||= {});
      m[given] = (m[given] || 0) + 1;
    }
    s.log.push({ t: now, id, g, ok: ok ? 1 : 0, ms: Math.round(ms), f: fmt });
    const d = (s.daily[today()] ||= { reviews: 0, correct: 0, nieuw: 0, ms: 0 });
    d.reviews++; if (ok) d.correct++; if (isNew) d.nieuw++; d.ms += Math.min(ms, 60000);
  }, { undo: 'antwoord', silent: true });
}

// Pas het cijfer van het laatste antwoord aan (bv. "toch goed" na een tikfout).
export function regrade(id, fmt, ok, ms, grade, prevCard) {
  update((s) => {
    const now = Date.now();
    s.cards[id] = verwerk(prevCard || newCard(), fmt, grade, now, s.settings.retention);
    const last = [...s.log].reverse().find((e) => e.id === id);
    if (last) { last.g = grade; if (ok && !last.ok) { last.ok = 1; const d = s.daily[today()]; if (d) d.correct++; } }
  }, { undo: 'beoordeling', silent: true });
}

// ---------- Hoeveel nieuw vandaag (adaptief) ----------
export function recentAccuracy(s = get(), days = 7) {
  const since = Date.now() - days * DAY_MS;
  const xs = s.log.filter((e) => e.t > since);
  if (xs.length < 20) return null;
  return xs.reduce((n, e) => n + e.ok, 0) / xs.length;
}
export function dueCards(s = get(), now = Date.now()) {
  const open = inOpenLijn(s);
  return Object.entries(s.cards).filter(([id, c]) => c.reps > 0 && c.due <= now && open(id)).map(([id, c]) => ({ id, c }));
}
export function newQuota(s = get()) {
  const base = s.settings.newPerDay;
  let q = base;
  const acc = recentAccuracy(s);
  let reden = 'Je normale tempo.';
  if (acc != null) {
    if (acc < 0.75) { q *= 0.5; reden = 'Je scoorde de laatste week onder de 75%, dus er komt minder nieuwe stof bij.'; }
    else if (acc < 0.85) { q *= 0.75; reden = 'Iets minder nieuw, zodat de stof van deze week eerst beklijft.'; }
    else if (acc > 0.93) { q *= 1.25; reden = 'Je scoort boven de 93%, dus het tempo gaat iets omhoog.'; }
  }
  const due = dueCards(s).length;
  if (due > 80) { q = 0; reden = 'Er staan veel herhalingen klaar. Eerst die wegwerken, dan pas nieuwe stof.'; }
  else if (due > 40) { q *= 0.5; reden = 'Veel herhalingen open, dus vandaag de helft aan nieuwe stof.'; }
  q = Math.min(Math.round(q), 20);
  const done = s.daily[today()]?.nieuw || 0;
  return { quota: Math.max(0, q - done), total: q, reden, accuracy: acc, due };
}

// ---------- Volgende nieuwe stof ----------
export function nextNewItems(n, s = get()) {
  if (n <= 0) return [];
  const out = [];
  const open = inOpenLijn(s);
  const mag = (id) => !isIntroduced(id, s) && open(id) && poortOpen(id, s);
  const take = (id) => { if (out.length < n && !out.includes(id) && mag(id)) out.push(id); };
  // Kana in de volgorde van de stations: eerst alle hiragana, dan alle katakana.
  const kq = KANA.filter((k) => mag(k.id)).sort((a, b) => (a.script === b.script ? 0 : a.script === 'h' ? -1 : 1)).map((k) => k.id);
  // Hoofdstuk 1 en 3 zijn tekenhoofdstukken: alleen die tekens nieuw, een hele rij tegelijk. De volgende rij komt na de toets.
  const tekens = !lijnOpen('woord', s) || (lijnOpen('kata', s) && !lijnKlaar('kata', s) && !lijnOpen('gram', s));
  if (tekens) return rowChunk(kq, n, true);
  const vocabQueue = () => VOCAB.filter((v) => mag(v.id) && vocabReady(v, s)).map((v) => v.id);
  // Grammatica: hooguit één nieuwe les per dag, zodra er genoeg woorden zijn.
  const gramToday = s.log.some((e) => e.id.startsWith('g:') && e.t > startOfDay() && s.cards[e.id]?.reps === 1);
  if (!gramToday) {
    const g = GRAM_ITEMS.find((g) => mag(g.id) && grammarReady(g, s));
    if (g) take(g.id);
  }
  // Kanji: een paar per dag, naast de woorden. Zo loop je ze allemaal door in de tijd dat je de woorden leert.
  const kanjiVandaag = s.log.filter((e) => e.id.startsWith('j:') && e.t > startOfDay() && s.cards[e.id]?.reps === 1).length;
  const kanjiN = Math.min(3 - Math.min(3, kanjiVandaag), Math.max(1, Math.round(n * 0.25)));
  KANJI.filter((k) => mag(k.id) && kanjiReady(k, s)).slice(0, kanjiN).forEach((k) => take(k.id));
  const vq = vocabQueue();
  const kanaN = kq.length ? Math.max(1, Math.round((n - out.length) * (vq.length ? 0.45 : 1))) : 0;
  for (const id of rowChunk(kq, kanaN)) take(id);
  for (const id of vq) take(id);
  for (const id of kq) take(id);
  // Niets anders meer nieuw? Dan mag de rest kanji zijn.
  for (const k of KANJI) if (mag(k.id) && kanjiReady(k, s)) take(k.id);
  return out;
}
// Neem kana per rij, zodat je een hele rij samen leert.
function rowChunk(ids, n, heel = false) {
  const out = [];
  let i = 0;
  while (i < ids.length && out.length < n) {
    const row = ITEMS[ids[i]].row, script = ITEMS[ids[i]].script;
    const rowIds = ids.filter((id) => ITEMS[id].row === row && ITEMS[id].script === script && !out.includes(id));
    if (out.length && out.length + rowIds.length > (heel ? n : n + 2)) break;
    out.push(...rowIds);
    i = ids.findIndex((id) => !out.includes(id));
    if (i < 0) break;
  }
  return heel ? out.slice(0, Math.max(n, 5)) : out; // een heel lange rij gaat in stukken
}
const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

// ---------- Lastige punten ----------
export function troubleItems(s = get()) {
  const stats = {};
  for (const e of s.log) { const x = (stats[e.id] ||= { n: 0, ok: 0 }); x.n++; x.ok += e.ok; }
  const out = [];
  for (const [id, c] of Object.entries(s.cards)) {
    if (!ITEMS[id] || !c.reps) continue;
    const st = stats[id] || { n: 0, ok: 0 };
    const acc = st.n ? st.ok / st.n : 1;
    const conf = Object.values(s.conf[id] || {}).reduce((a, b) => a + b, 0);
    const score = c.lapses * 2 + (st.n >= 4 ? (1 - acc) * 6 : 0) + conf + (c.d > 8 ? 1 : 0);
    if (c.lapses >= 3 || (st.n >= 4 && acc < 0.65) || conf >= 2) out.push({ id, c, acc, n: st.n, conf, score, leech: c.lapses >= 4 });
  }
  return out.sort((a, b) => b.score - a.score);
}
export function topConfusions(s = get(), max = 6) {
  const pairs = [], open = inOpenLijn(s);
  for (const [id, m] of Object.entries(s.conf)) if (open(id)) for (const [k, n] of Object.entries(m)) if (n >= 2) pairs.push({ id, kana: k, n });
  return pairs.sort((a, b) => b.n - a.n).slice(0, max);
}

// ---------- Rit (sessie) samenstellen ----------
// Stappen: { kind: 'intro', id } | { kind: 'ex', id } | { kind: 'contrast', id, other }
export function buildSession(opts = {}, s = get()) {
  const ttsOk = opts.ttsOk ?? kanLuisteren(s);
  const now = Date.now();
  const steps = [];
  if (opts.toets) return toetsStappen(opts.toets, s, { ttsOk });
  if (opts.ids) { // gerichte oefening (station of lastige punten)
    const ids = [...new Set(opts.ids)];
    const nieuw = ids.filter((id) => !isIntroduced(id, s));
    const bekend = ids.filter((id) => isIntroduced(id, s));
    // Wat je al kent: twee keer (een korte rij kana drie keer), de app kiest telkens een andere vorm.
    const ex = [];
    for (const id of bekend) {
      if (ITEMS[id].type === 'grammar') { for (const exIdx of shuffle(ITEMS[id].lesson.oefeningen.map((_, i) => i)).slice(0, bekend.length > 1 ? 3 : 6)) ex.push({ kind: 'ex', id, exIdx }); }
      else for (let k = ITEMS[id].type === 'kana' && bekend.length <= 6 ? 3 : 2; k; k--) ex.push({ kind: 'ex', id });
    }
    steps.push(...nieuw.map((id) => ({ kind: 'intro', id })), ...nieuw.map((id) => ({ kind: 'ex', id, trap: 0 })), ...spreid(ex));
    for (const c of topConfusions(s, 2)) if (opts.ids.includes(c.id)) steps.push({ kind: 'contrast', id: c.id, other: c.kana });
    return steps; // een lijn oefenen is alleen die lijn; alles door elkaar doe je in de rit van vandaag en bij Flashcards
  }
  // Herhalingen: wat het meest wegzakt eerst.
  const due = dueCards(s, now)
    .map(({ id, c }) => ({ id, r: currentR(c, now) }))
    .sort((a, b) => a.r - b.r)
    .slice(0, s.settings.maxReviews)
    .map((x) => x.id);
  const { quota } = newQuota(s);
  const fresh = opts.extraNew ? nextNewItems(opts.extraNew, s) : nextNewItems(quota, s);
  const reviews = shuffleKeepingFront(due);
  // Nieuwe stof in blokjes tussen de herhalingen, zodat het afgewisseld wordt (interleaving).
  const groups = groupNew(fresh);
  const every = groups.length ? Math.max(3, Math.floor(reviews.length / (groups.length + 1))) : Infinity;
  let gi = 0;
  reviews.forEach((id, i) => {
    if (i > 0 && i % every === 0 && gi < groups.length) steps.push(...groupSteps(groups[gi++]));
    steps.push({ kind: 'ex', id });
  });
  while (gi < groups.length) steps.push(...groupSteps(groups[gi++]));
  // Schrijven heeft zijn eigen schema: een paar tekens verspreid door de rit.
  schrijfDue(s, now).forEach((id, i) => steps.splice(Math.min(steps.length, 3 + i * 5), 0, { kind: 'ex', id, forceFmt: ttsOk ? 'kana-dictee' : 'kana-schrijf' }));
  // Contrastoefening voor je grootste verwarringen.
  for (const c of topConfusions(s, 2)) if (isIntroduced(c.id, s)) steps.splice(Math.min(steps.length, 4 + Math.floor(Math.random() * 6)), 0, { kind: 'contrast', id: c.id, other: c.kana });
  // Stations die klaar zijn voor de toets: aan het eind van de rit, als laatste halte.
  for (const t of toetsKlaar(s).slice(0, 2)) steps.push(...toetsStappen(t.st.id, s, { ttsOk }));
  return geefMee(steps, fresh, s, due);
}
// Oude stof om nieuwe stof heen, in de rit van vandaag: wat het minst stevig zit, met wat toeval. Zelfde soort, en niet wat al in de rit zit.
export function meeherhalen(ids, n, s = get(), niet = []) {
  const soorten = new Set(ids.map((id) => ITEMS[id]?.type).filter((t) => t && t !== 'grammar'));
  const weg = new Set([...ids, ...niet]), open = inOpenLijn(s);
  return Object.keys(s.cards).filter((id) => !weg.has(id) && open(id) && isIntroduced(id, s) && soorten.has(ITEMS[id].type))
    .map((id) => ({ id, w: stevig(s.cards[id]) + Math.random() * 0.5 })).sort((a, b) => a.w - b.w).slice(0, n).map((x) => x.id);
}
// Elk nieuw item krijgt twee oude mee; de rit voegt die in als je de volgende trede van de leertrap haalt.
function geefMee(steps, nieuw, s, niet = []) {
  const pool = meeherhalen(nieuw, nieuw.length * 2, s, niet);
  if (!pool.length) return steps;
  let i = 0;
  return steps.map((x) => (x.trap === 0 && ITEMS[x.id].type !== 'grammar' ? { ...x, mee: [pool[i++ % pool.length], pool[i++ % pool.length]] } : x));
}
function shuffleKeepingFront(ids) { const head = ids.slice(0, 5); return [...head, ...shuffle(ids.slice(5))]; }
function groupNew(ids) {
  const groups = [];
  for (const id of ids) {
    const it = ITEMS[id];
    const key = it.type === 'kana' ? it.script + it.row : it.type === 'vocab' ? 'v' + Math.floor(groups.length) : it.type === 'kanji' ? 'kanji' : id;
    const g = groups.find((g) => g.key === key && g.ids.length < 6);
    if (g) g.ids.push(id); else groups.push({ key, ids: [id] });
  }
  return groups;
}
function groupSteps(g) {
  // Eerst kennismaken met het hele groepje, daarna door elkaar oefenen.
  // De eerste trede van de leertrap; de rit zet de volgende treden er zelf tussen.
  return [...g.ids.map((id) => ({ kind: 'intro', id })), ...shuffle(g.ids).map((id) => ({ kind: 'ex', id, trap: 0 }))];
}
// Door elkaar, maar nooit hetzelfde item twee keer achter elkaar.
export function spreid(steps) {
  const out = [];
  const rest = shuffle(steps);
  while (rest.length) {
    const i = rest.findIndex((x) => x.id !== out.at(-1)?.id);
    out.push(...rest.splice(i < 0 ? 0 : i, 1));
  }
  return out;
}

// ---------- Plaatsingstoets ----------
// Resultaat: lijst id's die je kende. We zetten ze als "bekend" met een korte eerste herhaling ter controle.
export function applyPlacement(knownIds, path) {
  update((s) => {
    const now = Date.now();
    for (const id of knownIds) if (!s.cards[id]?.reps) s.cards[id] = seedKnown(now, 3 + Math.random() * 4);
    s.behaald = { ...(s.behaald || {}) };
    for (const l of LINES) for (const st of stations(l.id)) if (st.ids.every((id) => s.cards[id]?.reps)) s.behaald[st.id] ||= { t: now };
    s.profile.path = path;
    s.profile.onboarded = true;
    s.profile.updatedAt = now;
  }, { undo: 'plaatsingstoets' });
}

// ---------- Niveau-inschatting ----------
export function levelEstimate(s = get()) {
  const now = Date.now();
  let kanaKnown = 0, words = 0;
  for (const k of KANA) if (s.cards[k.id]?.reps) kanaKnown += currentR(s.cards[k.id], now) > 0.7 ? 1 : 0.5;
  for (const v of VOCAB) if (s.cards[v.id]?.reps) words += currentR(s.cards[v.id], now);
  const gram = GRAM_ITEMS.filter((g) => s.cards[g.id]?.reps).length;
  let kanji = 0;
  for (const k of KANJI) if (s.cards[k.id]?.reps) kanji += currentR(s.cards[k.id], now);
  let label = 'Nog niet vertrokken';
  if (kanaKnown >= 5) label = 'Onderweg met kana';
  if (kanaKnown >= 70) label = 'Kan hiragana lezen';
  if (kanaKnown >= 160 && words >= 30) label = 'Leest kana, eerste woorden';
  if (kanaKnown >= 160 && words >= 120) label = 'Flinke woordenschat, nu zinsbouw';
  if (words >= 120 && gram >= 6) label = 'Basiszinnen';
  if (words >= 250 && gram >= 20) label = 'Op weg naar N5';
  if (words >= 450 && gram >= 38 && kanji >= 50) label = 'Ruim halverwege N5';
  if (words >= 680 && gram >= 50 && kanji >= 90) label = 'Stof van N5 gehad';
  return { kanaKnown: Math.round(kanaKnown), kanaTotal: KANA.length, words: Math.round(words), wordsTotal: VOCAB.length, gram, gramTotal: GRAM_ITEMS.length, kanji: Math.round(kanji), kanjiTotal: KANJI.length, label, theta: s.skill.theta };
}

export function streak(s = get()) {
  let n = 0;
  const d = new Date();
  const geoefend = () => s.daily[today(d)]?.reviews || s.daily[today(d)]?.oefen; // een rit of iets bij Oefenen: allebei telt
  if (!geoefend()) d.setDate(d.getDate() - 1);
  while (geoefend()) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export { KANA_BY_ID, VOCAB_BY_ID, KANJI_BY_ID, GRAMMAR_BY_ID, Rating, State };
