// Nagebootste antwoorden van de AI-hulp, zodat de pagina's zonder sleutel en zonder kosten te testen zijn.
// Dezelfde vorm als de schema's in src/claude.js (tests/ai.mjs controleert dat).
const Z = (jp, nl) => ({ jp, nl });
const les = (b) => {
  const n = (b.history || []).filter((m) => m.role === 'user').length;
  if (!n) return { zeg: 'Welkom! We oefenen dit stap voor stap.', oordeel: 'geen', beter: '', opdracht: 'Zeg in het Japans: Ik wil sushi eten.', nummer: 1, taal: 'ja', klaar: false };
  if (n === 1) return { zeg: 'Bijna. Kijk nog eens naar het werkwoord: wat komt er voor たい?', oordeel: 'bijna', beter: '', opdracht: 'Zeg in het Japans: Ik wil sushi eten.', nummer: 1, taal: 'ja', klaar: false };
  if (n === 2) return { zeg: 'Klopt. Je haalde ます eraf en zette er たい achter.', oordeel: 'goed', beter: 'すしを食[た]べたいです。', opdracht: 'Wat betekent 日本[にほん]に行[い]きたいです?', nummer: 2, taal: 'nl', klaar: false };
  return { zeg: 'Goed gedaan. たい zit erin; let nog op de ontkenning たくない.', oordeel: 'goed', beter: '', opdracht: '', nummer: 2, taal: 'ja', klaar: true };
};
const ANTWOORD = {
  les,
  chat: (b) => ({ reply: Z('いらっしゃいませ。何[なに]にしますか。', 'Welkom. Wat wilt u hebben?'), feedback: (b.history || []).length > 2 ? { fout: true, uitleg: 'Bij iets bestellen gebruik je を.', beter: 'コーヒーをください。' } : { fout: false, uitleg: '', beter: '' }, suggestions: [Z('コーヒーをください。', 'Koffie, alstublieft.'), Z('お茶[ちゃ]をください。', 'Thee, alstublieft.')] }),
  verslag: (b) => ({ doelen: (b.goals || []).map((_, i) => i < 2), goed: 'Je bestelde duidelijk met をください.', tip: 'Oefen het vragen naar de prijs met いくらですか.', zinnen: [Z('全部[ぜんぶ]でいくらですか。', 'Hoeveel is het samen?'), Z('ありがとうございました。', 'Dank u wel.')] }),
  nakijk: () => ({ goed: true, uitleg: 'Ook goed: je liet het onderwerp weg.', beter: '日本語[にほんご]を勉強[べんきょう]します。' }),
  dagboek: () => ({ beter: [Z('今日[きょう]は寿司[すし]を食[た]べました。', 'Vandaag heb ik sushi gegeten.'), Z('とても美味[おい]しかったです。', 'Het was erg lekker.')], punten: [{ fout: 'おいしいでした', goed: '美味[おい]しかったです', uitleg: 'Een い-woord krijgt zelf de verleden tijd: い wordt かった.' }], goed: 'Je gebruikte を goed bij 食べました.', verder: '誰[だれ]と食[た]べましたか。' }),
  story: () => ({ title: Z('公園[こうえん]で', 'In het park'), lines: [Z('今日[きょう]は公園[こうえん]に行[い]きました。', 'Vandaag ging ik naar het park.')], words: [], questions: [] }),
};
module.exports = {
  ANTWOORD,
  // Onderschept /api/claude in een Playwright-context. Geeft de binnengekomen verzoeken terug.
  async nepAi(ctx, { stuk = () => false } = {}) {
    const gevraagd = [];
    await ctx.route('**/api/claude', (r) => {
      const b = r.request().postDataJSON();
      gevraagd.push(b);
      if (stuk(b)) return r.fulfill({ status: 502, json: { error: 'De AI-hulp gaf een fout. Probeer het opnieuw.' } });
      return r.fulfill({ json: ANTWOORD[b.task]?.(b) ?? {} });
    });
    return gevraagd;
  },
};
