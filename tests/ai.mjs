// Controleert de AI-taken op de server zonder sleutel en zonder kosten: node tests/ai.mjs
// Klopt elk verzoek met wat de API verwacht, passen de nagebootste antwoorden bij de schema's, en gaan fouten netjes mis?
import { createRequire } from 'node:module';
import { TASKS, bouwVerzoek, onRequestPost } from '../src/claude.js';
const { ANTWOORD } = createRequire(import.meta.url)('./nep-ai.cjs');

let n = 0; const fouten = [];
const ok = (v, wat) => { n++; if (!v) fouten.push(wat); };

const VOORBEELD = {
  lesson: { titel: 'Willen: たい', kort: 'Iets willen doen', uitleg: 'uitleg', voorbeelden: ['a (b)'] }, history: [{ role: 'assistant', text: '{}' }, { role: 'user', text: 'はい' }],
  known: ['水'], grammar: ['です'], level: 'N5', weak: [], goals: ['a', 'b'], scenario: 'café', text: 'きょう', nl: 'a', model: 'b', given: 'c', kind: 'word', word: '水', reading: 'みず', meaning: 'water',
};
const schemaOk = (s, pad) => {
  if (s.type === 'object') {
    ok(s.additionalProperties === false, `${pad}: additionalProperties moet false zijn`);
    ok(JSON.stringify([...(s.required || [])].sort()) === JSON.stringify(Object.keys(s.properties).sort()), `${pad}: alle velden verplicht`);
    for (const [k, v] of Object.entries(s.properties)) schemaOk(v, `${pad}.${k}`);
  } else if (s.type === 'array') schemaOk(s.items, `${pad}[]`);
  else ok(['string', 'boolean', 'integer', 'number'].includes(s.type), `${pad}: onbekend type ${s.type}`);
};
const past = (s, w, pad) => {
  if (s.type === 'object') { ok(w && typeof w === 'object', `${pad}: geen object`); for (const k of Object.keys(s.properties)) { ok(k in (w || {}), `${pad}.${k} ontbreekt in het nepantwoord`); if (w && k in w) past(s.properties[k], w[k], `${pad}.${k}`); } }
  else if (s.type === 'array') { ok(Array.isArray(w), `${pad}: geen lijst`); (w || []).forEach((x, i) => past(s.items, x, `${pad}[${i}]`)); }
  else ok(s.type === 'integer' ? Number.isInteger(w) : typeof w === s.type, `${pad}: verkeerd type`);
  if (s.enum) ok(s.enum.includes(w), `${pad}: ${w} mag niet`);
};

for (const [naam, maak] of Object.entries(TASKS)) {
  const t = maak({ ...structuredClone(VOORBEELD), ...(naam === 'explain' ? { lesson: 'Willen' } : {}) });
  schemaOk(t.schema, naam);
  if (ANTWOORD[naam] && naam !== 'story') past(t.schema, ANTWOORD[naam](VOORBEELD), naam);
  const { headers, body } = bouwVerzoek(t, { ANTHROPIC_API_KEY: 'x' });
  const b = JSON.parse(body);
  ok(!/undefined|\[object Object\]/.test(body), `${naam}: er staat undefined of [object Object] in de opdracht`);
  ok(b.messages[0].role === 'user' && b.messages.at(-1).role === 'user', `${naam}: begint en eindigt bij de leerder`);
  ok(b.messages.every((m, i) => !i || m.role !== b.messages[i - 1].role), `${naam}: om en om`);
  ok(!('temperature' in b) && !('thinking' in b), `${naam}: geen instellingen die de API weigert`);
  ok(b.model.includes('haiku') ? !b.fallbacks && !headers['anthropic-beta'] : b.fallbacks === 'default' && headers['anthropic-beta'], `${naam}: terugval alleen bij het sterke model`);
  // Zonder gegevens mag een taak niet omvallen.
  try { maak({}); ok(true, ''); } catch (e) { ok(false, `${naam}: valt om zonder gegevens: ${e.message}`); }
}
ok(JSON.parse(bouwVerzoek(TASKS.les(VOORBEELD), { AI_LES_MODEL: 'eigen-haiku' }).body).model === 'eigen-haiku', 'AI_LES_MODEL wisselt het model van de les');

// De hele weg, met een nagebootste API.
const echteFetch = globalThis.fetch;
const env = { ANTHROPIC_API_KEY: 'x' };
const vraag = async (antwoorden) => {
  let i = 0;
  globalThis.fetch = async (url) => { if (!String(url).includes('api.anthropic.com')) return new Response('{}', { status: 200 }); const a = antwoorden[Math.min(i++, antwoorden.length - 1)]; return new Response(JSON.stringify(a.data), { status: a.status || 200 }); };
  const r = await onRequestPost({ request: new Request('https://x/api/claude', { method: 'POST', headers: { authorization: 'Bearer t' }, body: JSON.stringify({ task: 'nakijk', ...VOORBEELD }) }), env });
  return { status: r.status, data: await r.json(), keren: i };
};
const tekst = (o, stop = 'end_turn') => ({ data: { stop_reason: stop, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: typeof o === 'string' ? o : JSON.stringify(o) }] } });
let r = await vraag([tekst({ goed: true })]); ok(r.status === 200 && r.data.goed === true, 'gewoon antwoord komt door');
r = await vraag([tekst('{"go', 'schema_enforcement_failed'), tekst({ goed: false })]); ok(r.status === 200 && r.data.goed === false && r.keren === 2, 'onleesbaar antwoord wordt één keer opnieuw gevraagd');
r = await vraag([tekst('{"go', 'schema_enforcement_failed')]); ok(r.status === 502 && r.keren === 2, 'twee keer onleesbaar geeft een nette fout');
r = await vraag([{ data: { stop_reason: 'refusal', content: [] } }]); ok(r.status === 422 && r.data.error, 'weigering geeft een nette fout');
r = await vraag([tekst('{"go', 'max_tokens')]); ok(r.status === 502 && /te lang/.test(r.data.error), 'afgekapt antwoord geeft een nette fout');
r = await vraag([{ status: 429, data: { error: { type: 'rate_limit_error' } } }]); ok(r.status === 429 && r.keren === 1, 'te druk geeft een nette fout');
globalThis.fetch = echteFetch;

if (fouten.length) { console.log([...new Set(fouten)].map((f) => 'FOUT ' + f).join('\n')); process.exit(1); }
console.log(`AI-taken goed: ${n} controles, ${Object.keys(TASKS).length} taken`);
