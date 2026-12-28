// Het proefexamen: vragen kiezen in de opbouw van JLPT N5, nakijken en de uitslag schatten.
// Alleen hier is alles meerkeuze, want zo is het echte examen ook.
import { VOCAB } from './data/vocab.js';
import { KANJI } from './data/kanji.js';
import { GRAMMAR } from './data/grammar.js';
import { TEKSTEN, GATTEKSTEN } from './data/teksten.js';
import { TAAK, PUNT, ZEG, SNEL, ZELFDE, PAST } from './data/luister.js';

const schud = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const plat = (s) => s.replace(/\[([^\]]+)\]/g, '');

// Aantallen per onderdeel. Volledig volgt de opbouw van het echte examen; kort is ongeveer een derde.
export const VORM = {
  vol: { naam: 'Volledig', min: { woorden: 20, gram: 40, luister: 30 }, n: { lees: 7, schrijf: 5, past: 6, zelfde: 3, vorm: 9, ster: 4, gat: 4, kort: 2, midden: 1, info: 1, taak: 7, punt: 6, zeg: 5, snel: 6 } },
  kort: { naam: 'Kort', min: { woorden: 7, gram: 14, luister: 12 }, n: { lees: 3, schrijf: 2, past: 2, zelfde: 1, vorm: 4, ster: 2, gat: 0, kort: 1, midden: 1, info: 0, taak: 2, punt: 2, zeg: 2, snel: 3 } },
};
export const DEELNAAM = { woorden: 'Woorden en kanji', gram: 'Grammatica en lezen', luister: 'Luisteren' };

// ---------- Woorden ----------
const KANJISET = new Set(KANJI.map((k) => k.jp));
const lezingen = {};
for (const v of VOCAB) (lezingen[v.jp] ||= new Set()).add(v.kana);
// Zinnen met een woord erin dat alleen uit N5-kanji bestaat: 学生[がくせい]です。
const ZINNEN = [...new Set([...GRAMMAR.flatMap((g) => g.voorbeelden.map((v) => v[0])), ...TEKSTEN.filter((t) => t.lengte !== 'info').flatMap((t) => t.regels.map((r) => r[0]))])].filter((z) => z.length < 70 && plat(z).length > 6);
const DOEL = [];
for (const z of ZINNEN) for (const m of z.matchAll(/([\u4e00-\u9fff々]+)\[([^\]]+)\]/g)) {
  if (m[1].length > 3 || ![...m[1]].every((c) => KANJISET.has(c))) continue;
  if (/^[一二三四五六七八九十百千万]+$/.test(m[1])) continue;
  // Werkwoorden en い-woorden: neem de kana erachter mee tot de volgende kanji of het partikel, maar toon alleen het kanjideel als vraag.
  DOEL.push({ zin: z, i: m.index, jp: m[1], kana: m[2], lengte: m[0].length });
}

