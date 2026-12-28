// Grammatica tot en met JLPT N5: korte lessen in de volgorde van een gewone beginnerscursus.
// De volgorde in deze lijst is de volgorde op de lijn. De id's (g1, g2, …) staan in ieders voortgang: nooit wijzigen of hergebruiken.
// Notatie Japans: kanji gevolgd door de lezing tussen blokhaken, bv. 学生[がくせい].
// Oefeningen:
//   kies: kies het juiste stukje voor het gat (＿)
//   zin:  zet de blokjes in de goede volgorde (de volgorde hier is de juiste)
//         ook: andere volgordes die ook goed zijn, als rijtjes van blokjes-nummers
//   bet:  kies de juiste vertaling
//   vorm: maak de gevraagde vorm en typ hem in kana (q = het woord, vraag = welke vorm, a = het antwoord)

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
    id: 'g15', titel: 'これ, この, ここ', kort: 'Dingen en plekken aanwijzen', minWoorden: 25,
    uitleg: [
      'Aanwijswoorden komen in vaste groepjes. <b>こ</b> is dicht bij mij, <b>そ</b> is dicht bij jou, <b>あ</b> is ver van ons allebei, <b>ど</b> maakt er een vraag van.',
      'Los ding: これ, それ, あれ, どれ. Voor een zelfstandig naamwoord: <b>この</b>本[ほん], <b>その</b>本[ほん], <b>あの</b>本[ほん], <b>どの</b>本[ほん]. Plek: ここ, そこ, あそこ, どこ.',
      'これ staat dus alleen, この heeft altijd een woord achter zich. これ本[ほん] bestaat niet.',
    ],
    voorbeelden: [
      ['この傘[かさ]は私[わたし]のです。', 'Deze paraplu is van mij.'],
      ['あの人[ひと]は誰[だれ]ですか。', 'Wie is die persoon daar?'],
      ['トイレはあそこです。', 'Het toilet is daarginds.'],
    ],
    oefeningen: [
      { t: 'kies', q: '＿本[ほん]は高[たか]いです。', opties: ['この', 'これ', 'ここ', 'こちら'], a: 0, nl: 'Dit boek is duur.' },
      { t: 'kies', q: '＿は私[わたし]の鞄[かばん]です。', opties: ['それ', 'その', 'そこ', 'どの'], a: 0, nl: 'Dat (bij jou) is mijn tas.' },
      { t: 'kies', q: '駅[えき]は＿です。', opties: ['あそこ', 'あの', 'あれ', 'どの'], a: 0, nl: 'Het station is daarginds.' },
      { t: 'zin', nl: 'Van wie is deze paraplu?', blokjes: ['この', '傘[かさ]', 'は', '誰[だれ]', 'の', 'です', 'か'] },
      { t: 'bet', jp: 'その靴[くつ]はいくらですか。', opties: ['Hoeveel kosten die schoenen?', 'Van wie zijn die schoenen?', 'Hoeveel kosten deze schoenen?', 'Waar zijn de schoenen?'], a: 0 },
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
    id: 'g16', titel: 'ね en よ', kort: 'Toch? en hoor!', minWoorden: 78,
    uitleg: [
      'Kleine woordjes aan het eind van een zin laten horen hoe je het bedoelt.',
      '<b>ね</b> zoekt instemming: "toch?", "hè". いい天気[てんき]ですね: lekker weer, hè.',
      '<b>よ</b> vertelt de ander iets nieuws: "hoor". 美味[おい]しいですよ: het is lekker, hoor.',
    ],
    voorbeelden: [
      ['今日[きょう]は暑[あつ]いですね。', 'Warm vandaag, hè.'],
      ['この店[みせ]は安[やす]いですよ。', 'Deze winkel is goedkoop, hoor.'],
      ['そうですね。', 'Ja, dat klopt.'],
    ],
    oefeningen: [
      { t: 'kies', q: 'いい天気[てんき]です＿。', opties: ['ね', 'か', 'の', 'を'], a: 0, nl: 'Lekker weer, hè. (je zoekt instemming)' },
      { t: 'kies', q: '電車[でんしゃ]はもうありません＿。', opties: ['よ', 'の', 'を', 'は'], a: 0, nl: 'Er gaat geen trein meer, hoor. (nieuws voor de ander)' },
      { t: 'zin', nl: 'Deze hond is schattig, hè.', blokjes: ['この', '犬[いぬ]', 'は', '可愛[かわい]い', 'です', 'ね'] },
      { t: 'bet', jp: 'これは美味[おい]しいですよ。', opties: ['Dit is lekker, hoor.', 'Is dit lekker?', 'Dit is niet lekker.', 'Wat is hier lekker?'], a: 0 },
    ],
  },
  {
    id: 'g8', titel: 'Werkwoorden: ます en を', kort: 'Iets doen', minWoorden: 85,
    uitleg: [
      'In beleefde zinnen eindigen werkwoorden op <b>ます</b>. 食[た]べる wordt 食[た]べます, 飲[の]む wordt 飲[の]みます, 行[い]く wordt 行[い]きます.',
      'Het lijdend voorwerp (wát je eet, leest, drinkt) krijgt <b>を</b>, uitgesproken als "o".',
      'Hoe je van de woordenboekvorm naar ます gaat, leer je in de volgende les. Kijk nu alleen naar de zin: wat, を, en dan het werkwoord.',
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
    id: 'g17', titel: 'Van woordenboek naar ます', kort: 'De drie groepen werkwoorden', minWoorden: 92,
    uitleg: [
      'Er zijn drie groepen, en daarmee kun je van elk werkwoord de ます-vorm maken.',
      '<b>Groep 1 (u)</b>: de laatste klank schuift van u naar i. 飲[の]む → 飲[の]みます, 書[か]く → 書[か]きます, 話[はな]す → 話[はな]します, 買[か]う → 買[か]います, 待[ま]つ → 待[ま]ちます.',
      '<b>Groep 2 (ru)</b>: る gaat eraf. 食[た]べる → 食[た]べます, 見[み]る → 見[み]ます. Dit zijn woorden op -iru en -eru.',
      '<b>Groep 3</b>, maar twee: する → します en 来[く]る → 来[き]ます. Let op: 帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る en 切[き]る lijken groep 2, maar zijn groep 1: 帰[かえ]ります.',
    ],
    voorbeelden: [
      ['友達[ともだち]と話[はな]します。', 'Ik praat met een vriend.'],
      ['六時[ろくじ]に帰[かえ]ります。', 'Ik ga om zes uur naar huis.'],
      ['明日[あした]来[き]ます。', 'Hij komt morgen.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '飲[の]む', vraag: 'ます-vorm', a: 'のみます', nl: 'drinken' },
      { t: 'vorm', q: '食[た]べる', vraag: 'ます-vorm', a: 'たべます', nl: 'eten' },
      { t: 'vorm', q: '帰[かえ]る', vraag: 'ます-vorm', a: 'かえります', nl: 'naar huis gaan' },
      { t: 'vorm', q: '来[く]る', vraag: 'ます-vorm', a: 'きます', nl: 'komen' },
      { t: 'vorm', q: '待[ま]つ', vraag: 'ます-vorm', a: 'まちます', nl: 'wachten' },
      { t: 'vorm', q: '買[か]う', vraag: 'ます-vorm', a: 'かいます', nl: 'kopen' },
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
    id: 'g18', titel: 'Hoe laat: 時, 分, から, まで', kort: 'De klok, van en tot', minWoorden: 107,
    uitleg: [
      'Uren krijgen <b>時[じ]</b>, minuten <b>分[ふん]</b>. 三時[さんじ] is drie uur, 三時半[さんじはん] is half vier (drie uur en een half).',
      'Drie uren wijken af: 四時[よじ] (niet よんじ), 七時[しちじ] en 九時[くじ]. Bij minuten wisselt ふん met ぷん: 五分[ごふん], 十分[じゅっぷん].',
      '<b>から</b> is "vanaf" en <b>まで</b> is "tot en met". Ze werken voor tijd én plaats: 九時[くじ]から五時[ごじ]まで, 家[いえ]から駅[えき]まで.',
    ],
    voorbeelden: [
      ['今[いま]何時[なんじ]ですか。', 'Hoe laat is het nu?'],
      ['仕事[しごと]は九時[くじ]から五時[ごじ]までです。', 'Mijn werk is van negen tot vijf.'],
      ['家[いえ]から駅[えき]まで歩[ある]きます。', 'Ik loop van huis naar het station.'],
    ],
    oefeningen: [
      { t: 'kies', q: '学校[がっこう]は八時[はちじ]＿です。', opties: ['から', 'まで', 'を', 'が'], a: 0, nl: 'School begint om acht uur (vanaf acht uur).' },
      { t: 'kies', q: '月曜日[げつようび]から金曜日[きんようび]＿働[はたら]きます。', opties: ['まで', 'から', 'に', 'で'], a: 0, nl: 'Ik werk van maandag tot en met vrijdag.' },
      { t: 'vorm', q: '四時', vraag: 'Hoe lees je dit?', a: 'よじ', nl: 'vier uur' },
      { t: 'vorm', q: '九時半', vraag: 'Hoe lees je dit?', a: 'くじはん', nl: 'half tien' },
      { t: 'zin', nl: 'De bank is open van negen tot drie.', blokjes: ['銀行[ぎんこう]', 'は', '九時[くじ]', 'から', '三時[さんじ]', 'まで', 'です'] },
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
    id: 'g19', titel: 'と en や', kort: 'En, en onder andere, samen met', minWoorden: 122,
    uitleg: [
      '<b>と</b> verbindt zelfstandige naamwoorden als de lijst compleet is: パンと卵[たまご], brood en ei (en verder niets).',
      '<b>や</b> gebruik je als het voorbeelden zijn: パンや卵[たまご], brood, ei en zo. Er kan など achter: パンや卵[たまご]など.',
      'と betekent ook "samen met": 友達[ともだち]と行[い]きます. Met <b>一緒[いっしょ]に</b> erbij wordt dat nadrukkelijker.',
      'Let op: と verbindt geen zinnen of werkwoorden. Dat doe je met de て-vorm of met そして.',
    ],
    voorbeelden: [
      ['水[みず]とコーヒーをください。', 'Water en koffie, alstublieft.'],
      ['スーパーで肉[にく]や野菜[やさい]を買[か]いました。', 'Ik heb in de supermarkt onder andere vlees en groente gekocht.'],
      ['母[はは]と一緒[いっしょ]に行[い]きます。', 'Ik ga samen met mijn moeder.'],
    ],
    oefeningen: [
      { t: 'kies', q: '友達[ともだち]＿映画[えいが]を見[み]ます。', opties: ['と', 'を', 'や', 'の'], a: 0, nl: 'Ik kijk een film met een vriend.' },
      { t: 'kies', q: '机[つくえ]の上[うえ]に本[ほん]＿ペンなどがあります。', opties: ['や', 'を', 'が', 'に'], a: 0, nl: 'Op het bureau liggen onder andere een boek en een pen.' },
      { t: 'zin', nl: 'Ik heb een hond en een kat gezien.', blokjes: ['犬[いぬ]', 'と', '猫[ねこ]', 'を', '見[み]ました'] },
      { t: 'zin', nl: 'Ik eet samen met mijn vader.', blokjes: ['父[ちち]', 'と', '一緒[いっしょ]に', '食[た]べます'] },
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
    id: 'g20', titel: 'Waar precies: の上, の中, の隣', kort: 'Op, in, naast', minWoorden: 140,
    uitleg: [
      'Een plek ten opzichte van iets anders maak je met <b>の + plaatswoord</b>: 机[つくえ]の上[うえ] is letterlijk "de bovenkant van het bureau", dus: op het bureau.',
      'De belangrijkste: 上[うえ] boven, 下[した] onder, 中[なか] in, 外[そと] buiten, 前[まえ] voor, 後[うし]ろ achter, 隣[となり] naast, 近[ちか]く in de buurt, 間[あいだ] tussen.',
      'Twee zinnen om uit elkaar te houden. "Er is een kat onder de tafel": テーブルの下[した]<b>に</b>猫[ねこ]<b>が</b>います. "De kat is onder de tafel": 猫[ねこ]<b>は</b>テーブルの下[した]<b>に</b>います.',
    ],
    voorbeelden: [
      ['銀行[ぎんこう]は駅[えき]の隣[となり]にあります。', 'De bank is naast het station.'],
      ['鞄[かばん]の中[なか]に本[ほん]があります。', 'Er zit een boek in de tas.'],
      ['本屋[ほんや]は銀行[ぎんこう]と駅[えき]の間[あいだ]です。', 'De boekwinkel is tussen de bank en het station.'],
    ],
    oefeningen: [
      { t: 'kies', q: '猫[ねこ]は椅子[いす]の下[した]＿います。', opties: ['に', 'で', 'を', 'が'], a: 0, nl: 'De kat zit onder de stoel.' },
      { t: 'kies', q: '冷蔵庫[れいぞうこ]＿中[なか]に牛乳[ぎゅうにゅう]があります。', opties: ['の', 'に', 'が', 'は'], a: 0, nl: 'Er staat melk in de koelkast.' },
      { t: 'zin', nl: 'De bank is voor het station.', blokjes: ['銀行[ぎんこう]', 'は', '駅[えき]', 'の', '前[まえ]', 'に', 'あります'] },
      { t: 'zin', nl: 'Er ligt een boek op de tafel.', blokjes: ['テーブル', 'の', '上[うえ]', 'に', '本[ほん]', 'が', 'あります'] },
      { t: 'bet', jp: '学校[がっこう]の近[ちか]くに公園[こうえん]があります。', opties: ['Er is een park in de buurt van de school.', 'De school ligt in het park.', 'Er is een school naast het park.', 'Het park is achter de school.'], a: 0 },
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
    id: 'g21', titel: 'Het was mooi, het was niet duur', kort: 'Bijvoeglijke naamwoorden in de verleden tijd', minWoorden: 160,
    uitleg: [
      'い-woorden veranderen zelf, です blijft staan. 高[たか]いです, 高[たか]<b>くない</b>です, 高[たか]<b>かった</b>です, 高[たか]<b>くなかった</b>です.',
      'な-woorden en zelfstandige naamwoorden laten het werk aan です over: 静[しず]かです, 静[しず]か<b>じゃない</b>です, 静[しず]か<b>でした</b>, 静[しず]か<b>じゃなかった</b>です.',
      'いい verandert vanuit よい: よくないです, <b>よかった</b>です, よくなかったです.',
    ],
    voorbeelden: [
      ['旅行[りょこう]は楽[たの]しかったです。', 'De reis was leuk.'],
      ['ホテルは高[たか]くなかったです。', 'Het hotel was niet duur.'],
      ['町[まち]は賑[にぎ]やかでした。', 'De stad was levendig.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '楽[たの]しいです', vraag: 'verleden tijd', a: 'たのしかったです', nl: 'was leuk' },
      { t: 'vorm', q: '寒[さむ]いです', vraag: 'verleden tijd, niet', a: 'さむくなかったです', nl: 'was niet koud' },
      { t: 'vorm', q: 'いいです', vraag: 'verleden tijd', a: 'よかったです', nl: 'was goed' },
      { t: 'vorm', q: '静[しず]かです', vraag: 'verleden tijd', a: 'しずかでした', nl: 'was rustig' },
      { t: 'zin', nl: 'De film gisteren was niet interessant.', blokjes: ['昨日[きのう]', 'の', '映画[えいが]', 'は', '面白[おもしろ]くなかった', 'です'] },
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
    id: 'g22', titel: 'ませんか en ましょう', kort: 'Iemand meevragen', minWoorden: 180,
    uitleg: [
      'Iemand uitnodigen doe je met <b>ませんか</b>: 一緒[いっしょ]に食[た]べませんか, zullen we samen eten? Letterlijk "eet je niet mee?", en daardoor klinkt het vriendelijk.',
      '<b>ましょう</b> is "laten we": 行[い]きましょう. Het past goed als antwoord op een uitnodiging.',
      '<b>ましょうか</b> is "zullen we" of "zal ik": 窓[まど]を開[あ]けましょうか, zal ik het raam opendoen?',
    ],
    voorbeelden: [
      ['明日[あした]映画[えいが]を見[み]ませんか。', 'Zullen we morgen een film kijken?'],
      ['いいですね。行[い]きましょう。', 'Leuk! Laten we gaan.'],
      ['手伝[てつだ]いましょうか。', 'Zal ik helpen?'],
    ],
    oefeningen: [
      { t: 'kies', q: '一緒[いっしょ]にコーヒーを飲[の]み＿。', opties: ['ませんか', 'ませんでした', 'ました', 'たいか'], a: 0, nl: 'Zullen we samen koffie drinken? (uitnodiging)' },
      { t: 'vorm', q: '行[い]く', vraag: 'laten we …', a: 'いきましょう', nl: 'laten we gaan' },
      { t: 'vorm', q: '休[やす]む', vraag: 'laten we …', a: 'やすみましょう', nl: 'laten we rusten' },
      { t: 'zin', nl: 'Zullen we zondag naar het park gaan?', blokjes: ['日曜日[にちようび]', 'に', '公園[こうえん]', 'に', '行[い]きませんか'] },
      { t: 'bet', jp: '電話[でんわ]しましょうか。', opties: ['Zal ik bellen?', 'Heb je gebeld?', 'Bel me alsjeblieft.', 'Ik wil bellen.'], a: 0 },
    ],
  },
  {
    id: 'g14', titel: 'Vragen om iets: てください', kort: 'De て-vorm', minWoorden: 190,
    uitleg: [
      'Iemand vriendelijk vragen iets te doen gaat met de <b>て-vorm + ください</b>. 待[ま]つ wordt 待[ま]って: 待[ま]ってください, wacht alstublieft.',
      'Een paar patronen: 食[た]べる → 食[た]べて, 書[か]く → 書[か]いて, 読[よ]む → 読[よ]んで, 話[はな]す → 話[はな]して, する → して, 来[く]る → 来[き]て, 行[い]く → 行[い]って.',
      'Leer deze zinnen eerst als geheel. In de volgende les komen de regels, en in de Vervoegtrainer oefen je ze tot het vanzelf gaat.',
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
  {
    id: 'g23', titel: 'De て-vorm maken', kort: 'Vijf regels en twee uitzonderingen', minWoorden: 200,
    uitleg: [
      'De て-vorm is de belangrijkste vorm van N5. Groep 2: る eraf, <b>て</b> erbij. 食[た]べて, 見[み]て.',
      'Groep 1 hangt af van de laatste klank. う, つ, る → <b>って</b> (買[か]って, 待[ま]って, 帰[かえ]って). む, ぶ, ぬ → <b>んで</b> (飲[の]んで, 遊[あそ]んで, 死[し]んで). く → <b>いて</b> (書[か]いて), ぐ → <b>いで</b> (泳[およ]いで), す → <b>して</b> (話[はな]して).',
      'Groep 3: する → して, 来[く]る → 来[き]て. En één uitzondering: 行[い]く → <b>行[い]って</b>.',
      'Oefen dit tot het vanzelf gaat, in de Vervoegtrainer bij Oefenen. Alles hierna bouwt erop.',
    ],
    voorbeelden: [
      ['ここに座[すわ]ってください。', 'Ga hier zitten, alstublieft.'],
      ['名前[なまえ]を言[い]ってください。', 'Zeg uw naam, alstublieft.'],
      ['薬[くすり]を飲[の]んでください。', 'Neem het medicijn in, alstublieft.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '買[か]う', vraag: 'て-vorm', a: 'かって', nl: 'kopen' },
      { t: 'vorm', q: '読[よ]む', vraag: 'て-vorm', a: 'よんで', nl: 'lezen' },
      { t: 'vorm', q: '書[か]く', vraag: 'て-vorm', a: 'かいて', nl: 'schrijven' },
      { t: 'vorm', q: '行[い]く', vraag: 'て-vorm', a: 'いって', nl: 'gaan' },
      { t: 'vorm', q: '話[はな]す', vraag: 'て-vorm', a: 'はなして', nl: 'praten' },
      { t: 'vorm', q: '来[く]る', vraag: 'て-vorm', a: 'きて', nl: 'komen' },
    ],
  },
  {
    id: 'g24', titel: 'Eerst dit, dan dat: て en てから', kort: 'Handelingen op een rij', minWoorden: 212,
    uitleg: [
      'Met de <b>て-vorm</b> rijg je handelingen aan elkaar. Alleen het laatste werkwoord krijgt de tijd: 起[お]きて、顔[かお]を洗[あら]って、朝[あさ]ご飯[はん]を食[た]べました.',
      '<b>てから</b> benadrukt de volgorde: pas nádat. 手[て]を洗[あら]ってから食[た]べます, ik was eerst mijn handen en eet dan.',
    ],
    voorbeelden: [
      ['うちに帰[かえ]って、寝[ね]ました。', 'Ik ben naar huis gegaan en heb geslapen.'],
      ['仕事[しごと]が終[お]わってから、ビールを飲[の]みます。', 'Als het werk klaar is, drink ik een biertje.'],
      ['デパートに行[い]って、靴[くつ]を買[か]いました。', 'Ik ging naar het warenhuis en kocht schoenen.'],
    ],
    oefeningen: [
      { t: 'kies', q: '宿題[しゅくだい]をして＿、遊[あそ]びます。', opties: ['から', 'まで', 'でも', 'ので'], a: 0, nl: 'Ik ga spelen nadat ik mijn huiswerk heb gemaakt.' },
      { t: 'kies', q: '朝[あさ]起[お]き＿、シャワーを浴[あ]びます。', opties: ['て', 'ます', 'た', 'る'], a: 0, nl: '\'s Ochtends sta ik op en neem ik een douche.' },
      { t: 'zin', nl: 'Ik ging naar de winkel en kocht brood.', blokjes: ['店[みせ]', 'に', '行[い]って', 'パン', 'を', '買[か]いました'] },
      { t: 'zin', nl: 'Ik ga slapen nadat ik in bad ben geweest.', blokjes: ['お風呂[ふろ]', 'に', '入[はい]って', 'から', '寝[ね]ます'] },
    ],
  },
  {
    id: 'g25', titel: 'Goedkoop en lekker: くて en で', kort: 'Eigenschappen op een rij', minWoorden: 222,
    uitleg: [
      'Twee eigenschappen verbind je niet met と. Een い-woord krijgt <b>くて</b>: 安[やす]くて美味[おい]しい, goedkoop en lekker.',
      'Een な-woord of zelfstandig naamwoord krijgt <b>で</b>: 静[しず]かで綺麗[きれい]な町[まち], een rustige en mooie stad. いい wordt <b>よくて</b>.',
      'Doe dit alleen met eigenschappen die dezelfde kant op wijzen. Bij een tegenstelling gebruik je が (maar).',
    ],
    voorbeelden: [
      ['この店[みせ]は安[やす]くて美味[おい]しいです。', 'Deze zaak is goedkoop en lekker.'],
      ['彼女[かのじょ]は親切[しんせつ]で面白[おもしろ]いです。', 'Zij is vriendelijk en grappig.'],
      ['私[わたし]は二十歳[はたち]で、学生[がくせい]です。', 'Ik ben twintig en student.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '新[あたら]しい', vraag: '… en …', a: 'あたらしくて', nl: 'nieuw en' },
      { t: 'vorm', q: 'いい', vraag: '… en …', a: 'よくて', nl: 'goed en' },
      { t: 'kies', q: 'この町[まち]は静[しず]か＿綺麗[きれい]です。', opties: ['で', 'くて', 'と', 'な'], a: 0, nl: 'Deze stad is rustig en mooi.' },
      { t: 'zin', nl: 'Mijn kamer is klein en donker.', blokjes: ['私[わたし]', 'の', '部屋[へや]', 'は', '小[ちい]さくて', '暗[くら]い', 'です'] },
    ],
  },
  {
    id: 'g26', titel: 'Bezig zijn: ています', kort: 'Nu aan het doen', minWoorden: 232,
    uitleg: [
      '<b>て-vorm + います</b> zegt dat iets nu bezig is: 食[た]べています, ik ben aan het eten.',
      'Ontkennend: 食[た]べていません. Verleden: 食[た]べていました, ik was aan het eten.',
      'Het geldt ook voor wat je de laatste tijd regelmatig doet: 日本語[にほんご]を勉強[べんきょう]しています, ik leer Japans.',
    ],
    voorbeelden: [
      ['今[いま]、本[ほん]を読[よ]んでいます。', 'Ik ben nu een boek aan het lezen.'],
      ['雨[あめ]が降[ふ]っています。', 'Het regent.'],
      ['何[なに]をしていますか。', 'Wat ben je aan het doen?'],
    ],
    oefeningen: [
      { t: 'vorm', q: '話[はな]す', vraag: 'is bezig met …', a: 'はなしています', nl: 'is aan het praten' },
      { t: 'vorm', q: '飲[の]む', vraag: 'is bezig met …', a: 'のんでいます', nl: 'is aan het drinken' },
      { t: 'kies', q: '兄[あに]は今[いま]電話[でんわ]をして＿。', opties: ['います', 'あります', 'です', 'なります'], a: 0, nl: 'Mijn broer is nu aan het bellen.' },
      { t: 'zin', nl: 'De kinderen zijn in het park aan het spelen.', blokjes: ['子供[こども]', 'は', '公園[こうえん]', 'で', '遊[あそ]んで', 'います'], ook: [[2, 3, 0, 1, 4, 5]] },
      { t: 'bet', jp: '昨日[きのう]の三時[さんじ]、寝[ね]ていました。', opties: ['Gisteren om drie uur lag ik te slapen.', 'Ik slaap elke dag om drie uur.', 'Ik ben nu aan het slapen.', 'Gisteren sliep ik drie uur.'], a: 0 },
    ],
  },
  {
    id: 'g27', titel: 'Een toestand: 住んでいます', kort: 'Wonen, weten, getrouwd zijn', minWoorden: 245,
    uitleg: [
      'Bij sommige werkwoorden is ています geen bezigheid maar het <b>gevolg dat nog duurt</b>. 結婚[けっこん]しています: ik ben getrouwd (niet: ik ben aan het trouwen).',
      'De vaste rij om te kennen: 住[す]んでいます (woont), 知[し]っています (weet, kent), 持[も]っています (heeft), 働[はたら]いています (werkt), 着[き]ています (draagt).',
      '"Ik weet het niet" is gewoon <b>知[し]りません</b>, zonder ています.',
    ],
    voorbeelden: [
      ['アムステルダムに住[す]んでいます。', 'Ik woon in Amsterdam.'],
      ['田中[たなか]さんを知[し]っていますか。', 'Ken je Tanaka?'],
      ['姉[あね]は結婚[けっこん]しています。', 'Mijn zus is getrouwd.'],
    ],
    oefeningen: [
      { t: 'kies', q: '東京[とうきょう]＿住[す]んでいます。', opties: ['に', 'で', 'を', 'が'], a: 0, nl: 'Ik woon in Tokio.' },
      { t: 'vorm', q: '知[し]る', vraag: 'ik weet het', a: 'しっています', nl: 'weten, kennen' },
      { t: 'vorm', q: '知[し]る', vraag: 'ik weet het niet', a: 'しりません', nl: 'weten, kennen' },
      { t: 'zin', nl: 'Mijn vader werkt bij een bank.', blokjes: ['父[ちち]', 'は', '銀行[ぎんこう]', 'で', '働[はたら]いて', 'います'] },
      { t: 'bet', jp: '赤[あか]い帽子[ぼうし]をかぶっています。', opties: ['Hij draagt een rode pet.', 'Hij koopt een rode pet.', 'Hij wil een rode pet.', 'Hij heeft geen rode pet.'], a: 0 },
    ],
  },
  {
    id: 'g28', titel: 'Mag dat: てもいいですか', kort: 'Toestemming en verbod', minWoorden: 260,
    uitleg: [
      'Toestemming vragen: <b>て-vorm + もいいですか</b>. 写真[しゃしん]を撮[と]ってもいいですか, mag ik een foto maken?',
      'Iets verbieden: <b>て-vorm + はいけません</b>. ここで食[た]べてはいけません, hier mag je niet eten. Je hoort ook だめです.',
      'Ja zeggen: はい、いいですよ. Of どうぞ. Nee zeggen: すみません、ちょっと…',
    ],
    voorbeelden: [
      ['入[はい]ってもいいですか。', 'Mag ik binnenkomen?'],
      ['ここでたばこを吸[す]ってはいけません。', 'Je mag hier niet roken.'],
      ['この椅子[いす]に座[すわ]ってもいいですか。', 'Mag ik op deze stoel zitten?'],
    ],
    oefeningen: [
      { t: 'kies', q: '窓[まど]を開[あ]けて＿いいですか。', opties: ['も', 'は', 'を', 'から'], a: 0, nl: 'Mag ik het raam opendoen?' },
      { t: 'kies', q: 'ここで写真[しゃしん]を撮[と]って＿いけません。', opties: ['は', 'も', 'に', 'が'], a: 0, nl: 'Je mag hier geen foto\'s maken.' },
      { t: 'vorm', q: '帰[かえ]る', vraag: 'mag ik …?', a: 'かえってもいいですか', nl: 'mag ik naar huis?' },
      { t: 'zin', nl: 'Mag ik dit boek lezen?', blokjes: ['この', '本[ほん]', 'を', '読[よ]んで', 'も', 'いい', 'です', 'か'] },
    ],
  },
  {
    id: 'g29', titel: 'Tellen: 三つ, 二人, 五枚', kort: 'Telwoorden in de zin', minWoorden: 275,
    uitleg: [
      'In het Japans tel je met een teller die bij het ding past: <b>人[にん]</b> voor mensen, <b>枚[まい]</b> voor platte dingen, <b>本[ほん]</b> voor lange dingen, <b>冊[さつ]</b> voor boeken, <b>台[だい]</b> voor auto\'s en apparaten, <b>匹[ひき]</b> voor kleine dieren. Voor losse dingen kan altijd 一[ひと]つ, 二[ふた]つ, 三[みっ]つ.',
      'Het aantal staat meestal <b>na を of が</b>, zonder partikel: りんごを三[みっ]つください, drie appels alstublieft.',
      'Mensen tellen begint onregelmatig: 一人[ひとり], 二人[ふたり], daarna 三人[さんにん], 四人[よにん].',
    ],
    voorbeelden: [
      ['コーヒーを二[ふた]つください。', 'Twee koffie, alstublieft.'],
      ['子供[こども]が三人[さんにん]います。', 'Ik heb drie kinderen.'],
      ['切手[きって]を五枚[ごまい]買[か]いました。', 'Ik heb vijf postzegels gekocht.'],
    ],
    oefeningen: [
      { t: 'zin', nl: 'Drie appels, alstublieft.', blokjes: ['りんご', 'を', '三[みっ]つ', 'ください'] },
      { t: 'vorm', q: '二人', vraag: 'Hoe lees je dit?', a: 'ふたり', nl: 'twee personen' },
      { t: 'vorm', q: '四人', vraag: 'Hoe lees je dit?', a: 'よにん', nl: 'vier personen' },
      { t: 'zin', nl: 'Er zijn twee auto\'s.', blokjes: ['車[くるま]', 'が', '二台[にだい]', 'あります'] },
      { t: 'kies', q: '紙[かみ]を三[さん]＿ください。', opties: ['まい', 'にん', 'ほん', 'だい'], a: 0, nl: 'Drie vellen papier, alstublieft.' },
    ],
  },
  {
    id: 'g30', titel: 'Maar: が en けど', kort: 'Een tegenstelling', minWoorden: 290,
    uitleg: [
      '<b>が</b> achter een hele zin betekent "maar": 高[たか]いですが、美味[おい]しいです, het is duur, maar lekker.',
      '<b>けど</b> (of けれど) zegt hetzelfde en klinkt losser. でも staat aan het begin van een nieuwe zin.',
      'Bij een tegenstelling krijgen de dingen die je vergelijkt vaak は: 肉[にく]は食[た]べますが、魚[さかな]は食[た]べません.',
    ],
    voorbeelden: [
      ['日本語[にほんご]は難[むずか]しいですが、面白[おもしろ]いです。', 'Japans is moeilijk, maar interessant.'],
      ['行[い]きたいですけど、時間[じかん]がありません。', 'Ik wil gaan, maar ik heb geen tijd.'],
      ['すみませんが、駅[えき]はどこですか。', 'Neem me niet kwalijk, waar is het station?'],
    ],
    oefeningen: [
      { t: 'kies', q: 'この部屋[へや]は小[ちい]さいです＿、綺麗[きれい]です。', opties: ['が', 'から', 'と', 'の'], a: 0, nl: 'Deze kamer is klein, maar mooi.' },
      { t: 'zin', nl: 'Ik drink koffie, maar geen thee.', blokjes: ['コーヒー', 'は', '飲[の]みます', 'が', 'お茶[ちゃ]', 'は', '飲[の]みません'] },
      { t: 'zin', nl: 'Het is ver, maar ik loop.', blokjes: ['遠[とお]い', 'です', 'けど', '歩[ある]きます'] },
      { t: 'bet', jp: '昨日[きのう]は寒[さむ]かったですが、今日[きょう]は暖[あたた]かいです。', opties: ['Gisteren was het koud, maar vandaag is het warm.', 'Gisteren was het warm, maar vandaag is het koud.', 'Het is vandaag kouder dan gisteren.', 'Gisteren en vandaag was het koud.'], a: 0 },
    ],
  },
  {
    id: 'g31', titel: 'Omdat: から', kort: 'Een reden geven', minWoorden: 305,
    uitleg: [
      'De reden komt eerst, dan <b>から</b>, dan het gevolg. 暑[あつ]いですから、窓[まど]を開[あ]けます: omdat het warm is, doe ik het raam open.',
      'Vraag naar de reden met <b>どうして</b>, en antwoord met een zin op から: 忙[いそが]しいですから.',
      'Verwar het niet met から "vanaf": dat staat achter een tijd of plaats, dit achter een hele zin.',
    ],
    voorbeelden: [
      ['時間[じかん]がありませんから、タクシーで行[い]きます。', 'Ik heb geen tijd, dus ik ga met de taxi.'],
      ['どうして食[た]べませんか。', 'Waarom eet je niet?'],
      ['お腹[なか]が痛[いた]いですから。', 'Omdat ik buikpijn heb.'],
    ],
    oefeningen: [
      { t: 'kies', q: '雨[あめ]です＿、家[いえ]にいます。', opties: ['から', 'が', 'まで', 'と'], a: 0, nl: 'Het regent, dus ik blijf thuis.' },
      { t: 'kies', q: '＿日本語[にほんご]を勉強[べんきょう]していますか。', opties: ['どうして', 'どこ', 'いくら', 'だれ'], a: 0, nl: 'Waarom leer je Japans?' },
      { t: 'zin', nl: 'Ik ben moe, dus ik ga slapen.', blokjes: ['疲[つか]れました', 'から', '寝[ね]ます'] },
      { t: 'zin', nl: 'Ik koop het niet, want het is duur.', blokjes: ['高[たか]い', 'です', 'から', '買[か]いません'] },
    ],
  },
  {
    id: 'g32', titel: 'が bij leuk vinden en kunnen', kort: '好き, 上手, 分かる, できる', minWoorden: 320,
    uitleg: [
      'Bij gevoelens en vaardigheden krijgt het ding <b>が</b>, waar je in het Nederlands een lijdend voorwerp verwacht.',
      '寿司[すし]<b>が好[す]き</b>です (vind ik lekker), 歌[うた]<b>が上手[じょうず]</b>です (zingt goed), 日本語[にほんご]<b>が分[わ]かります</b> (begrijp ik), テニス<b>ができます</b> (kan ik).',
      'Wie het vindt of kan, krijgt は: 私[わたし]は猫[ねこ]が好[す]きです. Over jezelf zeg je niet 上手[じょうず], dat klinkt als opscheppen.',
    ],
    voorbeelden: [
      ['妹[いもうと]は料理[りょうり]が上手[じょうず]です。', 'Mijn zusje kan goed koken.'],
      ['漢字[かんじ]が少[すこ]し分[わ]かります。', 'Ik begrijp een beetje kanji.'],
      ['車[くるま]の運転[うんてん]ができますか。', 'Kun je autorijden?'],
    ],
    oefeningen: [
      { t: 'kies', q: '英語[えいご]＿分[わ]かりますか。', opties: ['が', 'を', 'に', 'で'], a: 0, nl: 'Begrijp je Engels?' },
      { t: 'kies', q: '私[わたし]は犬[いぬ]＿好[す]きです。', opties: ['が', 'を', 'に', 'の'], a: 0, nl: 'Ik houd van honden.' },
      { t: 'zin', nl: 'Hij kan goed zingen.', blokjes: ['彼[かれ]', 'は', '歌[うた]', 'が', '上手[じょうず]', 'です'] },
      { t: 'zin', nl: 'Ik kan geen piano spelen.', blokjes: ['私[わたし]', 'は', 'ピアノ', 'が', 'できません'] },
    ],
  },
  {
    id: 'g33', titel: 'Willen hebben: 欲しい', kort: 'Een ding willen', minWoorden: 335,
    uitleg: [
      'Wil je iets <b>doen</b>, dan gebruik je たい. Wil je iets <b>hebben</b>, dan is het <b>が欲[ほ]しいです</b>: 新[あたら]しい車[くるま]が欲[ほ]しいです.',
      '欲[ほ]しい is een gewoon い-woord: 欲[ほ]しくないです, 欲[ほ]しかったです.',
      'In een winkel vraag je niet met 欲[ほ]しい, maar met をください of をお願[ねが]いします.',
    ],
    voorbeelden: [
      ['新[あたら]しいスマホが欲[ほ]しいです。', 'Ik wil een nieuwe smartphone.'],
      ['誕生日[たんじょうび]に何[なに]が欲[ほ]しいですか。', 'Wat wil je voor je verjaardag?'],
      ['今[いま]は何[なに]も欲[ほ]しくないです。', 'Ik wil nu niets hebben.'],
    ],
    oefeningen: [
      { t: 'kies', q: '時間[じかん]＿欲[ほ]しいです。', opties: ['が', 'を', 'に', 'と'], a: 0, nl: 'Ik wil tijd.' },
      { t: 'vorm', q: '欲[ほ]しいです', vraag: 'niet', a: 'ほしくないです', nl: 'wil ik niet hebben' },
      { t: 'zin', nl: 'Ik wil een grote tas.', blokjes: ['大[おお]きい', '鞄[かばん]', 'が', '欲[ほ]しい', 'です'] },
      { t: 'kies', q: '水[みず]を飲[の]み＿です。', opties: ['たい', 'ほしい', 'ます', 'たく'], a: 0, nl: 'Ik wil water drinken. (iets doen)' },
    ],
  },
  {
    id: 'g34', titel: 'Vergelijken: より en の方が', kort: 'Groter dan', minWoorden: 350,
    uitleg: [
      '"A is groter dan B" is <b>A は B より大[おお]きいです</b>. Het bijvoeglijk naamwoord verandert niet, より doet het werk.',
      'Andersom, met de nadruk op de winnaar: <b>A の方[ほう]が</b>大[おお]きいです.',
      'Vragen: <b>A と B とどちらが</b>大[おお]きいですか. Antwoord: A の方[ほう]が大[おお]きいです. Allebei evenveel: どちらも.',
    ],
    voorbeelden: [
      ['日本[にほん]はオランダより大[おお]きいです。', 'Japan is groter dan Nederland.'],
      ['犬[いぬ]と猫[ねこ]とどちらが好[す]きですか。', 'Wat vind je leuker, honden of katten?'],
      ['猫[ねこ]の方[ほう]が好[す]きです。', 'Ik vind katten leuker.'],
    ],
    oefeningen: [
      { t: 'kies', q: '電車[でんしゃ]はバス＿速[はや]いです。', opties: ['より', 'から', 'まで', 'ほう'], a: 0, nl: 'De trein is sneller dan de bus.' },
      { t: 'kies', q: 'お茶[ちゃ]の＿が好[す]きです。', opties: ['ほう', 'より', 'どちら', 'いちばん'], a: 0, nl: 'Ik vind thee lekkerder.' },
      { t: 'zin', nl: 'Vandaag is het kouder dan gisteren.', blokjes: ['今日[きょう]', 'は', '昨日[きのう]', 'より', '寒[さむ]い', 'です'] },
      { t: 'zin', nl: 'Wat is duurder, vlees of vis?', blokjes: ['肉[にく]', 'と', '魚[さかな]', 'と', 'どちら', 'が', '高[たか]い', 'です', 'か'], ook: [[2, 1, 0, 3, 4, 5, 6, 7, 8]] },
    ],
  },
  {
    id: 'g35', titel: 'De allergrootste: 一番', kort: 'Het meest van allemaal', minWoorden: 365,
    uitleg: [
      '<b>一番[いちばん]</b> voor een bijvoeglijk naamwoord betekent "het meest": 一番[いちばん]高[たか]い山[やま], de hoogste berg.',
      'De groep waarbinnen je kiest krijgt <b>の中[なか]で</b> of gewoon で: 日本[にほん]で一番[いちばん]高[たか]い山[やま].',
      'Vragen: スポーツの中[なか]で何[なに]が一番[いちばん]好[す]きですか.',
    ],
    voorbeelden: [
      ['富士山[ふじさん]は日本[にほん]で一番[いちばん]高[たか]い山[やま]です。', 'De Fuji is de hoogste berg van Japan.'],
      ['季節[きせつ]の中[なか]で春[はる]が一番[いちばん]好[す]きです。', 'Van de seizoenen vind ik de lente het leukst.'],
      ['クラスで誰[だれ]が一番[いちばん]背[せ]が高[たか]いですか。', 'Wie is de langste van de klas?'],
    ],
    oefeningen: [
      { t: 'kies', q: '世界[せかい]＿一番[いちばん]大[おお]きい国[くに]はどこですか。', opties: ['で', 'に', 'を', 'より'], a: 0, nl: 'Wat is het grootste land ter wereld?' },
      { t: 'zin', nl: 'Ik vind sushi het lekkerst.', blokjes: ['寿司[すし]', 'が', '一番[いちばん]', '好[す]き', 'です'] },
      { t: 'zin', nl: 'Welke maand is het warmst?', blokjes: ['何月[なんがつ]', 'が', '一番[いちばん]', '暑[あつ]い', 'です', 'か'] },
      { t: 'bet', jp: 'この店[みせ]で一番[いちばん]安[やす]いのはこれです。', opties: ['Dit is het goedkoopste in deze winkel.', 'Deze winkel is de goedkoopste.', 'Dit is goedkoper dan in die winkel.', 'Is dit het goedkoopste?'], a: 0 },
    ],
  },
  {
    id: 'g36', titel: 'Iets, niets, iemand, niemand', kort: 'Vraagwoord + か of も', minWoorden: 380,
    uitleg: [
      'Vraagwoord + <b>か</b> wordt "een of ander": 何[なに]か iets, 誰[だれ]か iemand, どこか ergens.',
      'Vraagwoord + <b>も</b> + ontkenning wordt "geen enkel": 何[なに]も食[た]べません ik eet niets, 誰[だれ]もいません er is niemand, どこにも行[い]きません ik ga nergens heen.',
      'Dus: 何[なに]か食[た]べますか is "eet je iets?" en 何[なに]を食[た]べますか is "wat eet je?".',
    ],
    voorbeelden: [
      ['何[なに]か飲[の]みますか。', 'Wil je iets drinken?'],
      ['部屋[へや]に誰[だれ]もいません。', 'Er is niemand in de kamer.'],
      ['昨日[きのう]はどこにも行[い]きませんでした。', 'Gisteren ben ik nergens heen gegaan.'],
    ],
    oefeningen: [
      { t: 'kies', q: '朝[あさ]は何[なに]＿食[た]べませんでした。', opties: ['も', 'か', 'を', 'が'], a: 0, nl: 'Vanochtend heb ik niets gegeten.' },
      { t: 'kies', q: '誰[だれ]＿来[き]ましたか。', opties: ['か', 'も', 'を', 'に'], a: 0, nl: 'Is er iemand gekomen?' },
      { t: 'zin', nl: 'Er zit niets in de doos.', blokjes: ['箱[はこ]', 'の', '中[なか]', 'に', '何[なに]も', 'ありません'], ook: [[4, 0, 1, 2, 3, 5]] },
      { t: 'bet', jp: '週末[しゅうまつ]どこかへ行[い]きましたか。', opties: ['Ben je dit weekend ergens heen gegaan?', 'Waar ben je dit weekend heen gegaan?', 'Ik ben nergens heen gegaan.', 'Ga je dit weekend mee?'], a: 0 },
    ],
  },
  {
    id: 'g37', titel: 'Hoe vaak: いつも tot 全然', kort: 'Altijd, soms, nooit', minWoorden: 395,
    uitleg: [
      'Van vaak naar nooit: <b>いつも</b> altijd, <b>たいてい</b> meestal, <b>よく</b> vaak, <b>時々[ときどき]</b> soms, <b>あまり</b> niet vaak, <b>全然[ぜんぜん]</b> helemaal nooit.',
      'あまり en 全然[ぜんぜん] horen bij een <b>ontkenning</b>: あまり見[み]ません, ik kijk niet zo vaak.',
      'Aantal keren per periode: 一週間[いっしゅうかん]<b>に</b>二回[にかい], twee keer per week.',
    ],
    voorbeelden: [
      ['時々[ときどき]映画[えいが]を見[み]ます。', 'Ik kijk soms een film.'],
      ['お酒[さけ]はあまり飲[の]みません。', 'Ik drink niet zo vaak alcohol.'],
      ['一週間[いっしゅうかん]に三回[さんかい]走[はし]ります。', 'Ik ga drie keer per week hardlopen.'],
    ],
    oefeningen: [
      { t: 'kies', q: 'テレビは＿見[み]ません。', opties: ['あまり', 'いつも', 'よく', 'ときどき'], a: 0, nl: 'Ik kijk niet zo veel tv.' },
      { t: 'kies', q: '一日[いちにち]＿三回[さんかい]薬[くすり]を飲[の]みます。', opties: ['に', 'で', 'を', 'から'], a: 0, nl: 'Ik neem drie keer per dag een medicijn.' },
      { t: 'zin', nl: 'Ik begrijp het helemaal niet.', blokjes: ['全然[ぜんぜん]', '分[わ]かりません'] },
      { t: 'zin', nl: 'Mijn broertje speelt altijd spelletjes.', blokjes: ['弟[おとうと]', 'は', 'いつも', 'ゲーム', 'を', 'しています'], ook: [[0, 1, 3, 4, 2, 5]] },
    ],
  },
  {
    id: 'g38', titel: 'Al en nog: もう en まだ', kort: 'Al gedaan, nog niet', minWoorden: 410,
    uitleg: [
      '<b>もう</b> + verleden tijd: al gedaan. もう食[た]べました, ik heb al gegeten.',
      '<b>まだ</b> + ていません: nog niet. まだ食[た]べていません. Kort antwoorden kan met <b>まだです</b>.',
      'まだ zonder ontkenning is "nog steeds": まだ寝[ね]ています, hij slaapt nog. もう met een ontkenning is "niet meer": もうありません, het is op.',
    ],
    voorbeelden: [
      ['もう宿題[しゅくだい]をしましたか。', 'Heb je je huiswerk al gemaakt?'],
      ['いいえ、まだです。', 'Nee, nog niet.'],
      ['バスはまだ来[き]ていません。', 'De bus is er nog niet.'],
    ],
    oefeningen: [
      { t: 'kies', q: '＿昼[ひる]ご飯[はん]を食[た]べましたか。', opties: ['もう', 'まだ', 'あまり', 'とても'], a: 0, nl: 'Heb je al geluncht?' },
      { t: 'kies', q: 'いいえ、＿です。', opties: ['まだ', 'もう', 'よく', 'また'], a: 0, nl: 'Nee, nog niet.' },
      { t: 'zin', nl: 'Ik heb het boek nog niet gelezen.', blokjes: ['まだ', '本[ほん]', 'を', '読[よ]んで', 'いません'], ook: [[1, 2, 0, 3, 4]] },
      { t: 'bet', jp: '兄[あに]はまだ寝[ね]ています。', opties: ['Mijn broer slaapt nog.', 'Mijn broer slaapt al.', 'Mijn broer slaapt nog niet.', 'Mijn broer is al wakker.'], a: 0 },
    ],
  },
  {
    id: 'g39', titel: 'De ない-vorm: doe het niet', kort: 'ないでください', minWoorden: 430,
    uitleg: [
      'De korte ontkenning eindigt op <b>ない</b>. Groep 2: 食[た]べる → 食[た]べない. Groep 1: u wordt a: 飲[の]む → 飲[の]まない, 書[か]く → 書[か]かない.',
      'Eindigt het op う, dan wordt het <b>わ</b>: 買[か]う → 買[か]わない. Onregelmatig: する → しない, 来[く]る → 来[こ]ない. En ある wordt gewoon <b>ない</b>.',
      '<b>ないでください</b> is "doe dat alstublieft niet": 写真[しゃしん]を撮[と]らないでください.',
    ],
    voorbeelden: [
      ['ここに入[はい]らないでください。', 'Kom hier alstublieft niet binnen.'],
      ['心配[しんぱい]しないでください。', 'Maak je geen zorgen.'],
      ['窓[まど]を開[あ]けないでください。', 'Doe het raam niet open, alstublieft.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '飲[の]む', vraag: 'ない-vorm', a: 'のまない', nl: 'niet drinken' },
      { t: 'vorm', q: '買[か]う', vraag: 'ない-vorm', a: 'かわない', nl: 'niet kopen' },
      { t: 'vorm', q: '食[た]べる', vraag: 'ない-vorm', a: 'たべない', nl: 'niet eten' },
      { t: 'vorm', q: '来[く]る', vraag: 'ない-vorm', a: 'こない', nl: 'niet komen' },
      { t: 'zin', nl: 'Vergeet je paraplu niet.', blokjes: ['傘[かさ]', 'を', '忘[わす]れないで', 'ください'] },
    ],
  },
  {
    id: 'g40', titel: 'Moeten en niet hoeven', kort: 'なければなりません, なくてもいい', minWoorden: 450,
    uitleg: [
      'Moeten: haal い van ない af en zet er <b>ければなりません</b> achter. 行[い]かない → 行[い]かなければなりません, ik moet gaan.',
      'Niet hoeven: <b>なくてもいいです</b>. 行[い]かなくてもいいです, je hoeft niet te gaan.',
      'In gesprekken hoor je korter: 行[い]かなきゃ, ik moet gaan.',
    ],
    voorbeelden: [
      ['薬[くすり]を飲[の]まなければなりません。', 'Ik moet medicijnen innemen.'],
      ['明日[あした]は早[はや]く起[お]きなければなりません。', 'Morgen moet ik vroeg opstaan.'],
      ['靴[くつ]を脱[ぬ]がなくてもいいです。', 'Je hoeft je schoenen niet uit te doen.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '行[い]く', vraag: 'moeten …', a: 'いかなければなりません', nl: 'moeten gaan' },
      { t: 'vorm', q: '食[た]べる', vraag: 'niet hoeven …', a: 'たべなくてもいいです', nl: 'niet hoeven eten' },
      { t: 'zin', nl: 'Ik moet Japans studeren.', blokjes: ['日本語[にほんご]', 'を', '勉強[べんきょう]', 'しなければ', 'なりません'] },
      { t: 'bet', jp: '日曜日[にちようび]は働[はたら]かなくてもいいです。', opties: ['Op zondag hoef je niet te werken.', 'Op zondag mag je niet werken.', 'Op zondag moet je werken.', 'Op zondag werkt niemand.'], a: 0 },
    ],
  },
  {
    id: 'g41', titel: 'De gewone vorm', kort: 'Praten zonder ます', minWoorden: 470,
    uitleg: [
      'Met vrienden en familie laat je ます en です weg. Er zijn vier gewone vormen: <b>食[た]べる</b>, <b>食[た]べない</b>, <b>食[た]べた</b>, <b>食[た]べなかった</b>.',
      'De た-vorm is precies de て-vorm met た of だ: 飲[の]んで → 飲[の]んだ, 行[い]って → 行[い]った.',
      'です wordt <b>だ</b>, でした wordt <b>だった</b>. Bij い-woorden valt です gewoon weg: 高[たか]い, 高[たか]かった. Vragen stel je met je stem: 食[た]べる？',
      'Tegen onbekenden blijf je ます gebruiken. Maar de gewone vorm heb je ook midden in beleefde zinnen nodig, zoals in de volgende lessen.',
    ],
    voorbeelden: [
      ['明日[あした]来[く]る？', 'Kom je morgen?'],
      ['うん、行[い]く。', 'Ja, ik kom.'],
      ['昨日[きのう]何[なに]食[た]べた？', 'Wat heb je gisteren gegeten?'],
    ],
    oefeningen: [
      { t: 'vorm', q: '飲[の]みました', vraag: 'gewone vorm', a: 'のんだ', nl: 'dronk' },
      { t: 'vorm', q: '行[い]きません', vraag: 'gewone vorm', a: 'いかない', nl: 'gaat niet' },
      { t: 'vorm', q: '食[た]べませんでした', vraag: 'gewone vorm', a: 'たべなかった', nl: 'at niet' },
      { t: 'vorm', q: '学生[がくせい]でした', vraag: 'gewone vorm', a: 'がくせいだった', nl: 'was student' },
      { t: 'bet', jp: 'もう帰[かえ]った？', opties: ['Is hij al naar huis?', 'Ga je naar huis?', 'Ga nog niet naar huis.', 'Ik ga naar huis.'], a: 0 },
    ],
  },
  {
    id: 'g42', titel: 'Ooit gedaan: たことがあります', kort: 'Ervaring', minWoorden: 490,
    uitleg: [
      '<b>た-vorm + ことがあります</b>: iets ooit gedaan hebben. 日本[にほん]に行[い]ったことがあります, ik ben weleens in Japan geweest.',
      'Nooit: <b>ことがありません</b>. 寿司[すし]を食[た]べたことがありません.',
      'Het gaat om de ervaring, niet om een moment. Met 昨日[きのう] of 先週[せんしゅう] gebruik je gewoon ました.',
    ],
    voorbeelden: [
      ['富士山[ふじさん]に登[のぼ]ったことがあります。', 'Ik heb weleens de Fuji beklommen.'],
      ['着物[きもの]を着[き]たことがありますか。', 'Heb je weleens een kimono gedragen?'],
      ['一度[いちど]もありません。', 'Nog nooit.'],
    ],
    oefeningen: [
      { t: 'kies', q: '日本[にほん]に行[い]った＿がありますか。', opties: ['こと', 'もの', 'とき', 'ところ'], a: 0, nl: 'Ben je weleens in Japan geweest?' },
      { t: 'vorm', q: '読[よ]む', vraag: 'heb ik weleens gedaan', a: 'よんだことがあります', nl: 'heb ik weleens gelezen' },
      { t: 'zin', nl: 'Ik heb nog nooit sushi gegeten.', blokjes: ['寿司[すし]', 'を', '食[た]べた', 'こと', 'が', 'ありません'] },
      { t: 'bet', jp: 'この映画[えいが]を見[み]たことがあります。', opties: ['Ik heb deze film weleens gezien.', 'Ik ga deze film kijken.', 'Ik wil deze film zien.', 'Ik heb deze film nooit gezien.'], a: 0 },
    ],
  },
  {
    id: 'g43', titel: 'Onder andere dit doen: たり', kort: 'たり…たりします', minWoorden: 510,
    uitleg: [
      'Voorbeelden van wat je zoal doet geef je met de <b>た-vorm + り</b>, en aan het eind します: 本[ほん]を読[よ]んだり、音楽[おんがく]を聞[き]いたりします.',
      'De volgorde maakt niet uit en de lijst is niet compleet. Het is de や van de werkwoorden.',
      'De tijd zit in het laatste woord: …たりしました.',
    ],
    voorbeelden: [
      ['週末[しゅうまつ]は掃除[そうじ]したり、買[か]い物[もの]したりします。', 'In het weekend maak ik schoon, doe ik boodschappen en zo.'],
      ['昨日[きのう]は本[ほん]を読[よ]んだり、寝[ね]たりしました。', 'Gisteren heb ik wat gelezen en geslapen.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '飲[の]む', vraag: 'たり-vorm', a: 'のんだり', nl: 'drinken en zo' },
      { t: 'kies', q: '歌[うた]ったり、踊[おど]ったり＿。', opties: ['しました', 'ありました', 'いました', 'でした'], a: 0, nl: 'We hebben gezongen, gedanst en zo.' },
      { t: 'zin', nl: 'Ik lees boeken, kijk films en zo.', blokjes: ['本[ほん]を', '読[よ]んだり', '映画[えいが]を', '見[み]たり', 'します'], ook: [[2, 3, 0, 1, 4]] },
    ],
  },
  {
    id: 'g44', titel: 'Voor, na en als: 前に, 後で, 時', kort: 'Wanneer het gebeurt', minWoorden: 530,
    uitleg: [
      '<b>前[まえ]に</b> (voordat) krijgt altijd de woordenboekvorm, ook in het verleden: 寝[ね]る前[まえ]に本[ほん]を読[よ]みました.',
      '<b>後[あと]で</b> (nadat) krijgt altijd de た-vorm: 食[た]べた後[あと]で散歩[さんぽ]します. Bij een zelfstandig naamwoord komt er の tussen: 食事[しょくじ]の前[まえ]に, 仕事[しごと]の後[あと]で.',
      '<b>時[とき]</b> is "als" of "toen": 子供[こども]の時[とき] toen ik kind was, 暇[ひま]な時[とき] als ik vrij ben, 日本[にほん]に行[い]く時[とき] als ik naar Japan ga.',
    ],
    voorbeelden: [
      ['寝[ね]る前[まえ]に歯[は]を磨[みが]きます。', 'Voor het slapen poets ik mijn tanden.'],
      ['授業[じゅぎょう]の後[あと]で図書館[としょかん]に行[い]きます。', 'Na de les ga ik naar de bibliotheek.'],
      ['子供[こども]の時[とき]、海[うみ]の近[ちか]くに住[す]んでいました。', 'Als kind woonde ik vlak bij zee.'],
    ],
    oefeningen: [
      { t: 'kies', q: '食[た]べる＿に手[て]を洗[あら]います。', opties: ['まえ', 'あと', 'とき', 'なか'], a: 0, nl: 'Voor het eten was ik mijn handen.' },
      { t: 'kies', q: '仕事[しごと]の＿でビールを飲[の]みます。', opties: ['あと', 'まえ', 'とき', 'から'], a: 0, nl: 'Na het werk drink ik een biertje.' },
      { t: 'kies', q: '子供[こども]＿時[とき]、よく泳[およ]ぎました。', opties: ['の', 'な', 'に', 'だ'], a: 0, nl: 'Toen ik kind was, zwom ik vaak.' },
      { t: 'zin', nl: 'Voordat ik ga slapen lees ik een boek.', blokjes: ['寝[ね]る', '前[まえ]', 'に', '本[ほん]', 'を', '読[よ]みます'] },
    ],
  },
  {
    id: 'g45', titel: 'Het boek dat ik kocht', kort: 'Een zin voor een zelfstandig naamwoord', minWoorden: 550,
    uitleg: [
      'In het Nederlands komt "dat ik gisteren kocht" na het boek. In het Japans staat het <b>ervoor</b>, in de gewone vorm: 昨日[きのう]買[か]った本[ほん].',
      'Er is geen woordje voor "die" of "dat". Wie het doet, krijgt <b>が</b> (nooit は): 母[はは]が作[つく]った料理[りょうり], het eten dat mijn moeder maakte.',
      'Bij het lezen helpt dit: zie je een gewone vorm direct voor een zelfstandig naamwoord, dan hoort die hele zin erbij.',
    ],
    voorbeelden: [
      ['これは昨日[きのう]買[か]った本[ほん]です。', 'Dit is het boek dat ik gisteren kocht.'],
      ['あそこにいる人[ひと]は誰[だれ]ですか。', 'Wie is de persoon die daar staat?'],
      ['肉[にく]を食[た]べない人[ひと]もいます。', 'Er zijn ook mensen die geen vlees eten.'],
    ],
    oefeningen: [
      { t: 'kies', q: '父[ちち]＿作[つく]ったカレーです。', opties: ['が', 'は', 'を', 'に'], a: 0, nl: 'Het is curry die mijn vader heeft gemaakt.' },
      { t: 'zin', nl: 'De film die ik gisteren zag was leuk.', blokjes: ['昨日[きのう]', '見[み]た', '映画[えいが]', 'は', '面白[おもしろ]かった', 'です'] },
      { t: 'zin', nl: 'Wie is de persoon met de pet?', blokjes: ['帽子[ぼうし]を', 'かぶっている', '人[ひと]', 'は', '誰[だれ]', 'です', 'か'] },
      { t: 'bet', jp: '友達[ともだち]が住[す]んでいる町[まち]は大[おお]きいです。', opties: ['De stad waar mijn vriend woont is groot.', 'Mijn vriend woont in een groot huis.', 'Mijn grote vriend woont in de stad.', 'Ik woon met een vriend in een grote stad.'], a: 0 },
    ],
  },
  {
    id: 'g46', titel: 'Ik denk dat, hij zei dat: と', kort: 'と思います, と言いました', minWoorden: 570,
    uitleg: [
      'Een gedachte of uitspraak sluit je af met <b>と</b>, daarna komt 思[おも]います (denken) of 言[い]いました (zei).',
      'Voor と staat de gewone vorm: 雨[あめ]が降[ふ]る<b>と思[おも]います</b>, 高[たか]い<b>と思[おも]います</b>. Zelfstandige naamwoorden en な-woorden krijgen だ: 学生[がくせい]<b>だと思[おも]います</b>.',
      'Letterlijk citeren kan ook, met 「 」: 「はい」と言[い]いました.',
    ],
    voorbeelden: [
      ['明日[あした]は晴[は]れると思[おも]います。', 'Ik denk dat het morgen zonnig wordt.'],
      ['この本[ほん]は面白[おもしろ]いと思[おも]います。', 'Ik vind dit boek interessant.'],
      ['田中[たなか]さんは来[こ]ないと言[い]いました。', 'Tanaka zei dat hij niet komt.'],
    ],
    oefeningen: [
      { t: 'kies', q: '彼[かれ]は日本人[にほんじん]だ＿思[おも]います。', opties: ['と', 'を', 'が', 'に'], a: 0, nl: 'Ik denk dat hij Japans is.' },
      { t: 'kies', q: 'ここは静[しず]か＿と思[おも]います。', opties: ['だ', 'な', 'です', 'の'], a: 0, nl: 'Ik vind het hier rustig.' },
      { t: 'zin', nl: 'Ik denk dat Japans makkelijk is.', blokjes: ['日本語[にほんご]', 'は', '易[やさ]しい', 'と', '思[おも]います'] },
      { t: 'zin', nl: 'Mijn moeder zei dat ze moe is.', blokjes: ['母[はは]', 'は', '疲[つか]れた', 'と', '言[い]いました'] },
    ],
  },
  {
    id: 'g47', titel: 'Worden: なります', kort: 'くなる, になる', minWoorden: 590,
    uitleg: [
      'Een verandering zeg je met <b>なります</b>. い-woord: い wordt く. 寒[さむ]い → 寒[さむ]<b>くなります</b>, het wordt koud.',
      'な-woord of zelfstandig naamwoord: <b>になります</b>. 元気[げんき]になります, 先生[せんせい]になりたいです.',
      'Maak jij de verandering zelf, dan is het <b>します</b>: 部屋[へや]を綺麗[きれい]にします, ik maak de kamer schoon.',
    ],
    voorbeelden: [
      ['だんだん暖[あたた]かくなりました。', 'Het is langzaam warmer geworden.'],
      ['医者[いしゃ]になりたいです。', 'Ik wil dokter worden.'],
      ['もう少[すこ]し静[しず]かにしてください。', 'Wees iets stiller, alstublieft.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '暗[くら]い', vraag: 'wordt …', a: 'くらくなります', nl: 'wordt donker' },
      { t: 'kies', q: '日本語[にほんご]が上手[じょうず]＿なりました。', opties: ['に', 'く', 'が', 'を'], a: 0, nl: 'Je Japans is goed geworden.' },
      { t: 'kies', q: '高[たか]＿なりました。', opties: ['く', 'に', 'い', 'くて'], a: 0, nl: 'Het is duur geworden.' },
      { t: 'zin', nl: 'Ik wil leraar worden.', blokjes: ['先生[せんせい]', 'に', 'なりたい', 'です'] },
    ],
  },
  {
    id: 'g48', titel: 'Hoe je iets doet: 早く, 静かに', kort: 'Bijwoorden maken', minWoorden: 605,
    uitleg: [
      'Van een bijvoeglijk naamwoord maak je een bijwoord met dezelfde uitgang als bij なる. い-woord: <b>く</b>. 早[はや]く起[お]きます, vroeg opstaan.',
      'な-woord: <b>に</b>. 静[しず]かに話[はな]します, zachtjes praten. いい wordt <b>よく</b>: よく分[わ]かりました.',
    ],
    voorbeelden: [
      ['もっと大[おお]きく書[か]いてください。', 'Schrijf wat groter, alstublieft.'],
      ['名前[なまえ]を綺麗[きれい]に書[か]きました。', 'Ik heb mijn naam netjes geschreven.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '早[はや]い', vraag: 'bijwoord', a: 'はやく', nl: 'vroeg (opstaan)' },
      { t: 'vorm', q: '静[しず]か', vraag: 'bijwoord', a: 'しずかに', nl: 'zachtjes (praten)' },
      { t: 'vorm', q: 'いい', vraag: 'bijwoord', a: 'よく', nl: 'goed (begrijpen)' },
      { t: 'zin', nl: 'Ga alstublieft vroeg slapen.', blokjes: ['早[はや]く', '寝[ね]て', 'ください'] },
    ],
  },
  {
    id: 'g49', titel: 'Van plan zijn: つもり', kort: 'Plannen maken', minWoorden: 620,
    uitleg: [
      '<b>woordenboekvorm + つもりです</b>: van plan zijn. 来年[らいねん]日本[にほん]に行[い]くつもりです.',
      'Niet van plan: <b>ない + つもりです</b>. 行[い]かないつもりです.',
      'Een gewone afspraak of planning kan ook met 予定[よてい]です: 三時[さんじ]に会[あ]う予定[よてい]です.',
    ],
    voorbeelden: [
      ['来年[らいねん]試験[しけん]を受[う]けるつもりです。', 'Ik ben van plan volgend jaar examen te doen.'],
      ['週末[しゅうまつ]は何[なに]をするつもりですか。', 'Wat ben je van plan dit weekend?'],
      ['もうたばこを吸[す]わないつもりです。', 'Ik ben van plan niet meer te roken.'],
    ],
    oefeningen: [
      { t: 'kies', q: '夏休[なつやす]みに京都[きょうと]へ行[い]く＿です。', opties: ['つもり', 'こと', 'とき', 'ほう'], a: 0, nl: 'Ik ben van plan in de zomervakantie naar Kyoto te gaan.' },
      { t: 'zin', nl: 'Ik ben van plan een nieuwe auto te kopen.', blokjes: ['新[あたら]しい', '車[くるま]', 'を', '買[か]う', 'つもり', 'です'] },
      { t: 'bet', jp: '今年[ことし]は旅行[りょこう]しないつもりです。', opties: ['Ik ben van plan dit jaar niet op reis te gaan.', 'Ik ben dit jaar niet op reis geweest.', 'Ik wil dit jaar op reis.', 'Dit jaar mag ik niet op reis.'], a: 0 },
    ],
  },
  {
    id: 'g50', titel: 'Waarschijnlijk: でしょう', kort: 'Een verwachting', minWoorden: 640,
    uitleg: [
      '<b>でしょう</b> maakt van een feit een verwachting: 明日[あした]は雨[あめ]でしょう, morgen gaat het waarschijnlijk regenen. Je hoort het in elk weerbericht.',
      'Ervoor staat de gewone vorm: 行[い]くでしょう, 高[たか]いでしょう. Bij zelfstandige naamwoorden en な-woorden valt だ weg.',
      'Met een stijgende toon wordt het "toch?": 美味[おい]しいでしょう？ Met たぶん erbij klinkt het voorzichtiger.',
    ],
    voorbeelden: [
      ['明日[あした]はたぶん晴[は]れるでしょう。', 'Morgen wordt het waarschijnlijk zonnig.'],
      ['彼[かれ]は来[こ]ないでしょう。', 'Hij komt waarschijnlijk niet.'],
    ],
    oefeningen: [
      { t: 'kies', q: '明日[あした]は雪[ゆき]＿。', opties: ['でしょう', 'ましょう', 'だでしょう', 'ませんか'], a: 0, nl: 'Morgen gaat het waarschijnlijk sneeuwen.' },
      { t: 'zin', nl: 'Tanaka komt waarschijnlijk.', blokjes: ['田中[たなか]さん', 'は', 'たぶん', '来[く]る', 'でしょう'], ook: [[2, 0, 1, 3, 4]] },
      { t: 'bet', jp: '午後[ごご]は寒[さむ]くなるでしょう。', opties: ['Vanmiddag wordt het waarschijnlijk koud.', 'Vanmiddag was het koud.', 'Laten we vanmiddag naar buiten gaan.', 'Vanmiddag wordt het niet koud.'], a: 0 },
    ],
  },
  {
    id: 'g51', titel: 'Ergens heen om iets te doen', kort: '食べに行きます', minWoorden: 655,
    uitleg: [
      'Het doel van een verplaatsing: haal ます eraf, zet er <b>に行[い]きます</b> achter. 食[た]べに行[い]きます, ik ga eten (ergens heen).',
      'Het werkt ook met 来[き]ます en 帰[かえ]ります, en met een zelfstandig naamwoord: 買[か]い物[もの]に行[い]きます.',
    ],
    voorbeelden: [
      ['友達[ともだち]に会[あ]いに行[い]きます。', 'Ik ga een vriend opzoeken.'],
      ['日本[にほん]へ日本語[にほんご]を勉強[べんきょう]しに来[き]ました。', 'Ik ben naar Japan gekomen om Japans te leren.'],
      ['財布[さいふ]を取[と]りに帰[かえ]ります。', 'Ik ga naar huis om mijn portemonnee te halen.'],
    ],
    oefeningen: [
      { t: 'kies', q: '映画[えいが]を見[み]＿行[い]きます。', opties: ['に', 'て', 'を', 'と'], a: 0, nl: 'Ik ga een film kijken (in de bioscoop).' },
      { t: 'vorm', q: '飲[の]む', vraag: 'gaan om te …', a: 'のみにいきます', nl: 'iets gaan drinken' },
      { t: 'zin', nl: 'Ik ga naar het park om te zwemmen.', blokjes: ['公園[こうえん]', 'へ', '泳[およ]ぎ', 'に', '行[い]きます'] },
    ],
  },
  {
    id: 'g52', titel: 'Geven en krijgen', kort: 'あげる, もらう, くれる', minWoorden: 670,
    uitleg: [
      '<b>あげます</b>: ik (of iemand) geef aan een ander. 友達[ともだち]に本[ほん]をあげました.',
      '<b>くれます</b>: iemand geeft aan mij of mijn familie. 友達[ともだち]が本[ほん]をくれました.',
      '<b>もらいます</b>: krijgen. De gever krijgt に of から: 友達[ともだち]に本[ほん]をもらいました. くれる en もらう vertellen hetzelfde, vanaf een andere kant.',
    ],
    voorbeelden: [
      ['母[はは]に花[はな]をあげました。', 'Ik heb mijn moeder bloemen gegeven.'],
      ['兄[あに]が時計[とけい]をくれました。', 'Mijn broer heeft mij een horloge gegeven.'],
      ['先生[せんせい]に辞書[じしょ]をもらいました。', 'Ik heb van de leraar een woordenboek gekregen.'],
    ],
    oefeningen: [
      { t: 'kies', q: '姉[あね]が私[わたし]に鞄[かばん]を＿。', opties: ['くれました', 'あげました', 'もらいました', 'かりました'], a: 0, nl: 'Mijn zus gaf mij een tas.' },
      { t: 'kies', q: '友達[ともだち]の誕生日[たんじょうび]に本[ほん]を＿。', opties: ['あげました', 'くれました', 'もらいました', 'なりました'], a: 0, nl: 'Ik gaf een boek voor de verjaardag van mijn vriend.' },
      { t: 'zin', nl: 'Ik heb van mijn vader geld gekregen.', blokjes: ['父[ちち]', 'に', 'お金[かね]', 'を', 'もらいました'] },
      { t: 'bet', jp: '祖母[そぼ]がお菓子[かし]をくれました。', opties: ['Mijn oma gaf mij snoep.', 'Ik gaf mijn oma snoep.', 'Mijn oma kreeg snoep.', 'Mijn oma kocht snoep.'], a: 0 },
    ],
  },
  {
    id: 'g53', titel: 'Alleen, ongeveer, per stuk', kort: 'だけ, ぐらい, ごろ, ずつ', minWoorden: 685,
    uitleg: [
      '<b>だけ</b> is "alleen": 一[ひと]つだけください, eentje maar.',
      '<b>ぐらい</b> is "ongeveer" bij een hoeveelheid of duur: 二時間[にじかん]ぐらい. <b>ごろ</b> is "rond" bij een tijdstip: 二時[にじ]ごろ.',
      '<b>しか</b> met een ontkenning is "maar, slechts": 百円[ひゃくえん]しかありません, ik heb maar honderd yen.',
    ],
    voorbeelden: [
      ['駅[えき]まで十分[じゅっぷん]ぐらいかかります。', 'Het is ongeveer tien minuten naar het station.'],
      ['七時[しちじ]ごろ起[お]きます。', 'Ik sta rond zeven uur op.'],
      ['今日[きょう]だけ安[やす]いです。', 'Alleen vandaag is het goedkoop.'],
    ],
    oefeningen: [
      { t: 'kies', q: '一時間[いちじかん]＿かかります。', opties: ['ぐらい', 'ごろ', 'まで', 'に'], a: 0, nl: 'Het duurt ongeveer een uur.' },
      { t: 'kies', q: '三時[さんじ]＿来[き]てください。', opties: ['ごろ', 'だけ', 'しか', 'を'], a: 0, nl: 'Kom rond drie uur, alstublieft.' },
      { t: 'kies', q: '一人[ひとり]＿来[き]ました。', opties: ['だけ', 'しか', 'ごろ', 'など'], a: 0, nl: 'Er is maar één persoon gekomen. (let op: geen ontkenning)' },
      { t: 'zin', nl: 'Ik heb maar honderd yen.', blokjes: ['百円[ひゃくえん]', 'しか', 'ありません'] },
    ],
  },
  {
    id: 'g54', titel: 'Terwijl: ながら', kort: 'Twee dingen tegelijk', minWoorden: 700,
    uitleg: [
      'Haal ます eraf en zet er <b>ながら</b> achter: 音楽[おんがく]を聞[き]きながら勉強[べんきょう]します, ik studeer terwijl ik naar muziek luister.',
      'Het belangrijkste staat achteraan. En het moet dezelfde persoon zijn die beide dingen doet.',
    ],
    voorbeelden: [
      ['テレビを見[み]ながらご飯[はん]を食[た]べます。', 'Ik eet terwijl ik tv kijk.'],
      ['歩[ある]きながら話[はな]しましょう。', 'Laten we al lopend praten.'],
    ],
    oefeningen: [
      { t: 'vorm', q: '飲[の]む', vraag: 'terwijl ik …', a: 'のみながら', nl: 'al drinkend' },
      { t: 'vorm', q: '歌[うた]う', vraag: 'terwijl ik …', a: 'うたいながら', nl: 'al zingend' },
      { t: 'zin', nl: 'Ik drink koffie terwijl ik de krant lees.', blokjes: ['新聞[しんぶん]を', '読[よ]みながら', 'コーヒーを', '飲[の]みます'] },
    ],
  },
  {
    id: 'g55', titel: 'Uitleg geven: んです', kort: 'Want, eigenlijk, hoezo?', minWoorden: 715,
    uitleg: [
      '<b>んです</b> achter een gewone vorm geeft uitleg of vraagt erom. 頭[あたま]が痛[いた]いんです, (weet je,) ik heb hoofdpijn.',
      'Als vraag: どうしたんですか, wat is er aan de hand? Je ziet iets en wilt weten hoe het zit.',
      'Na een zelfstandig naamwoord of な-woord komt er な tussen: 休[やす]み<b>なんです</b>. In geschreven taal staat er のです.',
    ],
    voorbeelden: [
      ['どうしたんですか。', 'Wat is er aan de hand?'],
      ['お腹[なか]が痛[いた]いんです。', 'Ik heb buikpijn.'],
      ['どこへ行[い]くんですか。', 'Waar ga je heen? (je hebt je jas aan)'],
    ],
    oefeningen: [
      { t: 'kies', q: '今日[きょう]は休[やす]み＿んです。', opties: ['な', 'だ', 'の', 'に'], a: 0, nl: 'Ik ben vandaag namelijk vrij.' },
      { t: 'zin', nl: 'Ik heb namelijk geen tijd.', blokjes: ['時間[じかん]', 'が', 'ない', 'んです'] },
      { t: 'bet', jp: 'どうして食[た]べないんですか。', opties: ['Waarom eet je niet? (leg eens uit)', 'Wat eet je niet?', 'Eet dat niet!', 'Waarom heb je gegeten?'], a: 0 },
    ],
  },
  {
    id: 'g56', titel: 'Hoe dan: どうやって, どのくらい', kort: 'De laatste vraagwoorden', minWoorden: 725,
    uitleg: [
      '<b>どうやって</b>: op welke manier. 駅[えき]までどうやって行[い]きますか. <b>どのくらい</b> (of どのぐらい): hoe lang, hoe veel. どのくらいかかりますか.',
      '<b>どんな</b> + zelfstandig naamwoord: wat voor. <b>どう</b>: hoe is het. <b>いくつ</b>: hoeveel stuks, of hoe oud.',
      '<b>という</b> geeft een naam: 「さくら」というレストラン, een restaurant dat Sakura heet.',
    ],
    voorbeelden: [
      ['空港[くうこう]からホテルまでどうやって行[い]きますか。', 'Hoe kom je van het vliegveld naar het hotel?'],
      ['どのくらい日本語[にほんご]を勉強[べんきょう]していますか。', 'Hoe lang leer je al Japans?'],
      ['日本[にほん]の食[た]べ物[もの]はどうですか。', 'Wat vind je van het Japanse eten?'],
    ],
    oefeningen: [
      { t: 'kies', q: '田中[たなか]さんは＿人[ひと]ですか。', opties: ['どんな', 'どう', 'どれ', 'どこ'], a: 0, nl: 'Wat voor iemand is Tanaka?' },
      { t: 'kies', q: '新[あたら]しい仕事[しごと]は＿ですか。', opties: ['どう', 'どんな', 'だれ', 'どの'], a: 0, nl: 'Hoe is je nieuwe werk?' },
      { t: 'zin', nl: 'Hoe lang duurt het tot Kyoto?', blokjes: ['京都[きょうと]', 'まで', 'どのくらい', 'かかります', 'か'] },
      { t: 'zin', nl: 'Ken je een winkel die Hana heet?', blokjes: ['「はな」', 'という', '店[みせ]', 'を', '知[し]っています', 'か'] },
    ],
  },
];

export const GRAMMAR_BY_ID = Object.fromEntries(GRAMMAR.map((g) => [g.id, g]));
