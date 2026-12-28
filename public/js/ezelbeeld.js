// Plaatjes bij de ezelsbruggetjes: het echte teken (streken uit KanjiVG) met eromheen een eenvoudige tekening
// van het beeld uit het ezelsbruggetje, zoals de vleugels van de mug bij か. Eigen tekeningen naar het idee van de Tofugu-boeken
// (het teken is het voorwerp); er is niets uit die boeken overgenomen.
// Per teken: a = streken die in de accentkleur komen, s = tekening achter het teken, v = tekening ervoor. Vak: 109 x 109.
import { strekenVan, glyfMaat } from './schrijven.js';

let maskerNr = 0;

const golf = (y, x0 = 6, n = 6) => `<path class="eb-lijn eb-zacht" d="M${x0} ${y}${'q4-4 8 0t8 0'.repeat(n)}"/>`;
const ster = (x, y, r = 5) => `<path class="eb-vlak" d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z"/>`;
const oog = (x, y, r = 2.2) => `<circle class="eb-stip" cx="${x}" cy="${y}" r="${r}"/>`;
const ring = (x, y, r, k = 'eb-lijn') => `<circle class="${k}" cx="${x}" cy="${y}" r="${r}"/>`;
const ovaal = (x, y, rx, ry, rot = 0, k = 'eb-vlak') => `<ellipse class="${k}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const lijn = (d, k = 'eb-lijn') => `<path class="${k}" d="${d}"/>`;
const label = (x, y, t, k = 'eb-label') => `<text class="${k}" x="${x}" y="${y}">${t}</text>`;
const druppel = (x, y, r = 3, k = 'eb-rood') => `<path class="${k}" d="M${x} ${y - r * 2}q${r} ${r * 1.4} ${r} ${r * 2.2}a${r} ${r} 0 0 1-${r * 2} 0q0-${r * 0.8} ${r}-${r * 2.2}z"/>`;
const noten = (x, y) => lijn(`M${x} ${y}v-9l6-2v9`, 'eb-lijn') + `<circle class="eb-stip" cx="${x - 1.6}" cy="${y}" r="2"/><circle class="eb-stip" cx="${x + 4.4}" cy="${y - 2}" r="2"/>`;

// Elk plaatje volgt het idee van het ezelsbruggetje: het teken zelf is het voorwerp (zwart), de tekening eromheen
// maakt het beeld af (grijs en zandkleur), en het stukje dat je moet onthouden staat in rood.
const BEELD = {
  h: {
    // De verstopte A: lang, open aan de onderkant en in de accentkleur, zodat je hem echt ziet.
    a: { s: '<path class="eb-lijn eb-accentlijn eb-a" d="M22 106 54 4l32 102M35 68h38"/>' },
    // Twee palingen die rechtop hangen: kop met oog bovenaan, een vinnetje langs het lijf, belletjes.
    i: { s: lijn('M28 36q4 12 0 24M68 46q10 10 14 24', 'eb-lijn eb-zacht') + ring(14, 12, 2.5) + ring(10, 4, 1.8) + ring(66, 20, 2.5) + ring(62, 12, 1.8),
      v: ovaal(22, 25, 6.5, 9, 0, 'eb-wit') + oog(24, 22, 2) + lijn('M18 30q4 2 8 0') + ovaal(72, 32, 6.5, 9, -35, 'eb-wit') + oog(74, 29, 2) + lijn('M69 37q4 1 7-2') },
    // Een U met een hoedje: de hoed (rood) staat op de U.
    u: { a: [0], s: '<path class="eb-lijn eb-streep" d="M34 44v22q0 30 24 30t24-30V44"/>' + lijn('M45 16V6q0-3 3-3h10q3 0 3 3v10z', 'eb-vlak') + lijn('M45 12h16', 'eb-lijn eb-accentlijn') + label(86, 74, 'U') },
    // Exotische vogel: veertje op de kop (rood), snavel, oog, een zwierige staart en eieren in een nestje.
    e: { a: [0], s: ovaal(18, 96, 5, 6.5) + ovaal(29, 98, 5, 6.5) + lijn('M8 100q15 10 32 0') + lijn('M86 90q8-10 16-6M86 93q10-2 16 4', 'eb-lijn'),
      v: '<path class="eb-wit" d="M64 29l9 3-8 4z"/>' + oog(54, 27) },
    // Twee keer een o: het lusje onderaan en het losse streepje rechtsboven.
    o: { s: '<circle class="eb-lijn eb-accentlijn eb-streep" cx="38" cy="78" r="15"/><circle class="eb-lijn eb-accentlijn eb-streep" cx="80" cy="28" r="10"/>' + label(14, 104, 'o') + label(94, 14, 'o') },
    // Een mug: kop met ogen, twee doorschijnende vleugels, pootjes, de steeksnuit (rood) en een druppel.
    ka: { a: [1], s: ovaal(64, 18, 15, 6, -25) + ovaal(84, 22, 13, 5, 20) + lijn('M50 70l18 20M44 78l10 22M60 58l22 14') + lijn('M98 10q4 4 0 8M103 6q6 8 0 16', 'eb-lijn eb-zacht'),
      v: ring(49, 14, 5.5, 'eb-wit') + oog(47, 13, 1.6) + oog(52, 13, 1.6) + druppel(16, 98) },
    // Een sleutel: ring bovenaan, de baarden zijn de twee streepjes, en een sleutelgat.
    ki: { s: '<circle class="eb-wit eb-dik" cx="39" cy="9" r="7"/><circle class="eb-gat" cx="39" cy="9" r="2.5"/>' + '<circle class="eb-vlak" cx="92" cy="80" r="6"/><path class="eb-vlak" d="M89 82h6l3 14h-12z"/>' },
    // De koekoeksklok: de snavel steekt uit het deurtje, de kop met oog zit erachter.
    ku: { s: lijn('M30 34L68 6l36 28M38 32v72h62V32') + ring(64, 54, 20, 'eb-vlak') + lijn('M69 104v-6M64 98h10') + ring(69, 82, 5), v: oog(70, 46, 2.6) + lijn('M78 42q4-4 8-2') },
    // Wiebelend zeewier: blaadjes langs de stengels, de zeebodem en belletjes.
    ke: { s: golf(102) + ovaal(15, 44, 7, 3.2, -35) + ovaal(31, 58, 7, 3.2, 35) + ovaal(16, 70, 6, 3, -30) + ovaal(85, 58, 7, 3.2, 30) + ovaal(64, 72, 6, 3, -30) + ovaal(85, 80, 6, 3, 30) + ring(92, 18, 3) + ring(99, 8, 2) + ring(86, 6, 2) },
    // Twee wormpjes die samenwonen: koppies met oogjes, ringetjes op het lijf, een dakje en een hartje.
    ko: { s: lijn('M14 20 55 2l40 18') + '<path class="eb-rood" d="M54 50c-3-4-9-1-6 3l6 6 6-6c3-4-3-7-6-3z"/>' + lijn('M48 24v8M58 22v8M46 72l-3 7M58 78v8M70 78v8', 'eb-lijn eb-zacht'),
      v: ring(33, 27, 4.5, 'eb-wit') + oog(32, 26, 1.4) + ring(81, 81, 4.5, 'eb-wit') + oog(82, 80, 1.4) },
    // Salsa: een kom (de onderste streek is de rand), de lepel en twee handen. De salsa zelf is rood.
    sa: { s: '<path class="eb-vlak" d="M28 84q24 30 52 2z"/>' + '<path class="eb-rood eb-zacht" d="M38 88q16 8 34 0z"/>' + ovaal(74, 64, 7, 4.5, 50) + ring(48, 96, 1.6, 'eb-rood') + ring(60, 98, 1.6, 'eb-rood') + ring(66, 94, 1.4, 'eb-rood') },
    // Herdersstaf met een krul bovenaan (rood) en een schaap.
    shi: { s: lijn('M39 20q-1-14 10-14t10 10', 'eb-lijn eb-accentlijn eb-dik') + ring(78, 58, 7, 'eb-vlak') + ring(88, 55, 7, 'eb-vlak') + ring(84, 65, 8, 'eb-vlak') + ring(93, 64, 6, 'eb-vlak') + lijn('M80 72v8M90 72v8'),
      v: ovaal(100, 56, 4, 5, 20, 'eb-stip') },
    // Een schommel die over de kop gaat: het rek, de touwen, en een kind dat wegvliegt.
    su: { s: lijn('M20 34 8 106M20 34l12 72M90 32l-12 74M90 32l12 74') + ring(92, 60, 4) + lijn('M92 64v10M86 68l12-2M92 74l-4 8M92 74l5 7') + lijn('M70 52l10 4M68 62h11M72 72l9-3', 'eb-lijn eb-zacht') },
    // Een mond met één grote vampiertand (rood): lippen boven en onder, en een druppel.
    se: { a: [1], s: lijn('M12 46q24-12 44-4 22-8 44 0') + lijn('M30 80q30 22 64 6', 'eb-lijn eb-zacht'), v: druppel(62, 80) },
    // Frisdrank opslurpen: een beker met rietje (rood) en belletjes.
    so: { s: '<path class="eb-vlak" d="M80 60h22l-3 40H83z"/>' + lijn('M78 60h26') + lijn('M66 52l22-20', 'eb-lijn eb-accentlijn eb-dik') + ring(88, 74, 2) + ring(94, 84, 1.6) + ring(90, 92, 1.6) },
    // Een vork (tandjes bovenaan), een taco (rechtsonder) en een partje limoen.
    ta: { s: lijn('M41 4v12M45 3v12M49 4v12M40 15h10') + '<path class="eb-vlak" d="M56 84a17 17 0 0 1 34 0z"/>' + lijn('M60 78q4-4 8 0t8 0t8 0', 'eb-lijn eb-zacht') + '<path class="eb-vlak" d="M86 30a12 12 0 0 1 20 0z"/>' + lijn('M96 30v-6M91 28l-3-4M101 28l3-4', 'eb-lijn eb-zacht') },
    // "Zeg eens cheese!": de onderste boog is een gedwongen glimlach. Ogen, tanden en een camera met flits.
    chi: { s: '<rect class="eb-wit" x="80" y="4" width="24" height="16" rx="3"/>' + ring(92, 12, 4.5) + lijn('M78 26l-6 5M86 26v6M72 18h-6', 'eb-lijn eb-accentlijn'),
      v: oog(66, 44) + oog(80, 48) },
    // De tsunami: de golf slaat om, met schuimspatten, water eronder en een huisje dat het ziet aankomen.
    tsu: { s: '<path class="eb-vlak" d="M4 104V58q16-16 30-14 22-6 50-3 14 14-4 33-14 12-35 12L104 104z"/>' + lijn('M8 104v-8l6-5 6 5v8', 'eb-wit') + ring(92, 42, 2) + ring(98, 36, 1.6) + ring(95, 52, 1.4) },
    // Een telescoop in je hand (hand = te): de buis, de lens, een hand die hem vasthoudt en sterren.
    te: { s: lijn('M20 20h46v8H20z', 'eb-vlak') + ring(16, 25, 6, 'eb-wit') + ster(90, 70, 6) + ster(98, 52, 4) + ster(80, 88, 3) + lijn('M10 22l-6-2M10 28l-6 2', 'eb-lijn eb-zacht') },
    // Een teen met een splinter (rood): nageltje en au-streepjes.
    to: { a: [0], s: lijn('M28 10l-6-4M30 20l-7 1M48 6l3-5', 'eb-lijn eb-accentlijn') + lijn('M70 92q8 6 16 0') + ovaal(80, 80, 7, 5, 0) },
    // Een non die bidt voor nacho's: het kruis (rood) straalt, de nacho's liggen in een schaal.
    na: { a: [0, 1], s: lijn('M20 8l-6-6M48 6l6-6M14 30H6', 'eb-lijn eb-accentlijn eb-zacht') + '<path class="eb-vlak" d="M86 92h22q-4 14-11 14t-11-14z"/>' + '<path class="eb-wit" d="M90 92l5-10 5 10zM96 90l6-8 4 8z"/>' },
    // Een naald (rood) met oog bovenaan; de draad loopt verder in de andere streken; een klosje garen.
    ni: { a: [0], s: lijn('M25 18q16-16 32 8', 'eb-lijn eb-streep') + '<rect class="eb-vlak" x="86" y="92" width="14" height="14" rx="2"/>' + lijn('M84 92h18M84 106h18'), v: '<ellipse class="eb-gat" cx="25" cy="22" rx="1.4" ry="3"/>' },
    // Noedels in een kom, met eetstokjes en stoom. Het extra lusje onderaan (rood omcirkeld) maakt het ぬ.
    nu: { s: '<path class="eb-vlak" d="M6 96h98q-8 14-49 14T6 96z"/>' + lijn('M76 6l-18 26M84 8 64 34', 'eb-lijn eb-dik') + lijn('M100 12q-4 4 0 8t0 8', 'eb-lijn eb-zacht') + '<circle class="eb-lijn eb-accentlijn eb-streep" cx="88" cy="80" r="11"/>' },
    // Nelly de kat: oren, ogen, snorharen. De krul aan het eind is haar staart (rood omcirkeld).
    ne: { s: '<circle class="eb-lijn eb-accentlijn eb-streep" cx="84" cy="76" r="13"/>', v: '<path class="eb-vlak" d="M58 44l3-10 6 7zM72 40l5-8 3 10z"/>' + oog(64, 50, 1.8) + oog(74, 49, 1.8) + lijn('M56 56l-8-1M56 58l-8 3M82 52l8-2M82 54l8 2') },
    // Een varkenssnuit: neusgaten in het rondje, oren en oogjes erboven.
    no: { s: '<path class="eb-vlak" d="M14 22l6-18 12 12zM98 18l-6-16-12 12z"/>', v: oog(40, 14) + oog(78, 16) + ovaal(58, 60, 4, 7, 10, 'eb-stip') + ovaal(74, 60, 4, 7, -10, 'eb-stip') },
    // Een H plus een a: "Ha!" in een tekstballon.
    ha: { a: [0, 1], s: '<path class="eb-wit" d="M76 2h28v16H86l-6 6v-6h-4z"/>' + label(90, 14, 'Ha!', 'eb-label eb-klein') + label(6, 104, 'H') + label(92, 104, 'a') },
    // Een grote neus in een gezicht: ogen met wenkbrauwen erboven, een neusgat, een mond eronder.
    hi: { v: oog(42, 12) + oog(64, 12) + lijn('M37 5q5-3 10 0M59 5q5-3 10 0') + ovaal(52, 80, 3, 2, 0, 'eb-stip') + lijn('M40 100q14 6 28 0') },
    // Een gek die danst met een hoelahoep (rood): hoofdje, handen, beentjes en muzieknoten.
    fu: { s: '<ellipse class="eb-lijn eb-accentlijn eb-dik" cx="56" cy="72" rx="44" ry="8" transform="rotate(-6 56 72)"/>' + ring(51, 9, 6, 'eb-wit') + lijn('M44 94l-6 12M60 94l6 12') + noten(92, 20) + noten(12, 40),
      v: ring(16, 72, 3.5, 'eb-wit') + ring(96, 78, 3.5, 'eb-wit') },
    // Mount Saint Helens: de berg (zandkleur), rook en lava (rood) uit de platte top.
    he: { s: '<path class="eb-vlak" d="M6 104l9-55q20-14 40-5l39 32 10 28z"/>' + ring(36, 22, 6, 'eb-wit') + ring(46, 12, 7, 'eb-wit') + ring(58, 6, 5, 'eb-wit') + lijn('M30 42l-6 14M40 42l4 16', 'eb-lijn eb-accentlijn eb-dik') },
    // Links een schoorsteen (stenen en rook), rechts een kerstman zonder hoofd: zijn muts zweeft erboven.
    ho: { s: lijn('M16 16h18v72H16z', 'eb-vlak') + lijn('M16 30h18M16 44h18M16 58h18M16 72h18M25 16v14M25 44v14M25 72v16', 'eb-lijn eb-zacht') + ring(24, 8, 4, 'eb-wit') + ring(32, 3, 3, 'eb-wit') + '<path class="eb-rood" d="M70 18l12-12 12 12z"/>' + ring(82, 5, 2.5, 'eb-wit') + label(100, 12, '?', 'eb-label eb-klein eb-grijs') + lijn('M64 64h22', 'eb-lijn eb-accentlijn eb-dik') },
    // Mama doet een goocheltruc: toverstokje met een rode ster, en sterretjes eromheen.
    ma: { s: lijn('M80 28l20-20', 'eb-lijn eb-dik') + ster(100, 8, 7).replace('eb-vlak', 'eb-rood') + ster(18, 40, 5) + ster(92, 64, 4) + ster(16, 80, 3) },
    // 21 bij blackjack: twee speelkaarten, en het teken lijkt op 21 (rood).
    mi: { s: '<rect class="eb-wit" x="76" y="4" width="16" height="22" rx="2" transform="rotate(-12 84 15)"/><rect class="eb-wit" x="88" y="8" width="16" height="22" rx="2" transform="rotate(10 96 19)"/>' + label(96, 24, '♠', 'eb-label eb-klein eb-zwart') + label(8, 104, '21') },
    // Een koe die loeit: hoorns, oogjes, neusgaten en geluidsgolfjes.
    mu: { s: '<path class="eb-vlak" d="M30 18q-10-6-12-16 8 8 18 8zM62 16q10-6 12-14-8 6-16 6z"/>' + lijn('M96 18q5 5 0 10M101 14q7 8 0 18', 'eb-lijn eb-zacht'), v: oog(40, 40, 2) + oog(56, 38, 2) + ovaal(40, 76, 2, 3, 0, 'eb-stip') + ovaal(50, 76, 2, 3, 0, 'eb-stip') },
    // Een opgemaakt oog: de ooglijn eromheen, wimpers en een pupil in het midden.
    me: { s: '<path class="eb-vlak" d="M10 60q46-54 94 0-46 50-94 0z"/>', v: lijn('M44 20l-3-8M56 16v-9M68 19l3-8') + ring(60, 64, 6, 'eb-stip') + ring(58, 62, 1.6, 'eb-gat') },
    // Een vishaak met wormen: de haak met weerhaak (rood), de lijn omhoog, oogjes op de wormen, een vis.
    mo: { a: [0], s: lijn('M49 15V0') + '<path class="eb-vlak" d="M86 84q8-8 16 0-8 8-16 0zM86 84l-6-5v10z"/>', v: oog(70, 31, 1.4) + oog(66, 56, 1.4) },
    // Een jacht: romp, golven, en het anker (rood) dat aan de lijn naar beneden gaat.
    ya: { s: '<path class="eb-vlak" d="M12 54 98 42 84 64 24 66z"/>' + golf(70, 4, 6) + golf(80, 4, 6) + lijn('M44 100q8 8 16 0M52 92v14M47 96h10', 'eb-lijn eb-accentlijn eb-dik') },
    // Een rare vis die je aanstaart: staartvin links, het rondje is een groot oog (rode iris), belletjes.
    yu: { s: '<path class="eb-vlak" d="M21 26 6 16l2 64 14-8z"/>' + ring(96, 18, 3) + ring(102, 9, 2), v: ring(62, 52, 7, 'eb-rood') + ring(62, 52, 3.5, 'eb-stip') },
    // Een Y en een O, en een jojo aan een touwtje dat op en neer gaat.
    yo: { s: ring(36, 84, 11, 'eb-vlak') + lijn('M14 70q-6 14 0 28M8 66q-8 18 0 36', 'eb-lijn eb-zacht') + label(70, 14, 'Y') + label(86, 72, 'O') },
    // Een konijn dat naar links kijkt: twee oren, oog, neusje, snorharen en een staartje.
    ra: { a: [0], s: ovaal(48, 16, 4, 11, -40) + ring(90, 84, 7, 'eb-vlak'), v: oog(66, 66) + ring(34, 64, 2, 'eb-stip') + lijn('M30 62l-12-4M30 66l-12 2') },
    // Rietstengels in de wind: pluimen bovenaan, windstreepjes en water.
    ri: { s: ovaal(39, 20, 3.5, 8) + ovaal(69, 14, 3.5, 8) + golf(102, 14, 5) + lijn('M84 30q8-2 16 0M88 40q6-2 12 0', 'eb-lijn eb-zacht') },
    // Een route met een kronkel: een speld bij het begin (rood) en een vlaggetje bij het lusje.
    ru: { s: '<path class="eb-rood" d="M34 18q-8-8-8-14a8 8 0 0 1 16 0q0 6-8 14z"/>' + ring(34, 4, 2.5, 'eb-gat') + lijn('M66 82V64l12 4-12 4', 'eb-lijn eb-dik') },
    // Iemand die op zijn knieën overgeeft: hoofdje bovenaan, een plas, en de knieën achteraan.
    re: { s: ovaal(88, 101, 13, 3.5) + ovaal(76, 92, 2, 3) + ovaal(84, 88, 2, 3), v: ring(34, 7, 5.5, 'eb-wit') },
    // Een kale weg: een bordje met een paal, en een autootje onderaan.
    ro: { s: lijn('M94 36V16') + '<rect class="eb-wit" x="84" y="6" width="20" height="12" rx="2"/>' + '<rect class="eb-vlak" x="78" y="88" width="22" height="9" rx="3"/>' + ring(83, 99, 3, 'eb-stip') + ring(95, 99, 3, 'eb-stip') },
    // Een wesp die recht omhoog vliegt: vleugels, sprieten, strepen en een angel (rood).
    wa: { s: ovaal(28, 26, 10, 5, -30) + ovaal(50, 26, 10, 5, 30) + lijn('M37 14l-4-10M41 14l4-10') + lijn('M37 104v4', 'eb-lijn eb-accentlijn eb-dik'), v: lijn('M34 40h10M34 52h10M34 64h10', 'eb-lijn eb-dik') },
    // "Whoa!": een boemerang (rood) vliegt op de mond af.
    wo: { s: '<path class="eb-rood" d="M84 22q10-14 16-4-8-2-16 4z"/>' + lijn('M74 30h8M76 36h6', 'eb-lijn eb-zacht'), v: oog(46, 36) },
    // Precies een kleine letter n.
    n: { s: '<path class="eb-lijn eb-accentlijn eb-streep" d="M34 98V58q0-16 16-16t16 16v40"/>' + label(82, 104, 'n') },
  },
  k: {
    // Een A, scheef: kantel je hoofd.
    a: { s: '<path class="eb-lijn eb-accentlijn eb-a" d="M30 104 74 20l26 80M44 76h46"/>' + label(98, 16, 'A') },
    // Een arend op een tak: kop met haaksnavel bovenaan, staartveren, de tak onderaan.
    i: { s: lijn('M30 100h64', 'eb-lijn eb-dik') + ovaal(80, 104, 7, 2.5, -20) + '<path class="eb-vlak" d="M22 65l-14 4 4-10z"/>', v: ring(72, 14, 6, 'eb-wit') + oog(74, 12, 1.6) + '<path class="eb-rood" d="M77 12l7 2-5 4z"/>' },
    // Een stalen balk, van voren gezien: diepte en klinknagels.
    e: { s: lijn('M80 32l14-10M91 74l12-10M54 38l12-10', 'eb-lijn eb-zacht') + ring(26, 74, 1.6, 'eb-stip') + ring(84, 74, 1.6, 'eb-stip') + ring(36, 36, 1.6, 'eb-stip') + ring(76, 32, 1.6, 'eb-stip') },
    // Een operazanger: hoofd met de mond in een o, muzieknoten.
    o: { v: ring(61, 8, 7, 'eb-wit') + ring(61, 10, 2.5, 'eb-rood'), s: noten(86, 20) + noten(16, 22) },
    ka: { s: ovaal(70, 22, 14, 5, -20) + ovaal(90, 26, 12, 5, 15) },
    // Een sleutel: ring bovenaan en een sleutelgat.
    ki: { s: '<circle class="eb-wit eb-dik" cx="49" cy="10" r="7"/><circle class="eb-gat" cx="49" cy="10" r="2.5"/><circle class="eb-vlak" cx="92" cy="82" r="6"/><path class="eb-vlak" d="M89 84h6l3 14h-12z"/>' },
    // Een hoge koksmuts: wat zit eronder?
    ku: { s: '<path class="eb-vlak" d="M44 22q-10-6-4-14 4-8 14-4 6-6 14 0 12-2 12 10 4 8-6 10z"/>' + label(50, 74, '?') },
    // Een letter K.
    ke: { s: label(90, 104, 'K', 'eb-label eb-groot') },
    // Twee rechte hoeken (rood).
    ko: { s: lijn('M70 31v8h8M72 76v-8h8', 'eb-lijn eb-accentlijn eb-dik') },
    // Twee vissen aan een spies: een kleine sardine en een grote zalm.
    sa: { s: ovaal(39, 46, 6, 16) + '<path class="eb-vlak" d="M39 62l-6 10h12z"/>' + ovaal(68, 58, 10, 24, 10) + '<path class="eb-vlak" d="M62 80l-8 12h14z"/>', v: oog(38, 34, 1.4) + oog(70, 40, 1.8) },
    // Een vrouw met een raar gezicht: platte oogjes boven elkaar, de glimlach, haar.
    shi: { s: '<circle class="eb-lijn eb-zacht eb-streep" cx="56" cy="56" r="48"/>' + lijn('M12 40q4-34 44-34t44 34', 'eb-lijn eb-dik') },
    // Het lege pak van Superman: een cape (rood) en geen hoofd.
    su: { s: '<path class="eb-rood eb-zacht" d="M60 30q30 10 40 40-14-4-26-2z"/>' + '<circle class="eb-lijn eb-streep" cx="46" cy="14" r="8"/>' + lijn('M8 60h10M6 70h10', 'eb-lijn eb-zacht') },
    // Eén naald met een lange draad: het oog van de naald bovenaan, de stof onderaan.
    so: { s: '<rect class="eb-vlak" x="6" y="96" width="98" height="10"/>' + lijn('M6 96h98') + lijn('M24 26q-14-10-12-22', 'eb-lijn eb-streep'), v: '<ellipse class="eb-gat" cx="25" cy="29" rx="1.2" ry="2.6" transform="rotate(-30 25 29)"/>' },
    // Een vlieger in de vorm van een taco: het touw met strikjes, en de vulling.
    ta: { s: lijn('M30 90q-10 6-8 10t-8 8', 'eb-lijn') + '<path class="eb-rood" d="M20 98l-4-3v6zM20 98l4-3v6z"/>' + lijn('M50 50q4-4 8 0t8 0', 'eb-lijn eb-zacht') },
    // Een cheerleader die springt: pompons aan haar armen, een hoofdje.
    chi: { s: ring(15, 52, 7, 'eb-vlak') + ring(97, 48, 7, 'eb-vlak') + lijn('M30 104q10-8 20-4', 'eb-lijn eb-zacht'), v: ring(76, 8, 5.5, 'eb-wit') },
    // Twee naalden die rechtop staan (rode pijltjes), en de draad.
    tsu: { s: lijn('M14 44V28l-3 4M14 28l3 4M42 38V22l-3 4M42 22l3 4', 'eb-lijn eb-accentlijn') + '<rect class="eb-vlak" x="6" y="96" width="98" height="10"/>' },
    // Een telefoonpaal: draden naar links en rechts, de grond en een vogeltje.
    te: { s: lijn('M4 30q16 8 33-8M77 19q14 10 30 4M4 50q8 4 16-6M92 39q8 6 14 2') + lijn('M14 104h80') + ovaal(96, 22, 4, 3, 0, 'eb-stip') },
    // Een totempaal: een kop met ogen en snavel, de vleugel opzij.
    to: { s: '<rect class="eb-vlak" x="38" y="14" width="16" height="92" rx="2"/>' + lijn('M38 34h16M38 66h16'), v: oog(42, 24, 1.5) + oog(50, 24, 1.5) + oog(42, 76, 1.5) + oog(50, 76, 1.5) + '<path class="eb-rood" d="M44 82h4l-2 5z"/>' },
    // Een narwal zwemt naar boven: de bovenste streek is het water, de schuine is zijn slagtand (rood).
    na: { a: [1], s: golf(40, 4, 6) + ovaal(30, 100, 20, 9, -55), v: oog(32, 92, 1.6) },
    // Twee naalden die plat liggen te rusten: oogjes links en zzz.
    ni: { v: '<ellipse class="eb-gat" cx="36" cy="35" rx="2.6" ry="1.2"/><ellipse class="eb-gat" cx="24" cy="75" rx="2.6" ry="1.2"/>', s: label(84, 20, 'z', 'eb-label eb-klein eb-grijs') + label(92, 12, 'z', 'eb-label eb-klein eb-grijs') + label(98, 54, 'z', 'eb-label eb-klein eb-grijs') },
    // Eetstokjes tillen noedels uit een kom, met stoom.
    nu: { s: '<path class="eb-vlak" d="M8 90h94q-8 16-47 16T8 90z"/>' + lijn('M56 56q-4 10 0 20M62 58q-4 10 0 18M50 58q-2 10 0 22', 'eb-lijn eb-zacht') + lijn('M20 20q-4 4 0 8t0 8M30 14q-4 4 0 8t0 8', 'eb-lijn eb-zacht') },
    // Een paard springt over een horde: de horde onderaan, manen en de beweging.
    ne: { s: '<rect class="eb-wit" x="20" y="98" width="72" height="5"/>' + lijn('M24 103v4M88 103v4') + lijn('M8 50h10M6 60h10M10 40h8', 'eb-lijn eb-zacht') + lijn('M44 28l-6-6M40 32l-8-4', 'eb-lijn') },
    // Een heel lange neus in een gezicht: oog, wenkbrauw en een neusgat aan het eind.
    no: { s: lijn('M96 6q2 14-20 20', 'eb-lijn eb-zacht') + lijn('M40 102q10 2 16-6'), v: oog(86, 22) + lijn('M80 12q6-4 12 0') + ovaal(34, 86, 2, 3, 40, 'eb-stip') },
    // Een puntige rijstboerenhoed: de top denk je erbij (stippellijn), en een rand.
    ha: { s: '<path class="eb-vlak" d="M52 18 17 73h77z"/>' + lijn('M39 37l13-19 14 18', 'eb-lijn eb-accentlijn eb-streep') + lijn('M8 78q46 10 94 0') },
    // Iemand die ondeugend grijnst: knijpoogjes, wenkbrauwen en tanden.
    hi: { v: lijn('M54 24l5-4 5 4M72 22l5-4 5 4') + lijn('M44 70l2 8M52 72l1 8M60 72v8', 'eb-lijn eb-zacht') },
    // Een driehoekig vlaggetje dat wappert: de stok denk je erbij (stippellijn), wind.
    fu: { s: '<path class="eb-vlak" d="M25 30 80 37 32 88z"/>' + lijn('M24 28v78', 'eb-lijn eb-streep') + lijn('M86 54h12M84 64h10M90 44h10', 'eb-lijn eb-zacht') },
    he: { s: '<path class="eb-vlak" d="M6 104l10-55q20-14 40-5l37 32 11 28z"/>' + ring(36, 22, 6, 'eb-wit') + ring(46, 12, 7, 'eb-wit') },
    // Een heilig kruis waar licht van afstraalt.
    ho: { s: lijn('M55 8V2M30 20l-5-5M80 20l5-5M14 40H6M96 40h8M30 92l-5 5M80 92l5 5', 'eb-lijn eb-accentlijn') + ring(55, 40, 30, 'eb-vlak eb-zacht') },
    // Wiskunde: hoekjes (rood) en rekentekens.
    ma: { s: lijn('M70 33q6 2 6 8', 'eb-lijn eb-accentlijn') + label(10, 20, '+', 'eb-label eb-grijs') + label(90, 100, '÷', 'eb-label eb-grijs') + label(14, 96, '×', 'eb-label eb-grijs') + label(92, 14, '=', 'eb-label eb-grijs') },
    // Drie raketten: koppen (rood), staartvinnen en vlammetjes.
    mi: { s: '<path class="eb-rood" d="M67 30l8 4-9 2zM68 58l8 3-9 3zM74 93l7 6-9 0z"/>' + lijn('M40 16l-4 6M40 24l-6 0M40 43l-4 6M40 51l-6-1M35 72l-4 5M35 79l-6-2', 'eb-lijn') + lijn('M30 22h-8M30 49h-8M26 76h-8', 'eb-lijn eb-accentlijn eb-zacht') },
    // De vriendelijke kop van een koe: hoorns, oogjes, de snuit met neusgaten.
    mu: { s: '<path class="eb-vlak" d="M40 22q-14-4-18-16 10 8 22 8zM70 22q14-4 18-16-10 8-22 8z"/>', v: oog(46, 38, 2) + oog(64, 38, 2) + ovaal(50, 72, 2, 3, 0, 'eb-stip') + ovaal(64, 72, 2, 3, 0, 'eb-stip') },
    // Een kruis over een oog: de ooglijn en een pupil eronder.
    me: { s: '<path class="eb-vlak" d="M6 54q48-50 96 0-48 46-96 0z"/>' + ring(54, 54, 9, 'eb-wit') + ring(54, 54, 4, 'eb-stip') },
    mo: {},
    ya: { s: golf(100, 6, 6) },
    // Een haak in plaats van een hand (rood): de mouw met manchet links.
    yu: { a: [0], s: '<rect class="eb-vlak" x="8" y="26" width="16" height="18" rx="2"/>' + lijn('M24 26v18') },
    // Iemand in een hoekige yogahouding op een matje.
    yo: { s: '<rect class="eb-vlak" x="12" y="92" width="86" height="6" rx="3"/>', v: ring(90, 14, 6, 'eb-wit') },
    // Een raptor met een coole zonnebril, en tanden.
    ra: { v: '<rect class="eb-stip" x="40" y="26" width="14" height="8" rx="3"/><rect class="eb-stip" x="58" y="25" width="14" height="8" rx="3"/>' + lijn('M54 29h4') + lijn('M70 50l-2 6M64 58l-3 5M58 64l-3 5', 'eb-lijn') },
    ri: { s: ovaal(35, 12, 3, 7) + ovaal(71, 8, 3, 7) },
    // Twee routes: route 1 en route 2.
    ru: { s: '<circle class="eb-rood" cx="26" cy="22" r="7"/><circle class="eb-rood" cx="50" cy="12" r="7"/>' + label(26, 25.5, '1', 'eb-label eb-klein eb-wit-tekst') + label(50, 15.5, '2', 'eb-label eb-klein eb-wit-tekst') },
    // Het lange, golvende rode haar van Rei: haar gezichtje bovenaan.
    re: { a: [0], s: lijn('M30 24q-8 20 0 40t0 40M26 28q-12 30 0 70', 'eb-lijn eb-accentlijn eb-zacht'), v: ring(36, 12, 7, 'eb-wit') + oog(34, 12, 1.4) + oog(40, 12, 1.4) },
    // Een weg in een vierkant die nooit ophoudt: de middenstreep en een autootje.
    ro: { s: lijn('M36 44h34v24H36z', 'eb-lijn eb-streep') + '<rect class="eb-vlak" x="44" y="88" width="20" height="8" rx="3"/>' + ring(48, 98, 2.6, 'eb-stip') + ring(60, 98, 2.6, 'eb-stip') },
    // Een vraagteken: wat (what = wa)?
    wa: { s: '<path class="eb-lijn eb-accentlijn eb-streep" d="M30 30q4-18 30-18t26 22q0 20-24 34v14"/>' + '<circle class="eb-rood" cx="62" cy="100" r="4"/>' },
    // Een hond die blaft: oortje, oog, en zijn tong vliegt eruit (rood).
    wo: { s: '<path class="eb-rood" d="M34 92q-10 4-12 12 10 2 16-6z"/>' + lijn('M90 4l8 8M96 2l6 10', 'eb-lijn eb-zacht'), v: '<path class="eb-vlak" d="M74 12l12-8-2 16z"/>' + oog(62, 34) },
    // Een man met maar één oog: het gezicht eromheen en "mmm".
    n: { s: '<circle class="eb-lijn eb-zacht eb-streep" cx="56" cy="56" r="46"/>' + lijn('M60 42q8-6 16 0', 'eb-lijn eb-zacht') },
  },
};

// Katakana die (bijna) gelijk zijn aan hun hiragana: toon die hiragana klein in de hoek.
const LIJKT_OP = { 'k:u': 'う', 'k:ka': 'か', 'k:ki': 'き', 'k:se': 'せ', 'k:he': 'へ', 'k:mo': 'も', 'k:ya': 'や', 'k:ri': 'り' };

export function heeftBeeld(it) {
  if (it.type !== 'kana' || it.extra) return false;
  return Boolean(BEELD[it.script]?.[it.romaji] || LIJKT_OP[it.id]);
}

// Bouwt de SVG; de streken komen er (na het laden van de streekdata) vanzelf in.
export function ezelBeeldEl(it, { grootte = 132 } = {}) {
  if (!heeftBeeld(it)) return null;
  const b = BEELD[it.script]?.[it.romaji] || {};
  const wrap = document.createElement('div');
  wrap.className = 'ezel-beeld';
  wrap.setAttribute('aria-hidden', 'true');
  const hoek = LIJKT_OP[it.id] ? `<text class="eb-hoek" x="104" y="104" text-anchor="end" lang="ja">${LIJKT_OP[it.id]}</text>` : '';
  // Het teken komt uit het lettertype (net als het grote teken in de les), op de plek van de streekdata.
  // Een rode streek is hetzelfde teken in rood, alleen zichtbaar onder die streek (een masker).
  const teken = (maat) => {
    const txt = (k, extra = '') => `<text class="${k}" x="${maat.x.toFixed(2)}" y="${maat.y.toFixed(2)}" font-size="${maat.grootte.toFixed(2)}"${extra}>${it.kana}</text>`;
    const rood = (b.a || []).map((i) => strekenVan(it.kana)?.[i]).filter(Boolean);
    if (!rood.length) return txt('eb-glyf');
    const id = 'eb-m' + (++maskerNr);
    return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="109" height="109">${rood.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`).join('')}</mask></defs>`
      + txt('eb-glyf') + txt('eb-glyf is-accent', ` mask="url(#${id})"`);
  };
  const zet = (maat) => { wrap.innerHTML = `<svg viewBox="0 0 109 109" width="${grootte}" height="${grootte}" focusable="false">${b.s || ''}${teken(maat)}${b.v || ''}${hoek}</svg>`; };
  glyfMaat(it.kana).then(zet);
  return wrap;
}
