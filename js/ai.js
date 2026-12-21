// Vraagt de Cloudflare Pages Function (/api/claude) om hulp van Claude.
// De API-sleutel staat alleen op de server. De browser stuurt alleen een taak en de nodige gegevens.
import { CONFIG } from './config.js';
import { accessToken } from './store.js';

export class AIError extends Error {}

export async function askAI(task, payload) {
  const token = await accessToken();
  let res;
  try {
    res = await fetch(CONFIG.aiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({ task, ...payload }),
    });
  } catch {
    throw new AIError('Geen verbinding met de AI-hulp. Controleer je internet en probeer het opnieuw.');
  }
  if (res.status === 404) throw new AIError('De AI-hulp is nog niet ingesteld op deze website. Zie stap 5 in de README.');
  let data = null;
  try { data = await res.json(); } catch { /* leeg */ }
  if (!res.ok) throw new AIError(data?.error || `De AI-hulp gaf een fout (${res.status}).`);
  return data;
}
