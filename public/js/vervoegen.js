// Vervoegen: van de woordenboekvorm naar elke vorm die je voor N5 nodig hebt.
// Alles werkt op de lezing (kana) én op de schrijfwijze (kanji), zodat een oefening allebei kan laten zien.

// Werkwoorden die op -iru of -eru eindigen maar toch groep 1 zijn. Dit moet je gewoon weten.
const GROEP1_UITZONDERING = new Set(['帰る', '入る', '走る', '知る', '切る', '要る', '降る', 'かかる']);
const I = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
const A = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };

// 1 = u-werkwoord, 2 = ru-werkwoord, 3 = する en 来る
export function groep(w) {
  if (w.jp === '来る' || w.kana === 'する' || w.kana.endsWith('する')) return 3;
  if (!w.kana.endsWith('る')) return 1;
  if (GROEP1_UITZONDERING.has(w.jp)) return 1;
  // Alleen -iru en -eru is groep 2: kijk naar de klank voor る.
  return /[いきぎしじちにひびぴみりえけげせぜてでねへべぺめれ]る$/.test(w.kana) ? 2 : 1;
}

// Geeft de stam-stukken voor één schrijfwijze (kana of kanji).
function delen(w, tekst, isKana) {
  const g = groep(w);
  if (g === 3) {
    if (w.jp === '来る') {
      const k = isKana ? { i: 'き', a: 'こ', te: 'き' } : { i: '来', a: '来', te: '来' };
      return { masu: k.i, nai: k.a, te: k.te + 'て' };
    }
    const kop = tekst.slice(0, -2);
    return { masu: kop + 'し', nai: kop + 'し', te: kop + 'して' };
  }
  const kop = tekst.slice(0, -1), eind = tekst.slice(-1);
  if (g === 2) return { masu: kop, nai: kop, te: kop + 'て' };
  if (w.jp === '行く') return { masu: kop + 'き', nai: kop + 'か', te: kop + 'って' };
  return { masu: kop + I[eind], nai: kop + A[eind], te: kop + TE[eind] };
}
const taVan = (te) => te.slice(0, -1) + (te.endsWith('で') ? 'だ' : 'た');

// Elke vorm: naam, wat het betekent, en vanaf hoeveel grammaticalessen je hem hebt gehad (les = id van de les).
export const WW_VORMEN = [
  { id: 'masu', naam: 'ます', uitleg: 'beleefd: doet', les: 'g17', maak: (d) => d.masu + 'ます' },
  { id: 'masen', naam: 'ません', uitleg: 'beleefd: doet niet', les: 'g12', maak: (d) => d.masu + 'ません' },
  { id: 'mashita', naam: 'ました', uitleg: 'beleefd: deed', les: 'g12', maak: (d) => d.masu + 'ました' },
  { id: 'masendeshita', naam: 'ませんでした', uitleg: 'beleefd: deed niet', les: 'g12', maak: (d) => d.masu + 'ませんでした' },
  { id: 'tai', naam: 'たいです', uitleg: 'wil doen', les: 'g13', maak: (d) => d.masu + 'たいです' },
  { id: 'mashou', naam: 'ましょう', uitleg: 'laten we', les: 'g22', maak: (d) => d.masu + 'ましょう' },
  { id: 'te', naam: 'て-vorm', uitleg: 'en dan, of: verzoek', les: 'g23', maak: (d) => d.te },
  { id: 'teiru', naam: 'ています', uitleg: 'is bezig met', les: 'g26', maak: (d) => d.te + 'います' },
  { id: 'nai', naam: 'ない-vorm', uitleg: 'gewoon: doet niet', les: 'g39', maak: (d, w) => (w.kana === 'ある' ? 'ない' : d.nai + 'ない') },
  { id: 'ta', naam: 'た-vorm', uitleg: 'gewoon: deed', les: 'g41', maak: (d) => taVan(d.te) },
  { id: 'nakatta', naam: 'なかった', uitleg: 'gewoon: deed niet', les: 'g41', maak: (d, w) => (w.kana === 'ある' ? 'なかった' : d.nai + 'なかった') },
];
export const BN_VORMEN = [
  { id: 'nai', naam: 'niet', uitleg: 'is niet …', les: 'g6' },
  { id: 'katta', naam: 'was', uitleg: 'was …', les: 'g21' },
  { id: 'nakatta', naam: 'was niet', uitleg: 'was niet …', les: 'g21' },
  { id: 'te', naam: '… en …', uitleg: 'aaneenrijgen', les: 'g25' },
  { id: 'bijwoord', naam: 'bijwoord', uitleg: 'hoe je iets doet, of: wordt …', les: 'g48' },
];

