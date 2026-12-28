// Getallen, prijzen, tijden, datums en telwoorden: van cijfers naar hoe je het zegt.
// `kana` is de gewone vorm, `ook` zijn andere vormen die net zo goed zijn.
const E = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const KJ = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const HONDERD = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
const DUIZEND = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];

const onder10000 = (n) => {
  const d = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, e = n % 10;
  return DUIZEND[d] + HONDERD[h] + (t ? (t > 1 ? E[t] : '') + 'じゅう' : '') + E[e];
};
export function getalKana(n) {
  if (n === 0) return 'ゼロ';
  const man = Math.floor(n / 10000);
  return (man ? onder10000(man) + 'まん' : '') + onder10000(n % 10000);
}
export function getalKanji(n) {
  if (n === 0) return '〇';
  const deel = (x) => {
    const d = Math.floor(x / 1000), h = Math.floor(x / 100) % 10, t = Math.floor(x / 10) % 10, e = x % 10;
    return (d ? (d > 1 ? KJ[d] : '') + '千' : '') + (h ? (h > 1 ? KJ[h] : '') + '百' : '') + (t ? (t > 1 ? KJ[t] : '') + '十' : '') + KJ[e];
  };
  const man = Math.floor(n / 10000);
  return (man ? deel(man) + '万' : '') + deel(n % 10000);
}
// Bij losse getallen zijn し, しち en く ook goed.
const losseVarianten = (n, kana) => {
  const uit = new Set([kana.replace(/なな/g, 'しち')]);
  if (n % 10 === 4) uit.add(kana.slice(0, -2) + 'し');
  if (n % 10 === 9) uit.add(kana.slice(0, -3) + 'く');
  if (n === 0) uit.add('れい');
  uit.delete(kana);
  return [...uit];
};
export const getal = (n) => ({ cijfers: String(n), jp: getalKanji(n), kana: getalKana(n), ook: losseVarianten(n, getalKana(n)) });
export function prijs(n) {
  const k = (n % 10 === 4 ? getalKana(n).slice(0, -1) : getalKana(n)) + 'えん'; // よえん, niet よんえん
  return { cijfers: String(n), jp: getalKanji(n) + '円', kana: k, ook: n % 10 === 4 ? [getalKana(n) + 'えん'] : [] };
}