const O_RIJ = /[おこそとのほもよろごぞどぼぽょうくすつぬふむゆるぐずづぶぷゅ]$/;
const ZACHT = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
const HARD = Object.fromEntries(Object.entries(ZACHT).map(([a, b]) => [b, a]));
// Lezingen die er bijna op lijken: lange of korte klinker, stemhebbend of niet, met of zonder kleine つ.
export function leesAfleiders(kana, jp) {
  const uit = new Set();
  [...kana].forEach((c, i) => {
    const voor = kana.slice(0, i), na = kana.slice(i + 1);
    if (ZACHT[c]) uit.add(voor + ZACHT[c] + na);
    if (HARD[c]) uit.add(voor + HARD[c] + na);
    if (c === 'っ') uit.add(voor + na);
    if (i && /[かきくけこさしすせそたちつてとぱぴぷぺぽ]/.test(c) && kana[i - 1] !== 'っ' && kana[i - 1] !== 'ん') uit.add(voor + 'っ' + c + na);
    if (c === 'う' && i && O_RIJ.test(voor)) uit.add(voor + na);
    if (O_RIJ.test(c) && c !== 'う' && kana[i + 1] !== 'う') uit.add(voor + c + 'う' + na);
  });
  const mag = (k) => k && k !== kana && !lezingen[jp]?.has(k);
  const lijst = schud([...uit].filter(mag));
  // Te weinig? Vul aan met de lezing van een andere kanji van dezelfde lengte.
  for (const d of schud(DOEL)) { if (lijst.length >= 6) break; if (mag(d.kana) && !lijst.includes(d.kana) && Math.abs(d.kana.length - kana.length) <= 1 && d.jp.length === jp.length) lijst.push(d.kana); }
  return lijst.slice(0, 3);
}
const LIJKT = { 一: '二三', 二: '三一', 三: '二五', 四: '西円', 五: '三立', 六: '大文', 七: '九千', 八: '人入', 九: '七千', 日: '目白', 月: '日用', 火: '大水', 水: '木氷', 木: '本休', 金: '全会', 土: '上士', 週: '通道', 毎: '母海', 午: '牛千', 人: '入八', 男: '田町', 女: '母安', 子: '字千', 父: '交文', 母: '毎女', 友: '左右', 先: '生前', 生: '先年', 上: '下土', 下: '上不', 中: '虫車', 外: '名多', 前: '明先', 後: '待行', 左: '右友', 右: '左石', 間: '門問', 今: '会令', 年: '午毎', 時: '持明', 分: '今公', 半: '平年', 何: '向行', 百: '白千', 千: '午十', 大: '犬太', 小: '少水', 高: '南店', 安: '女字', 新: '親聞', 古: '右吉', 長: '良馬', 多: '名外', 少: '小水', 白: '百日', 行: '後何', 来: '米木', 見: '貝目', 聞: '間問', 食: '良会', 飲: '飯食', 読: '語話', 書: '車本', 話: '語読', 買: '貝見', 山: '出川', 川: '小山', 天: '大夫', 気: '汽東', 雨: '雪電', 空: '穴室', 花: '草化', 魚: '黒角', 電: '雨雪', 車: '東書', 学: '字空', 校: '木教', 本: '木体', 名: '各多', 語: '話読', 会: '合今', 社: '神車', 休: '体本', 立: '五位', 口: '日回', 目: '日耳', 耳: '目月', 手: '毛午', 足: '走是', 出: '山入', 入: '人出', 東: '車束', 西: '四酉', 南: '高円', 北: '比化', 国: '図四', 駅: '駐訳', 道: '週通', 店: '広古' };

function kiesLees(n) {
  const gebruikt = new Set();
  return schud(DOEL).filter((d) => { if (gebruikt.has(d.jp)) return false; gebruikt.add(d.jp); return leesAfleiders(d.kana, d.jp).length === 3; }).slice(0, n).map((d) => ({
    groep: 'lees', opdracht: 'Hoe lees je het onderstreepte woord?', zin: d.zin.slice(0, d.i) + `⟦${d.jp}⟧` + d.zin.slice(d.i + d.lengte), opties: [d.kana, ...leesAfleiders(d.kana, d.jp)], uitleg: d.zin }));
}
function kiesSchrijf(n, niet) {
  const gebruikt = new Set(niet);
  return schud(DOEL).filter((d) => { if (gebruikt.has(d.jp) || !d.jp.split('').every((c) => LIJKT[c])) return false; gebruikt.add(d.jp); return true; }).slice(0, n).map((d) => {
    const fout = new Set();
    [...d.jp].forEach((c, i) => { for (const x of LIJKT[c]) fout.add(d.jp.slice(0, i) + x + d.jp.slice(i + 1)); });
    if (fout.size < 3) for (const c of schud(KANJI)) { if (fout.size >= 3) break; if (c.jp !== d.jp) fout.add(c.jp); }
    return { groep: 'schrijf', opdracht: 'Hoe schrijf je het onderstreepte woord?', zin: d.zin.slice(0, d.i) + `⟦${d.kana}⟧` + d.zin.slice(d.i + d.lengte), opties: [d.jp, ...schud([...fout]).slice(0, 3)], uitleg: d.zin };
  });
}

