// Woordenschat tot en met JLPT N5, geordend in stations van ongeveer achttien woorden.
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
  // ---------- Vanaf hier: aanvulling tot de woordenschat van JLPT N5 ----------
  { id: 'v17', naam: 'Aanwijzen en vragen', woorden: [
    ['この','この','deze, dit (voor een woord)','vnw'],['その','その','die, dat (bij jou, voor een woord)','vnw'],['あの','あの','die daar (ver weg, voor een woord)','vnw'],['どの','どの','welke (voor een woord)','vnw'],
    ['こちら','こちら','deze kant; hier (beleefd)','vnw'],['そちら','そちら','die kant; daar (beleefd)','vnw'],['あちら','あちら','die kant daarginds (beleefd)','vnw'],['どちら','どちら','welke van de twee; waar (beleefd)','vnw'],
    ['どう','どう','hoe','bw'],['どんな','どんな','wat voor','vnw'],['どうして','どうして','waarom','bw'],['なぜ','なぜ','waarom (iets formeler)','bw'],['どなた','どなた','wie (beleefd)','vnw'],['いかが','いかが','hoe zou je het vinden (beleefd)','bw'],
    ['何か','なにか','iets','vnw'],['誰か','だれか','iemand','vnw'],['どうぞ','どうぞ','alsjeblieft, ga je gang','uitdr'],['どうも','どうも','bedankt (kort); erg','uitdr'],
  ]},
  { id: 'v18', naam: 'Familie van een ander', woorden: [
    ['お父さん','おとうさん','vader (aanspreken, of van een ander)','zn'],['お母さん','おかあさん','moeder (aanspreken, of van een ander)','zn'],['お兄さん','おにいさん','oudere broer (aanspreken, of van een ander)','zn'],['お姉さん','おねえさん','oudere zus (aanspreken, of van een ander)','zn'],
    ['おじいさん','おじいさん','opa; oude man','zn'],['おばあさん','おばあさん','oma; oude vrouw','zn'],['おじさん','おじさん','oom; meneer','zn'],['おばさん','おばさん','tante; mevrouw','zn'],
    ['両親','りょうしん','ouders','zn'],['兄弟','きょうだい','broers en zussen','zn'],['奥さん','おくさん','echtgenote (van een ander)','zn'],['ご主人','ごしゅじん','echtgenoot (van een ander)','zn'],
    ['男の子','おとこのこ','jongen','zn'],['女の子','おんなのこ','meisje','zn'],['大人','おとな','volwassene','zn'],['一人','ひとり','één persoon; alleen','tw'],['二人','ふたり','twee personen','tw'],['自分','じぶん','jezelf, zelf','vnw'],
  ]},
  { id: 'v19', naam: 'Dagen en dagdelen', woorden: [
    ['火曜日','かようび','dinsdag','zn'],['水曜日','すいようび','woensdag','zn'],['木曜日','もくようび','donderdag','zn'],['金曜日','きんようび','vrijdag','zn'],['土曜日','どようび','zaterdag','zn'],
    ['今朝','けさ','vanochtend','zn'],['今晩','こんばん','vanavond','zn'],['晩','ばん','avond','zn'],['夕方','ゆうがた','begin van de avond','zn'],['夕べ','ゆうべ','gisteravond, vannacht','zn'],
    ['おととい','おととい','eergisteren','zn'],['あさって','あさって','overmorgen','zn'],['毎晩','まいばん','elke avond','zn'],['毎週','まいしゅう','elke week','zn'],['次','つぎ','volgende','zn'],['半','はん','half (bij tijd)','zn'],['日','ひ','dag; zon','zn'],
  ]},
  { id: 'v20', naam: 'Maanden en jaren', woorden: [
    ['今月','こんげつ','deze maand','zn'],['来月','らいげつ','volgende maand','zn'],['先月','せんげつ','vorige maand','zn'],['毎月','まいつき','elke maand','zn'],
    ['今年','ことし','dit jaar','zn'],['来年','らいねん','volgend jaar','zn'],['去年','きょねん','vorig jaar','zn'],['毎年','まいとし','elk jaar','zn'],['おととし','おととし','twee jaar geleden','zn'],
    ['一月','いちがつ','januari','zn'],['四月','しがつ','april','zn'],['七月','しちがつ','juli','zn'],['九月','くがつ','september','zn'],['何月','なんがつ','welke maand','vnw'],['夏休み','なつやすみ','zomervakantie','zn'],['カレンダー','カレンダー','kalender','zn'],
  ]},
  { id: 'v21', naam: 'Tellen: dingen', woorden: [
    ['四つ','よっつ','vier (dingen)','tw'],['五つ','いつつ','vijf (dingen)','tw'],['六つ','むっつ','zes (dingen)','tw'],['七つ','ななつ','zeven (dingen)','tw'],['八つ','やっつ','acht (dingen)','tw'],['九つ','ここのつ','negen (dingen)','tw'],['十','とお','tien (dingen)','tw'],
    ['ゼロ','ゼロ','nul','tw'],['一番','いちばん','nummer één; het meest','bw'],['番号','ばんごう','nummer','zn'],['二十歳','はたち','twintig jaar oud','tw'],['一度','いちど','één keer','bw'],
    ['〜枚','まい','teller voor platte dingen (papier, shirts)','tw'],['〜本','ほん','teller voor lange dingen (flessen, pennen)','tw'],['〜人','にん','teller voor mensen','tw'],['〜歳','さい','... jaar oud','tw'],['〜回','かい','... keer','tw'],['〜階','かい','...e verdieping','tw'],
  ]},
  { id: 'v22', naam: 'De datum', woorden: [
    ['一日','ついたち','de eerste (van de maand)','tw'],['二日','ふつか','de tweede (van de maand); twee dagen','tw'],['三日','みっか','de derde (van de maand); drie dagen','tw'],['四日','よっか','de vierde (van de maand); vier dagen','tw'],['五日','いつか','de vijfde (van de maand); vijf dagen','tw'],
    ['六日','むいか','de zesde (van de maand); zes dagen','tw'],['七日','なのか','de zevende (van de maand); zeven dagen','tw'],['八日','ようか','de achtste (van de maand); acht dagen','tw'],['九日','ここのか','de negende (van de maand); negen dagen','tw'],['十日','とおか','de tiende (van de maand); tien dagen','tw'],
    ['二十日','はつか','de twintigste (van de maand)','tw'],['何日','なんにち','welke dag (van de maand)','vnw'],['何曜日','なんようび','welke dag (van de week)','vnw'],['何時','なんじ','hoe laat','vnw'],['〜時','じ','... uur (op de klok)','tw'],['〜分','ふん','... minuten','tw'],
  ]},
  { id: 'v23', naam: 'Werkwoorden III', woorden: [
    ['開く','あく','opengaan','ww'],['閉める','しめる','dichtdoen','ww'],['閉まる','しまる','dichtgaan','ww'],['つける','つける','aandoen (licht, tv)','ww'],['消す','けす','uitdoen; uitwissen','ww'],
    ['立つ','たつ','staan, opstaan','ww'],['座る','すわる','zitten, gaan zitten','ww'],['出かける','でかける','de deur uit gaan','ww'],['着く','つく','aankomen','ww'],['洗う','あらう','wassen','ww'],
    ['浴びる','あびる','(een douche) nemen','ww'],['磨く','みがく','poetsen','ww'],['洗濯する','せんたくする','de was doen','ww'],['掃除する','そうじする','schoonmaken (doen)','ww'],['散歩する','さんぽする','gaan wandelen','ww'],['できる','できる','kunnen; af zijn','ww'],['なる','なる','worden','ww'],['始める','はじめる','beginnen met iets','ww'],
  ]},
  { id: 'v24', naam: 'In huis', woorden: [
    ['台所','だいどころ','keuken','zn'],['玄関','げんかん','hal, voordeur','zn'],['お手洗い','おてあらい','toilet (netjes)','zn'],['庭','にわ','tuin','zn'],['階段','かいだん','trap','zn'],['アパート','アパート','flat, appartement','zn'],
    ['冷蔵庫','れいぞうこ','koelkast','zn'],['ベッド','ベッド','bed','zn'],['テーブル','テーブル','tafel','zn'],['電気','でんき','elektriciteit; lamp','zn'],['鍵','かぎ','sleutel','zn'],['シャワー','シャワー','douche','zn'],
    ['石鹸','せっけん','zeep','zn'],['本棚','ほんだな','boekenkast','zn'],['箱','はこ','doos','zn'],['ストーブ','ストーブ','kachel','zn'],['絵','え','tekening, schilderij','zn'],['物','もの','ding','zn'],
  ]},
  { id: 'v25', naam: 'Aan tafel', woorden: [
    ['食べ物','たべもの','eten (zelfst. nw.)','zn'],['飲み物','のみもの','drinken (zelfst. nw.), drankje','zn'],['昼ご飯','ひるごはん','middageten','zn'],['お弁当','おべんとう','lunchdoos, bento','zn'],['お菓子','おかし','snoep, koekjes','zn'],
    ['お皿','おさら','bord','zn'],['箸','はし','eetstokjes','zn'],['スプーン','スプーン','lepel','zn'],['フォーク','フォーク','vork','zn'],['ナイフ','ナイフ','mes','zn'],['コップ','コップ','glas, beker','zn'],['茶碗','ちゃわん','rijstkom','zn'],
    ['紅茶','こうちゃ','zwarte thee','zn'],['ジュース','ジュース','vruchtensap, frisdrank','zn'],['カレー','カレー','curry','zn'],['ケーキ','ケーキ','taart','zn'],['りんご','りんご','appel','zn'],['みかん','みかん','mandarijn','zn'],
  ]},
  { id: 'v26', naam: 'Smaak en ingrediënten', woorden: [
    ['砂糖','さとう','suiker','zn'],['塩','しお','zout','zn'],['醤油','しょうゆ','sojasaus','zn'],['バター','バター','boter','zn'],['牛肉','ぎゅうにく','rundvlees','zn'],['豚肉','ぶたにく','varkensvlees','zn'],['鶏肉','とりにく','kip (vlees)','zn'],
    ['まずい','まずい','vies (eten)','bn'],['冷たい','つめたい','koud (om aan te raken)','bn'],['熱い','あつい','heet (om aan te raken)','bn'],['欲しい','ほしい','willen hebben','bn'],['大好き','だいすき','dol op','na'],
    ['食堂','しょくどう','kantine, eetzaal','zn'],['喫茶店','きっさてん','koffiehuis','zn'],['メニュー','メニュー','menukaart','zn'],['注文する','ちゅうもんする','bestellen','ww'],['払う','はらう','betalen','ww'],['切る','きる','snijden, knippen','ww'],
  ]},
  { id: 'v27', naam: 'In de stad', woorden: [
    ['郵便局','ゆうびんきょく','postkantoor','zn'],['交番','こうばん','politiepost','zn'],['映画館','えいがかん','bioscoop','zn'],['デパート','デパート','warenhuis','zn'],['スーパー','スーパー','supermarkt','zn'],['コンビニ','コンビニ','buurtwinkel (24 uur open)','zn'],['本屋','ほんや','boekwinkel','zn'],['花屋','はなや','bloemenwinkel','zn'],
    ['大使館','たいしかん','ambassade','zn'],['建物','たてもの','gebouw','zn'],['所','ところ','plek, plaats','zn'],['入口','いりぐち','ingang','zn'],['出口','でぐち','uitgang','zn'],['橋','はし','brug','zn'],['角','かど','hoek (van de straat)','zn'],['村','むら','dorp','zn'],['エレベーター','エレベーター','lift','zn'],['プール','プール','zwembad','zn'],
  ]},
  { id: 'v28', naam: 'Links, rechts, rechtdoor', woorden: [
    ['右','みぎ','rechts','zn'],['左','ひだり','links','zn'],['東','ひがし','oost','zn'],['西','にし','west','zn'],['南','みなみ','zuid','zn'],['北','きた','noord','zn'],
    ['隣','となり','naast; de buren','zn'],['近く','ちかく','in de buurt','zn'],['間','あいだ','tussen','zn'],['横','よこ','opzij, naast','zn'],['そば','そば','vlak bij','zn'],['向こう','むこう','de overkant, daarginds','zn'],
    ['まっすぐ','まっすぐ','rechtdoor','bw'],['曲がる','まがる','afslaan','ww'],['渡る','わたる','oversteken','ww'],['止まる','とまる','stoppen, stilstaan','ww'],['地図','ちず','landkaart, plattegrond','zn'],['近い','ちかい','dichtbij','bn'],['遠い','とおい','ver','bn'],
  ]},
  { id: 'v29', naam: 'Vervoer en reizen', woorden: [
    ['バス','バス','bus','zn'],['地下鉄','ちかてつ','metro','zn'],['タクシー','タクシー','taxi','zn'],['飛行機','ひこうき','vliegtuig','zn'],['新幹線','しんかんせん','hogesnelheidstrein','zn'],['切符','きっぷ','kaartje (trein, bus)','zn'],['荷物','にもつ','bagage; pakje','zn'],['空港','くうこう','vliegveld','zn'],
    ['外国','がいこく','buitenland','zn'],['オランダ','オランダ','Nederland','zn'],['中国','ちゅうごく','China','zn'],['アメリカ','アメリカ','Amerika','zn'],['旅行する','りょこうする','reizen','ww'],['泊まる','とまる','overnachten','ww'],['乗り換える','のりかえる','overstappen','ww'],['飛ぶ','とぶ','vliegen','ww'],['かかる','かかる','duren; kosten','ww'],['ゆっくり','ゆっくり','langzaam, rustig','bw'],
  ]},
  { id: 'v30', naam: 'School', woorden: [
    ['大学','だいがく','universiteit','zn'],['高校','こうこう','middelbare school (bovenbouw)','zn'],['教室','きょうしつ','klaslokaal','zn'],['クラス','クラス','klas','zn'],['生徒','せいと','leerling','zn'],['留学生','りゅうがくせい','buitenlandse student','zn'],['授業','じゅぎょう','les','zn'],['テスト','テスト','toets','zn'],
    ['問題','もんだい','vraagstuk, probleem','zn'],['作文','さくぶん','opstel','zn'],['辞書','じしょ','woordenboek','zn'],['ノート','ノート','schrift','zn'],['鉛筆','えんぴつ','potlood','zn'],['ペン','ペン','pen','zn'],['紙','かみ','papier','zn'],['平仮名','ひらがな','hiragana','zn'],['片仮名','かたかな','katakana','zn'],['ページ','ページ','bladzijde','zn'],
  ]},
  { id: 'v31', naam: 'Werkwoorden IV', woorden: [
    ['答える','こたえる','antwoorden','ww'],['覚える','おぼえる','onthouden, uit je hoofd leren','ww'],['忘れる','わすれる','vergeten','ww'],['貸す','かす','uitlenen','ww'],['借りる','かりる','lenen (van iemand)','ww'],['返す','かえす','teruggeven','ww'],
    ['見せる','みせる','laten zien','ww'],['あげる','あげる','geven (aan een ander)','ww'],['もらう','もらう','krijgen','ww'],['くれる','くれる','geven (aan mij)','ww'],['入れる','いれる','erin doen','ww'],['出す','だす','eruit halen; inleveren','ww'],
    ['置く','おく','neerzetten, neerleggen','ww'],['取る','とる','pakken, nemen','ww'],['撮る','とる','een foto maken','ww'],['押す','おす','drukken, duwen','ww'],['引く','ひく','trekken','ww'],['売る','うる','verkopen','ww'],
  ]},
  { id: 'v32', naam: 'Hoe het eruitziet', woorden: [
    ['広い','ひろい','ruim, breed','bn'],['狭い','せまい','smal, krap','bn'],['明るい','あかるい','licht, helder','bn'],['暗い','くらい','donker','bn'],['重い','おもい','zwaar','bn'],['軽い','かるい','licht (van gewicht)','bn'],
    ['太い','ふとい','dik (rond)','bn'],['細い','ほそい','dun, slank','bn'],['厚い','あつい','dik (boek, jas)','bn'],['薄い','うすい','dun (papier); slap (smaak)','bn'],['低い','ひくい','laag','bn'],['丸い','まるい','rond','bn'],
    ['強い','つよい','sterk','bn'],['弱い','よわい','zwak','bn'],['若い','わかい','jong','bn'],['速い','はやい','snel','bn'],['汚い','きたない','vies, vuil','bn'],['同じ','おなじ','hetzelfde','na'],
  ]},
  { id: 'v33', naam: 'Kleuren', woorden: [
    ['色','いろ','kleur','zn'],['赤い','あかい','rood','bn'],['青い','あおい','blauw','bn'],['白い','しろい','wit','bn'],['黒い','くろい','zwart','bn'],['黄色い','きいろい','geel','bn'],['茶色い','ちゃいろい','bruin','bn'],
    ['緑','みどり','groen','zn'],['赤','あか','rood (de kleur zelf)','zn'],['青','あお','blauw (de kleur zelf)','zn'],['白','しろ','wit (de kleur zelf)','zn'],['黒','くろ','zwart (de kleur zelf)','zn'],['ピンク','ピンク','roze','zn'],['何色','なにいろ','welke kleur','vnw'],['着物','きもの','kimono','zn'],['花見','はなみ','kersenbloesem kijken','zn'],
  ]},
  { id: 'v34', naam: 'Kleren aantrekken', woorden: [
    ['シャツ','シャツ','overhemd, shirt','zn'],['セーター','セーター','trui','zn'],['コート','コート','lange jas','zn'],['上着','うわぎ','jas, jasje','zn'],['スカート','スカート','rok','zn'],['ズボン','ズボン','broek','zn'],['靴下','くつした','sokken','zn'],['帽子','ぼうし','hoed, pet','zn'],['眼鏡','めがね','bril','zn'],['ネクタイ','ネクタイ','stropdas','zn'],['財布','さいふ','portemonnee','zn'],['ハンカチ','ハンカチ','zakdoek','zn'],
    ['着る','きる','aantrekken (bovenlichaam)','ww'],['履く','はく','aantrekken (broek, schoenen)','ww'],['被る','かぶる','opzetten (hoed, pet)','ww'],['脱ぐ','ぬぐ','uittrekken','ww'],['かける','かける','ophangen; opzetten (bril); bellen','ww'],
  ]},
  { id: 'v35', naam: 'Hoe vaak en hoeveel', woorden: [
    ['いつも','いつも','altijd','bw'],['時々','ときどき','soms','bw'],['たいてい','たいてい','meestal','bw'],['あまり','あまり','niet zo (met ontkenning)','bw'],['少し','すこし','een beetje','bw'],['もっと','もっと','meer, nog meer','bw'],
    ['全部','ぜんぶ','alles','bw'],['大勢','おおぜい','veel mensen','bw'],['たぶん','たぶん','waarschijnlijk','bw'],['すぐ','すぐ','meteen','bw'],['だんだん','だんだん','geleidelijk, steeds meer','bw'],['ちょうど','ちょうど','precies, net','bw'],
    ['初めて','はじめて','voor het eerst','bw'],['後で','あとで','straks, later','bw'],['もう一度','もういちど','nog een keer','bw'],['もちろん','もちろん','natuurlijk','bw'],['一日','いちにち','één dag, de hele dag','zn'],['〜ぐらい','ぐらい','ongeveer','bw'],
  ]},
  { id: 'v36', naam: 'Zinnen verbinden', woorden: [
    ['そして','そして','en, bovendien','vw'],['しかし','しかし','echter (schrijftaal)','vw'],['では','では','welnu; dan (netjes)','vw'],['ですから','ですから','daarom (beleefd)','vw'],['それで','それで','en daardoor','vw'],['けれど','けれど','maar, hoewel','vw'],['初め','はじめ','het begin','zn'],['終わり','おわり','het einde','zn'],['後','あと','daarna; over','zn'],['先','さき','eerst; voor je uit','zn'],['〜ごろ','ごろ','rond (tijdstip)','bw'],['ほか','ほか','andere, de rest','zn'],['いろいろ','いろいろ','allerlei','na'],['ニュース','ニュース','nieuws','zn'],['お知らせ','おしらせ','mededeling','zn'],['特に','とくに','vooral','bw'],
  ]},
  { id: 'v37', naam: 'Lezen, kijken, luisteren', woorden: [
    ['新聞','しんぶん','krant','zn'],['雑誌','ざっし','tijdschrift','zn'],['ラジオ','ラジオ','radio','zn'],['カメラ','カメラ','camera','zn'],['メール','メール','e-mail','zn'],['切手','きって','postzegel','zn'],['葉書','はがき','ansichtkaart','zn'],['封筒','ふうとう','envelop','zn'],['ポスト','ポスト','brievenbus','zn'],
    ['ギター','ギター','gitaar','zn'],['歌う','うたう','zingen','ww'],['弾く','ひく','bespelen (piano, gitaar)','ww'],['コピーする','コピーする','kopiëren','ww'],['電話する','でんわする','bellen','ww'],['送る','おくる','sturen','ww'],['スポーツ','スポーツ','sport','zn'],['サッカー','サッカー','voetbal','zn'],['パーティー','パーティー','feest','zn'],
  ]},
  { id: 'v38', naam: 'Weer en dieren', woorden: [
    ['降る','ふる','vallen (regen, sneeuw)','ww'],['晴れる','はれる','opklaren, zonnig worden','ww'],['曇る','くもる','bewolkt worden','ww'],['吹く','ふく','waaien, blazen','ww'],['咲く','さく','bloeien','ww'],['鳴く','なく','geluid maken (dieren)','ww'],['晴れ','はれ','zonnig weer','zn'],['曇り','くもり','bewolkt weer','zn'],
    ['暖かい','あたたかい','warm (aangenaam)','bn'],['涼しい','すずしい','koel (aangenaam)','bn'],['季節','きせつ','seizoen','zn'],['動物','どうぶつ','dier','zn'],['牛','うし','koe','zn'],['馬','うま','paard','zn'],['池','いけ','vijver','zn'],['森','もり','bos','zn'],
  ]},
  { id: 'v39', naam: 'Beroepen', woorden: [
    ['医者','いしゃ','dokter','zn'],['会社員','かいしゃいん','kantoormedewerker','zn'],['店員','てんいん','winkelbediende','zn'],['警官','けいかん','politieagent','zn'],['銀行員','ぎんこういん','bankmedewerker','zn'],['主婦','しゅふ','huisvrouw','zn'],['外国人','がいこくじん','buitenlander','zn'],['〜さん','さん','meneer, mevrouw (achter een naam)','uitdr'],['方','かた','persoon (beleefd)','zn'],['皆さん','みなさん','iedereen (beleefd)','vnw'],
    ['勤める','つとめる','in dienst zijn bij','ww'],['会議','かいぎ','vergadering','zn'],['受付','うけつけ','receptie, balie','zn'],['お客さん','おきゃくさん','klant; gast','zn'],['親切','しんせつ','vriendelijk, behulpzaam','na'],['丁寧','ていねい','beleefd, zorgvuldig','na'],
  ]},
  { id: 'v40', naam: 'Bij de dokter', woorden: [
    ['鼻','はな','neus','zn'],['歯','は','tand','zn'],['喉','のど','keel','zn'],['背','せ','rug; lengte','zn'],['指','ゆび','vinger','zn'],['髪','かみ','haar (op je hoofd)','zn'],['熱','ねつ','koorts','zn'],['気分','きぶん','hoe je je voelt','zn'],
    ['吸う','すう','roken; inademen','ww'],['たばこ','たばこ','sigaret','zn'],['気をつける','きをつける','oppassen, voorzichtig zijn','ww'],['死ぬ','しぬ','doodgaan','ww'],['生まれる','うまれる','geboren worden','ww'],['治る','なおる','beter worden, genezen','ww'],['危ない','あぶない','gevaarlijk','bn'],['眠い','ねむい','slaperig','bn'],['丈夫','じょうぶ','sterk, stevig','na'],
  ]},
  { id: 'v41', naam: 'Wat vind je ervan', woorden: [
    ['面白い','おもしろい','interessant, grappig','bn'],['つまらない','つまらない','saai','bn'],['易しい','やさしい','makkelijk','bn'],['優しい','やさしい','aardig, lief','bn'],['うるさい','うるさい','lawaaierig','bn'],['素敵','すてき','prachtig, leuk','na'],['賑やか','にぎやか','levendig, druk','na'],['立派','りっぱ','indrukwekkend','na'],['嫌','いや','vervelend, niet willen','na'],['変','へん','raar','na'],['必要','ひつよう','nodig','na'],['大変','たいへん','zwaar, lastig','na'],['残念','ざんねん','jammer','na'],['親','おや','ouder (vader of moeder)','zn'],['夢','ゆめ','droom','zn'],['一生懸命','いっしょうけんめい','met alle inzet','bw'],
  ]},
  { id: 'v42', naam: 'Werkwoorden V', woorden: [
    ['泳ぐ','およぐ','zwemmen','ww'],['登る','のぼる','beklimmen','ww'],['並ぶ','ならぶ','in de rij staan','ww'],['並べる','ならべる','op een rij zetten','ww'],['渡す','わたす','overhandigen','ww'],['頼む','たのむ','vragen, bestellen','ww'],['困る','こまる','in de problemen zitten','ww'],['無くす','なくす','kwijtraken','ww'],['要る','いる','nodig hebben','ww'],['違う','ちがう','anders zijn; niet kloppen','ww'],
    ['差す','さす','opsteken (paraplu)','ww'],['貼る','はる','opplakken','ww'],['結婚する','けっこんする','trouwen','ww'],['練習する','れんしゅうする','oefenen','ww'],['質問する','しつもんする','een vraag stellen','ww'],['説明する','せつめいする','uitleggen','ww'],['捨てる','すてる','weggooien','ww'],['手伝う','てつだう','helpen','ww'],
  ]},
  { id: 'v43', naam: 'Beleefd blijven', woorden: [
    ['ごめんなさい','ごめんなさい','het spijt me','uitdr'],['失礼します','しつれいします','pardon (bij binnenkomen of weggaan)','uitdr'],['いらっしゃいませ','いらっしゃいませ','welkom (in een winkel)','uitdr'],['どういたしまして','どういたしまして','graag gedaan','uitdr'],['もしもし','もしもし','hallo (aan de telefoon)','uitdr'],['行ってきます','いってきます','ik ga (en kom weer terug)','uitdr'],['行ってらっしゃい','いってらっしゃい','tot straks (tegen wie weggaat)','uitdr'],['おめでとう','おめでとう','gefeliciteerd','uitdr'],['お大事に','おだいじに','beterschap','uitdr'],['お元気ですか','おげんきですか','hoe gaat het met u','uitdr'],['いいですよ','いいですよ','dat is goed, prima','uitdr'],['そうですね','そうですね','ja, inderdaad; eens even denken','uitdr'],['こちらこそ','こちらこそ','insgelijks, ik juist','uitdr'],['久しぶり','ひさしぶり','lang niet gezien','uitdr'],['乾杯','かんぱい','proost','uitdr'],['頑張る','がんばる','je best doen','ww'],
  ]},
];

export const VOCAB_STATIONS = [];
export const VOCAB = [];
const seen = new Set();
const ids = new Set();
let rank = 0;
for (const st of S) {
  const items = [];
  for (const [jp, kana, nl, pos] of st.woorden) {
    const key = jp + '|' + kana;
    if (seen.has(key)) continue; // dubbel woord: alleen de eerste houden
    seen.add(key);
    rank++;
    // Zelfde schrijfwijze, andere lezing (一日: ついたち of いちにち): dan hoort de lezing bij het id. Bestaande id's veranderen niet.
    const id = ids.has(`v:${jp}`) ? `v:${jp}/${kana}` : `v:${jp}`;
    ids.add(id);
    const item = { id, type: 'vocab', jp, kana, nl, pos, station: st.id, stationName: st.naam, rank };
    items.push(item);
    VOCAB.push(item);
  }
  VOCAB_STATIONS.push({ id: st.id, naam: st.naam, items });
}
export const VOCAB_BY_ID = Object.fromEntries(VOCAB.map((v) => [v.id, v]));
