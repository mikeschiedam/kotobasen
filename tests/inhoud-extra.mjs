// Controle van leesteksten, luisterteksten, telwoorden en trainers (hoort bij inhoud.mjs).
import { TEKSTEN, GATTEKSTEN } from '../public/js/data/teksten.js';
import { TAAK, PUNT, ZEG, SNEL, ZELFDE, PAST } from '../public/js/data/luister.js';
import { getal, prijs, tijd, datum, tel, TELLERS } from '../public/js/getallen.js';

export function controleer({ ok, zonderLezing, haakjes, KANA_RE }) {
  const jp = (t, wie) => { ok(!zonderLezing(t), `${wie}: kanji zonder lezing (${zonderLezing(t)}) in: ${t.slice(0, 40)}`); ok(haakjes(t), `${wie}: verkeerde haakjes in: ${t.slice(0, 50)}`); };
  const opties = (o, n, wie) => { ok(o.length === n && new Set(o).size === n, `${wie}: ${n} verschillende antwoorden`); o.forEach((x) => jp(x, wie)); };

  const ids = [...TEKSTEN, ...TAAK, ...PUNT, ...ZEG, ...SNEL].map((x) => x.id);
  ok(new Set(ids).size === ids.length, 'dubbele id bij lezen of luisteren');
  for (const t of TEKSTEN) {
    for (const [a, b] of t.regels) { jp(a, t.id); ok(b, `${t.id}: vertaling ontbreekt`); }
    ok(['kort', 'midden', 'info'].includes(t.lengte) && t.mc.length === (t.lengte === 'midden' ? 2 : 1), `${t.id}: lengte of aantal vragen klopt niet`);
    for (const v of t.vragen) ok(v.v && v.a && t.regels[v.r], `${t.id}: vraag wijst naar een regel die niet bestaat`);
    for (const m of t.mc) { jp(m.q, t.id); opties(m.opties, 4, t.id); }
  }
  GATTEKSTEN.forEach((g, i) => {
    const heel = g.regels.join('');
    ok(g.gaten.length === 4 && [1, 2, 3, 4].every((n) => heel.split(`＿${n}＿`).length === 2), `gattekst ${i + 1}: vier gaten`);
    g.regels.forEach((r) => jp(r.replace(/＿\d＿/g, ''), `gattekst ${i + 1}`)); g.gaten.forEach((o) => opties(o, 4, `gattekst ${i + 1}`));
  });
  for (const x of [...TAAK, ...PUNT]) {
    jp(x.sit[0], x.id); jp(x.vraag[0], x.id); opties(x.opties, 4, x.id); ok(x.a && x.sit[1] && x.vraag[1], `${x.id}: Nederlands ontbreekt`);
    for (const [wie, a, b] of x.regels) { ok(wie === 1 || wie === 2, `${x.id}: spreker`); jp(a, x.id); ok(b, `${x.id}: vertaling ontbreekt`); }
  }
  for (const x of ZEG) { jp(x.sit[0], x.id); opties(x.opties, 3, x.id); ok(x.nl, `${x.id}: vertaling`); }
  for (const x of SNEL) { jp(x.jp, x.id); opties(x.opties, 3, x.id); ok(x.nl && x.a, `${x.id}: vertaling`); }
  ZELFDE.forEach(([z, o], i) => { jp(z, 'zelfde ' + i); opties(o, 4, 'zelfde ' + i); });
  PAST.forEach(([z, o], i) => { ok(z.split('＿').length === 2, `past ${i}: één gat`); jp(z.replace('＿', ''), 'past ' + i); opties(o, 4, 'past ' + i); });
  // Genoeg voor een heel proefexamen (en liefst twee verschillende).
  ok(TAAK.length >= 14 && PUNT.length >= 12 && ZEG.length >= 10 && SNEL.length >= 12, 'te weinig luistervragen voor twee examens');

  // Telwoorden, tijd en geld: de uitzonderingen.
  const ook = (x) => [x.kana, ...x.ook];
  for (const [x, uit] of [[getal(300), 'さんびゃく'], [getal(8000), 'はっせん'], [getal(10000), 'いちまん'], [prijs(4), 'よえん'], [tijd(4, 0), 'よじ'], [tijd(9, 30), 'くじはん'], [tijd(7, 10), 'しちじじゅっぷん'], [datum(4, 1), 'しがつついたち'], [datum(9, 20), 'くがつはつか'], [tel(TELLERS[1], 1), 'ひとり'], [tel(TELLERS[3], 3), 'さんぼん'], [tel(TELLERS[6], 6), 'ろっぴき']])
    ok(ook(x)[0] === uit, `${x.cijfers}: ${x.kana}, verwacht ${uit}`);
  for (let n = 0; n < 12000; n += 7) ok(KANA_RE.test(getal(n).kana), `getal ${n}: geen kana`);
  for (let u = 0; u <= 12; u++) for (let m = 0; m < 60; m++) ook(tijd(u, m)).forEach((k) => ok(KANA_RE.test(k), `tijd ${u}:${m}: ${k}`));
  for (const t of TELLERS) ok(t.kana.length === 10 && t.kana.every((k) => KANA_RE.test(k)), `teller ${t.id}: tien vormen`);
}