// ---------- Grammatica ----------
function kiesVorm(n) {
  return schud(GRAMMAR.flatMap((g) => g.oefeningen.filter((e) => e.t === 'kies').map((e) => ({ g, e })))).filter((x, i, a) => a.findIndex((y) => y.g === x.g) === i).slice(0, n).map(({ g, e }) => ({
    groep: 'vorm', opdracht: 'Wat past er op de streep?', zin: e.q.replace('＿', '（　　）'), opties: [e.opties[e.a], ...e.opties.filter((_, i) => i !== e.a)], uitleg: e.q.replace('＿', e.opties[e.a]), nl: e.nl, les: g.id }));
}
// Vier blokjes op een rij; welk blokje komt op de ster (de derde plek)?
function kiesSter(n) {
  const lijst = schud(GRAMMAR.flatMap((g) => g.oefeningen.filter((e) => e.t === 'zin' && !e.ook && e.blokjes.length >= 4 && new Set(e.blokjes).size === e.blokjes.length).map((e) => ({ g, e }))));
  return lijst.slice(0, n).map(({ g, e }) => {
    const over = e.blokjes.length - 4;
    const begin = Math.floor(Math.random() * (over + 1));
    const vier = e.blokjes.slice(begin, begin + 4);
    return { groep: 'ster', opdracht: 'Zet de vier stukjes in de goede volgorde. Welk stukje komt op de ster?', zin: `${e.blokjes.slice(0, begin).join('')}＿＿　＿＿　★　＿＿${e.blokjes.slice(begin + 4).join('')}。`, opties: [vier[2], vier[0], vier[1], vier[3]], uitleg: e.blokjes.join('') + '。', nl: e.nl, les: g.id };
  });
}
function kiesGat(n) {
  if (!n) return [];
  const t = schud(GATTEKSTEN)[0];
  return t.gaten.map((o, i) => ({ groep: 'gat', opdracht: `Wat past er bij （${i + 1}）?`, tekst: t.regels.map((r) => r.replace(/＿(\d)＿/g, (_, k) => `（${k}）`)), opties: o, uitleg: t.regels.find((r) => r.includes(`＿${i + 1}＿`)).replace(`＿${i + 1}＿`, `⟦${o[0]}⟧`).replace(/＿(\d)＿/g, (_, k) => t.gaten[k - 1][0]) }));
}
// Kies liefst wat de vorige keer niet voorbijkwam.
const vers = (lijst, n, oud) => { const nieuw = schud(lijst.filter((x) => !oud.has(x.id))); return [...nieuw, ...schud(lijst.filter((x) => oud.has(x.id)))].slice(0, n); };
const kiesTekst = (lengte, n, oud) => vers(TEKSTEN.filter((t) => t.lengte === lengte && t.niveau > (lengte === 'kort' ? 0 : 1)), n, oud).flatMap((t) => t.mc.map((m) => ({
  groep: lengte, id: t.id, opdracht: lengte === 'info' ? 'Zoek het op in de tekst.' : 'Lees de tekst en beantwoord de vraag.', tekst: t.regels.map((r) => r[0]), info: lengte === 'info', zin: m.q, opties: m.opties, uitleg: m.opties[0], vertaling: t.regels.map((r) => r[1]) })));

// ---------- Luisteren ----------
const gesprekVraag = (groep) => (x) => ({ groep, id: x.id, opdracht: 'Je hoort eerst de vraag en dan het gesprek.', opties: x.opties, uitleg: x.a, script: x.regels.map((r) => [r[1], r[2]]), vraag: x.vraag,
  geluid: [{ jp: x.sit[0], stem: 1, pauze: 500 }, { jp: x.vraag[0], stem: 1, pauze: 1300 }, ...x.regels.map((r) => ({ jp: r[1], stem: r[0] })), { jp: x.vraag[0], stem: 1, pauze: 0, voor: 900 }] });
const geschud = (o) => schud(o.map((t, i) => ({ t, goed: i === 0 })));
function spreekVraag(groep, x) {
  const opties = geschud(x.opties);
  const nr = ['一[いち]', '二[に]', '三[さん]'];
  return { groep, id: x.id, opdracht: groep === 'zeg' ? x.sit[1] : 'Je hoort een zin en drie antwoorden. Welk antwoord past?', gesproken: true, opties: opties.map((o) => o.t), goed: opties.findIndex((o) => o.goed), uitleg: x.opties[0], nl: x.a || x.nl, script: groep === 'snel' ? [[x.jp, x.nl]] : null,
    geluid: [{ jp: groep === 'zeg' ? x.sit[0] : x.jp, stem: 1, pauze: 900 }, ...opties.flatMap((o, i) => [{ jp: nr[i], stem: 1, pauze: 250 }, { jp: o.t, stem: 2, pauze: 600 }])] };
}

