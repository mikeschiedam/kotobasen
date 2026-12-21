// Cloudflare Worker: bedient alleen POST /api/claude (de AI-hulp).
// Alle andere adressen worden direct uit de map public/ geserveerd (zie wrangler.jsonc).
import { onRequestPost } from './claude.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/claude') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      return new Response(JSON.stringify({ error: 'Alleen POST is toegestaan.' }), { status: 405, headers: { 'content-type': 'application/json', allow: 'POST' } });
    }
    return env.ASSETS.fetch(request);
  },
};
