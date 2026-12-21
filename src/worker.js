// Cloudflare Worker: bedient POST /api/claude (de AI-hulp) en GET /api/tts (natuurlijke stem).
// Alle andere adressen worden direct uit de map public/ geserveerd (zie wrangler.jsonc).
import { onRequestPost } from './claude.js';
import { onRequestGet as tts } from './tts.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/claude') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      return new Response(JSON.stringify({ error: 'Alleen POST is toegestaan.' }), { status: 405, headers: { 'content-type': 'application/json', allow: 'POST' } });
    }
    if (url.pathname === '/api/tts') {
      if (request.method === 'GET') return tts({ request, env, ctx });
      return new Response(JSON.stringify({ error: 'Alleen GET is toegestaan.' }), { status: 405, headers: { 'content-type': 'application/json', allow: 'GET' } });
    }
    return env.ASSETS.fetch(request);
  },
};
