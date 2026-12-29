# Kotobasen

Webapp om Japans te leren, met als doel JLPT N5. Wat klaar is en wat volgt staat in `ROUTEKAART.md`: lees die eerst en werk hem bij als iets af is. Waarom de app zo werkt staat in `ONDERZOEK.md`.

## Afspraken

- Alles is in het Nederlands: teksten, namen in de code, commentaar en commits.
- Geen build-stap en geen npm in de app: gewone ES-modules in `public/`, een Cloudflare Worker in `src/`.
- Rustig ontwerp: wit en grijs, één rood accent. Vandaag heeft één grote knop. Korte teksten, geen lange intro's.
- Geen meerkeuze, behalve in het proefexamen en van klank naar kana (tekens uit elkaar houden). Verder bedenkt de leerder het antwoord eerst zelf.
- Een oefening past op een telefoon in één scherm zonder scrollen (`.rit-scherm`).
- Uitleg bij aanwijzen gaat via `pop.js` (`title` of `pop` in `h()`), nooit via de pop-up van de browser.
- Leeshulp schrijf je als `食[た]べる`. Alles wat Japans toont gaat door `rubyHTML`, alles wat gesproken wordt door `readingJP`.
- De browser stuurt nooit een naam of e-mailadres naar de AI. Sleutels staan alleen in Cloudflare.
- Wat live staat komt van `main`.

## Testen

```bash
node tests/inhoud.mjs
node tests/ai.mjs
node tests/rook.cjs telefoon nieuw
```

`inhoud.mjs` na elke wijziging in `public/js/data/`, `ai.mjs` na elke wijziging in `src/claude.js` (pas dan ook `tests/nep-ai.cjs` aan). `rook.cjs` zonder argumenten doet alles; de delen `basis`, `nieuw`, `ai` en `accounts` kunnen naast elkaar draaien.
