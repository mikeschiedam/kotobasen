// Aanroep van de Claude API (Haiku) namens de app, als onderdeel van de Cloudflare Worker (zie worker.js): POST /api/claude
// Roept de Claude API (Haiku) aan namens de app. De API-sleutel staat als geheime variabele in Cloudflare
// (ANTHROPIC_API_KEY) en komt nooit in de browser.
//
// Beveiliging:
// - Alleen vaste taken (geen vrije prompts), met korte invoer.
// - Als SUPABASE_URL en SUPABASE_ANON_KEY als variabelen zijn ingesteld, moet de gebruiker ingelogd zijn.
//
// Er wordt rechtstreeks met fetch gewerkt (geen npm-pakket), zodat er geen build-stap nodig is.

const MODEL = 'claude-haiku-5-5';
const API = 'https://api.anthropic.com/v1/messages';

const SYSTEM = `Je bent de leerhulp in Kotobasen, een app waarmee Nederlandstaligen Japans leren vanaf nul.
Schrijf in eenvoudig, vriendelijk Nederlands, zonder Engelse woorden als een Nederlands woord bestaat.
Wees kort en concreet. Japanse tekst schrijf je correct en natuurlijk, zoals een moedertaalspreker het zou zeggen.
Notatie voor leeshulp: zet bij elk kanji-woord de lezing in hiragana tussen blokhaken direct erachter, bijvoorbeeld 学生[がくせい]. Kana krijgt geen blokhaken.`;

const clip = (s, n) => String(s ?? '').slice(0, n);
const list = (a, n, m) => (Array.isArray(a) ? a.slice(0, n).map((x) => clip(x, m)) : []);

function schema(props, required = Object.keys(props)) {
  return { type: 'object', properties: props, required, additionalProperties: false };
}
const LINE = schema({ jp: { type: 'string' }, nl: { type: 'string' } });
const WORD = schema({ jp: { type: 'string' }, kana: { type: 'string' }, nl: { type: 'string' } });

