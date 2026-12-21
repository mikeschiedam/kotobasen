// Kana-data voor Kotobasen.
// De ezelsbruggetjes volgen de beelden uit de Tofugu-boeken "Learn Hiragana" en "Learn Katakana", in het Nederlands.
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

// Ezelsbruggetjes uit de boeken "Learn Hiragana" en "Learn Katakana" van Tofugu, in het Nederlands.
// Waar het beeld op een Engels woord leunt, staat dat woord erbij (bv. key → ki). h: hiragana, k: katakana. Sleutel = romaji.
export const EZEL = {
  h: {
    a: 'Kijk goed: in あ zit een hoofdletter A verstopt. お lijkt erop, maar daar zit geen A in.',
    i: 'Twee palingen (Engels: eels, "iels") die rechtop naast elkaar hangen, net als de letter i.',
    u: 'Je ziet een U, met een hoedje erop. つ lijkt erop, maar heeft geen hoedje. "Oe, wat een mooi hoedje!"',
    e: 'Een exotische vogel die exotische eieren (Engels: eggs) legt. Het veertje op zijn kop en de zwierige staart maken hem bijzonder.',
    o: 'Zie je de letter o er twee keer in? Dat is het verschil met あ: お heeft twee o\'s.',
    ka: 'Een mug, en mug is ka in het Japans! Als hij je prikt, roep je: "Ka(p) ermee, rotmug!"',
    ki: 'Lijkt op een sleutel (Engels: key, "kie"). In sommige lettertypes staat het onderste stuk los: nog steeds ki.',
    ku: 'De snavel van een koekoek die uit de klok springt: "Koe-koe, koe-koe!"',
    ke: 'Wiebelend zeewier (Engels: kelp, "ke").',
    ko: 'Twee wormpjes die samenwonen (Engels: co-habit, "ko"). Of: twee korte koordjes naast elkaar op de grond.',
    sa: 'Twee handen die een kom dikke salsa roeren. Zo dik dat je er twee handen voor nodig hebt.',
    shi: 'Een herdersstaf (Engels: shepherd) om schapen (sheep, "sjie") mee bij elkaar te drijven.',
    su: 'Een schommel die over de kop gaat en het kind eraf slingert. Dat kind roept: "I\'m gonna sue!" (Ik klaag je aan!)',
    se: 'Een mond met een grote vampiertand. Iemand wil je een set (se) vampiertanden verkopen.',
    so: 'Een mond die soda opslurpt.',
    ta: 'Een vork, een taco en een partje limoen. Een taco met een vork eten? Je doet maar.',
    chi: 'De geforceerde glimlach als iemand bij de groepsfoto roept: "Zeg eens cheese!" (chi)',
    tsu: 'Eén grote golf die omslaat: een tsunami.',
    te: 'Een ouderwetse telescoop die je in je hand houdt. Hand is te in het Japans.',
    to: 'Een teen (Engels: toe) met een splinter of nageltje erin. Au!',
    na: 'Een non bidt voor een kruis (links boven) om nacho\'s. Het kruis is het herkenningsteken van な.',
    ni: 'Een naald (Engels: needle, "nie") die een draad meetrekt.',
    nu: 'Noedels: helemaal rond en buigzaam, zonder scherpe hoeken, en onderaan nog een extra lusje. Zo herken je ぬ tussen め, ね, れ en わ.',
    ne: 'Nelly de kat (kat is neko). Links scherpe hoeken, aan het eind een krul: haar staart. Zo onderscheid je ね van ぬ, れ en わ.',
    no: 'Een grote varkensneus. Of een "No smoking"-bord met de cirkel en de schuine streep.',
    ha: 'Een hoofdletter H plus een kleine a. Samen: "Ha!"',
    hi: 'Een grote neus. Denk aan het Engelse "He has a big nose" (he = hi).',
    fu: 'Iemand die als een gek (Engels: fool, "foe") staat te dansen met een hoelahoep om zijn middel.',
    he: 'Mount Saint Helens: een gedrongen berg met een platte top. Barst hij uit, dan roept iedereen "help!"',
    ho: 'Links een schoorsteen, rechts een rare kerstman zonder hoofd die "ho ho ho" roept. Hopelijk komt hij niet door jouw schoorsteen.',
    ma: 'Je moeder (mama) doet een eng toverkunstje: hoofd weg, armen dubbel. Aaah!',
    mi: 'Lijkt op 21: blackjack! Wie wint er? Me (ik)! Wie wordt er 21? Me! "Mi mi miii!"',
    mu: 'Een koe die loeit: "Moe!"',
    me: 'Een mooi opgemaakt oog. Oog is me in het Japans.',
    mo: 'Een vishaak met wormen. Wil je meer (Engels: more) vis vangen? Dan doe je er meer wormen aan.',
    ya: 'Een jacht (Engels: yacht, "ja") met een anker dat naar beneden gaat. Of de kop van een jak.',
    yu: 'Een rare vis die eruitziet als een groot oog en jou (Engels: you, "joe") aanstaart.',
    yo: 'Je ziet een Y en een O, en een jojo die op en neer gaat. Yo!',
    ra: 'Een konijn (Engels: rabbit) dat rechtop staat en naar links kijkt, met grote hangoren.',
    ri: 'Rietstengels (Engels: reeds) die in de wind wiegen. Vaak geschreven zonder verbinding in het midden.',
    ru: 'Net als ろ, maar met een lusje aan het eind: een route (ru) met een kronkel erin.',
    re: 'Iemand die op zijn knieën zit over te geven (Engels: retching). De bocht achteraan zijn zijn gebogen knieën: zo onderscheid je れ van ね, わ en ぬ.',
    ro: 'Hetzelfde als る, maar zonder lusje: gewoon een kale weg (Engels: road, "ro").',
    wa: 'Een wesp (Engels: wasp) die recht omhoog vliegt, weg van Nelly de kat (ね). Het rechte achterlijf is zijn angel.',
    wo: '"Whoa!" roept een man zonder kin: er vliegt een boemerang in zijn mond. Je spreekt を uit als "o".',
    n: 'Lijkt precies op een kleine letter n. En klinkt ook zo.',
  },
  k: {
    a: 'In ア zit een vervormde hoofdletter A. Kantel je hoofd en verbind de lijntjes.',
    i: 'Een arend (Engels: eagle, "ie") die op een tak staat, met zijn gebogen rug.',
    u: 'Lijkt sterk op hiragana う. Ken je die, dan ken je deze.',
    e: 'Het uiteinde van een stalen balk die een ingenieur (Engels: engineer) gebruikt. Of een lift (Engels: elevator) met gesloten deuren.',
    o: 'Een operazanger met zijn mond in een o: "Ohhh!"',
    ka: 'Net als hiragana か, alleen zonder het losse streepje.',
    ki: 'Lijkt op de bovenkant van hiragana き, en op een vreemde sleutel (Engels: key).',
    ku: 'Een hoge koksmuts (Engels: cook, "koe"). Wat zit eronder?',
    ke: 'Lijkt op de letter K.',
    ko: 'Twee rechte hoeken (Engels: corners, "ko").',
    sa: 'Twee vissen aan een spies: een kleine sardine en een grotere zalm (Engels: salmon). Vis is sakana in het Japans.',
    shi: 'Een vrouw (Engels: she) met een raar gezicht: haar oogjes liggen bijna plat en staan links boven elkaar. Platte streepjes = gezicht (シ), rechtop = naalden (ツ).',
    su: 'Het lege pak van Superman dat door de lucht loopt. Waar is Superman zelf gebleven?',
    se: 'Lijkt sterk op hiragana せ.',
    so: 'Eén naald met een lange draad om mee te naaien (Engels: sew). Naalden steken rechtop in de stof: zo onderscheid je ソ van ン.',
    ta: 'Een vlieger in de vorm van een taco. Vlieger is tako in het Japans.',
    chi: 'Een cheerleader die een sprong maakt. Hopelijk valt ze niet om.',
    tsu: 'Net als ソ, maar met twee naalden. Naalden staan rechtop (ツ); plattere streepjes zijn een gezicht (シ).',
    te: 'Een telefoonpaal.',
    to: 'Een totempaal.',
    na: 'Een narwal die naar het wateroppervlak zwemt.',
    ni: 'Twee naalden (Engels: needles, "nie") die plat liggen te rusten, zonder draad.',
    nu: 'Eetstokjes die noedels uit een kom tillen.',
    ne: 'Een paard dat over een horde springt en hinnikt (Engels: neigh, "nee").',
    no: 'Een heel lange neus (Engels: nose).',
    ha: 'Een puntige rijstboerenhoed (Engels: hat). Verbind de twee stukjes in gedachten.',
    hi: 'Iemand die ondeugend grijnst: "Hihi."',
    fu: 'Een driehoekig vlaggetje dat in de wind wappert. Het stokje denk je er zelf bij.',
    he: 'Precies hetzelfde als hiragana へ. Ken je de een, dan ken je beide.',
    ho: 'Een heilig (Engels: holy) kruis waar licht van afstraalt.',
    ma: 'Al die hoeken en lengtes! Dat is wiskunde (Engels: math).',
    mi: 'Drie raketten (Engels: missiles) die op je afvliegen. Pas op!',
    mu: 'De vriendelijke kop van een koe met een grote snuit. "Moe!"',
    me: 'Een X over iemands oog. Oog is me in het Japans.',
    mo: 'Lijkt sterk op hiragana も.',
    ya: 'Net als hiragana や, maar zonder één klein streepje.',
    yu: 'Een haak in plaats van een hand. Wat ben jij (Engels: you), een piraat?',
    yo: 'Iemand die een hoekige yogahouding aanneemt.',
    ra: 'Een raptor met een coole zonnebril, als een rapper.',
    ri: 'Lijkt (bijna) precies op hiragana り.',
    ru: 'Twee routes (ru) die je kunt nemen: route één en route twee.',
    re: 'Het lange, golvende rode haar van Rei.',
    ro: 'Een weg (Engels: road) die in een vierkant rondloopt en nooit ophoudt.',
    wa: 'Lijkt op een vraagteken. Een vraag begin je vaak met "what" (wat): wa.',
    wo: 'Een hond die zo hard blaft ("woef!") dat zijn tong eruit vliegt. "O!" roep je geschrokken. Je spreekt ヲ uit als "o".',
    n: 'Een man met maar één oog. Het streepje ligt plat, net als bij シ: een gezicht. "Mmm…"',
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
  if (item.extra === 'dakuten') return `De twee streepjes (dakuten) maken de klank stemhebbend: ${dakBase(item)} wordt ${item.romaji}. ${DAK_EZEL[item.row] || ''}`.trim();
  if (item.extra === 'handakuten') return `Het rondje (handakuten) maakt van de h-klank een p: ${dakBase(item)} wordt ${item.romaji}. ${DAK_EZEL.p}`;
  if (item.extra === 'yoon') return `Een normale kana op i plus een kleine ya, yu of yo. Je spreekt ze samen uit als één lettergreep: ${item.romaji}.`;
  if (item.extra === 'leen') return `Een kleine klinker na een gewone kana maakt een klank die het Japans zelf niet heeft: ${item.romaji}. Komt alleen in leenwoorden voor.`;
  return EZEL[item.script]?.[item.romaji] || '';
}
// Tofugu's ezelsbruggetjes voor de streepjes en het rondje.
const DAK_EZEL = {
  g: 'De auto (Engels: car, "ka") knalt tegen de vangrail (guard rail, "ga").',
  z: 'Je zaag (Engels: saw, "sa") geeft je een schok (zap, "za").',
  d: '"Tada!": ta wordt da.',
  b: 'Je lacht "hahaha" (ha) in de bar (ba), want je hebt te veel gedronken.',
  p: 'Je lacht zo vaak "hahaha" (ha) in de bar dat iemand je een stomp (Engels: punch, "pa") geeft.',
};
function dakBase(item) {
  // Kijk naar de rij, niet naar de romaji: ぢ (ji) en づ (zu) komen van ち en つ.
  const map = { g: 'k', z: 's', d: 't', b: 'h', p: 'h' };
  return `de ${map[item.row] || '?'}-klank`;
}
