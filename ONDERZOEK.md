# Waarom Kotobasen zo werkt

Een samenvatting van het onderzoek achter de app: wat we weten over Japans (en talen in het algemeen) leren, hoe zeker dat is, en wat de app ermee doet. Uitgangspunt waren de twee Tofugu-gidsen voor hiragana en katakana en een video over leren door onderdompeling (Krashen, Anki, eerst kana, Tae Kim, veel luisteren). Die adviezen zijn hieronder getoetst aan wat in de literatuur staat.

Kort gezegd: de app doet het deel dat je goed kunt oefenen met een computer (schrift, woorden, basisgrammatica) zo efficiënt mogelijk, zodat je snel genoeg kent om echt Japans te gaan lezen en luisteren. Dat lezen en luisteren blijft het belangrijkste werk, en dat doe je buiten de app.

---

## 1. Herhalen vlak voordat je vergeet

**Wat we weten.** Gespreid herhalen werkt beter dan alles in één keer stampen. Dat is een van de best onderbouwde effecten uit de geheugenpsychologie. Ook bij woorden in een tweede taal helpt een grotere pauze tussen herhalingen, mits je het woord dan nog net kunt ophalen ([Applied Psycholinguistics, over het "lag effect" bij L2-woordenschat](https://www.cambridge.org/core/product/4D03D1F5169B719D90F14BBE474015F5)).

**Welk algoritme.** Anki gebruikte jarenlang SM-2, een vuistregel uit de jaren tachtig. Het nieuwere FSRS schat per kaart hoe stabiel de herinnering is en hoe moeilijk de kaart voor jou is, en kiest dan het moment waarop je kans om het nog te weten op een gekozen niveau zit (standaard 90%). In een open vergelijking op miljoenen herhalingen voorspelt FSRS beter dan SM-2 wanneer iemand iets vergeet ([benchmark van spaced-repetition-algoritmes](https://expertium.github.io/Benchmark.html)). Anki zegt zelf dat je met FSRS voor dezelfde onthoudkans minder herhalingen nodig hebt ([Anki-handleiding](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm)).

**Wat de app doet.**
- Elke kana, elk woord en elke grammaticales is een FSRS-6-kaart, met de standaardgewichten van [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs).
- Nieuwe stof komt na 1 en 10 minuten terug, en in dezelfde rit nog een keer als je hem fout had.
- Je kiest zelf hoe goed je het wilt onthouden: 85, 90 of 95%.
- De herhalingen van vandaag worden gesorteerd op hoe bijna-vergeten ze zijn.

## 2. Jezelf overhoren in plaats van herlezen

**Wat we weten.** Iets uit je geheugen ophalen versterkt het meer dan het nog eens lezen. Meta-analyses vinden dit effect breed, ook bij woordenschat (Adesope e.a. 2017; Webb, Yanagisawa & Uchihara 2020 over manieren om woorden te leren). Het werkt het best als het ophalen moeite kost maar meestal lukt: een "wenselijke moeilijkheid".

**Wat de app doet.**
- Na een korte introductie volgt altijd meteen een vraag. Er is geen scherm waar je alleen leest.
- Vragen worden zwaarder naarmate je iets beter kent: eerst herkennen uit vier keuzes, dan zelf typen, dan omgekeerd (van betekenis naar Japans) en luisteren.
- "Weet ik niet" is altijd een knop. Gokken vertroebelt het beeld van wat je kent; eerlijk "weet ik niet" levert sneller het goede herhaalmoment op.

## 3. Je niveau schatten en de vraag daarop afstemmen

**Wat we weten.** Taken die net iets boven je huidige niveau liggen, leveren het meeste op. Toetsen die zich aanpassen aan je antwoorden (adaptief toetsen, op basis van itemresponstheorie) bepalen iemands niveau met veel minder vragen dan een vaste toets.

**Wat de app doet.**
- Per onderdeel (kana, woorden, grammatica) houdt een eenvoudig Elo/Rasch-model bij hoe sterk je bent, en per kaart hoe moeilijk die is. Daarmee voorspelt de app je kans op een goed antwoord en kiest hij de vraagvorm.
- De app beoordeelt antwoorden zelf: goed én snel telt als "makkelijk", goed maar traag als "goed", fout als "opnieuw". Je kunt dat altijd overrulen met "Toch goed rekenen", "Ik gokte" of "Te makkelijk".
- De hoeveelheid nieuwe stof per dag past zich aan: minder als je de laatste week onder de 75% scoort of als er veel herhalingen openstaan, meer als het goed gaat. Nooit meer dan 20; daarboven lopen de herhalingen bij bijna iedereen uit de hand.
- De plaatsingstoets bij de start stopt een onderdeel na twee mislukte stations op rij en gaat sneller als je alles goed hebt. Wat je al kende, komt later één keer ter controle langs.

## 4. Eerst kana, met ezelsbruggetjes

**Wat we weten.** Bijna alle methodes en docenten beginnen met hiragana, en dat is verstandig: zonder kana kun je geen Japans lezen en blijf je afhankelijk van romaji, wat je uitspraak scheef trekt. Over ezelsbruggetjes (een plaatje of verhaaltje bij elk teken, zoals Tofugu doet) is het bewijs positief maar bescheiden. Matsunaga (2003) vond dat beeld-plus-klank-ezelsbruggetjes leerders met een Latijns alfabet sneller hiragana lieten leren ([Matsunaga, Sekai no Nihongo Kyōiku 13](https://jpf.repo.nii.ac.jp/record/337/files/Sekai13_matsunaga.pdf)). Bij katakana, als men hiragana al kent, was het voordeel kleiner of afwezig. Ander onderzoek vindt vooral voordeel op korte termijn ([JALT Journal, over ezelsbruggetjes voor Japans schrift](https://jalt-publications.org/jj/articles/2624-using-mnemonics-facilitate-learning-japanese-script-characters); [Kondo 2011](https://ceas.yale.edu/sites/default/files/files/events/past/20110611jltane_kondo.pdf)).

Conclusie: ezelsbruggetjes helpen je over de eerste drempel, en daarna doet herhalen het werk. Zelf bedachte ezelsbruggetjes blijven vaak beter hangen dan kant-en-klare.

**Wat de app doet.**
- Elk kana heeft een Nederlands ezelsbruggetje en een uitspraakuitleg voor Nederlandstaligen. De ezelsbruggetjes volgen de beelden uit de boeken *Learn Hiragana* en *Learn Katakana* van Tofugu, in eigen Nederlandse woorden; de tekeningen erbij zijn zelf gemaakt (het echte teken, met eromheen het beeld en het belangrijke deel in rood). Beeld plus klank is precies wat Matsunaga onderzocht.
- Bij de introductie kun je meteen je eigen ezelsbruggetje opschrijven; dat zie je daarna in plaats van het standaardbeeld, omdat zelf bedachte beelden beter blijven hangen.
- Na hiragana komen eerst 40 woorden die je ermee kunt lezen, en dan pas katakana. Zo gebruik je de tekens meteen, en katakana (vooral leenwoorden) heeft minder haast.
- Hiragana en katakana leer je na elkaar, niet door elkaar. Afwisselen helpt om dingen uit elkaar te houden die je al een beetje kent, maar twee tekens voor dezelfde klank tegelijk leren geeft vooral verwarring en meer werk per dag. Dat is een keuze van de app, geen harde uitkomst uit onderzoek.
- Je leert elk kana ook schrijven, in de goede streekvolgorde (animatie bij de introductie, daarna overtrekken, en schrijven en dictee bij het herhalen, als je de klank al herkent). Schrijven dwingt je de vorm zelf op te halen in plaats van te herkennen, en die moeite is wat het geheugen versterkt (zie "ophalen versterkt" hierboven).
- Kana komen per rij binnen (あいうえお, dan かきくけこ), in kleine porties.
- Je kunt kana ook in handschriftstijl laten zien, zodat je niet alleen het computerlettertype herkent.
- Bij "Lastig" kun je je eigen ezelsbruggetje schrijven, of de AI om een voorstel vragen.
- Woorden komen pas als je de kana kent waarmee ze geschreven worden, zodat je ze vanaf het begin in kana leest.

## 5. Dingen die op elkaar lijken: naast elkaar zetten

**Wat we weten.** Bij categorieën die je makkelijk door elkaar haalt, helpt het om ze afwisselend en vlak na elkaar te oefenen (interleaving) in plaats van in blokken. Een meta-analyse vond een duidelijk effect juist bij sterk gelijkende categorieën ([Brunmair & Richter 2019](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf)). Een systematische review komt tot een vergelijkbare, iets voorzichtiger conclusie ([Firth e.a. 2021](https://strathprints.strath.ac.uk/75711/7/Firth_etal_RE_2021_A_systematic_review_of_interleaving.pdf)). Bij kana zijn de bekende struikelblokken シ/ツ, ソ/ン, ぬ/め, わ/ね/れ en さ/ち.

**Wat de app doet.**
- Hij onthoudt welk fout antwoord je kiest. Kies je twee keer あ waar お hoort, dan is dat een verwisseling.
- Die verwisselingen komen als "Verschil zien" in je rit: beide tekens naast elkaar, met wat het verschil is, en dan een vraag waarin je moet kiezen.
- Bij meerkeuzevragen zijn de foute opties vaker tekens die jij persoonlijk verwart.
- Kaarten die je steeds vergeet (in Anki heet dat een "leech") komen bij "Lastig" te staan, met een voorstel om er een eigen ezelsbruggetje bij te maken.

## 6. Begrijpelijke input: veel lezen en luisteren

**Wat we weten.** Krashens idee dat je een taal vooral oppikt door veel input te begrijpen die net iets boven je niveau ligt, is breed geaccepteerd als kern. Wel is er kritiek op de sterkste versie (dat input genoeg is en uitleg en oefenen niets toevoegen). Swain liet zien dat zelf iets moeten zeggen je dwingt op te letten op de vorm (de output-hypothese), en Long dat gesprekken waarin je betekenis moet onderhandelen input begrijpelijker maken (de interactie-hypothese). Ook bewust grammatica leren helpt aantoonbaar, vooral bij volwassenen en vooral als je het daarna veel tegenkomt.

Om een tekst zonder hulp te kunnen volgen moet je ongeveer 95 tot 98% van de woorden kennen (Nation 2006; Laufer & Ravenhorst-Kalovski 2010). Voor luisteren ligt de grens wat lager, rond 95% (van Zeeland & Schmitt 2013). Met een paar honderd woorden is echte Japanse input dus nog grotendeels onbegrijpelijk. Daarom is het zinvol om de eerste woorden en de basisgrammatica gericht te leren.

**De adviezen uit de video, getoetst.**

| Advies | Oordeel |
|---|---|
| Eerst kana leren | Klopt. Snel en noodzakelijk. |
| Anki / gespreid herhalen | Klopt. FSRS is de betere versie. |
| Basisgrammatica uit een gids als Tae Kim | Klopt. Uitleg versnelt het begrip van input, vooral bij volwassenen. |
| Veel luisteren, ook passief op de achtergrond | Deels. Actief, begrepen luisteren levert veel op. Achtergrondgeluid dat je niet volgt, levert weinig op, al went je oor aan de klanken. |
| Dubbelzinnigheid verdragen, niet alles opzoeken | Klopt. Raden uit context is hoe je woorden oppikt; alles opzoeken maakt lezen traag en saai. |
| Spreken uitstellen tot je veel input hebt gehad | Omstreden. Er is geen bewijs dat vroeg spreken schaadt; output helpt juist om gaten te zien. Wel hoeft het niet de eerste weken. |
| Let vroeg op toonhoogte-accent | Zinvol. Gerichte luistertraining verbetert de waarneming van het Japanse toonhoogte-accent ([Hirano-Cook 2011](https://kuscholarworks.ku.edu/bitstream/1808/8022/1/HiranoCook_ku_0099D_11708_DATA_1.pdf); [Studies in Second Language Acquisition](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/second-and-third-language-learners-sensitivity-to-japanese-pitch-accent-is-additive/DD55DD75A260E90EBC312A93C4ADDEBE/share/712ae42267cf3813d6c9b0d54d74734cea05551e)). |

**Wat de app doet.**
- Bij elk woord en elke voorbeeldzin kun je Japanse spraak horen, en sommige vragen zijn alleen te luisteren.
- Zodra je ongeveer 30 woorden kent, kun je een leesverhaal laten maken dat vooral woorden gebruikt die jij kent, plus hooguit twee nieuwe. De vertaling staat er verborgen bij.
- Onder **Oefenen** staan zestien teksten met vragen en 56 luisteropgaven die geen AI nodig hebben.
- Bij **Gesprek voeren** praat je in het Japans met een AI-gesprekspartner in tien situaties, elk met een paar doelen. Die praat op jouw niveau, met woorden en grammatica die je al hebt geleerd, en geeft na elke beurt korte, vriendelijke feedback op wat je schreef. Dat is de output-hypothese in de praktijk: zelf moeten formuleren laat je opmerken wat je nog niet kunt. Fouten maken is hier zonder risico.
- Uitspreekoefeningen met de microfoon kun je aanzetten, voor woorden die je al goed kent.
- De app zegt er eerlijk bij dat luisteren naar en lezen van echt Japans het belangrijkste is, en dat de app je daar sneller klaar voor maakt.

## 7. Elke dag een beetje

**Wat we weten.** Korte, regelmatige sessies werken beter dan lange, onregelmatige. Gamification-elementen als reeksen kunnen motiveren, maar kunnen ook stress geven ("mijn reeks is kapot, dan stop ik maar").

**Wat de app doet.**
- Een rit duurt van een paar minuten tot een kwartier, en de app zegt vooraf hoe lang.
- Je krijgt een stempel in je stempelboek, zoals de stationsstempels in Japan. Een gemiste dag wordt niet afgestraft: er is geen "reeks kwijt"-melding en geen achterstand die zich opstapelt in nieuwe stof.
- Te veel openstaande herhalingen? Dan komt er minder nieuwe stof bij, zodat je weer bijkomt.

---

## 8. Wat je nodig hebt voor JLPT N5

**Wat we weten.** Het examen heeft drie delen: woorden en kanji (20 minuten), grammatica en lezen (40 minuten) en luisteren (30 minuten). Je slaagt met 80 van de 180 punten, en daarbinnen minstens 38 van 120 voor taal en lezen samen en minstens 19 van 60 voor luisteren. Wie nooit luistert, kan dus zakken met een volle woordenschat. Alles is meerkeuze; spreken en schrijven worden niet getoetst.

Sinds 2010 bestaat er geen officiële lijst meer. Gangbare schattingen voor N5 zijn ongeveer 800 woorden, ongeveer 100 kanji en rond de 50 tot 80 grammaticapunten.

**Wat de app doet.**
- De lijnen dekken die schattingen: 783 woorden, 104 kanji en 56 grammaticalessen.
- De N5-meter telt niet wat je ooit zag of net nog wist, maar hoe stevig het zit: vol telt iets pas als je het ongeveer een maand onthoudt. Lezen en schrijven van kana worden apart bijgehouden. Lezen en luisteren tellen pas mee als je het doet.
- Het proefexamen heeft dezelfde drie delen en vraagvormen. Het aantal vragen per vorm is gekozen naar hoe het examen bekendstaat en is niet bij de bron nagekeken.
- De uitslag is een schatting: het echte examen gebruikt een eigen puntenschaal.
- Spreken en schrijven staan niet op het examen, maar zitten er wel in: zelf iets formuleren laat zien wat je nog niet kunt (zie 6).

---

## Wat deze versie (nog) niet doet

- **Toonhoogte-accent** apart trainen. Je hoort het wel in de spraak, maar het accent wordt niet getoond of getoetst.
- **Een tracker voor onderdompeling** (uren luisteren en lezen buiten de app).
- De rest van de plannen staat in [ROUTEKAART.md](ROUTEKAART.md).

## Bronnen

- [Benchmark van spaced-repetition-algoritmes (open-spaced-repetition)](https://expertium.github.io/Benchmark.html)
- [Anki-handleiding: welk herhaalalgoritme](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm)
- [ts-fsrs, implementatie van FSRS](https://github.com/open-spaced-repetition/ts-fsrs)
- [Lag effect bij L2-woordenschat, Applied Psycholinguistics](https://www.cambridge.org/core/product/4D03D1F5169B719D90F14BBE474015F5)
- [Matsunaga 2003, ezelsbruggetjes voor hiragana](https://jpf.repo.nii.ac.jp/record/337/files/Sekai13_matsunaga.pdf)
- [JALT Journal: ezelsbruggetjes voor Japans schrift](https://jalt-publications.org/jj/articles/2624-using-mnemonics-facilitate-learning-japanese-script-characters)
- [Kondo 2011, kana leren](https://ceas.yale.edu/sites/default/files/files/events/past/20110611jltane_kondo.pdf)
- [Brunmair & Richter 2019, meta-analyse interleaving](https://www.psychologie.uni-wuerzburg.de/fileadmin/06020400/2019/Brunmair_Richter_in_press__2019_META-ANALYSIS_OF_INTERLEAVED_LEARNING.pdf)
- [Firth e.a. 2021, systematische review interleaving](https://strathprints.strath.ac.uk/75711/7/Firth_etal_RE_2021_A_systematic_review_of_interleaving.pdf)
- [Hirano-Cook 2011, training van het toonhoogte-accent](https://kuscholarworks.ku.edu/bitstream/1808/8022/1/HiranoCook_ku_0099D_11708_DATA_1.pdf)
- [Gevoeligheid voor Japans toonhoogte-accent bij L2- en L3-leerders, SSLA](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/second-and-third-language-learners-sensitivity-to-japanese-pitch-accent-is-additive/DD55DD75A260E90EBC312A93C4ADDEBE/share/712ae42267cf3813d6c9b0d54d74734cea05551e)
- [Loschky: begrijpelijke input en tweedetaalverwerving](https://www.k-state.edu/psych/vcl/documents/Loschky_2004_Comprehensible%20input%20and%20second%20language%20acquisition.pdf)
- Zonder link: Adesope, Trevisan & Sundararajan (2017), meta-analyse over oefentoetsen; Webb, Yanagisawa & Uchihara (2020), meta-analyse over woordenschatoefeningen; Nation (2006) en Laufer & Ravenhorst-Kalovski (2010) over woorddekking bij lezen; van Zeeland & Schmitt (2013) over woorddekking bij luisteren; Swain (1985) over output; Long (1996) over interactie.