// ---------- Samenstellen ----------
export function maakExamen(soort, oudeIds = [], geluid = true) {
  const { n, min } = VORM[soort];
  const oud = new Set(oudeIds);
  const klaar = (v) => { if (v.goed != null) return v; const o = geschud(v.opties); return { ...v, opties: o.map((x) => x.t), goed: o.findIndex((x) => x.goed) }; };
  const lees = kiesLees(n.lees);
  const delen = [
    { id: 'woorden', vragen: [...lees, ...kiesSchrijf(n.schrijf, lees.map((l) => l.opties[0] && plat(l.zin.match(/⟦(.+?)⟧/)[1]))),
      ...schud(PAST).slice(0, n.past).map(([z, o]) => ({ groep: 'past', opdracht: 'Welk woord past er?', zin: z.replace('＿', '（　　）'), opties: o, uitleg: z.replace('＿', o[0]) })),
      ...schud(ZELFDE).slice(0, n.zelfde).map(([z, o]) => ({ groep: 'zelfde', opdracht: 'Welke zin betekent bijna hetzelfde?', zin: z, opties: o, uitleg: o[0] }))] },
    { id: 'gram', vragen: [...kiesVorm(n.vorm), ...kiesSter(n.ster), ...kiesGat(n.gat), ...kiesTekst('kort', n.kort, oud), ...kiesTekst('midden', n.midden, oud), ...kiesTekst('info', n.info, oud)] },
    { id: 'luister', vragen: [...vers(TAAK, n.taak, oud).map(gesprekVraag('taak')), ...vers(PUNT, n.punt, oud).map(gesprekVraag('punt')), ...vers(ZEG, n.zeg, oud).map((x) => spreekVraag('zeg', x)), ...vers(SNEL, n.snel, oud).map((x) => spreekVraag('snel', x))] },
  ];
  if (!geluid) delen.pop();
  for (const d of delen) { d.min = min[d.id]; d.vragen = d.vragen.map(klaar); }
  return { soort, delen, ids: delen.flatMap((d) => d.vragen.map((v) => v.id)).filter(Boolean) };
}

// ---------- Uitslag ----------
// Het echte examen rekent met een schaal die per keer anders is. Wij nemen gewoon het deel dat goed is, dus dit is een schatting.
// Geslaagd voor N5: 80 van de 180 in totaal, met minstens 38 van 120 voor taal en lezen en 19 van 60 voor luisteren.
export const GRENS = { totaal: 80, taal: 38, luister: 19 };
export function kijkNa(examen, antwoorden) {
  const per = {}, delen = {};
  for (const d of examen.delen) { delen[d.id] = [0, 0]; d.vragen.forEach((v, i) => { const ok = antwoorden[d.id]?.[i] === v.goed; delen[d.id][1]++; if (ok) delen[d.id][0]++; (per[v.groep] ||= [0, 0])[1]++; if (ok) per[v.groep][0]++; }); }
  const t = [delen.woorden[0] + delen.gram[0], delen.woorden[1] + delen.gram[1]];
  const taal = Math.round((t[0] / t[1]) * 120);
  // Zonder Japanse stem is er geen luisterdeel, en dus ook geen totaal.
  if (!delen.luister) return { delen, per, taal, luister: null, totaal: null, geslaagd: null };
  const luister = Math.round((delen.luister[0] / delen.luister[1]) * 60);
  const totaal = taal + luister;
  return { delen, per, taal, luister, totaal, geslaagd: totaal >= GRENS.totaal && taal >= GRENS.taal && luister >= GRENS.luister };
}
export const GROEPNAAM = { lees: 'Kanji lezen', schrijf: 'Woorden schrijven', past: 'Woord in de zin', zelfde: 'Zelfde betekenis', vorm: 'Grammatica', ster: 'Zinsvolgorde', gat: 'Grammatica in een tekst', kort: 'Korte teksten', midden: 'Langere teksten', info: 'Iets opzoeken', taak: 'Wat moet er gebeuren', punt: 'Let op één ding', zeg: 'Wat zeg je', snel: 'Snel antwoorden' };
// Waar oefen je dit?
export const GROEPLINK = { lees: 'lijnen/kanji', schrijf: 'lijnen/kanji', past: 'lijnen/woord', zelfde: 'lijnen/woord', vorm: 'lijnen/gram', ster: 'train/zinnen', gat: 'train/partikels', kort: 'teksten', midden: 'teksten', info: 'teksten', taak: 'luisteren/taak', punt: 'luisteren/punt', zeg: 'luisteren/zeg', snel: 'luisteren/snel' };
