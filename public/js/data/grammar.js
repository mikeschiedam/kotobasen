// Grammatica-basis: korte lessen in de volgorde van een gewone beginnerscursus.
// Notatie Japans: kanji gevolgd door de lezing tussen blokhaken, bv. 学生[がくせい].
// Oefeningen:
//   kies: kies het juiste stukje voor het gat (＿)
//   zin:  zet de blokjes in de goede volgorde (de volgorde hier is de juiste)
//   bet:  kies de juiste vertaling

export const GRAMMAR = [
  {
    id: 'g1', titel: 'A は B です', kort: 'A is B', minWoorden: 15,
    uitleg: [
      'De eenvoudigste Japanse zin zegt dat iets iets is: <b>A は B です</b>.',
      'は (uitgesproken als "wa") geeft het onderwerp aan: "wat betreft A". です komt aan het eind en maakt de zin beleefd en af. Het werkwoord staat in het Japans altijd achteraan.',
      'Je hoeft "ik" vaak niet te zeggen als het duidelijk is. 学生[がくせい]です。 betekent ook gewoon "(Ik) ben student."',
    ],
    voorbeelden: [
      ['私[わたし]は学生[がくせい]です。', 'Ik ben student.'],
      ['これは本[ほん]です。', 'Dit is een boek.'],
      ['田中[たなか]さんは先生[せんせい]です。', 'Meneer/mevrouw Tanaka is leraar.'],
    ],
    oefeningen: [
      { t: 'kies', q: '私[わたし]＿学生[がくせい]です。', opties: ['は', 'を', 'に', 'で'], a: 0, nl: 'Ik ben student.' },
      { t: 'kies', q: 'これは本[ほん]＿。', opties: ['です', 'ます', 'は', 'か'], a: 0, nl: 'Dit is een boek.' },
      { t: 'zin', nl: 'Dit is water.', blokjes: ['これ', 'は', '水[みず]', 'です'] },
      { t: 'zin', nl: 'Ik ben leraar.', blokjes: ['私[わたし]', 'は', '先生[せんせい]', 'です'] },
      { t: 'bet', jp: 'それは傘[かさ]です。', opties: ['Dat is een paraplu.', 'Dit is een paraplu.', 'Waar is de paraplu?', 'Dat is geen paraplu.'], a: 0 },
    ],
  },
  {
    id: 'g2', titel: 'Vragen met か', kort: 'Een vraag maken', minWoorden: 20,
    uitleg: [
      'Een vraag maak je door <b>か</b> aan het eind van de zin te zetten. De woordvolgorde blijft hetzelfde. In geschreven Japans staat er vaak gewoon een 。 achter, geen vraagteken.',
      'Vraagwoorden zoals 何[なん] (wat), どこ (waar) en 誰[だれ] (wie) staan op de plek waar het antwoord zou komen.',
    ],
    voorbeelden: [
      ['これは何[なん]ですか。', 'Wat is dit?'],
      ['トイレはどこですか。', 'Waar is het toilet?'],
      ['学生[がくせい]ですか。', 'Ben je student?'],
    ],
    oefeningen: [
      { t: 'kies', q: 'これは何[なん]です＿。', opties: ['か', 'は', 'の', 'も'], a: 0, nl: 'Wat is dit?' },
      { t: 'kies', q: '駅[えき]は＿ですか。', opties: ['どこ', 'だれ', 'いつ', 'これ'], a: 0, nl: 'Waar is het station?' },
      { t: 'zin', nl: 'Wie is dat?', blokjes: ['あれ', 'は', '誰[だれ]', 'です', 'か'] },
      { t: 'bet', jp: 'それは何[なん]ですか。', opties: ['Wat is dat?', 'Waar is dat?', 'Wie is dat?', 'Is dat van jou?'], a: 0 },
    ],
  },
  {
    id: 'g3', titel: 'Het partikel の', kort: 'Van, bezit en verbinding', minWoorden: 30,
    uitleg: [
      '<b>の</b> verbindt twee zelfstandige naamwoorden. A の B betekent "de B van A" of "A\'s B".',
      'Het werkt ook voor meer dan bezit: 日本[にほん]の車[くるま] is "een Japanse auto", 英語[えいご]の先生[せんせい] is "een leraar Engels". Het belangrijkste woord staat achteraan.',
    ],
    voorbeelden: [
      ['私[わたし]の本[ほん]です。', 'Het is mijn boek.'],
      ['日本[にほん]の車[くるま]', 'een Japanse auto'],
      ['友達[ともだち]の名前[なまえ]は何[なん]ですか。', 'Hoe heet je vriend?'],
    ],
    oefeningen: [
      { t: 'kies', q: '私[わたし]＿鞄[かばん]です。', opties: ['の', 'は', 'を', 'か'], a: 0, nl: 'Het is mijn tas.' },
      { t: 'zin', nl: 'Dit is het boek van de leraar.', blokjes: ['これ', 'は', '先生[せんせい]', 'の', '本[ほん]', 'です'] },
      { t: 'bet', jp: '日本語[にほんご]の先生[せんせい]', opties: ['een leraar Japans', 'een Japanse leraar die Engels geeft', 'de taal van de leraar', 'een Japans boek'], a: 0 },
      { t: 'kies', q: '母[はは]＿名前[なまえ]', opties: ['の', 'に', 'で', 'も'], a: 0, nl: 'de naam van (mijn) moeder' },
    ],
  },
  {
    id: 'g4', titel: 'Ook: も', kort: 'も vervangt は', minWoorden: 35,
    uitleg: [
      '<b>も</b> betekent "ook". Het komt in de plaats van は (of が of を), niet erbij.',
      '私[わたし]は学生[がくせい]です → 私[わたし]も学生[がくせい]です: "Ik ben ook student."',
    ],
    voorbeelden: [
      ['私[わたし]も学生[がくせい]です。', 'Ik ben ook student.'],
      ['これも美味[おい]しいです。', 'Dit is ook lekker.'],
    ],
    oefeningen: [
      { t: 'kies', q: '私[わたし]＿日本[にほん]が好[す]きです。', opties: ['も', 'の', 'を', 'で'], a: 0, nl: 'Ik houd ook van Japan.' },
      { t: 'zin', nl: 'Dat is ook een boek.', blokjes: ['それ', 'も', '本[ほん]', 'です'] },
      { t: 'bet', jp: '彼[かれ]も先生[せんせい]です。', opties: ['Hij is ook leraar.', 'Hij is geen leraar.', 'Hij is mijn leraar.', 'Is hij leraar?'], a: 0 },
    ],
  },
  {
    id: 'g5', titel: 'Niet: じゃないです', kort: 'です ontkennen', minWoorden: 40,
    uitleg: [
      'Om "is niet" te zeggen vervang je です door <b>じゃないです</b>. Netter en in geschreven taal: <b>ではありません</b>.',
      'Je hoort ook vaak alleen じゃない, dat is de informele vorm tussen vrienden.',
    ],
    voorbeelden: [
      ['私[わたし]は先生[せんせい]じゃないです。', 'Ik ben geen leraar.'],
      ['これは水[みず]ではありません。', 'Dit is geen water.'],
    ],
    oefeningen: [
      { t: 'kies', q: 'これは肉[にく]＿。', opties: ['じゃないです', 'ないですか', 'じゃです', 'ありますです'], a: 0, nl: 'Dit is geen vlees.' },
      { t: 'zin', nl: 'Dat is niet mijn paraplu.', blokjes: ['それ', 'は', '私[わたし]', 'の', '傘[かさ]', 'じゃないです'] },
      { t: 'bet', jp: '彼女[かのじょ]は学生[がくせい]ではありません。', opties: ['Zij is geen student.', 'Zij is ook student.', 'Is zij student?', 'Zij was student.'], a: 0 },
    ],
  },
  {
    id: 'g6', titel: 'い-bijvoeglijke naamwoorden', kort: 'Groot, lekker, moeilijk', minWoorden: 55,
    uitleg: [
      'Bijvoeglijke naamwoorden op <b>い</b> kun je direct voor een zelfstandig naamwoord zetten: 大[おお]きい犬[いぬ], een grote hond.',
      'Aan het eind van de zin zet je です erachter: 高[たか]いです (het is duur). Ontkennen doe je door い te vervangen door <b>くない</b>: 高[たか]くないです.',
      'Uitzondering: いい (goed) wordt よくない (niet goed).',
    ],
    voorbeelden: [
      ['この本[ほん]は難[むずか]しいです。', 'Dit boek is moeilijk.'],
      ['今日[きょう]は寒[さむ]くないです。', 'Het is vandaag niet koud.'],
      ['大[おお]きい犬[いぬ]がいます。', 'Er is een grote hond.'],
    ],
    oefeningen: [
      { t: 'kies', q: 'このパンは美味[おい]＿です。', opties: ['しい', 'しな', 'しくて', 'しだ'], a: 0, nl: 'Dit brood is lekker.' },
      { t: 'kies', q: '今日[きょう]は暑[あつ]＿です。', opties: ['くない', 'いじゃない', 'くないい', 'じゃない'], a: 0, nl: 'Het is vandaag niet heet.' },
      { t: 'kies', q: 'それは＿ないです。', opties: ['よく', 'いく', 'いい', 'よい'], a: 0, nl: 'Dat is niet goed.' },
      { t: 'zin', nl: 'Japans is leuk.', blokjes: ['日本語[にほんご]', 'は', '楽[たの]しい', 'です'] },
    ],
  },
  {
    id: 'g7', titel: 'な-bijvoeglijke naamwoorden', kort: 'Stil, mooi, handig', minWoorden: 70,
    uitleg: [
      'Een tweede groep bijvoeglijke naamwoorden werkt meer als een zelfstandig naamwoord. Voor een zelfstandig naamwoord krijgen ze <b>な</b>: 静[しず]かな町[まち], een stille stad.',
      'Aan het eind van de zin: 静[しず]かです. Ontkennen gaat net als bij です: 静[しず]かじゃないです.',
      'Let op: 綺麗[きれい] en 嫌[きら]い eindigen op い, maar het zijn な-woorden.',
    ],
    voorbeelden: [
      ['ここは静[しず]かな公園[こうえん]です。', 'Dit is een rustig park.'],
      ['この部屋[へや]は綺麗[きれい]じゃないです。', 'Deze kamer is niet schoon.'],
    ],
    oefeningen: [
      { t: 'kies', q: '有名[ゆうめい]＿人[ひと]です。', opties: ['な', 'い', 'の', 'を'], a: 0, nl: 'Het is een beroemd persoon.' },
      { t: 'kies', q: 'この町[まち]は静[しず]か＿。', opties: ['じゃないです', 'くないです', 'ないです', 'いないです'], a: 0, nl: 'Deze stad is niet rustig.' },
      { t: 'zin', nl: 'Ik houd van katten.', blokjes: ['私[わたし]', 'は', '猫[ねこ]', 'が', '好[す]き', 'です'] },
      { t: 'bet', jp: '便利[べんり]なスマホですね。', opties: ['Wat een handige smartphone!', 'Is de smartphone handig?', 'De smartphone is niet handig.', 'Ik heb een smartphone.'], a: 0 },
    ],
  },
  {
    id: 'g8', titel: 'Werkwoorden: ます en を', kort: 'Iets doen', minWoorden: 85,
    uitleg: [
      'In beleefde zinnen eindigen werkwoorden op <b>ます</b>. 食[た]べる wordt 食[た]べます, 飲[の]む wordt 飲[の]みます, 行[い]く wordt 行[い]きます.',
      'Het lijdend voorwerp (wát je eet, leest, drinkt) krijgt <b>を</b>, uitgesproken als "o".',
      'Hoe je van de woordenboekvorm naar ます gaat, leer je vanzelf door veel voorbeelden te horen. Je hoeft geen tabel uit je hoofd te leren.',
    ],
    voorbeelden: [
      ['パンを食[た]べます。', 'Ik eet brood.'],
      ['毎朝[まいあさ]コーヒーを飲[の]みます。', 'Ik drink elke ochtend koffie.'],
      ['本[ほん]を読[よ]みます。', 'Ik lees een boek.'],
    ],
    oefeningen: [
      { t: 'kies', q: '水[みず]＿飲[の]みます。', opties: ['を', 'が', 'に', 'の'], a: 0, nl: 'Ik drink water.' },
      { t: 'kies', q: '映画[えいが]を見[み]＿。', opties: ['ます', 'るます', 'です', 'みます'], a: 0, nl: 'Ik kijk een film.' },
      { t: 'zin', nl: 'Ik lees elke dag een boek.', blokjes: ['毎日[まいにち]', '本[ほん]', 'を', '読[よ]みます'] },
      { t: 'bet', jp: '音楽[おんがく]を聞[き]きます。', opties: ['Ik luister naar muziek.', 'Ik maak muziek.', 'Ik vraag naar de muziek.', 'Er is muziek.'], a: 0 },
    ],
  },
  {
    id: 'g9', titel: 'Richting en tijdstip: に en へ', kort: 'Naar, om, op', minWoorden: 100,
    uitleg: [
      '<b>に</b> geeft een bestemming aan (naar) en een precies tijdstip (om, op). 学校[がっこう]に行[い]きます: ik ga naar school. 七時[しちじ]に起[お]きます: ik sta om zeven uur op.',
      '<b>へ</b> (uitgesproken als "e") betekent ook "naar", met de nadruk op de richting. Voor bestemmingen zijn に en へ meestal allebei goed.',
      'Woorden als 今日[きょう], 明日[あした] en 毎日[まいにち] krijgen géén に.',
    ],
    voorbeelden: [
      ['明日[あした]日本[にほん]に行[い]きます。', 'Morgen ga ik naar Japan.'],
      ['家[いえ]へ帰[かえ]ります。', 'Ik ga naar huis.'],
      ['日曜日[にちようび]に友達[ともだち]に会[あ]います。', 'Zondag zie ik een vriend.'],
    ],
    oefeningen: [
      { t: 'kies', q: '駅[えき]＿行[い]きます。', opties: ['に', 'を', 'で', 'の'], a: 0, nl: 'Ik ga naar het station.' },
      { t: 'kies', q: '今日[きょう]＿学校[がっこう]に行[い]きます。', opties: ['(niets)', 'に', 'を', 'の'], a: 0, nl: 'Vandaag ga ik naar school.' },
      { t: 'zin', nl: 'Ik ga zondag naar het park.', blokjes: ['日曜日[にちようび]', 'に', '公園[こうえん]', 'に', '行[い]きます'] },
    ],
  },
  {
    id: 'g10', titel: 'Plaats en middel: で', kort: 'In, op, met', minWoorden: 115,
    uitleg: [
      '<b>で</b> zegt waar iets gebeurt: 駅[えき]で待[ま]ちます, ik wacht bij het station.',
      'で zegt ook waarmee je iets doet: 電車[でんしゃ]で行[い]きます, ik ga met de trein. 日本語[にほんご]で話[はな]します, ik praat in het Japans.',
      'Verschil met に: bij に gaat het om waar iets naartoe gaat of is, bij で om waar een handeling plaatsvindt.',
    ],
    voorbeelden: [
      ['図書館[としょかん]で勉強[べんきょう]します。', 'Ik studeer in de bibliotheek.'],
      ['自転車[じてんしゃ]で会社[かいしゃ]に行[い]きます。', 'Ik ga met de fiets naar het werk.'],
    ],
    oefeningen: [
      { t: 'kies', q: 'レストラン＿晩[ばん]ご飯[はん]を食[た]べます。', opties: ['で', 'に', 'を', 'が'], a: 0, nl: 'Ik eet avondeten in een restaurant.' },
      { t: 'kies', q: '電車[でんしゃ]＿帰[かえ]ります。', opties: ['で', 'を', 'は', 'の'], a: 0, nl: 'Ik ga met de trein naar huis.' },
      { t: 'zin', nl: 'Ik praat in het Japans.', blokjes: ['日本語[にほんご]', 'で', '話[はな]します'] },
      { t: 'bet', jp: '家[いえ]で映画[えいが]を見[み]ます。', opties: ['Ik kijk thuis een film.', 'Ik ga naar huis om een film te kijken.', 'Ik zie mijn huis in een film.', 'Is er thuis een film?'], a: 0 },
    ],
  },
  {
    id: 'g11', titel: 'Er is: あります en います', kort: 'Bestaan en が', minWoorden: 130,
    uitleg: [
      '"Er is" zeg je met <b>あります</b> voor dingen en planten, en met <b>います</b> voor mensen en dieren.',
      'Het ding dat er is krijgt meestal <b>が</b>. De plek krijgt に: 公園[こうえん]に犬[いぬ]がいます, er is een hond in het park.',
    ],
    voorbeelden: [
      ['机[つくえ]の上[うえ]に本[ほん]があります。', 'Er ligt een boek op het bureau.'],
      ['猫[ねこ]がいます。', 'Er is een kat.'],
      ['お金[かね]がありません。', 'Ik heb geen geld.'],
    ],
    oefeningen: [
      { t: 'kies', q: '公園[こうえん]に子供[こども]が＿。', opties: ['います', 'あります', 'です', 'します'], a: 0, nl: 'Er zijn kinderen in het park.' },
      { t: 'kies', q: '部屋[へや]にテレビが＿。', opties: ['あります', 'います', 'です', 'なります'], a: 0, nl: 'Er staat een tv in de kamer.' },
      { t: 'kies', q: '駅[えき]の前[まえ]＿銀行[ぎんこう]があります。', opties: ['に', 'で', 'を', 'の'], a: 0, nl: 'Er is een bank voor het station.' },
      { t: 'zin', nl: 'Er is een vogel in de boom.', blokjes: ['木[き]', 'に', '鳥[とり]', 'が', 'います'] },
    ],
  },
  {
    id: 'g12', titel: 'Verleden tijd en ontkenning', kort: 'ました, ません, ませんでした', minWoorden: 150,
    uitleg: [
      'De ます-vorm heeft vier varianten die je heel vaak hoort:',
      '<b>ます</b>: doe(n) / ga(an) doen. <b>ません</b>: doe(n) niet. <b>ました</b>: deed / heb gedaan. <b>ませんでした</b>: deed niet.',
      'Bij です: でした (was) en じゃなかったです (was niet).',
      'Een い-bijvoeglijk naamwoord krijgt in de verleden tijd <b>かった</b>: 寒[さむ]い wordt 寒[さむ]かったです (het was koud). Niet: 寒[さむ]いでした.',
    ],
    voorbeelden: [
      ['昨日[きのう]映画[えいが]を見[み]ました。', 'Gisteren heb ik een film gekeken.'],
      ['お酒[さけ]を飲[の]みません。', 'Ik drink geen alcohol.'],
      ['宿題[しゅくだい]をしませんでした。', 'Ik heb mijn huiswerk niet gedaan.'],
    ],
    oefeningen: [
      { t: 'kies', q: '昨日[きのう]、友達[ともだち]に会[あ]い＿。', opties: ['ました', 'ます', 'ません', 'でした'], a: 0, nl: 'Gisteren heb ik een vriend gezien.' },
      { t: 'kies', q: '肉[にく]を食[た]べ＿。', opties: ['ません', 'ないです', 'じゃないです', 'ませんか'], a: 0, nl: 'Ik eet geen vlees.' },
      { t: 'kies', q: '昨日[きのう]は寒[さむ]＿です。', opties: ['かった', 'いでした', 'くない', 'いだった'], a: 0, nl: 'Gisteren was het koud.' },
      { t: 'kies', q: '昨日[きのう]は日曜日[にちようび]＿。', opties: ['でした', 'ました', 'かったです', 'ません'], a: 0, nl: 'Gisteren was het zondag.' },
      { t: 'bet', jp: '朝[あさ]ご飯[はん]を食[た]べませんでした。', opties: ['Ik heb niet ontbeten.', 'Ik ontbijt niet.', 'Ik heb ontbeten.', 'Ga je ontbijten?'], a: 0 },
    ],
  },
  {
    id: 'g13', titel: 'Willen: たい', kort: 'Iets willen doen', minWoorden: 170,
    uitleg: [
      'Iets willen doen zeg je door ます te vervangen door <b>たいです</b>. 行[い]きます wordt 行[い]きたいです: ik wil gaan.',
      'たい werkt daarna als een い-bijvoeglijk naamwoord: 行[い]きたくないです is "ik wil niet gaan".',
      'Gebruik dit voor jezelf. Over anderen zeg je het in het Japans anders.',
    ],
    voorbeelden: [
      ['日本[にほん]に行[い]きたいです。', 'Ik wil naar Japan.'],
      ['何[なに]が食[た]べたいですか。', 'Wat wil je eten?'],
      ['今日[きょう]は勉強[べんきょう]したくないです。', 'Ik wil vandaag niet studeren.'],
    ],
    oefeningen: [
      { t: 'kies', q: '水[みず]が飲[の]み＿です。', opties: ['たい', 'ます', 'たく', 'たいな'], a: 0, nl: 'Ik wil water drinken.' },
      { t: 'kies', q: '寝[ね]＿ないです。', opties: ['たく', 'たい', 'ます', 'て'], a: 0, nl: 'Ik wil niet slapen.' },
      { t: 'zin', nl: 'Ik wil een film kijken.', blokjes: ['映画[えいが]', 'が', '見[み]たい', 'です'] },
    ],
  },
  {
    id: 'g14', titel: 'Vragen om iets: てください', kort: 'De て-vorm', minWoorden: 190,
    uitleg: [
      'Iemand vriendelijk vragen iets te doen gaat met de <b>て-vorm + ください</b>. 待[ま]つ wordt 待[ま]って: 待[ま]ってください, wacht alstublieft.',
      'Een paar patronen: 食[た]べる → 食[た]べて, 書[か]く → 書[か]いて, 読[よ]む → 読[よ]んで, 話[はな]す → 話[はな]して, する → して, 来[く]る → 来[き]て, 行[い]く → 行[い]って.',
      'Je hoeft ze nu niet allemaal te kennen. Je gaat de て-vorm overal horen, en dan vallen de patronen vanzelf op hun plek.',
    ],
    voorbeelden: [
      ['ちょっと待[ま]ってください。', 'Wacht even, alstublieft.'],
      ['ここに名前[なまえ]を書[か]いてください。', 'Schrijf hier uw naam, alstublieft.'],
      ['ゆっくり話[はな]してください。', 'Wilt u langzaam praten?'],
    ],
    oefeningen: [
      { t: 'kies', q: 'ドアを開[あ]け＿ください。', opties: ['て', 'た', 'ます', 'に'], a: 0, nl: 'Doe de deur open, alstublieft.' },
      { t: 'kies', q: 'この本[ほん]を読[よ]＿ください。', opties: ['んで', 'いて', 'みて', 'って'], a: 0, nl: 'Lees dit boek, alstublieft.' },
      { t: 'zin', nl: 'Kom hier, alstublieft.', blokjes: ['ここ', 'に', '来[き]て', 'ください'] },
      { t: 'bet', jp: 'もう一度[いちど]言[い]ってください。', opties: ['Zeg het alstublieft nog een keer.', 'Ik heb het al gezegd.', 'Wat zei je?', 'Zeg het niet nog eens.'], a: 0 },
    ],
  },
];

export const GRAMMAR_BY_ID = Object.fromEntries(GRAMMAR.map((g) => [g.id, g]));
