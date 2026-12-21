// Kernwoordenschat, geordend in stations van ongeveer twintig woorden.
// Volgorde: wat je het vaakst nodig hebt eerst. Formaat per woord: [schrijfwijze, lezing (kana), betekenis, woordsoort]
// Woordsoorten: zn, ww, bn (い-bijv. nw.), na (な-bijv. nw.), bw (bijwoord), uitdr, vnw, tw (telwoord), vw (voegwoord)

const S = [
  { id: 'v1', naam: 'Eerste woorden', woorden: [
    ['はい','はい','ja','uitdr'],['いいえ','いいえ','nee','uitdr'],['これ','これ','dit (hier bij mij)','vnw'],['それ','それ','dat (bij jou)','vnw'],
    ['あれ','あれ','dat daar (ver weg)','vnw'],['どれ','どれ','welke (van drie of meer)','vnw'],['ここ','ここ','hier','vnw'],['そこ','そこ','daar (bij jou)','vnw'],
    ['あそこ','あそこ','daarginds','vnw'],['どこ','どこ','waar','vnw'],['何','なに','wat','vnw'],['誰','だれ','wie','vnw'],['いつ','いつ','wanneer','vnw'],
    ['ありがとう','ありがとう','dank je','uitdr'],['すみません','すみません','sorry / pardon','uitdr'],['おはよう','おはよう','goedemorgen','uitdr'],
    ['こんにちは','こんにちは','goedendag','uitdr'],['こんばんは','こんばんは','goedenavond','uitdr'],['さようなら','さようなら','tot ziens (voor langere tijd)','uitdr'],['おやすみ','おやすみ','welterusten','uitdr'],
  ]},
  { id: 'v2', naam: 'Mensen', woorden: [
    ['私','わたし','ik','vnw'],['あなた','あなた','jij (wordt weinig gebruikt)','vnw'],['人','ひと','persoon','zn'],['友達','ともだち','vriend','zn'],['家族','かぞく','familie, gezin','zn'],
    ['父','ちち','(mijn) vader','zn'],['母','はは','(mijn) moeder','zn'],['子供','こども','kind','zn'],['男','おとこ','man','zn'],['女','おんな','vrouw','zn'],
    ['先生','せんせい','leraar','zn'],['学生','がくせい','student','zn'],['名前','なまえ','naam','zn'],['彼','かれ','hij; vriendje','vnw'],['彼女','かのじょ','zij; vriendin','vnw'],
    ['みんな','みんな','iedereen','vnw'],['兄','あに','(mijn) oudere broer','zn'],['姉','あね','(mijn) oudere zus','zn'],['弟','おとうと','jongere broer','zn'],['妹','いもうと','jongere zus','zn'],
  ]},
  { id: 'v3', naam: 'Getallen', woorden: [
    ['一','いち','één','tw'],['二','に','twee','tw'],['三','さん','drie','tw'],['四','よん','vier','tw'],['五','ご','vijf','tw'],['六','ろく','zes','tw'],
    ['七','なな','zeven','tw'],['八','はち','acht','tw'],['九','きゅう','negen','tw'],['十','じゅう','tien','tw'],['百','ひゃく','honderd','tw'],['千','せん','duizend','tw'],
    ['万','まん','tienduizend','tw'],['円','えん','yen','zn'],['一つ','ひとつ','één (ding)','tw'],['二つ','ふたつ','twee (dingen)','tw'],['三つ','みっつ','drie (dingen)','tw'],
    ['いくら','いくら','hoeveel (kost het)','vnw'],['いくつ','いくつ','hoeveel (stuks); hoe oud','vnw'],['半分','はんぶん','de helft','zn'],
  ]},
  { id: 'v4', naam: 'Tijd', woorden: [
    ['今','いま','nu','zn'],['今日','きょう','vandaag','zn'],['明日','あした','morgen','zn'],['昨日','きのう','gisteren','zn'],['毎日','まいにち','elke dag','zn'],
    ['朝','あさ','ochtend','zn'],['昼','ひる','middag','zn'],['夜','よる','avond, nacht','zn'],['時間','じかん','tijd','zn'],['年','とし','jaar; leeftijd','zn'],
    ['今週','こんしゅう','deze week','zn'],['来週','らいしゅう','volgende week','zn'],['先週','せんしゅう','vorige week','zn'],['月曜日','げつようび','maandag','zn'],
    ['日曜日','にちようび','zondag','zn'],['週末','しゅうまつ','weekend','zn'],['午前','ごぜん','voormiddag, a.m.','zn'],['午後','ごご','namiddag, p.m.','zn'],
    ['時','とき','moment, toen','zn'],['毎朝','まいあさ','elke ochtend','zn'],
  ]},
  { id: 'v5', naam: 'Werkwoorden I', woorden: [
    ['行く','いく','gaan','ww'],['来る','くる','komen','ww'],['帰る','かえる','teruggaan, naar huis gaan','ww'],['食べる','たべる','eten','ww'],['飲む','のむ','drinken','ww'],
    ['見る','みる','zien, kijken','ww'],['聞く','きく','luisteren; vragen','ww'],['話す','はなす','praten','ww'],['読む','よむ','lezen','ww'],['書く','かく','schrijven','ww'],
    ['する','する','doen','ww'],['ある','ある','er zijn, hebben (dingen)','ww'],['いる','いる','er zijn (mensen, dieren)','ww'],['分かる','わかる','begrijpen','ww'],
    ['思う','おもう','denken, vinden','ww'],['言う','いう','zeggen','ww'],['買う','かう','kopen','ww'],['待つ','まつ','wachten','ww'],['寝る','ねる','slapen, naar bed gaan','ww'],['起きる','おきる','opstaan, wakker worden','ww'],
  ]},
  { id: 'v6', naam: 'Plaatsen', woorden: [
    ['家','いえ','huis','zn'],['学校','がっこう','school','zn'],['会社','かいしゃ','bedrijf','zn'],['駅','えき','station','zn'],['店','みせ','winkel','zn'],
    ['部屋','へや','kamer','zn'],['国','くに','land','zn'],['日本','にほん','Japan','zn'],['町','まち','stad, wijk','zn'],['道','みち','weg','zn'],
    ['病院','びょういん','ziekenhuis','zn'],['銀行','ぎんこう','bank','zn'],['図書館','としょかん','bibliotheek','zn'],['トイレ','トイレ','toilet','zn'],
    ['レストラン','レストラン','restaurant','zn'],['ホテル','ホテル','hotel','zn'],['公園','こうえん','park','zn'],['上','うえ','boven, op','zn'],
    ['下','した','onder','zn'],['中','なか','binnenin','zn'],['外','そと','buiten','zn'],['前','まえ','voor; vroeger','zn'],['後ろ','うしろ','achter','zn'],
  ]},
  { id: 'v7', naam: 'Eten en drinken', woorden: [
    ['ご飯','ごはん','rijst; maaltijd','zn'],['水','みず','water','zn'],['お茶','おちゃ','(groene) thee','zn'],['コーヒー','コーヒー','koffie','zn'],['肉','にく','vlees','zn'],
    ['魚','さかな','vis','zn'],['野菜','やさい','groente','zn'],['果物','くだもの','fruit','zn'],['パン','パン','brood','zn'],['卵','たまご','ei','zn'],
    ['牛乳','ぎゅうにゅう','melk','zn'],['お酒','おさけ','alcohol; sake','zn'],['朝ご飯','あさごはん','ontbijt','zn'],['晩ご飯','ばんごはん','avondeten','zn'],
    ['美味しい','おいしい','lekker','bn'],['甘い','あまい','zoet','bn'],['辛い','からい','pittig','bn'],['お腹','おなか','buik','zn'],['料理','りょうり','gerecht; koken','zn'],['ビール','ビール','bier','zn'],
  ]},
  { id: 'v8', naam: 'Eigenschappen', woorden: [
    ['大きい','おおきい','groot','bn'],['小さい','ちいさい','klein','bn'],['新しい','あたらしい','nieuw','bn'],['古い','ふるい','oud (voor dingen)','bn'],
    ['高い','たかい','hoog; duur','bn'],['安い','やすい','goedkoop','bn'],['いい','いい','goed','bn'],['悪い','わるい','slecht','bn'],['暑い','あつい','heet (weer)','bn'],
    ['寒い','さむい','koud (weer)','bn'],['楽しい','たのしい','leuk, plezierig','bn'],['難しい','むずかしい','moeilijk','bn'],['早い','はやい','vroeg','bn'],
    ['遅い','おそい','laat; traag','bn'],['多い','おおい','veel','bn'],['少ない','すくない','weinig','bn'],['長い','ながい','lang','bn'],['短い','みじかい','kort','bn'],
    ['忙しい','いそがしい','druk (bezig)','bn'],['可愛い','かわいい','schattig','bn'],
  ]},
  { id: 'v9', naam: 'Gevoel en manier', woorden: [
    ['好き','すき','leuk vinden, houden van','na'],['嫌い','きらい','niet leuk vinden','na'],['上手','じょうず','goed in','na'],['下手','へた','slecht in','na'],
    ['元気','げんき','gezond, vol energie','na'],['静か','しずか','stil, rustig','na'],['有名','ゆうめい','beroemd','na'],['綺麗','きれい','mooi; schoon','na'],
    ['大丈夫','だいじょうぶ','in orde, geen probleem','na'],['大切','たいせつ','dierbaar, belangrijk','na'],['便利','べんり','handig','na'],['暇','ひま','vrij, niets te doen','na'],
    ['とても','とても','heel erg','bw'],['ちょっと','ちょっと','een beetje; even','bw'],['よく','よく','vaak; goed','bw'],['もう','もう','al; nog (een)','bw'],
    ['まだ','まだ','nog (steeds/niet)','bw'],['一緒に','いっしょに','samen','bw'],['全然','ぜんぜん','helemaal niet','bw'],['たくさん','たくさん','veel','bw'],['また','また','weer, opnieuw','bw'],['本当に','ほんとうに','echt, werkelijk','bw'],
  ]},
  { id: 'v10', naam: 'Spullen', woorden: [
    ['本','ほん','boek','zn'],['車','くるま','auto','zn'],['電車','でんしゃ','trein','zn'],['電話','でんわ','telefoon','zn'],['時計','とけい','klok, horloge','zn'],
    ['鞄','かばん','tas','zn'],['傘','かさ','paraplu','zn'],['机','つくえ','bureau','zn'],['椅子','いす','stoel','zn'],['窓','まど','raam','zn'],
    ['ドア','ドア','deur','zn'],['写真','しゃしん','foto','zn'],['手紙','てがみ','brief','zn'],['お金','おかね','geld','zn'],['服','ふく','kleren','zn'],
    ['靴','くつ','schoenen','zn'],['テレビ','テレビ','televisie','zn'],['パソコン','パソコン','computer','zn'],['スマホ','スマホ','smartphone','zn'],['自転車','じてんしゃ','fiets','zn'],
  ]},
  { id: 'v11', naam: 'Werkwoorden II', woorden: [
    ['会う','あう','ontmoeten','ww'],['使う','つかう','gebruiken','ww'],['作る','つくる','maken','ww'],['持つ','もつ','vasthouden, hebben','ww'],['知る','しる','te weten komen','ww'],
    ['住む','すむ','wonen','ww'],['働く','はたらく','werken','ww'],['休む','やすむ','rusten, vrij nemen','ww'],['遊ぶ','あそぶ','spelen, plezier maken','ww'],['歩く','あるく','lopen','ww'],
    ['走る','はしる','rennen','ww'],['乗る','のる','instappen, rijden op','ww'],['降りる','おりる','uitstappen','ww'],['入る','はいる','naar binnen gaan','ww'],['出る','でる','naar buiten gaan','ww'],
    ['始まる','はじまる','beginnen','ww'],['終わる','おわる','eindigen','ww'],['教える','おしえる','lesgeven; vertellen','ww'],['勉強する','べんきょうする','studeren','ww'],['開ける','あける','openen','ww'],
  ]},
  { id: 'v12', naam: 'Natuur en weer', woorden: [
    ['天気','てんき','weer','zn'],['雨','あめ','regen','zn'],['雪','ゆき','sneeuw','zn'],['空','そら','lucht, hemel','zn'],['山','やま','berg','zn'],['川','かわ','rivier','zn'],
    ['海','うみ','zee','zn'],['花','はな','bloem','zn'],['木','き','boom','zn'],['猫','ねこ','kat','zn'],['犬','いぬ','hond','zn'],['鳥','とり','vogel','zn'],
    ['春','はる','lente','zn'],['夏','なつ','zomer','zn'],['秋','あき','herfst','zn'],['冬','ふゆ','winter','zn'],['風','かぜ','wind','zn'],['月','つき','maan; maand','zn'],['星','ほし','ster','zn'],
  ]},
  { id: 'v13', naam: 'Lichaam en gevoel', woorden: [
    ['目','め','oog','zn'],['耳','みみ','oor','zn'],['口','くち','mond','zn'],['手','て','hand','zn'],['足','あし','voet, been','zn'],['頭','あたま','hoofd','zn'],
    ['顔','かお','gezicht','zn'],['体','からだ','lichaam','zn'],['心','こころ','hart (gevoel)','zn'],['気持ち','きもち','gevoel','zn'],['痛い','いたい','pijnlijk','bn'],
    ['嬉しい','うれしい','blij','bn'],['悲しい','かなしい','verdrietig','bn'],['怖い','こわい','eng, bang','bn'],['疲れる','つかれる','moe worden','ww'],['病気','びょうき','ziekte, ziek','zn'],
    ['風邪','かぜ','verkoudheid','zn'],['薬','くすり','medicijn','zn'],
  ]},
  { id: 'v14', naam: 'Taal en leren', woorden: [
    ['日本語','にほんご','Japans (taal)','zn'],['英語','えいご','Engels','zn'],['言葉','ことば','woord; taal','zn'],['漢字','かんじ','kanji','zn'],['意味','いみ','betekenis','zn'],
    ['質問','しつもん','vraag','zn'],['答え','こたえ','antwoord','zn'],['宿題','しゅくだい','huiswerk','zn'],['試験','しけん','examen','zn'],['文','ぶん','zin','zn'],
    ['声','こえ','stem','zn'],['音','おと','geluid','zn'],['話','はなし','verhaal, gesprek','zn'],['練習','れんしゅう','oefening','zn'],['例えば','たとえば','bijvoorbeeld','bw'],
    ['簡単','かんたん','eenvoudig','na'],['大事','だいじ','belangrijk','na'],['習う','ならう','leren (van iemand)','ww'],
  ]},
  { id: 'v15', naam: 'Dagelijks leven', woorden: [
    ['仕事','しごと','werk','zn'],['休み','やすみ','vrije dag, vakantie','zn'],['旅行','りょこう','reis','zn'],['買い物','かいもの','boodschappen, winkelen','zn'],['映画','えいが','film','zn'],
    ['音楽','おんがく','muziek','zn'],['歌','うた','lied','zn'],['趣味','しゅみ','hobby','zn'],['ゲーム','ゲーム','game','zn'],['アニメ','アニメ','anime','zn'],
    ['漫画','まんが','manga, strip','zn'],['お風呂','おふろ','bad','zn'],['掃除','そうじ','schoonmaken','zn'],['散歩','さんぽ','wandeling','zn'],['約束','やくそく','afspraak, belofte','zn'],
    ['誕生日','たんじょうび','verjaardag','zn'],['結婚','けっこん','huwelijk','zn'],['週','しゅう','week','zn'],
  ]},
  { id: 'v16', naam: 'In gesprek', woorden: [
    ['そう','そう','zo, op die manier','bw'],['でも','でも','maar','vw'],['だから','だから','daarom','vw'],['それから','それから','en toen, daarna','vw'],['じゃあ','じゃあ','nou, dan','vw'],
    ['はじめまして','はじめまして','aangenaam (bij kennismaken)','uitdr'],['お願いします','おねがいします','alstublieft (bij een verzoek)','uitdr'],['ください','ください','geef me alstublieft','uitdr'],
    ['いただきます','いただきます','(gezegd voor het eten)','uitdr'],['ごちそうさま','ごちそうさま','dank voor het eten','uitdr'],['ただいま','ただいま','ik ben thuis','uitdr'],
    ['おかえり','おかえり','welkom thuis','uitdr'],['すごい','すごい','geweldig','bn'],['なるほど','なるほど','ik snap het','uitdr'],['ええと','ええと','eh... (nadenken)','uitdr'],
    ['本当','ほんとう','waar, echt','zn'],['よろしく','よろしく','(gezegd bij kennismaken of een gunst)','uitdr'],['大丈夫','だいじょうぶ','het gaat goed','na'],
  ]},
];

export const VOCAB_STATIONS = [];
export const VOCAB = [];
const seen = new Set();
let rank = 0;
for (const st of S) {
  const items = [];
  for (const [jp, kana, nl, pos] of st.woorden) {
    const key = jp + '|' + kana;
    if (seen.has(key)) continue; // dubbel woord: alleen de eerste houden
    seen.add(key);
    rank++;
    const item = { id: `v:${jp}`, type: 'vocab', jp, kana, nl, pos, station: st.id, stationName: st.naam, rank };
    items.push(item);
    VOCAB.push(item);
  }
  VOCAB_STATIONS.push({ id: st.id, naam: st.naam, items });
}
export const VOCAB_BY_ID = Object.fromEntries(VOCAB.map((v) => [v.id, v]));