const TASKS = {
  mnemonic(b) {
    const wat = b.kind === 'kana'
      ? `de ${clip(b.script, 10)} ${clip(b.kana, 4)} (klank: ${clip(b.romaji, 6)})${b.confusedWith?.length ? `. De leerder verwart het met: ${list(b.confusedWith, 4, 4).join(', ')}. Laat duidelijk zien hoe je ze uit elkaar houdt` : ''}`
      : `het woord ${clip(b.word, 20)} (lezing ${clip(b.reading, 30)}), betekenis "${clip(b.meaning, 80)}"`;
    return {
      prompt: `Bedenk één beeldend, grappig ezelsbruggetje in het Nederlands voor ${wat}. Koppel de vorm (of de klank) aan iets dat een Nederlander kent. Maximaal twee zinnen.`,
      schema: schema({ text: { type: 'string' } }),
      max: 400,
    };
  },
  explain(b) {
    return {
      prompt: `Grammaticales: "${clip(b.lesson, 60)}".\nOefening: ${clip(b.exercise, 160)}\nGoed antwoord: ${clip(b.correct, 80)}\nAntwoord van de leerder: ${clip(b.given, 80) || '(geen antwoord)'}\n\nLeg in twee tot vier korte zinnen uit waarom het goede antwoord klopt${b.given ? ' en waarom het antwoord van de leerder hier niet past' : ''}. Geen opsommingstekens.`,
      schema: schema({ text: { type: 'string' } }),
      max: 600,
    };
  },
  sentences(b) {
    return {
      prompt: `Geef twee korte, natuurlijke voorbeeldzinnen met het woord ${clip(b.word, 20)} (${clip(b.reading, 30)}, "${clip(b.meaning, 80)}").\nGebruik verder zoveel mogelijk alleen deze woorden die de leerder al kent: ${list(b.known, 80, 20).join('、')}.\nBeleefde vorm (です/ます). Geef bij elke zin een Nederlandse vertaling.`,
      schema: schema({ sentences: { type: 'array', items: LINE } }),
      max: 800,
    };
  },
  chat(b) {
    const beurten = Array.isArray(b.history) ? b.history.slice(-12) : [];
    const messages = [{ role: 'user', content: '(Begin het gesprek.)' }];
    for (const m of beurten) {
      const role = m?.role === 'user' ? 'user' : 'assistant';
      const content = clip(m?.text, 300).trim();
      if (!content) continue;
      const laatste = messages[messages.length - 1];
      if (laatste.role === role) laatste.content += '\n' + content; else messages.push({ role, content });
    }
    if (messages[messages.length - 1].role !== 'user') messages.push({ role: 'user', content: '(Ga verder.)' });
    return {
      system: `\n\nJe speelt nu een gesprekspartner voor een beginner die Japans oefent.\nSituatie: ${clip(b.scenario, 200) || 'een gewoon, vriendelijk gesprek'}.\nNiveau van de leerder: ${clip(b.level, 60) || 'beginner'}.\nWoorden die de leerder kent: ${list(b.known, 120, 20).join('、') || 'bijna nog geen'}.\nGrammatica die de leerder kent: ${list(b.grammar, 20, 40).join(', ') || 'alleen です en de basis'}.\n\nRegels:\n- Blijf in je rol en praat in beleefd, natuurlijk Japans (です/ます), met één of twee korte zinnen. Gebruik vooral woorden en grammatica van de leerder; hooguit één nieuw woord per beurt.\n- Stel aan het eind meestal één eenvoudige vraag, zodat het gesprek doorgaat.\n- reply.jp is je Japanse antwoord met leeshulp bij kanji (blokhaken), reply.nl de Nederlandse vertaling.\n- feedback gaat over het laatste bericht van de leerder. Zet fout op true alleen bij een echte fout in woordkeuze, grammatica of spelling die het begrip schaadt. Laat kleine dingen (zoals ontbrekende punten of een andere maar goede formulering) zitten. Bij fout: uitleg is één korte, vriendelijke Nederlandse zin en beter is de verbeterde Japanse zin (met blokhaken bij kanji). Schreef de leerder Nederlands of romaji, help dan met de Japanse zin in beter, met fout op true. Bij het eerste bericht of als alles goed is: fout false, uitleg en beter leeg.\n- suggestions: twee of drie korte antwoorden die de leerder zou kunnen geven, op zijn niveau, elk met Nederlandse vertaling.\n- Als de leerder iets vraagt buiten het oefenen of iets onfatsoenlijks, leid het vriendelijk terug naar het gesprek.`,
      messages,
      schema: schema({
        reply: LINE,
        feedback: schema({ fout: { type: 'boolean' }, uitleg: { type: 'string' }, beter: { type: 'string' } }),
        suggestions: { type: 'array', items: LINE },
      }),
      max: 900,
    };
  },
  story(b) {
    return {
      prompt: `Schrijf een heel kort verhaal (5 tot 8 korte zinnen) voor een beginner. Niveau: ${clip(b.level, 60)}.\n${b.topic ? `Onderwerp: ${clip(b.topic, 60)}.\n` : ''}Gebruik bijna alleen woorden uit deze lijst die de leerder kent: ${list(b.known, 150, 20).join('、')}.\nJe mag hooguit twee nieuwe woorden gebruiken; zet die in new_words.\nGrammatica die de leerder kent: ${list(b.grammar, 20, 40).join(', ') || 'alleen です en de basis'}. Gebruik beleefde vormen (です/ます) en eenvoudige zinsbouw.\nGeef een titel en per zin de Japanse tekst en een Nederlandse vertaling.`,
      schema: schema({ title: { type: 'string' }, lines: { type: 'array', items: LINE }, new_words: { type: 'array', items: WORD } }),
      max: 2000,
    };
  },
};

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function isLoggedIn(request, env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return true; // geen accounts ingesteld: open
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const r = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/user`, { headers: { Authorization: auth, apikey: env.SUPABASE_ANON_KEY } });
  return r.ok;
}

export async function onRequestPost({ request, env }) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'De AI-hulp is nog niet ingesteld: voeg ANTHROPIC_API_KEY toe in Cloudflare (zie README, stap 5).' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Ongeldig verzoek.' }, 400); }
  const make = TASKS[body?.task];
  if (!make) return json({ error: 'Onbekende taak.' }, 400);
  if (!(await isLoggedIn(request, env))) return json({ error: 'Log in om de AI-hulp te gebruiken.' }, 401);

  const t = make(body);
  let res;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2026-10-21' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: t.max + 1500, // ruimte voor het (korte) nadenken van het model
        system: SYSTEM + (t.system || ''),
        output_config: { effort: 'low', format: { type: 'json_schema', schema: t.schema } },
        messages: t.messages || [{ role: 'user', content: t.prompt }],
      }),
    });
  } catch {
    return json({ error: 'De AI-dienst is nu niet bereikbaar. Probeer het later opnieuw.' }, 502);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const status = res.status === 429 ? 429 : 502;
    const msg = res.status === 429 ? 'Het is even te druk bij de AI-hulp. Probeer het over een minuut opnieuw.' : res.status === 401 ? 'De API-sleutel in Cloudflare klopt niet.' : 'De AI-hulp gaf een fout. Probeer het opnieuw.';
    console.log('Claude API fout', res.status, data?.error?.type, data?.error?.message);
    return json({ error: msg }, status);
  }
  if (data.stop_reason === 'refusal') return json({ error: 'Hier kan de AI-hulp niet bij helpen. Probeer een ander onderwerp.' }, 422);
  if (data.stop_reason === 'max_tokens') return json({ error: 'Het antwoord werd te lang. Probeer het opnieuw.' }, 502);
  const text = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  try {
    return json(JSON.parse(text));
  } catch {
    return json({ error: 'Het antwoord van de AI-hulp was onleesbaar. Probeer het opnieuw.' }, 502);
  }
}

