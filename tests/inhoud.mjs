// Controle van de lesstof: klopt alles wat een mens makkelijk over het hoofd ziet?
// Geen browser nodig. Draaien: node tests/inhoud.mjs
import { KANA } from '../public/js/data/kana.js';
import { VOCAB, VOCAB_STATIONS } from '../public/js/data/vocab.js';
import { KANJI, KANJI_STATIONS } from '../public/js/data/kanji.js';
import { KANJISTREKEN } from '../public/js/data/kanjistreken.js';
import { GRAMMAR, GRAMMAR_BY_ID } from '../public/js/data/grammar.js';
import { vervoeg, WW_VORMEN, BN_VORMEN } from '../public/js/vervoegen.js';
import { kanaMatches } from '../public/js/kana-util.js';

const fouten = [];
let n = 0;
const ok = (v, wat) => { n++; if (!v) fouten.push(wat); };
const KANA_RE = /^[\u3040-\u30ffー〜]+$/;
const HAN = /[\u4e00-\u9fff々]/;
const plat = (t) => t.replace(/\[[^\]]+\]/g, '');
// Elke kanji in lopende tekst heeft een lezing erachter: 学生[がくせい].
const zonderLezing = (t) => t.replace(/<\/?b>/g, '').replace(/[\u4e00-\u9fff々]+\[[\u3040-\u30ffー]+\]/g, '').match(/[\u4e00-\u9fff々]+/g);
const haakjes = (t) => (t.match(/\[/g) || []).length === (t.match(/[\u4e00-\u9fff々]\[[\u3040-\u30ffー]+\]/g) || []).length;

// Woorden
const ids = [...KANA, ...VOCAB, ...KANJI].map((x) => x.id);
ok(new Set(ids).size === ids.length, 'dubbele id: ' + ids.filter((x, i) => ids.indexOf(x) !== i).join(' '));
ok(VOCAB.length >= 750, `minstens 750 woorden (nu ${VOCAB.length})`);
for (const v of VOCAB) {
  ok(KANA_RE.test(v.kana), `${v.id}: lezing is geen kana (${v.kana})`);
  ok(v.nl && v.nl.length < 60, `${v.id}: vertaling ontbreekt of is te lang`);
  ok(['zn', 'ww', 'bn', 'na', 'bw', 'uitdr', 'vnw', 'tw', 'vw'].includes(v.pos), `${v.id}: onbekende woordsoort ${v.pos}`);
  if (v.pos === 'bn') ok(v.kana.endsWith('い'), `${v.id}: い-woord eindigt niet op い`);
  if (v.pos === 'ww') ok(/[うくぐすつぬぶむる]$/.test(v.kana), `${v.id}: geen woordenboekvorm`);
  // De kana in de schrijfwijze moeten ook in de lezing staan (vangt verschoven lezingen).
  if (HAN.test(v.jp)) { const staart = v.jp.match(/[\u3040-\u309f]+$/)?.[0]; if (staart) ok(v.kana.endsWith(staart), `${v.id}: lezing ${v.kana} past niet bij de schrijfwijze`); }
}
for (const s of [...VOCAB_STATIONS, ...KANJI_STATIONS]) ok(s.items.length >= 6 && s.items.length <= 24, `station ${s.naam}: ${s.items.length} items`);

// Kanji
ok(KANJI.length >= 100, `minstens 100 kanji (nu ${KANJI.length})`);
for (const k of KANJI) {
  ok(KANJISTREKEN[k.jp]?.length, `${k.jp}: geen streekvolgorde`);
  ok(k.ezel && k.nl, `${k.jp}: betekenis of ezelsbrug ontbreekt`);
  ok(k.woorden.length, `${k.jp}: geen voorbeeldwoorden`);
  for (const w of k.woorden) {
    ok(w.jp.includes(k.jp), `${k.jp}: ${w.jp} bevat de kanji niet`);
    ok(KANA_RE.test(w.kana), `${k.jp}: lezing van ${w.jp} is geen kana`);
    const v = VOCAB.filter((x) => x.jp === w.jp);
    if (v.length) ok(v.some((x) => x.kana === w.kana), `${k.jp}: ${w.jp} leest hier als ${w.kana}, in de woordenlijst als ${v.map((x) => x.kana)}`);
  }
}

// Grammatica
let vorige = 0;
const gids = GRAMMAR.map((g) => g.id);
ok(new Set(gids).size === gids.length, 'dubbele les-id');
for (const g of GRAMMAR) {
  ok(g.minWoorden > vorige, `${g.id}: minWoorden loopt niet op`); vorige = g.minWoorden;
  ok(g.minWoorden < VOCAB.length, `${g.id}: minWoorden hoger dan het aantal woorden`);
  ok(g.oefeningen.length >= 3 && g.voorbeelden.length >= 2 && g.uitleg.length >= 2, `${g.id}: te weinig stof`);
  for (const t of [...g.uitleg, ...g.voorbeelden.map((v) => v[0])]) { ok(!zonderLezing(t), `${g.id}: kanji zonder lezing (${zonderLezing(t)}) in: ${t.slice(0, 50)}`); ok(haakjes(t), `${g.id}: verkeerde haakjes in: ${t.slice(0, 60)}`); }
  g.oefeningen.forEach((e, i) => {
    const wie = `${g.id} oefening ${i + 1}`;
    if (e.t === 'kies') { ok((e.q.match(/＿/g) || []).length === 1, `${wie}: precies één gat`); ok(e.nl, `${wie}: vertaling ontbreekt`); ok(!zonderLezing(e.q), `${wie}: kanji zonder lezing`); }
    if (e.t === 'kies' || e.t === 'bet') { ok(e.opties.length === 4 && new Set(e.opties).size === 4, `${wie}: vier verschillende opties`); ok(e.opties[e.a], `${wie}: antwoord bestaat niet`); }
    if (e.t === 'bet') ok(!zonderLezing(e.jp), `${wie}: kanji zonder lezing`);
    if (e.t === 'zin') { ok(e.blokjes.length >= 2 && e.nl, `${wie}: te weinig blokjes`); for (const b of e.blokjes) ok(!zonderLezing(b), `${wie}: ${b} zonder lezing`); for (const r of e.ook || []) ok(r.length === e.blokjes.length && new Set(r).size === r.length && Math.max(...r) < r.length, `${wie}: andere volgorde klopt niet`); }
    if (e.t === 'vorm') { ok(KANA_RE.test(e.a), `${wie}: antwoord is geen kana`); ok(e.vraag && e.nl, `${wie}: vraag of vertaling ontbreekt`); }
    ok(['kies', 'zin', 'bet', 'vorm'].includes(e.t), `${wie}: onbekend soort ${e.t}`);
    // De vormen uit de lessen moeten gelijk zijn aan wat de vervoeger maakt.
    if (e.t === 'vorm') {
      const w = VOCAB.find((v) => v.jp === plat(e.q) && v.pos === 'ww');
      const vorm = { 'ます-vorm': 'masu', 'て-vorm': 'te', 'ない-vorm': 'nai', 'laten we …': 'mashou', 'is bezig met …': 'teiru' }[e.vraag];
      if (w && vorm) ok(vervoeg(w, vorm).kana === e.a, `${wie}: vervoeger maakt ${vervoeg(w, vorm).kana}, les zegt ${e.a}`);
    }
  });
}

// Vervoegen: bekende gevallen die vaak misgaan.
const W = (jp) => VOCAB.find((v) => v.jp === jp);
for (const [jp, vorm, uit] of [['行く', 'te', 'いって'], ['帰る', 'te', 'かえって'], ['食べる', 'te', 'たべて'], ['来る', 'nai', 'こない'], ['する', 'ta', 'した'], ['買う', 'nai', 'かわない'], ['泳ぐ', 'te', 'およいで'], ['死ぬ', 'ta', 'しんだ'], ['着る', 'te', 'きて'], ['切る', 'te', 'きって'], ['ある', 'nai', 'ない'], ['借りる', 'masu', 'かります'], ['勉強する', 'te', 'べんきょうして'], ['いい', 'katta', 'よかったです'], ['綺麗', 'nai', 'きれいじゃないです'], ['嫌い', 'nakatta', 'きらいじゃなかったです']])
  ok(vervoeg(W(jp), vorm).kana === uit, `${jp} ${vorm}: ${vervoeg(W(jp), vorm).kana}, verwacht ${uit}`);
for (const v of [...WW_VORMEN, ...BN_VORMEN]) ok(GRAMMAR_BY_ID[v.les], `vorm ${v.id}: les ${v.les} bestaat niet`);

// Typen in romaji moet overal kunnen.
ok(kanaMatches('コーヒー', 'ko-hi-') && kanaMatches('がっこう', 'gakkou') && kanaMatches('こんにちは', 'konnichiha'), 'romaji typen');

// Teksten, gesprekken en proefexamens (als ze er zijn): elke vraag heeft een goed antwoord.
const extra = await import('./inhoud-extra.mjs').catch((e) => { if (e.code === 'ERR_MODULE_NOT_FOUND') return null; throw e; });
extra?.controleer?.({ ok, zonderLezing, haakjes, KANA_RE });

console.log(fouten.length ? fouten.map((f) => '  FOUT  ' + f).join('\n') + `\n${fouten.length} van ${n} controles fout` : `Lesstof goed: ${n} controles, ${VOCAB.length} woorden, ${KANJI.length} kanji, ${GRAMMAR.length} grammaticalessen`);
process.exit(fouten.length ? 1 : 0);