export function vervoegWW(w, vormId) {
  const v = WW_VORMEN.find((x) => x.id === vormId);
  return { jp: v.maak(delen(w, w.jp, false), w), kana: v.maak(delen(w, w.kana, true), w) };
}
export function vervoegBN(w, vormId) {
  const maak = (t) => {
    if (w.pos === 'na') return { nai: t + 'じゃないです', katta: t + 'でした', nakatta: t + 'じゃなかったです', te: t + 'で', bijwoord: t + 'に' }[vormId];
    // いい verandert vanuit よい.
    const s = t === 'いい' ? 'よ' : t.slice(0, -1);
    return { nai: s + 'くないです', katta: s + 'かったです', nakatta: s + 'くなかったです', te: s + 'くて', bijwoord: s + 'く' }[vormId];
  };
  return { jp: maak(w.jp), kana: maak(w.kana) };
}
export const vervoeg = (w, vormId) => (w.pos === 'ww' ? vervoegWW(w, vormId) : vervoegBN(w, vormId));

// Netter en informeler betekent vaak hetzelfde: ではありません naast じゃないです, en くありません naast くないです.
export function varianten(kana) {
  const uit = new Set([kana]);
  if (kana.endsWith('じゃないです')) { const s = kana.slice(0, -6); [s + 'じゃありません', s + 'ではありません', s + 'ではないです', s + 'じゃない'].forEach((x) => uit.add(x)); }
  if (kana.endsWith('じゃなかったです')) { const s = kana.slice(0, -8); [s + 'じゃありませんでした', s + 'ではありませんでした', s + 'ではなかったです', s + 'じゃなかった'].forEach((x) => uit.add(x)); }
  if (kana.endsWith('くないです')) { const s = kana.slice(0, -5); [s + 'くありません', s + 'くない'].forEach((x) => uit.add(x)); }
  if (kana.endsWith('くなかったです')) { const s = kana.slice(0, -7); [s + 'くありませんでした', s + 'くなかった'].forEach((x) => uit.add(x)); }
  if (kana.endsWith('かったです')) uit.add(kana.slice(0, -2));
  if (kana.endsWith('たいです')) uit.add(kana.slice(0, -2));
  return [...uit];
}

// Waarom deze vorm zo is, in één zin. Verschijnt als je het fout had.
export function regel(w, vormId) {
  if (w.pos === 'na') return `${w.jp} is een な-woord: het woord zelf verandert niet, de rest komt erachter.`;
  if (w.pos === 'bn') return w.jp === 'いい' ? 'いい verandert altijd vanuit よい: よくない, よかった, よくて.' : `${w.jp} is een い-woord: haal い eraf en zet de uitgang erachter.`;
  const g = groep(w), eind = w.kana.slice(-1);
  if (g === 3) return w.jp === '来る' ? '来る is onregelmatig: きます, きて, こない.' : 'する is onregelmatig: します, して, しない.';
  if (g === 2) return `${w.jp} is groep 2: haal る eraf en zet de uitgang erachter.`;
  const let_ = GROEP1_UITZONDERING.has(w.jp) ? ` (${w.jp} lijkt groep 2, maar is groep 1)` : '';
  if (['te', 'teiru', 'ta'].includes(vormId)) {
    if (w.jp === '行く') return '行く is hier de uitzondering: 行って, 行った.';
    return `Groep 1 op ${eind}: ${eind} wordt ${vormId === 'ta' ? taVan(TE[eind]) : TE[eind]}${let_}.`;
  }
  if (['nai', 'nakatta'].includes(vormId)) return w.kana === 'ある' ? 'ある is een uitzondering: de ontkenning is gewoon ない.' : `Groep 1 op ${eind}: ${eind} wordt ${A[eind]}${let_}.`;
  return `Groep 1 op ${eind}: ${eind} wordt ${I[eind]}${let_}.`;
}
