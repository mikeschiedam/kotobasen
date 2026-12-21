// Kana-data voor Kotobasen.
// Alle ezelsbruggetjes zijn eigen, Nederlandstalige teksten.
// Opbouw: rijen (= stations op de lijn). Katakana wordt afgeleid van hiragana.

const H = (rows) => rows.map(([k, r]) => ({ k, r }));

// Basis + verkleurde (dakuten) + samengestelde (yōon) rijen, in leervolgorde.
export const HIRA_ROWS = [
  { id: 'a', naam: 'あ-rij', items: H([['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']]) },
  { id: 'k', naam: 'か-rij', items: H([['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']]) },
  { id: 's', naam: 'さ-rij', items: H([['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']]) },
  { id: 't', naam: 'た-rij', items: H([['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']]) },
  { id: 'n', naam: 'な-rij', items: H([['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']]) },
  { id: 'h', naam: 'は-rij', items: H([['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']]) },
  { id: 'm', naam: 'ま-rij', items: H([['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']]) },
  { id: 'y', naam: 'や-rij', items: H([['や','ya'],['ゆ','yu'],['よ','yo']]) },
  { id: 'r', naam: 'ら-rij', items: H([['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']]) },
  { id: 'w', naam: 'わ, を en ん', items: H([['わ','wa'],['を','wo'],['ん','n']]) },
  { id: 'g', naam: 'が-rij', extra: 'dakuten', items: H([['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go']]) },
  { id: 'z', naam: 'ざ-rij', extra: 'dakuten', items: H([['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo']]) },
  { id: 'd', naam: 'だ-rij', extra: 'dakuten', items: H([['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do']]) },
  { id: 'b', naam: 'ば-rij', extra: 'dakuten', items: H([['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo']]) },
  { id: 'p', naam: 'ぱ-rij', extra: 'handakuten', items: H([['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']]) },
  { id: 'y1', naam: 'きゃ, しゃ, ちゃ', extra: 'yoon', items: H([['きゃ','kya'],['きゅ','kyu'],['きょ','kyo'],['しゃ','sha'],['しゅ','shu'],['しょ','sho'],['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho']]) },
  { id: 'y2', naam: 'にゃ, ひゃ, みゃ, りゃ', extra: 'yoon', items: H([['にゃ','nya'],['にゅ','nyu'],['にょ','nyo'],['ひゃ','hya'],['ひゅ','hyu'],['ひょ','hyo'],['みゃ','mya'],['みゅ','myu'],['みょ','myo'],['りゃ','rya'],['りゅ','ryu'],['りょ','ryo']]) },
  { id: 'y3', naam: 'ぎゃ, じゃ, びゃ, ぴゃ', extra: 'yoon', items: H([['ぎゃ','gya'],['ぎゅ','gyu'],['ぎょ','gyo'],['じゃ','ja'],['じゅ','ju'],['じょ','jo'],['びゃ','bya'],['びゅ','byu'],['びょ','byo'],['ぴゃ','pya'],['ぴゅ','pyu'],['ぴょ','pyo']]) },
];

// Extra katakana-klanken die alleen in leenwoorden voorkomen.
export const KATA_EXTRA_ROW = {
  id: 'x', naam: 'Leenwoordklanken', extra: 'leen',
  items: [['ティ','ti'],['ディ','di'],['ファ','fa'],['フィ','fi'],['フェ','fe'],['フォ','fo'],['ウィ','wi'],['ウェ','we'],['シェ','she'],['ジェ','je'],['チェ','che'],['ヴ','vu']].map(([k, r]) => ({ k, r })),
};

export function toKatakana(s) {
  return s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}
