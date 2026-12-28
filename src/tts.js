// Natuurlijke Japanse stem voor de app: GET /api/tts?t=<tekst>&r=<tempo>&s=2 (s=2: de tweede stem, voor gesprekken)
// De sleutel van de spraakdienst staat als geheime variabele in Cloudflare en komt nooit in de browser.
// Ondersteund: Azure AI Speech (AZURE_TTS_KEY + AZURE_TTS_REGION) of Google Cloud Text-to-Speech (GOOGLE_TTS_KEY).
// Elke unieke tekst wordt maar één keer bij de dienst opgevraagd: daarna komt hij uit de cache van Cloudflare.
//
// Beveiliging: korte tekst (max. 200 tekens), alleen voor ingelogde gebruikers als Supabase is ingesteld,
// en alleen Japans (hiragana, katakana, kanji en leestekens), zodat de dienst niet voor iets anders te gebruiken is.

import { isLoggedIn } from './claude.js';

const MAX = 200;
const JAPANS = /^[\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff\uff00-\uffef\u31f0-\u31ff\s0-9.,!?、。「」ー〜～・]+$/;

const kiesDienst = (env) => {
  const wens = (env.TTS_PROVIDER || '').toLowerCase();
  if ((wens === 'azure' || !wens) && env.AZURE_TTS_KEY && env.AZURE_TTS_REGION) return 'azure';
  if ((wens === 'google' || !wens) && env.GOOGLE_TTS_KEY) return 'google';
  return null;
};

const esc = (x) => x.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const fout = (msg, status) => new Response(JSON.stringify({ error: msg }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

async function azure(env, tekst, tempo, tweede) {
  const stem = tweede ? env.AZURE_TTS_VOICE_2 || 'ja-JP-KeitaNeural' : env.AZURE_TTS_VOICE || 'ja-JP-NanamiNeural';
  const pct = Math.round((tempo - 1) * 100);
  const ssml = `<speak version="1.0" xml:lang="ja-JP" xmlns="http://www.w3.org/2001/10/synthesis"><voice name="${esc(stem)}"><prosody rate="${pct >= 0 ? '+' : ''}${pct}%">${esc(tekst)}</prosody></voice></speak>`;
  const res = await fetch(`https://${env.AZURE_TTS_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_TTS_KEY, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'kotobasen' },
    body: ssml,
  });
  if (!res.ok) throw new Error('azure ' + res.status);
  return res.arrayBuffer();
}

async function google(env, tekst, tempo, tweede) {
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(env.GOOGLE_TTS_KEY), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      input: { text: tekst },
      voice: { languageCode: 'ja-JP', name: tweede ? env.GOOGLE_TTS_VOICE_2 || 'ja-JP-Neural2-C' : env.GOOGLE_TTS_VOICE || 'ja-JP-Neural2-B' },
      audioConfig: { audioEncoding: 'MP3', speakingRate: tempo },
    }),
  });
  if (!res.ok) throw new Error('google ' + res.status);
  const { audioContent } = await res.json();
  const bin = atob(audioContent);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

export async function onRequestGet({ request, env, ctx }) {
  const url = new URL(request.url);
  const dienst = kiesDienst(env);
  // De controle van de app: altijd 200, zodat er geen foutmelding in de console komt als de stem niet is ingesteld.
  if (url.searchParams.has('ping')) return new Response(JSON.stringify({ ok: Boolean(dienst), dienst }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (!dienst) return fout('De natuurlijke stem is nog niet ingesteld (zie README).', 503);

  const tekst = (url.searchParams.get('t') || '').trim();
  if (!tekst || tekst.length > MAX || !JAPANS.test(tekst)) return fout('Ongeldige tekst.', 400);
  const tempo = Math.min(1.2, Math.max(0.5, Math.round(parseFloat(url.searchParams.get('r') || '0.9') * 20) / 20 || 0.9));
  const tweede = url.searchParams.get('s') === '2';
  if (!(await isLoggedIn(request, env))) return fout('Log in om de natuurlijke stem te gebruiken.', 401);

  // Eerst kijken of we deze tekst al eens hebben gemaakt.
  const sleutel = new Request(`${url.origin}/api/tts-cache?d=${dienst}&r=${tempo}${tweede ? '&s=2' : ''}&t=${encodeURIComponent(tekst)}`);
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const hit = cache ? await cache.match(sleutel) : null;
  if (hit) return hit;

  let audio;
  try { audio = await (dienst === 'azure' ? azure(env, tekst, tempo, tweede) : google(env, tekst, tempo, tweede)); }
  catch { return fout('De stemdienst is nu niet bereikbaar.', 502); }
  const antwoord = new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=2592000, immutable' } });
  if (cache) ctx?.waitUntil ? ctx.waitUntil(cache.put(sleutel, antwoord.clone())) : await cache.put(sleutel, antwoord.clone());
  return antwoord;
}