const UUR = ['れいじ', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ'];
const MIN = ['', 'いっぷん', 'にふん', 'さんぷん', 'よんぷん', 'ごふん', 'ろっぷん', 'ななふん', 'はっぷん', 'きゅうふん'];
function minuten(m) {
  if (!m) return '';
  const t = Math.floor(m / 10), e = m % 10;
  if (!e) return (t > 1 ? E[t] : '') + 'じゅっぷん';
  return (t ? (t > 1 ? E[t] : '') + 'じゅう' : '') + MIN[e];
}
export function tijd(u, m) {
  const kana = UUR[u] + minuten(m);
  const ook = [];
  if (m === 30) ook.push(UUR[u] + 'はん');
  if (u === 7) ook.push(...[kana, ...ook].map((x) => x.replace('しちじ', 'ななじ')));
  for (const x of [kana, ...ook]) { if (x.includes('じゅっぷん')) ook.push(x.replace('じゅっぷん', 'じっぷん')); if (x.endsWith('はっぷん')) ook.push(x.replace(/はっぷん$/, 'はちふん')); }
  const halve = m === 30;
  return { cijfers: `${u}:${String(m).padStart(2, '0')}`, jp: getalKanji(u) + '時' + (halve ? '半' : m ? getalKanji(m) + '分' : ''), kana: halve ? UUR[u] + 'はん' : kana, ook: [...new Set([kana, ...ook])] };
}

const MAAND = ['', 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ'];
const DAG = { 1: 'ついたち', 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 17: 'じゅうしちにち', 19: 'じゅうくにち', 20: 'はつか', 24: 'にじゅうよっか', 27: 'にじゅうしちにち', 29: 'にじゅうくにち' };
export const NL_MAAND = ['', 'januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
export function datum(maand, dag) {
  const d = DAG[dag] || getalKana(dag) + 'にち';
  const kana = MAAND[maand] + d;
  return { cijfers: `${dag}-${maand}`, jp: `${getalKanji(maand)}月${getalKanji(dag)}日`, kana, ook: [17, 27].includes(dag) ? [kana.replace('しちにち', 'ななにち')] : [], nl: `${dag} ${NL_MAAND[maand]}` };
}

// Telwoorden 1 tot en met 10 per teller. `dingen`: Nederlandse voorbeelden die bij de teller horen.
export const TELLERS = [
  { id: 'つ', naam: 'つ, losse dingen', dingen: [['appel', 'appels'], ['kop koffie', 'koppen koffie'], ['doos', 'dozen']], kana: ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'], ook: {} },
  { id: '人', naam: '人, mensen', dingen: [['persoon', 'personen'], ['kind', 'kinderen'], ['student', 'studenten']], kana: ['ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん', 'しちにん', 'はちにん', 'きゅうにん', 'じゅうにん'], ook: { 7: ['ななにん'], 9: ['くにん'] } },
  { id: '枚', naam: '枚, platte dingen', dingen: [['postzegel', 'postzegels'], ['kaartje', 'kaartjes'], ['shirt', 'shirts']], kana: ['いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい', 'ななまい', 'はちまい', 'きゅうまい', 'じゅうまい'], ook: { 7: ['しちまい'] } },
  { id: '本', naam: '本, lange dingen', dingen: [['fles', 'flessen'], ['potlood', 'potloden'], ['paraplu', 'paraplu\'s']], kana: ['いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん', 'ななほん', 'はっぽん', 'きゅうほん', 'じゅっぽん'], ook: { 7: ['しちほん'], 8: ['はちほん'], 10: ['じっぽん'] } },
  { id: '冊', naam: '冊, boeken', dingen: [['boek', 'boeken'], ['woordenboek', 'woordenboeken'], ['tijdschrift', 'tijdschriften']], kana: ['いっさつ', 'にさつ', 'さんさつ', 'よんさつ', 'ごさつ', 'ろくさつ', 'ななさつ', 'はっさつ', 'きゅうさつ', 'じゅっさつ'], ook: { 10: ['じっさつ'] } },
  { id: '台', naam: '台, auto\'s en apparaten', dingen: [['auto', 'auto\'s'], ['fiets', 'fietsen'], ['tv', 'tv\'s']], kana: ['いちだい', 'にだい', 'さんだい', 'よんだい', 'ごだい', 'ろくだい', 'ななだい', 'はちだい', 'きゅうだい', 'じゅうだい'], ook: { 7: ['しちだい'] } },
  { id: '匹', naam: '匹, kleine dieren', dingen: [['kat', 'katten'], ['hond', 'honden'], ['vis', 'vissen']], kana: ['いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき', 'きゅうひき', 'じゅっぴき'], ook: { 7: ['しちひき'], 8: ['はちひき'], 10: ['じっぴき'] } },
  { id: '回', naam: '回, keren', dingen: [['keer', 'keer']], kana: ['いっかい', 'にかい', 'さんかい', 'よんかい', 'ごかい', 'ろっかい', 'ななかい', 'はっかい', 'きゅうかい', 'じゅっかい'], ook: { 8: ['はちかい'], 10: ['じっかい'] } },
  { id: '歳', naam: '歳, leeftijd', dingen: [['jaar oud', 'jaar oud']], kana: ['いっさい', 'にさい', 'さんさい', 'よんさい', 'ごさい', 'ろくさい', 'ななさい', 'はっさい', 'きゅうさい', 'じゅっさい'], ook: { 10: ['じっさい'] } },
];
export function tel(teller, n) {
  const jp = teller.id === 'つ' ? (n === 10 ? '十' : KJ[n] + 'つ') : (n === 10 ? '十' : KJ[n]) + teller.id;
  return { cijfers: String(n), jp, kana: teller.kana[n - 1], ook: teller.ook[n] || [] };
}
