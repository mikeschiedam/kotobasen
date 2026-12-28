// De Kanji-lijn: 104 kanji, de basis van JLPT N5.
// Er bestaat sinds 2010 geen officiële lijst; dit is de gangbare verzameling waar leerboeken en proefexamens op uitkomen.
// Per kanji: betekenis, een ezelsbrug, en woorden waarin je hem tegenkomt. De lezing leer je in het woord, niet los.
// Volgorde binnen een rij: [kanji, betekenis, on-lezing, kun-lezing, ezelsbrug, [[woord, lezing, betekenis], …]]

const S = [
  { id: 'j1', naam: 'Een tot en met tien', kanji: [
    ['一','één','イチ','ひと','Eén streep. Meer is het niet.',[['一つ','ひとつ','één (ding)'],['一人','ひとり','één persoon'],['一月','いちがつ','januari']]],
    ['二','twee','ニ','ふた','Twee strepen boven elkaar.',[['二つ','ふたつ','twee (dingen)'],['二人','ふたり','twee personen'],['二月','にがつ','februari']]],
    ['三','drie','サン','みっ','Drie strepen boven elkaar.',[['三つ','みっつ','drie (dingen)'],['三月','さんがつ','maart'],['三日','みっか','de derde']]],
    ['四','vier','シ','よん','Een raam met vier hoeken en twee gordijnen.',[['四つ','よっつ','vier (dingen)'],['四月','しがつ','april'],['四時','よじ','vier uur']]],
    ['五','vijf','ゴ','いつ','Met drie strepen en twee schuine palen: samen vijf lijnen, al schrijf je er vier.',[['五つ','いつつ','vijf (dingen)'],['五月','ごがつ','mei'],['五分','ごふん','vijf minuten']]],
    ['六','zes','ロク','むっ','Een hoed op twee benen.',[['六つ','むっつ','zes (dingen)'],['六月','ろくがつ','juni'],['六時','ろくじ','zes uur']]],
    ['七','zeven','シチ','なな','Een 7 die op zijn kop ligt, met een streepje erdoor.',[['七つ','ななつ','zeven (dingen)'],['七月','しちがつ','juli'],['七時','しちじ','zeven uur']]],
    ['八','acht','ハチ','やっ','Twee lijnen die uit elkaar gaan, zoals je acht in tweeën deelt.',[['八つ','やっつ','acht (dingen)'],['八月','はちがつ','augustus'],['八百','はっぴゃく','achthonderd']]],
    ['九','negen','キュウ、ク','ここの','Bijna een tien (十), maar hij buigt af: net niet.',[['九つ','ここのつ','negen (dingen)'],['九月','くがつ','september'],['九時','くじ','negen uur']]],
    ['十','tien','ジュウ','とお','Een plusteken: alle vingers bij elkaar opgeteld.',[['十月','じゅうがつ','oktober'],['十分','じゅっぷん','tien minuten'],['二十日','はつか','de twintigste']]],
  ]},
  { id: 'j2', naam: 'De dagen van de week', kanji: [
    ['日','dag, zon','ニチ','ひ、か','De zon door een raam, met de horizon in het midden.',[['日本','にほん','Japan'],['毎日','まいにち','elke dag'],['日曜日','にちようび','zondag']]],
    ['月','maand, maan','ゲツ、ガツ','つき','Een maansikkel met twee wolkjes ervoor.',[['月','つき','maan'],['月曜日','げつようび','maandag'],['今月','こんげつ','deze maand']]],
    ['火','vuur','カ','ひ','Een kampvuur met twee vonken.',[['火','ひ','vuur'],['火曜日','かようび','dinsdag']]],
    ['水','water','スイ','みず','Een stroom in het midden met spetters aan beide kanten.',[['水','みず','water'],['水曜日','すいようび','woensdag']]],
    ['木','boom, hout','モク','き','Een stam, een tak en hangende takken.',[['木','き','boom'],['木曜日','もくようび','donderdag']]],
    ['金','goud, geld','キン','かね','Een dak met daaronder een schat met twee klompjes goud.',[['お金','おかね','geld'],['金曜日','きんようび','vrijdag']]],
    ['土','aarde, grond','ド','つち','Een plantje (十) dat uit de grond (一) komt.',[['土曜日','どようび','zaterdag']]],
    ['週','week','シュウ','','Links de weg waarlangs je loopt: de rondgang die elke zeven dagen terugkomt.',[['今週','こんしゅう','deze week'],['週末','しゅうまつ','weekend'],['毎週','まいしゅう','elke week']]],
    ['毎','elk','マイ','','Lijkt op moeder (母) met een hoed op: moeder is er elke dag.',[['毎日','まいにち','elke dag'],['毎朝','まいあさ','elke ochtend'],['毎年','まいとし','elk jaar']]],
    ['午','middag (12 uur)','ゴ','','Als een koe (牛) zonder hoorntje: om twaalf uur gaat de kop eraf.',[['午前','ごぜん','voormiddag'],['午後','ごご','namiddag']]],
  ]},
  { id: 'j3', naam: 'Mensen', kanji: [
    ['人','mens','ジン、ニン','ひと','Twee benen die lopen.',[['人','ひと','mens'],['外国人','がいこくじん','buitenlander'],['三人','さんにん','drie personen']]],
    ['男','man','ダン','おとこ','Rijstveld (田) boven kracht (力): wie op het veld zwoegde.',[['男','おとこ','man'],['男の子','おとこのこ','jongen']]],
    ['女','vrouw','ジョ','おんな','Iemand die met gekruiste benen zit.',[['女','おんな','vrouw'],['女の子','おんなのこ','meisje'],['彼女','かのじょ','zij; vriendin']]],
    ['子','kind','シ','こ','Een baby in een doek: hoofdje, armpjes, één lijf.',[['子供','こども','kind'],['男の子','おとこのこ','jongen']]],
    ['父','vader','フ','ちち','Twee wenkbrauwen boven een kruis: vader kijkt streng.',[['父','ちち','(mijn) vader'],['お父さん','おとうさん','vader']]],
    ['母','moeder','ボ','はは','Twee borsten met melk, een beetje scheef getekend.',[['母','はは','(mijn) moeder'],['お母さん','おかあさん','moeder']]],
    ['友','vriend','ユウ','とも','Twee handen die elkaar vasthouden.',[['友達','ともだち','vriend, vriendin']]],
    ['私','ik','シ','わたし','Links het graan, rechts een arm eromheen: dit is van mij.',[['私','わたし','ik']]],
    ['先','eerst, vooraan','セン','さき','Iemand op twee benen die net iets vooruit is.',[['先生','せんせい','leraar'],['先週','せんしゅう','vorige week'],['先月','せんげつ','vorige maand']]],
    ['生','leven, geboren worden','セイ','う','Een plant die uit de aarde (土) omhoog schiet.',[['学生','がくせい','student'],['先生','せんせい','leraar'],['生まれる','うまれる','geboren worden']]],
  ]},
  { id: 'j4', naam: 'Boven, onder, links, rechts', kanji: [
    ['上','boven','ジョウ','うえ','Iets steekt boven de grond uit.',[['上','うえ','boven'],['上手','じょうず','goed in iets']]],
    ['下','onder','カ、ゲ','した','Iets hangt onder de lijn.',[['下','した','onder'],['地下鉄','ちかてつ','metro'],['下手','へた','slecht in iets']]],
    ['中','midden, in','チュウ','なか','Een pijl precies door het midden van een doos.',[['中','なか','in, binnen'],['中国','ちゅうごく','China']]],
    ['外','buiten','ガイ','そと','Links de avond (夕), rechts een tak: \'s avonds buiten.',[['外','そと','buiten'],['外国','がいこく','buitenland']]],
    ['前','voor','ゼン','まえ','Twee hoorntjes die naar voren wijzen.',[['前','まえ','voor'],['午前','ごぜん','voormiddag'],['名前','なまえ','naam']]],
    ['後','achter, na','ゴ','うし、あと','Links voetstappen: je loopt achteraan.',[['後ろ','うしろ','achter'],['午後','ごご','namiddag'],['後で','あとで','straks']]],
    ['左','links','サ','ひだり','De hand met een liniaal (工): die leg je met links neer.',[['左','ひだり','links'],['左手','ひだりて','linkerhand']]],
    ['右','rechts','ウ','みぎ','De hand met een mond (口): je eet met rechts.',[['右','みぎ','rechts'],['右手','みぎて','rechterhand']]],
    ['間','tussenruimte','カン','あいだ','Zon (日) die door een poort (門) schijnt: er is ruimte tussen.',[['時間','じかん','tijd'],['間','あいだ','tussen']]],
  ]},
  { id: 'j5', naam: 'Tijd en geld', kanji: [
    ['今','nu','コン','いま','Een dak waaronder je even stilstaat: nu.',[['今','いま','nu'],['今日','きょう','vandaag'],['今週','こんしゅう','deze week']]],
    ['年','jaar','ネン','とし','Een korenaar die elk jaar terugkomt.',[['今年','ことし','dit jaar'],['来年','らいねん','volgend jaar'],['三年','さんねん','drie jaar']]],
    ['時','uur, tijd','ジ','とき','Zon (日) naast een tempel (寺): de tempelklok slaat het uur.',[['時間','じかん','tijd'],['時計','とけい','klok'],['何時','なんじ','hoe laat']]],
    ['分','minuut, deel; begrijpen','フン、ブン','わ','Acht (八) boven een mes (刀): in stukken snijden, zoals een uur in minuten.',[['五分','ごふん','vijf minuten'],['分かる','わかる','begrijpen'],['自分','じぶん','zelf']]],
    ['半','half','ハン','','Een lijn die iets precies in tweeën snijdt.',[['半分','はんぶん','de helft'],['三時半','さんじはん','half vier']]],
    ['何','wat','','なに、なん','Een mens die met een vraagteken-mond (口) kijkt: wat?',[['何','なに','wat'],['何時','なんじ','hoe laat'],['何か','なにか','iets']]],
    ['百','honderd','ヒャク','','Een één (一) boven wit (白): honderd is zo goed als een wit vel vol.',[['百','ひゃく','honderd'],['三百','さんびゃく','driehonderd'],['六百','ろっぴゃく','zeshonderd']]],
    ['千','duizend','セン','','Een tien (十) met een dakje: hij is gegroeid.',[['千','せん','duizend'],['三千','さんぜん','drieduizend'],['八千','はっせん','achtduizend']]],
    ['万','tienduizend','マン','','Eén (一) met een grote zwaai eronder.',[['一万','いちまん','tienduizend'],['百万','ひゃくまん','een miljoen']]],
    ['円','yen, cirkel','エン','','Het loket van een bank, met tralies.',[['円','えん','yen'],['百円','ひゃくえん','honderd yen']]],
  ]},
  { id: 'j6', naam: 'Groot en klein', kanji: [
    ['大','groot','ダイ、タイ','おお','Een mens met armen en benen wijd: zó groot.',[['大きい','おおきい','groot'],['大学','だいがく','universiteit'],['大人','おとな','volwassene']]],
    ['小','klein','ショウ','ちい','Iemand die zijn armen tegen zich aan trekt: klein.',[['小さい','ちいさい','klein'],['小学校','しょうがっこう','basisschool']]],
    ['高','hoog, duur','コウ','たか','Een hoge toren met verdiepingen.',[['高い','たかい','hoog, duur'],['高校','こうこう','middelbare school']]],
    ['安','goedkoop; rustig','アン','やす','Een vrouw (女) onder een dak: rust in huis.',[['安い','やすい','goedkoop']]],
    ['新','nieuw','シン','あたら','Rechts een bijl, links een boom: vers gehakt hout is nieuw.',[['新しい','あたらしい','nieuw'],['新聞','しんぶん','krant']]],
    ['古','oud','コ','ふる','Een grafsteen met een kruis: van lang geleden.',[['古い','ふるい','oud']]],
    ['長','lang; hoofd','チョウ','なが','Lange haren die naar achteren wapperen.',[['長い','ながい','lang'],['社長','しゃちょう','directeur']]],
    ['多','veel','タ','おお','Twee avonden (夕) op elkaar: dat zijn er veel.',[['多い','おおい','veel']]],
    ['少','weinig','ショウ','すく、すこ','Klein (小) met nog een stukje eraf.',[['少ない','すくない','weinig'],['少し','すこし','een beetje']]],
    ['白','wit','ハク','しろ','De zon (日) met een straaltje: wit licht.',[['白い','しろい','wit'],['白','しろ','wit (kleur)']]],
  ]},
  { id: 'j7', naam: 'Wat je doet', kanji: [
    ['行','gaan','コウ','い','Een kruispunt van bovenaf gezien.',[['行く','いく','gaan'],['旅行','りょこう','reis'],['銀行','ぎんこう','bank']]],
    ['来','komen','ライ','く、き','Een boom (木) met rijstkorrels: de oogst komt eraan.',[['来る','くる','komen'],['来週','らいしゅう','volgende week'],['来年','らいねん','volgend jaar']]],
    ['見','zien','ケン','み','Een oog (目) op benen.',[['見る','みる','kijken'],['見せる','みせる','laten zien'],['花見','はなみ','bloesem kijken']]],
    ['聞','horen, vragen','ブン','き','Een oor (耳) tussen de poort (門): je luistert aan de deur.',[['聞く','きく','luisteren, vragen'],['新聞','しんぶん','krant']]],
    ['食','eten','ショク','た','Een dak boven een schaal met eten.',[['食べる','たべる','eten'],['食べ物','たべもの','eten'],['食堂','しょくどう','kantine']]],
    ['飲','drinken','イン','の','Links eten (食), rechts iemand met zijn mond open.',[['飲む','のむ','drinken'],['飲み物','のみもの','drankje']]],
    ['読','lezen','ドク','よ','Links woorden (言), rechts verkopen (売): je leest wat de verkoper schrijft.',[['読む','よむ','lezen']]],
    ['書','schrijven','ショ','か','Een hand met een penseel boven papier.',[['書く','かく','schrijven'],['図書館','としょかん','bibliotheek'],['辞書','じしょ','woordenboek']]],
    ['話','praten','ワ','はな','Woorden (言) en een tong (舌).',[['話す','はなす','praten'],['電話','でんわ','telefoon'],['話','はなし','verhaal']]],
    ['買','kopen','バイ','か','Een net (boven) vol schelpen (貝), het geld van vroeger.',[['買う','かう','kopen'],['買い物','かいもの','boodschappen']]],
  ]},
  { id: 'j8', naam: 'Buiten', kanji: [
    ['山','berg','サン','やま','Drie bergtoppen naast elkaar.',[['山','やま','berg'],['富士山','ふじさん','de Fuji']]],
    ['川','rivier','','かわ','Drie stroompjes naast elkaar.',[['川','かわ','rivier']]],
    ['天','hemel','テン','','Groot (大) met nog een streep erboven: de hemel.',[['天気','てんき','weer']]],
    ['気','geest, sfeer','キ','','Damp die boven een pan opstijgt.',[['天気','てんき','weer'],['元気','げんき','gezond, energiek'],['電気','でんき','elektriciteit']]],
    ['雨','regen','ウ','あめ','Druppels onder een wolk, achter het raam.',[['雨','あめ','regen']]],
    ['空','lucht, leeg','クウ','そら','Een gat (穴) met gereedschap (工) erin: boven je is het leeg.',[['空','そら','lucht'],['空港','くうこう','vliegveld']]],
    ['花','bloem','カ','はな','Gras (艹) dat verandert (化) in een bloem.',[['花','はな','bloem'],['花見','はなみ','bloesem kijken'],['花屋','はなや','bloemenwinkel']]],
    ['魚','vis','ギョ','さかな','Kop, geschubd lijf en een staart van vier stippen.',[['魚','さかな','vis']]],
    ['電','elektriciteit','デン','','Regen (雨) met een bliksem die naar beneden krult.',[['電車','でんしゃ','trein'],['電話','でんわ','telefoon'],['電気','でんき','elektriciteit']]],
    ['車','auto, wagen','シャ','くるま','Een kar van bovenaf: as, wielen en bak.',[['車','くるま','auto'],['電車','でんしゃ','trein'],['自転車','じてんしゃ','fiets']]],
  ]},
  { id: 'j9', naam: 'School en werk', kanji: [
    ['学','leren','ガク','まな','Een kind (子) onder een dak met drie ideeën.',[['学生','がくせい','student'],['学校','がっこう','school'],['大学','だいがく','universiteit']]],
    ['校','school','コウ','','Een boom (木) naast iemand met gekruiste benen onder een hoed: les op het schoolplein.',[['学校','がっこう','school'],['高校','こうこう','middelbare school']]],
    ['本','boek; oorsprong','ホン','','Een boom (木) met een streep bij de wortel: daar begint het.',[['本','ほん','boek'],['日本','にほん','Japan'],['本当','ほんとう','echt waar']]],
    ['名','naam','メイ','な','Avond (夕) en mond (口): in het donker roep je je naam.',[['名前','なまえ','naam'],['有名','ゆうめい','beroemd']]],
    ['語','taal','ゴ','','Woorden (言) die vijf (五) monden (口) spreken.',[['日本語','にほんご','Japans'],['英語','えいご','Engels'],['外国語','がいこくご','vreemde taal']]],
    ['言','zeggen','ゲン','い','Een mond (口) waar woorden uit opstijgen.',[['言う','いう','zeggen'],['言葉','ことば','woord']]],
    ['会','ontmoeten','カイ','あ','Mensen die onder één dak bij elkaar komen.',[['会う','あう','ontmoeten'],['会社','かいしゃ','bedrijf'],['会議','かいぎ','vergadering']]],
    ['社','bedrijf','シャ','','Links een altaar, rechts de grond (土): eerst een heiligdom, nu een kantoor.',[['会社','かいしゃ','bedrijf'],['会社員','かいしゃいん','kantoormedewerker']]],
    ['休','rusten','キュウ','やす','Een mens die tegen een boom (木) leunt.',[['休む','やすむ','rusten'],['休み','やすみ','vakantie, pauze'],['夏休み','なつやすみ','zomervakantie']]],
    ['立','staan','リツ','た','Iemand die met twee voeten op de grond staat.',[['立つ','たつ','staan'],['立派','りっぱ','indrukwekkend']]],
  ]},
  { id: 'j10', naam: 'Lichaam, in en uit', kanji: [
    ['口','mond','コウ','くち、ぐち','Een open mond.',[['口','くち','mond'],['入口','いりぐち','ingang'],['出口','でぐち','uitgang']]],
    ['目','oog','モク','め','Een oog dat op zijn kant is gezet.',[['目','め','oog']]],
    ['耳','oor','ジ','みみ','Een oorschelp met de randjes erin.',[['耳','みみ','oor']]],
    ['手','hand','シュ','て','Een handpalm met vingers naar beide kanten.',[['手','て','hand'],['手紙','てがみ','brief'],['切手','きって','postzegel']]],
    ['足','voet, been','ソク','あし','Een knie (口) met een voet eronder.',[['足','あし','voet, been']]],
    ['出','naar buiten gaan','シュツ','で、だ','Twee bergen op elkaar: iets komt eruit omhoog.',[['出る','でる','naar buiten gaan'],['出口','でぐち','uitgang'],['出す','だす','eruit halen']]],
    ['入','naar binnen gaan','ニュウ','はい、い','Lijkt op mens (人), maar hij buigt voorover om binnen te gaan.',[['入る','はいる','naar binnen gaan'],['入口','いりぐち','ingang'],['入れる','いれる','erin doen']]],
  ]},
  { id: 'j11', naam: 'De weg op', kanji: [
    ['東','oost','トウ','ひがし','De zon (日) die achter een boom (木) opkomt: het oosten.',[['東','ひがし','oost'],['東京','とうきょう','Tokio']]],
    ['西','west','セイ','にし','Een vogel op zijn nest: de zon gaat onder.',[['西','にし','west'],['西口','にしぐち','westuitgang']]],
    ['南','zuid','ナン','みなみ','Een kas met een plant erin: warm, zoals het zuiden.',[['南','みなみ','zuid'],['南口','みなみぐち','zuiduitgang']]],
    ['北','noord','ホク','きた','Twee mensen met de ruggen tegen elkaar vanwege de kou.',[['北','きた','noord'],['北海道','ほっかいどう','Hokkaido']]],
    ['国','land','コク','くに','Een schat (玉) binnen vier grenzen.',[['国','くに','land'],['外国','がいこく','buitenland'],['中国','ちゅうごく','China']]],
    ['駅','station','エキ','','Links een paard (馬): bij het station wisselde je vroeger van paard.',[['駅','えき','station'],['駅前','えきまえ','voor het station']]],
    ['道','weg','ドウ','みち','Een hoofd (首) dat onderweg is.',[['道','みち','weg']]],
    ['店','winkel','テン','みせ','Onder een afdak staat iets uitgestald.',[['店','みせ','winkel'],['店員','てんいん','winkelbediende'],['喫茶店','きっさてん','koffiehuis']]],
  ]},
];

export const KANJI_STATIONS = [];
export const KANJI = [];
export const KANJI_BY_ID = {};
for (const s of S) {
  const items = [];
  for (const [k, nl, on, kun, ezel, woorden] of s.kanji) {
    const item = {
      id: `j:${k}`, type: 'kanji', jp: k, nl, on, kun, ezel,
      woorden: woorden.map(([jp, kana, w]) => ({ jp, kana, nl: w })),
      station: s.id, stationName: s.naam, rank: KANJI.length,
    };
    // De lezing waar de rest van de app naar kijkt (audio, hints) is die van het eerste woord.
    item.kana = item.woorden[0].kana;
    items.push(item);
    KANJI.push(item);
    KANJI_BY_ID[item.id] = item;
  }
  KANJI_STATIONS.push({ id: s.id, naam: s.naam, items });
}
