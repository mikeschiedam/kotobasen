// Romaji naar kana (live tijdens het typen) en het vergelijken van antwoorden.
import { toHiragana, toKatakana } from './data/kana.js';

const T = {
  a:'あ',i:'い',u:'う',e:'え',o:'お',
  ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ', ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',
  sa:'さ',si:'し',shi:'し',su:'す',se:'せ',so:'そ', za:'ざ',zi:'じ',ji:'じ',zu:'ず',ze:'ぜ',zo:'ぞ',
  ta:'た',ti:'ち',chi:'ち',tu:'つ',tsu:'つ',te:'て',to:'と', da:'だ',di:'ぢ',du:'づ',de:'で',do:'ど',
  na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',
  ha:'は',hi:'ひ',hu:'ふ',fu:'ふ',he:'へ',ho:'ほ', ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ', pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',
  ma:'ま',mi:'み',mu:'む',me:'め',mo:'も', ya:'や',yu:'ゆ',yo:'よ',
  ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ', la:'ら',li:'り',lu:'る',le:'れ',lo:'ろ',
  wa:'わ',wo:'を',nn:'ん',"n'":'ん',
  kya:'きゃ',kyu:'きゅ',kyo:'きょ', gya:'ぎゃ',gyu:'ぎゅ',gyo:'ぎょ',
  sha:'しゃ',shu:'しゅ',sho:'しょ',sya:'しゃ',syu:'しゅ',syo:'しょ', ja:'じゃ',ju:'じゅ',jo:'じょ',jya:'じゃ',jyu:'じゅ',jyo:'じょ',zya:'じゃ',zyu:'じゅ',zyo:'じょ',
  cha:'ちゃ',chu:'ちゅ',cho:'ちょ',tya:'ちゃ',tyu:'ちゅ',tyo:'ちょ',
  nya:'にゃ',nyu:'にゅ',nyo:'にょ', hya:'ひゃ',hyu:'ひゅ',hyo:'ひょ', bya:'びゃ',byu:'びゅ',byo:'びょ', pya:'ぴゃ',pyu:'ぴゅ',pyo:'ぴょ',
  mya:'みゃ',myu:'みゅ',myo:'みょ', rya:'りゃ',ryu:'りゅ',ryo:'りょ',
  fa:'ふぁ',fi:'ふぃ',fe:'ふぇ',fo:'ふぉ', she:'しぇ',je:'じぇ',che:'ちぇ', thi:'てぃ',dhi:'でぃ', wi:'うぃ',we:'うぇ',vu:'ゔ',
  xa:'ぁ',xi:'ぃ',xu:'ぅ',xe:'ぇ',xo:'ぉ',xtu:'っ',xtsu:'っ',xya:'ゃ',xyu:'ゅ',xyo:'ょ',
  '-':'ー', '.':'。', ',':'、', '?':'？', '!':'！',
};
const MAXLEN = 4;

// Zet romaji om naar hiragana. Laat onaf stukje staan (bv. "k") zodat je verder kunt typen.
// final=true zet een losse n aan het eind om naar ん.
export function romajiToKana(input, final = false) {
  const s = input.toLowerCase();
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    // Japanse tekens of spaties: gewoon doorgeven
    if (/[\u3040-\u30ff\u4e00-\u9faf\s]/.test(c)) { out += c; i++; continue; }
    // dubbele medeklinker -> kleine tsu
    if (i + 1 < s.length && c === s[i + 1] && /[bcdfghjklmpqrstvwxyz]/.test(c) && c !== 'n') { out += 'っ'; i++; continue; }
    // n gevolgd door medeklinker (niet y) -> ん
    if (c === 'n' && i + 1 < s.length && /[bcdfghjklmpqrstvwxz]/.test(s[i + 1]) && s[i + 1] !== 'n') { out += 'ん'; i++; continue; }
    // "nn" gevolgd door klinker of y: eerste n wordt ん, tweede begint de volgende klank (konnichiwa)
    if (c === 'n' && s[i + 1] === 'n' && i + 2 < s.length && /[aeiouy]/.test(s[i + 2])) { out += 'ん'; i++; continue; }
    let matched = false;
    for (let len = MAXLEN; len >= 1; len--) {
      const chunk = s.slice(i, i + len);
      if (T[chunk]) { out += T[chunk]; i += len; matched = true; break; }
    }
    if (!matched) {
      // laatste onafgemaakte stukje laten staan
      const rest = s.slice(i);
      if (final && rest === 'n') { out += 'ん'; i++; continue; }
      if (rest.length <= 3 && /^[a-z']+$/.test(rest)) { out += rest; break; }
      out += c; i++;
    }
  }
  return out;
}

// Normaliseer een kana-antwoord: katakana -> hiragana, spaties en leestekens weg.
export function normKana(s) {
  return toHiragana(String(s || '')).replace(/[\s。、．，,.?？!！・〜~]/g, '').replace(/ー/g, 'ー');
}

// Romaji-varianten die we ook goed rekenen bij het lezen van een kana.
const VARIANT = {
  shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi', 'di'], zu: ['du'], wo: ['o'], n: ['nn', "n'"],
  sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'],
  ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'], ti: ['thi'], di: ['dhi'],
};
// Alle romaji die we goed rekenen voor één klank (bv. shi en si).
export const romajiVarianten = (r) => [r, ...(VARIANT[r] || [])];

// Kana naar romaji (Hepburn), voor het typen van een antwoord bij meerkeuze.
const REV = (() => {
  const m = {};
  for (const [k, v] of Object.entries(T)) if (!(v in m) && /^[a-z]+$/.test(k)) m[v] = k;
  Object.assign(m, { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', じ: 'ji', ぢ: 'ji', づ: 'zu', を: 'wo', ん: 'n', ー: '-' });
  return m;
})();
export function kanaToRomaji(s) {
  const t = toHiragana(String(s || ''));
  let out = '', dubbel = false;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === 'っ') { dubbel = true; continue; }
    const twee = REV[t.slice(i, i + 2)];
    const r = twee && t.length > i + 1 ? (i++, twee) : REV[t[i]] ?? t[i];
    out += (dubbel && /^[a-z]/.test(r) ? (r.startsWith('ch') ? 't' : r[0]) : '') + r;
    dubbel = false;
  }
  return out;
}

export function romajiMatches(expected, given) {
  const g = String(given || '').trim().toLowerCase().replace(/\s+/g, '');
  if (!g) return false;
  if (g === expected) return true;
  return (VARIANT[expected] || []).includes(g);
}

// Vergelijk een getypt kana-antwoord met een verwachte lezing.
export function kanaMatches(expected, given) {
  const e = normKana(expected);
  const g = normKana(romajiToKana(given, true));
  if (!g) return false;
  if (e === g) return true;
  // こんにちは / こんばんは: mensen typen "wa"
  if (e.endsWith('は') && e.slice(0, -1) + 'わ' === g) return true;
  // lange klinker met ー tegenover uitgeschreven klinker (コーヒー vs こおひい) niet streng
  const longless = (x) => x.replace(/ー/g, '');
  return longless(e) === longless(g) && Math.abs(e.length - g.length) <= 2 && e.includes('ー');
}

// Levenshtein-afstand, om tikfouten te herkennen ("bijna goed").
export function distance(a, b) {
  a = String(a); b = String(b);
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

export { toHiragana, toKatakana };