export function toHiragana(s) {
  return s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

// Uitspraak in Nederlandse termen (alleen waar het afwijkt van wat je verwacht).
export const UITSPRAAK = {
  a: 'Als de a in "bad", maar iets langer en open.',
  i: 'Als de ie in "fiets", kort.',
  u: 'Als "oe" in "boek", maar met ontspannen, bijna platte lippen.',
  e: 'Als de e in "bed".',
  o: 'Als de o in "pot", iets ronder.',
  shi: 'Klinkt als "sjie".', chi: 'Klinkt als "tsjie".', tsu: 'Klinkt als "tsoe", met een korte ts.',
  fu: 'Een zachte "foe": je blaast tussen je lippen, je tanden raken je lip niet.',
  ya: 'De y klinkt als de Nederlandse j: "ja".', yu: 'Klinkt als "joe".', yo: 'Klinkt als "jo".',
  ra: 'De r zit tussen r, l en d in: één tikje van je tong achter je tanden.',
  ri: 'Eén tikje van je tong: tussen "ri" en "li".', ru: 'Tussen "roe" en "loe".', re: 'Tussen "re" en "le".', ro: 'Tussen "ro" en "lo".',
  wo: 'Wordt uitgesproken als "o". Je ziet を bijna alleen als partikel.',
  n: 'Een neusklank: voor een b, p of m klinkt hij als m, aan het eind soms als "ng".',
  ji: 'Klinkt als "dzjie" (zoals de j in "jeans").', ja: 'Klinkt als "dzja".', ju: 'Klinkt als "dzjoe".', jo: 'Klinkt als "dzjo".',
  zu: 'Klinkt als "dzoe".', sha: 'Klinkt als "sja".', shu: 'Klinkt als "sjoe".', sho: 'Klinkt als "sjo".',
  cha: 'Klinkt als "tsja".', chu: 'Klinkt als "tsjoe".', cho: 'Klinkt als "tsjo".',
  ha: 'Als je は als partikel ziet ("watashi wa"), spreek je hem uit als "wa".',
  he: 'Als partikel (richting) spreek je へ uit als "e".',
  ga: 'Een harde g, zoals in het Engelse "go", niet de Nederlandse keelklank.',
  gi: 'Harde g, zoals in "give".', gu: 'Harde g: "goe".', ge: 'Harde g: "ge" als in "get".', go: 'Harde g, zoals in "go".',
};

// Eigen ezelsbruggetjes. h: hiragana, k: katakana. Sleutel = romaji.
export const EZEL = {
  h: {
    a: 'Een appeltak in de vorm van een kruis, met daaronder een grote kronkel: de appel valt eraf. "Aah!"',
    i: 'Twee ijspegels die naast elkaar aan de dakgoot hangen. Brrr, ijskoud: "i".',
    u: 'Een oor met een klein haarspeldje erboven. Als je hard in dat oor roept: "Oe!"',
    e: 'Een eend met een kuifje die over golfjes dobbert. Haar staart zwiept rechts naar buiten.',
    o: 'Een ober met een dienblad (het kruis) die net een glas ziet wegvliegen (het streepje rechtsboven). "O jee!"',
    ka: 'Een kapotte kar: de bak met rechts een losgeschoten spaak.',
    ki: 'Een sleutel met twee baarden. Met de juiste sleutel kies je welke deur opengaat: "ki".',
    ku: 'De open snavel van een koekoek: <. "Koe-koe!"',
    ke: 'Een keu die tegen de rand van de biljarttafel leunt (de streep links).',
    ko: 'Twee koekjes op een schaal, eentje boven de ander.',
    sa: 'Een satéprikker met een flinke slinger saus eronder.',
    shi: 'Een sjaal die recht naar beneden hangt en onderaan omkrult: "sji".',
    su: 'Een lange soepstengel met een lusje erin: "su(ep)".',
    se: 'Een seinpaal langs het spoor: een lange arm met een lampje dat naar beneden hangt.',
    so: 'Een sokje dat zigzaggend aan de waslijn wappert.',
    ta: 'Een tafel (het kruis) met een kleine taart ernaast.',
    chi: 'Een vogeltje dat op het cijfer 5 (in spiegelbeeld) zit en "tsjiep" zegt.',
    tsu: 'Eén grote golf die omslaat. Pas op, een tsunami!',
    te: 'Een tentstok met onderaan een haak om hem in de grond te zetten.',
    to: 'Een teen met een splinter erin. "Au, mijn to(e)!"',
    na: 'Een naaister: een kruis van spelden, een stokje en een klosje garen met een lus.',
    ni: 'Een paal met twee nietjes ernaast, alsof iemand er een briefje op niet.',
    nu: 'Noedels om een vork gedraaid, met een extra krulletje aan het eind.',
    ne: 'Een nerveuze kat met een opgekrulde staart. Kat is neko in het Japans.',
    no: 'Een verbodsbord: een cirkel met een schuine streep. "No!"',
    ha: 'Een hark (de streep links) naast een poppetje met een strik. "Ha!"',
    hi: 'Een brede grijns. "Hihi!"',
    fu: 'Een gezicht dat een kaarsje uitblaast. "Foe!"',
    he: 'Een kleine heuvel. Makkelijk: ^ is "he".',
    ho: 'Net als は, maar met een extra streep bovenop: een hoed. "Ho!"',
    ma: 'Een scheepsmast met twee zeilen en onderaan een lus touw.',
    mi: 'Een mier met een lange kronkelende achterkant en een pootje rechts.',
    mu: 'Een koe die met een lus om haar nek staat te loeien. "Moe!"',
    me: 'Een oog met een traan. Oog is "me" in het Japans. Geen krulletje onderaan, dat heeft ぬ wel.',
    mo: 'Een vishaak met twee wormen eraan. Nog meer wormen? "Mo(re)!"',
    ya: 'Een jak met grote hoorns die knikt. "Ja!"',
    yu: 'Een vis die zwaait met zijn staart. "Joe-hoe!"',
    yo: 'Een jojo aan een touwtje, met de vinger erboven.',
    ra: 'Een raket: een klein vlammetje bovenaan en een bolle romp.',
    ri: 'Twee rietstengels naast elkaar, de rechter langer.',
    ru: 'Een route met aan het eind een lusje: je bent op je bestemming. ろ heeft dat lusje niet.',
    re: 'Een renner die met één been naar achter uitschopt.',
    ro: 'Een weg zonder lusje aan het eind: doodlopend. Rood licht, "ro".',
    wa: 'Een waterval die over een rotsblok stroomt. Kijk naar de bolle kant rechts.',
    wo: 'Iemand die achterover valt en roept "wo-oh!". Je spreekt hem uit als "o".',
    n: 'Een sierlijke handgeschreven n met een lange aanloop.',
  },
  k: {
    a: 'Een aap die aan een tak hangt: de tak bovenaan, de staart zwiept naar links.',
    i: 'Een ijshockeystick die schuin tegen een paal leunt.',
    u: 'Net als う, maar dan met een dak erop: een hutje. "Oe, wat gezellig."',
    e: 'Een eettafel van opzij: blad, poot en vloer.',
    o: 'Lijkt op お zonder de lus: alleen het kruis met een schuin been. "O!"',
    ka: 'Bijna gelijk aan か, alleen zonder de losse spaak.',
    ki: 'Net als き, maar strakker en zonder de onderste boog: een sleutel uit een sleutelkastje.',
    ku: 'Een kuif die schuin naar beneden valt.',
    ke: 'Een K die op z\'n kant gevallen is: "Ke!"',
    ko: 'Een koffer van opzij, met de opening naar links.',
    sa: 'Een satéprikker met twee stokjes erdoorheen, net als さ maar hoekiger.',
    shi: 'Een glimlachend gezicht: twee ogen links en een mond die omhoog krult. Bij シ staan de streepjes naast elkaar, bij ツ boven.',
    su: 'Een supporter die met gespreide benen staat te juichen.',
    se: 'Net als せ, maar strakker: een seinpaal met één arm.',
    so: 'Een sokje met een naad: twee streepjes die van boven naar beneden lopen. ン loopt juist van onder naar boven.',
    ta: 'Een tas met een flap en een streep over de voorkant.',
    chi: 'Een cheerleader die haar armen wijd spreidt: "tsjie!"',
    tsu: 'Een tsunami van bovenaf: de twee druppels staan boven de golf. Bij シ staan ze links.',
    te: 'Een telegraafpaal met twee dwarsbalken.',
    to: 'Een totempaal met één tak naar rechts.',
    na: 'Een naald met een draad erdoor: een eenvoudig kruis.',
    ni: 'Twee strepen. 二 is ook het kanji voor twee, en twee is "ni".',
    nu: 'Twee eetstokjes die kruisen in een kom noedels.',
    ne: 'Een nestkastje op een paal.',
    no: 'Eén schuine streep. Meer is er niet. "No more."',
    ha: 'Twee streepjes die uit elkaar lopen, als een lachende mond: "Ha!"',
    hi: 'Een hielspoor: een paal met een voet die naar rechts wijst.',
    fu: 'Een half opengeklapte futon.',
    he: 'Precies dezelfde heuvel als へ.',
    ho: 'Een kruis met twee pootjes: de hoed van ほ, maar dan in blokletters.',
    ma: 'Een vlaggetje aan een mast dat naar beneden wijst.',
    mi: 'Drie streepjes. Drie is "mittsu" in het Japans.',
    mu: 'De neus van een koe met één neusgat: "Moe!"',
    me: 'Een kruisje: X markeert de plek waar je oog (me) naartoe gaat.',
    mo: 'Net als も, zonder de haak eronder.',
    ya: 'Net als や, maar hoekiger: de jak buigt zijn kop.',
    yu: 'Een U die op zijn zij is gevallen: "you".',
    yo: 'Een E die achterstevoren staat: "Yo!"',
    ra: 'Een raam met een luifel erboven.',
    ri: 'Net als り: twee rietstengels.',
    ru: 'Twee roeispanen, de rechter met een haakje.',
    re: 'Een slingertje dat omhoog schiet, als een "L" van leren.',
    ro: 'Een vierkant rotsblok: ロ. (Het kanji 口, mond, is iets groter.)',
    wa: 'Een wasbak van opzij met een kraan bovenaan.',
    wo: 'Een woeste hond met een lange staart. Zie je bijna nooit.',
    n: 'Een slapend oog dat een streep naar boven trekt. ソ loopt juist omlaag.',
  },
};

// Kana die vaak verward worden. Worden gebruikt als afleiders en voor contrastoefeningen.
export const VERWARRING = [
  ['あ','お'],['あ','め'],['い','り'],['う','つ'],['う','ら'],['き','さ'],['さ','ち'],['ぬ','め'],['ね','れ'],['ね','わ'],['れ','わ'],
  ['る','ろ'],['は','ほ'],['ほ','ま'],['け','は'],['こ','に'],['た','な'],['そ','て'],['ゆ','よ'],['し','つ'],['ん','そ'],
  ['シ','ツ'],['ソ','ン'],['シ','ン'],['ツ','ソ'],['ク','タ'],['ク','ケ'],['ウ','ワ'],['ウ','フ'],['ス','ヌ'],['チ','テ'],
  ['ア','マ'],['コ','ユ'],['ノ','メ'],['ナ','メ'],['ヲ','ラ'],['セ','ヤ'],['ロ','コ'],['ハ','ル'],['エ','ユ'],['キ','チ'],
];

// Oefenwoorden per rij, zodat je na elke rij meteen echte woorden leest.
export const LEESWOORDEN = {
  h: {
    a: [['あい','liefde'],['いえ','huis'],['うえ','boven'],['あお','blauw']],
    k: [['かお','gezicht'],['いけ','vijver'],['あき','herfst'],['きく','luisteren']],
    s: [['すし','sushi'],['あさ','ochtend'],['かさ','paraplu'],['せかい','wereld']],
    t: [['たこ','octopus'],['ちち','(mijn) vader'],['つき','maan'],['て','hand']],
    n: [['なつ','zomer'],['ねこ','kat'],['いぬ','hond'],['なに','wat']],
    h: [['はな','bloem'],['ひと','persoon'],['ふね','schip'],['ほし','ster']],
    m: [['うみ','zee'],['むし','insect'],['め','oog'],['もも','perzik']],
    y: [['やま','berg'],['ゆき','sneeuw'],['よる','nacht']],
    r: [['そら','lucht'],['くるま','auto'],['いろ','kleur'],['はれ','zonnig']],
    w: [['わたし','ik'],['ほん','boek'],['みかん','mandarijn']],
    g: [['かぎ','sleutel'],['えいご','Engels'],['ひげ','baard']],
    z: [['かぜ','wind'],['みず','water'],['かぞく','familie']],
    d: [['からだ','lichaam'],['まど','raam'],['そで','mouw']],
    b: [['かばん','tas'],['えび','garnaal'],['ことば','woord']],
    p: [['てんぷら','tempura'],['えんぴつ','potlood'],['さんぽ','wandeling']],
    y1: [['きょう','vandaag'],['しゃしん','foto'],['おちゃ','thee']],
    y2: [['ひゃく','honderd'],['りょうり','gerecht'],['にゅうがく','toelating (school)']],
    y3: [['じゅぎょう','les'],['びょういん','ziekenhuis'],['ぎゅうにゅう','melk']],
  },
  k: {
    a: [['アイ','oog (eye)'],['エア','lucht (air)']],
    k: [['ケーキ','taart'],['ココア','cacao']],
    s: [['スキー','ski'],['アイス','ijs']],
    t: [['テキスト','tekst'],['スーツ','pak']],
    n: [['テニス','tennis'],['カヌー','kano']],
    h: [['ホテル','hotel'],['コーヒー','koffie']],
    m: [['メモ','memo'],['ゲーム','game']],
    y: [['タイヤ','band (auto)'],['ユーモア','humor']],
    r: [['ラジオ','radio'],['カメラ','camera']],
    w: [['ワイン','wijn'],['パン','brood']],
    g: [['ガス','gas'],['ギター','gitaar']],
    z: [['ゼロ','nul'],['チーズ','kaas']],
    d: [['ドア','deur'],['データ','data']],
    b: [['バス','bus'],['ビール','bier']],
    p: [['パン','brood'],['ペン','pen']],
    y1: [['キャンプ','kamperen'],['シャツ','shirt']],
    y2: [['ニュース','nieuws'],['メニュー','menu']],
    y3: [['ジュース','sap'],['ジャム','jam']],
    x: [['パーティー','feest'],['ソファ','bank (meubel)'],['フォーク','vork']],
  },
};

// Bouw alle kana-items op (met id, schrift, rij, buren).
function build() {
  const all = [];
  const rows = [];
  for (const script of ['h', 'k']) {
    const src = script === 'h' ? HIRA_ROWS : [...HIRA_ROWS, KATA_EXTRA_ROW];
    src.forEach((row, ri) => {
      const isExtraRow = row === KATA_EXTRA_ROW;
      const items = row.items.map((it, i) => {
        const k = script === 'k' && !isExtraRow ? toKatakana(it.k) : it.k;
        return {
          id: `${script}:${it.r}${row.id === 'd' && (it.r === 'ji' || it.r === 'zu') ? '2' : ''}`,
          type: 'kana', script, kana: k, romaji: it.r, row: row.id, rowName: script === 'k' ? toKatakana(row.naam) : row.naam,
          idx: i, extra: row.extra || null,
        };
      });
      items.forEach((it, i) => {
        it.prev = items[i - 1]?.kana || null;
        it.next = items[i + 1]?.kana || null;
      });
      rows.push({ id: `${script}:${row.id}`, script, rowId: row.id, naam: script === 'k' ? toKatakana(row.naam) : row.naam, extra: row.extra || null, order: ri, items });
      all.push(...items);
    });
  }
  return { all, rows };
}

const built = build();
export const KANA = built.all;
export const KANA_ROWS = built.rows;
export const KANA_BY_ID = Object.fromEntries(KANA.map((k) => [k.id, k]));
// Snelle opzoektabel van teken naar item-id (voor woord-voorwaarden).
export const KANA_CHAR_TO_ID = (() => {
  const m = {};
  for (const k of KANA) if (k.kana.length === 1 && !m[k.kana]) m[k.kana] = k.id;
  return m;
})();

export function ezelFor(item) {
  if (item.extra === 'dakuten') return `De twee streepjes (dakuten) maken de klank stemhebbend: ${dakBase(item)} wordt ${item.romaji}. Leer de basisvorm, dan ken je deze ook.`;
  if (item.extra === 'handakuten') return `Het rondje (handakuten) maakt van de h-klank een p: ${dakBase(item)} wordt ${item.romaji}.`;
  if (item.extra === 'yoon') return `Een normale kana op i plus een kleine ya, yu of yo. Je spreekt ze samen uit als één lettergreep: ${item.romaji}.`;
  if (item.extra === 'leen') return `Een kleine klinker na een gewone kana maakt een klank die het Japans zelf niet heeft: ${item.romaji}. Komt alleen in leenwoorden voor.`;
  return EZEL[item.script]?.[item.romaji] || '';
}
function dakBase(item) {
  const map = { g: 'k', z: 's', j: 's', d: 't', b: 'h', p: 'h' };
  const c = item.romaji[0];
  return `de ${map[c] || '?'}-klank`;
}
