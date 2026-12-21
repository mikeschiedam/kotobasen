// Vul hier je eigen Supabase-gegevens in (Project Settings → API in Supabase).
// De "anon public" sleutel mag in de website staan: de database is beveiligd met Row Level Security.
// Laat je ze leeg, dan werkt de app gewoon, maar alleen lokaal in deze browser (geen account).
export const CONFIG = {
  supabaseUrl: 'https://igmckbmtbsblwtjjnlmd.supabase.co',
  supabaseAnonKey: 'sb_publishable_haV0KrM6rqzbloVgvplszg_Evr2Ugef',
  // Adres van de Cloudflare Pages Function die Claude aanroept. Niet aanpassen tenzij je weet waarom.
  aiEndpoint: '/api/claude',
};
