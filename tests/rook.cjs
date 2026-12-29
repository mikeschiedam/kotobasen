// Rooktest voor Kotobasen: start een kleine webserver op public/ en klikt de belangrijkste dingen door
// op een telefoon en een laptop. Faalt (exit 1) bij een JavaScript-fout of als iets niet werkt zoals verwacht.
// Draaien: cd tests && npm install && npx playwright install chromium && npm test
// Een deel ervan: node rook.cjs telefoon nieuw   (toestellen: telefoon, laptop; delen: basis, nieuw, ai, accounts)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');
const { nepAi } = require('./nep-ai.cjs');

const ROOT = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

const STILTE = (() => { const n = 400, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b; })();

const fouten = [];
const ok = (voorwaarde, wat) => { console.log(`${voorwaarde ? '  ok ' : '  FOUT'}  ${wat}`); if (!voorwaarde) fouten.push(wat); };

// Een ingelogde gebruiker die al begonnen is, zonder netwerk (geen Google Fonts; Supabase is nagebootst, zie nepSupabase).
const begin = () => {
  if (sessionStorage.getItem('rook')) return;
  sessionStorage.setItem('rook', '1');
  const nu = Date.now();
  sessionStorage.setItem('nep-sessie', JSON.stringify({ user: { id: 'u1', email: 'test@example.com' } }));
  localStorage.setItem('nep-rij', JSON.stringify({ data: { v: 1, profile: { name: 'Test', onboarded: true, path: 'kana', createdAt: nu, updatedAt: nu } }, updated_at: new Date(nu).toISOString() }));
};

async function nieuweTab(browser, toestel, basis) {
  const ctx = await browser.newContext(toestel === 'telefoon' ? { ...devices['iPhone 12'] } : { viewport: { width: 1366, height: 900 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx.addInitScript(begin);
  // Nagebootste spraakherkenning: de eerste vier keer "hoort" hij iets, daarna blijft hij stil.
  await ctx.addInitScript(() => {
    window.oren = 0;
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { window.oren++; const n = window.oren; this.t = setTimeout(() => { if (n < 4) this.onresult?.({ results: [[{ transcript: 'こんにちは' }]] }); this.onend?.(); }, 150); }
      abort() { clearTimeout(this.t); this.onend?.(); }
    };
  });
  const ai = await nepAi(ctx, { stuk: (b) => b.task === 'nakijk' && /ばか/.test(b.given) });
  // De natuurlijke stem, met een stilte van een twintigste seconde.
  await ctx.route('**/api/tts**', (r) => (r.request().url().includes('ping') ? r.fulfill({ json: { ok: true } }) : r.fulfill({ contentType: 'audio/wav', body: STILTE })));
  await ctx.addInitScript(nepSupabase);
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const js = [];
  p.on('pageerror', (e) => js.push(e.message));
  await p.goto(basis + '/#/vandaag');
  await p.waitForSelector('main .knop.hoofd');
  return { ctx, p, js, ai };
}

const startRit = (p, steps) => p.evaluate(async (steps) => {
  const m = await import('/js/views/rit.js');
  m.startRit(document.getElementById('view'), steps, { titel: 'Rooktest' });
}, steps);

async function paginas(p, js, toestel) {
  for (const r of ['vandaag', 'lijnen', 'lijnen/kanji', 'voortgang', 'instellingen', 'lastig', 'oefenen', 'praten', 'lezen', 'teksten', 'luisteren', 'examen', 'leraar', 'dagboek']) {
    await p.goto(p.url().split('#')[0] + '#/' + r);
    await p.waitForTimeout(300);
    ok((await p.locator('main h1, main h2').count()) > 0, `${toestel}: pagina ${r} heeft een kop`);
  }
  ok(js.length === 0, `${toestel}: geen JavaScript-fouten op de pagina's ${js.join(' | ')}`);
}

async function heleRit(p, js, toestel) {
  await p.goto(p.url().split('#')[0] + '#/vandaag');
  await p.locator('main .knop.hoofd').first().click();
  let stappen = 0;
  for (; stappen < 40; stappen++) {
    if (await p.locator('.einde, .uitslag').count()) break;
    if (await p.locator('.tekenvak').count()) await p.getByRole('button', { name: 'Weet ik niet' }).click();
    else if (await p.locator('.invoer').count()) { await p.locator('.invoer').first().fill('xx'); await p.keyboard.press('Enter'); }
    else if (await p.locator('.bedenk-blok .knop.hoofd').count()) { await p.locator('.bedenk-blok .knop.hoofd').first().click(); await p.locator('.oordeel-knop').last().click(); }
    else if (await knop(p, 'Weet ik niet').count()) await knop(p, 'Weet ik niet').click();
    else await p.keyboard.press('Enter');
    await p.waitForTimeout(150);
    const verder = p.locator('.terugkoppeling .knop.hoofd');
    if (await verder.count()) await verder.first().click();
    await p.waitForTimeout(150);
  }
  ok(stappen > 3, `${toestel}: een rit van vandaag loopt (${stappen} stappen)`);
  ok(js.length === 0, `${toestel}: geen JavaScript-fouten tijdens de rit ${js.join(' | ')}`);
}

// Een knop moet ook reageren als je vlak bij de bovenrand drukt (hij zakt iets in).
async function bovenrand(p, toestel) {
  await startRit(p, [{ kind: 'intro', id: 'h:a' }, { kind: 'intro', id: 'h:i' }]);
  await p.waitForSelector('.naambord');
  const knop = p.locator('.rit-vak > .rij .knop.hoofd').first();
  await knop.scrollIntoViewIfNeeded();
  const b = await knop.boundingBox();
  await p.mouse.click(b.x + b.width / 2, b.y + 1);
  await p.waitForTimeout(300);
  ok(await p.locator('.naambord .kana-groot', { hasText: 'い' }).count() === 1, `${toestel}: klik bij de bovenrand van een knop telt`);
}

// De voortgangsbalk houdt ruimte als de reeks ("3 op rij") verschijnt.
async function ritBalk(p, toestel) {
  await startRit(p, [{ kind: 'ex', id: 'h:a', forceFmt: 'kana-type' }, { kind: 'ex', id: 'h:i', forceFmt: 'kana-type' }]);
  await p.waitForSelector('.rit-balk .spoor');
  const voor = (await p.locator('.rit-balk .spoor').boundingBox()).width;
  await p.locator('.reeks-plek').evaluate((el) => { el.innerHTML = '<span class="reeks">12 op rij</span>'; });
  const na = (await p.locator('.rit-balk .spoor').boundingBox()).width;
  ok(Math.abs(voor - na) < 2 && na > 120, `${toestel}: spoor blijft even breed met een reeks erbij (${Math.round(voor)} → ${Math.round(na)}px)`);
}

// Schrijven: het goede teken tekenen telt als goed, één streep als fout.
// De leertrap: eerst veel herkennen, dan overtrekken; uit je hoofd schrijven en dictee pas bij het herhalen.
async function leertrapVolgorde(p, toestel) {
  const r = await p.evaluate(async () => {
    const e = await import('/js/engine.js');
    return { met: e.leertrap('h:ka', { ttsOk: true, meerkeuze: false }), zonder: e.leertrap('h:ka', { ttsOk: false, meerkeuze: false }) };
  });
  ok(JSON.stringify(r.met) === JSON.stringify(['kana-type', 'kana-listen', 'kana-zoek', 'kana-type', 'kana-overtrek']), `${toestel}: nieuw teken: vier keer herkennen, dan pas overtrekken (${r.met})`);
  ok(!r.met.includes('kana-dictee') && !r.zonder.includes('kana-dictee'), `${toestel}: geen dictee bij een teken dat je net leert`);
}

// De vormen voor kana: zoeken, een woord lezen, en vlot lezen op tijd.
async function kanaVormen(p, toestel) {
  await p.evaluate(async () => {
    const [m, e, srs] = await Promise.all([import('/js/store.js'), import('/js/engine.js'), import('/js/srs.js')]);
    m.update((s) => { for (const st of e.stations('hira').slice(0, 2)) for (const id of st.ids) s.cards[id] = srs.review(srs.newCard(), 3, Date.now()); });
  });
  await startRit(p, [{ kind: 'ex', id: 'h:a', forceFmt: 'kana-zoek' }]);
  await p.waitForSelector('.zoek-vak');
  await past(p, toestel, 'tekens zoeken');
  for (const b of await p.locator('.zoek-vak').all()) if ((await b.innerText()) === 'あ') await b.click();
  await p.waitForSelector('.terugkoppeling');
  ok(!(await p.locator('.terugkoppeling.fout').count()), `${toestel}: alle tekens gevonden is goed`);
  await startRit(p, [{ kind: 'ex', id: 'h:a', forceFmt: 'kana-zoek' }]);
  for (const b of await p.locator('.zoek-vak').all()) if ((await b.innerText()) !== 'あ') { await b.click(); break; }
  ok(await p.locator('.terugkoppeling.fout').count() === 1, `${toestel}: een ander teken aanwijzen is fout`);
  await startRit(p, [{ kind: 'ex', id: 'h:a', forceFmt: 'kana-woord' }]);
  const w = await p.locator('.woord-groot').innerText();
  await p.locator('.invoer').fill(await p.evaluate(async (x) => (await import('/js/kana-util.js')).kanaToRomaji(x), w));
  await p.keyboard.press('Enter');
  ok(await p.locator('.terugkoppeling:not(.fout)').count() === 1, `${toestel}: een echt woord lezen in romaji (${w})`);
  for (const soort of ['dictee', 'zoek', 'woord']) { await naarPagina(p, 'train/' + soort); ok(await p.locator('.rit-scherm .kaart').count() === 1, `${toestel}: tekens oefenen, ${soort} opent`); }
  await naarPagina(p, 'train/vlot');
  await past(p, toestel, 'vlot lezen');
  const typ = async () => { const k = await p.locator('.kana-groot').innerText(); await p.locator('.invoer').pressSequentially(await p.evaluate(async (x) => (await import('/js/kana-util.js')).kanaToRomaji(x), k)); };
  for (let i = 0; i < 4; i++) await typ();
  await p.locator('.invoer').pressSequentially('q');
  ok(/ is /.test(await p.locator('.invoer-hulp').innerText()), `${toestel}: vlot lezen laat bij een fout de klank zien`);
  await typ();
  ok(/^4 goed/.test(await p.locator('.teller').innerText()), `${toestel}: vlot lezen gaat vanzelf door en telt een fout niet als goed`);
}

// Hoofdstukken: eerst alle hiragana, dan woorden, dan katakana. En schrijven is iets anders dan lezen.
async function hoofdstukken(p, toestel) {
  const r = await p.evaluate(async () => {
    const [m, e, srs] = await Promise.all([import('/js/store.js'), import('/js/engine.js'), import('/js/srs.js')]);
    const nu = Date.now(), bewaar = structuredClone(m.get()), uit = {};
    const zet = (hira, kata, los = []) => m.update((s) => {
      s.cards = {}; s.behaald = {}; s.conf = {}; s.log = []; s.profile.path = 'test';
      for (const [lijn, n] of [['hira', hira], ['kata', kata]]) for (const st of e.stations(lijn).slice(0, n)) { s.behaald[st.id] = { t: 1 }; for (const id of st.ids) s.cards[id] = srs.review(srs.newCard(), 3, nu - 5 * 864e5); }
      for (const id of los) s.cards[id] = srs.review(srs.newCard(), 1, nu - 5 * 864e5);
    });
    const soorten = () => [...new Set(e.buildSession({ ttsOk: true }).filter((x) => x.id).map((x) => x.id.slice(0, 2)))].sort().join();
    // Bezig met hiragana, terwijl er al katakana en woorden begonnen waren.
    zet(2, 0, [...e.stations('kata')[0].ids, ...e.stations('woord')[0].ids]);
    uit.een = soorten(); uit.status = e.stationStatus('kata', e.stations('kata')[0]);
    const nieuw = () => [...new Set(e.nextNewItems(8).map((x) => x.slice(0, 2)))].join();
    zet(99, 0); uit.twee = nieuw(); uit.n2 = e.hoofdstuk().n;
    const veertig = [...e.stations('woord')[0].ids, ...e.stations('woord')[1].ids];
    zet(99, 0); m.update((s) => { for (const id of veertig) s.cards[id] = srs.review(srs.newCard(), 3, nu); for (const st of e.stations('woord').slice(0, 2)) s.behaald[st.id] = { t: 1 }; });
    uit.drie = nieuw(); uit.n3 = e.hoofdstuk().n;
    zet(99, 99); m.update((s) => { for (const id of veertig) s.cards[id] = srs.review(srs.newCard(), 3, nu); for (const st of e.stations('woord').slice(0, 2)) s.behaald[st.id] = { t: 1 }; });
    uit.vier = nieuw(); uit.n4 = e.hoofdstuk().n;
    zet(1, 0); const id = e.stations('hira')[0].ids[0], voor = m.get().cards[id];
    e.recordAnswer({ id, fmt: 'kana-overtrek', ok: true, ms: 3000 }); uit.overtrek = JSON.stringify(m.get().cards[id]) === JSON.stringify(voor);
    e.recordAnswer({ id, fmt: 'kana-dictee', ok: false, ms: 3000 }); const na = m.get().cards[id]; uit.fout = na.s === voor.s && na.lapses === voor.lapses && na.w.reps === 1;
    zet(1, 0); m.update((s) => { s.cards[id] = srs.review(srs.newCard(), 3, nu); }); uit.dag1 = e.stevig(m.get().cards[id]);
    m.update((s) => { Object.assign(s, bewaar); }, { silent: true });
    return uit;
  });
  ok(r.een === 'h:' && r.status === 'dicht', `${toestel}: tijdens hiragana komt er niets anders langs, ook niet wat al begonnen was (${r.een})`);
  ok(r.n2 === 2 && r.twee === 'v:', `${toestel}: na alle hiragana komen de eerste woorden, nog geen katakana (${r.twee})`);
  ok(r.n3 === 3 && r.drie === 'k:', `${toestel}: na 40 woorden komt katakana, en even geen nieuwe woorden (${r.drie})`);
  ok(r.n4 === 4 && /g:/.test(r.vier) && /v:/.test(r.vier), `${toestel}: na alle katakana komen zinnen en weer woorden (${r.vier})`);
  ok(r.overtrek && r.fout, `${toestel}: overtrekken en fout schrijven veranderen niets aan hoe goed je leest`);
  ok(r.dag1 > 0 && r.dag1 < 0.15, `${toestel}: een net geleerd teken staat niet meteen vol (${Math.round(r.dag1 * 100)}%)`);
}

// Flashcards, meeherhalen in de dagrit, en alles wissen.
async function doorElkaar(p, toestel) {
  const r = await p.evaluate(async () => {
    const [m, e, srs] = await Promise.all([import('/js/store.js'), import('/js/engine.js'), import('/js/srs.js')]);
    const nu = Date.now(), uit = {};
    window.__bewaar = structuredClone(m.get());
    localStorage.removeItem('kotobasen:mix');
    m.update((s) => { s.cards = {}; s.behaald = {}; s.conf = {}; s.log = []; const st = e.stations('hira')[0]; s.behaald[st.id] = { t: 1 }; for (const id of st.ids) s.cards[id] = srs.review(srs.newCard(), 3, nu - 5 * 864e5); });
    const oud = new Set(e.stations('hira')[0].ids), rij = e.stations('hira')[1];
    const les = e.buildSession({ ids: rij.ids });
    uit.lijn = les.every((x) => rij.ids.includes(x.id) && !x.mee) && e.buildSession({ ids: [...oud] }).every((x) => oud.has(x.id));
    for (const id of oud) m.get().cards[id].due = nu + 864e5;
    uit.mee = e.buildSession({ ttsOk: true }).filter((x) => x.trap === 0).every((x) => x.mee?.length === 2 && x.mee.every((id) => oud.has(id)));
    for (const id of rij.ids) m.get().cards[id] = srs.review(srs.newCard(), 3, nu);
    const toets = e.buildSession({ toets: rij.id });
    uit.toetsOk = toets.slice(1).every((x) => x.toets && rij.ids.includes(x.id)) && toets.length - 1 === toets[0].aantal;
    for (const id of rij.ids) delete m.get().cards[id];
    // Na alles wissen mag een ander apparaat met een oude kopie niets terugzetten.
    const voor = structuredClone(m.get());
    m.replaceAll({ ...m.defaultState(), settings: { ...voor.settings, retention: 0.95 } }, 'alles wissen');
    const samen = m.merge(voor, m.get()), andersom = m.merge(m.get(), voor);
    uit.wis = !Object.keys(samen.cards).length && !Object.keys(andersom.cards).length && samen.settings.retention === 0.95;
    m.undo();
    uit.terug = Object.keys(m.merge(m.get(), samen).cards).length === Object.keys(voor.cards).length;
    return uit;
  });
  ok(r.lijn, `${toestel}: een lijn oefenen geeft alleen stof van die lijn`);
  const keuze = await p.evaluate(async () => {
    const [e, { KANA }, m] = await Promise.all([import('/js/engine.js'), import('/js/data/kana.js'), import('/js/store.js')]);
    const kl = (k) => (k.romaji === 'wo' ? 'o' : k.romaji), fout = [], gezien = new Set(), leeg = { ...m.defaultState() };
    const vol = { ...leeg, cards: Object.fromEntries(KANA.map((k) => [k.id, { state: 2, s: 9 }])) };
    for (const s of [leeg, vol]) for (const it of KANA) for (const n of [3, 5]) for (let i = 0; i < 12; i++) {
      const d = e.kanaDistractors(it, n, s);
      if (it.id === 'h:a') d.forEach((k) => gezien.add(k.row));
      if (d.length !== n || new Set([it, ...d].map(kl)).size !== n + 1 || d.some((k) => k.script !== it.script) || d.filter((k) => k.row === it.row).length > 1) fout.push(it.kana);
    }
    return { fout: [...new Set(fout)], rijen: gezien.size };
  });
  ok(!keuze.fout.length && keuze.rijen >= 8, `${toestel}: foute antwoorden komen uit het hele schrift, hooguit één uit de eigen rij (${keuze.rijen} rijen) ${keuze.fout}`);
  ok(r.mee, `${toestel}: in de rit van vandaag komt oude stof tussen de nieuwe`);
  ok(r.toetsOk, `${toestel}: de stationstoets gaat alleen over dat station`);
  ok(r.wis, `${toestel}: na alles wissen zet een ander apparaat niets terug, en je instellingen blijven`);
  ok(r.terug, `${toestel}: alles wissen ongedaan maken houdt stand`);

  await naarPagina(p, 'flashcards');
  ok(await p.getByRole('button', { name: /Kanji/ }).first().isDisabled() && await p.getByRole('button', { name: /Katakana/ }).isDisabled(), `${toestel}: kanji en katakana kies je pas als je ze hebt geleerd`);
  for (const naam of ['Andersom', 'Luisteren']) { const k = p.locator('.mix-knop', { hasText: naam }); if (await k.count() && await k.getAttribute('aria-pressed') === 'true') await k.click(); }
  await p.locator('.mix-knop', { hasText: /^10$/ }).click();
  ok(/5 kaarten/.test(await p.locator('.mix-start .knop').innerText()), `${toestel}: vijf tekens en alleen lezen is vijf kaarten`);
  await p.locator('.mix-knop', { hasText: 'Zoeken' }).click();
  ok(/10 kaarten/.test(await p.locator('.mix-start .knop').innerText()), `${toestel}: een tweede manier geeft een grotere stapel`);
  await p.locator('.mix-knop', { hasText: 'Zoeken' }).click();
  const aan = () => p.locator('.mix-knop[data-k^="hoe-"][aria-pressed="true"]').count(), alle = await p.locator('.mix-knop[data-k^="hoe-"]').count();
  await p.getByRole('button', { name: 'Alles aan' }).click(); const na = await aan();
  await p.getByRole('button', { name: 'Alles uit' }).click();
  ok(na === alle && await aan() === 0, `${toestel}: alles aan en alles uit (${na} van ${alle})`);
  await p.locator('.mix-knop[data-k^="hoe-"]').nth(0).click();
  await p.locator('.mix-knop[data-k^="hoe-"]').nth(alle - 1).click({ modifiers: ['Shift'] });
  ok(await aan() === alle, `${toestel}: met Shift kies je een hele reeks`);
  await p.getByRole('button', { name: 'Alles uit' }).click();
  await p.locator('.mix-knop[data-k="hoe-lezen"]').click();
  await p.locator('.mix-start .knop').click();
  const vormen = new Set();
  for (let i = 0; i < 8 && await p.locator('.mix-uitslag').count() === 0; i++) {
    await p.waitForSelector('.rit-scherm .invoer');
    vormen.add(await p.locator('.rit-scherm .kaart').getAttribute('data-vorm'));
    const k = (await p.locator('.kana-groot').innerText()).trim();
    const goed = await p.evaluate(async (x) => (await import('/js/kana-util.js')).kanaToRomaji(x), k);
    await p.locator('.invoer').fill(i === 0 ? 'zzz' : goed);
    await p.keyboard.press('Enter');
    await p.waitForSelector('.terugkoppeling');
    await p.locator('.terugkoppeling .fb-verder .knop.hoofd').click();
    await p.waitForTimeout(80);
  }
  await p.waitForSelector('.mix-uitslag');
  ok([...vormen].join() === 'kana-type', `${toestel}: alleen de gekozen manier komt langs (${[...vormen]})`);
  ok(/4 van 5 goed/.test(await p.locator('.mix-uitslag h1').innerText()) && await p.locator('.mix-fouten li').count() === 1, `${toestel}: de uitslag telt de eerste poging en noemt de fout`);
  await p.locator('.mix-uitslag .knop.hoofd').click();
  ok(await p.locator('.rit-scherm .kaart').count() === 1 && /1$/.test((await p.locator('.rit-balk .teller').innerText()).trim()), `${toestel}: de fouten kun je meteen nog eens doen`);
  // Eindscherm: de stempel valt op zijn plek in het kaartje, onder de kop.
  await naarPagina(p, 'vandaag');
  ok(await p.locator('.hoofdkolom .vertrek + .mix-tegel').count() === 1, `${toestel}: Flashcards staat onder de rit van vandaag`);
  await startRit(p, [{ kind: 'ex', id: 'h:a', forceFmt: 'kana-type' }]);
  await p.locator('.invoer').fill('a'); await p.keyboard.press('Enter');
  await p.locator('.fb-verder .knop.hoofd').click();
  await p.waitForSelector('.rit-kaartje'); await p.waitForTimeout(2300);
  const plek = await p.evaluate(() => { const v = (q) => document.querySelector(q).getBoundingClientRect(); const k = v('.rit-kaartje svg'), z = v('.kj-stempel circle'), t = v('.einde h1'); return { in: z.left > k.left + k.width * 0.7 && z.right < k.right && z.top > k.top && z.bottom < k.bottom, midden: Math.abs((z.left + z.width / 2 - k.left) / k.width - 287 / 340), onder: t.bottom <= k.top, hand: getComputedStyle(document.querySelector('.kj-hand')).opacity }; });
  ok(plek.in && plek.midden < 0.01 && plek.onder && plek.hand === '0', `${toestel}: de stempel staat recht op het kaartje, onder de kop`);
  await naarPagina(p, 'oefenen');
  await p.evaluate(async () => { const m = await import('/js/store.js'); const b = window.__bewaar; m.update((s) => { Object.assign(s, b); }, { silent: true }); });
}

// Pop-ups zijn van de app zelf, en het balkje van een teken toont dezelfde kans als de pop-up.
async function popups(p, toestel) {
  await naarPagina(p, 'lijnen/hira/' + encodeURIComponent(await p.evaluate(async () => (await import('/js/engine.js')).stations('hira')[0].id)));
  const vak = p.locator('.kana-vak').nth(1);
  const balk = await vak.locator('.sterk span').first().evaluate((el) => el.style.width);
  await vak.click();
  await p.waitForSelector('.pop');
  ok((await p.locator('.pop').innerText()).includes(balk), `${toestel}: balkje en pop-up tonen hetzelfde cijfer (${balk})`);
  ok(await vak.locator('.sterk span').first().evaluate((el) => el.getBoundingClientRect().width >= 4), `${toestel}: elk geleerd teken heeft een zichtbaar balkje`);
  await p.keyboard.press('Escape');
  ok(!(await p.locator('.pop').count()), `${toestel}: Escape sluit de pop-up`);
  await naarPagina(p, 'instellingen');
  const n = await p.locator('.info-knop').count();
  await p.locator('.info-knop').nth(1).click();
  const b = await p.locator('.pop').boundingBox(), v = p.viewportSize();
  ok(n >= 6 && b.x >= 0 && b.x + b.width <= v.width && b.y >= 0 && b.y + b.height <= v.height, `${toestel}: elke instelling heeft een i met uitleg die in beeld past (${n})`);
  const los = [];
  for (const r of ['vandaag', 'lijnen', 'voortgang', 'oefenen', 'instellingen', 'praten']) { await naarPagina(p, r); if (await p.locator('body [title]').count()) los.push(r); }
  ok(!los.length, `${toestel}: nergens een pop-up van de browser ${los.join(', ')}`);
}

async function schrijven(p, toestel) {
  await startRit(p, [{ kind: 'ex', id: 'h:ka', forceFmt: 'kana-schrijf' }, { kind: 'ex', id: 'h:ka', forceFmt: 'kana-schrijf' }]);
  await p.waitForSelector('.tv-svg');
  await p.waitForTimeout(300);
  const strekenNaarScherm = async (vak = '.rit-vak .tv-svg') => {
    const box = await p.locator(vak).boundingBox();
    const paden = await p.evaluate(async () => (await import('/js/data/streken.js')).STREKEN['か']);
    const pts = await p.evaluate((paden) => paden.map((d) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
      const L = el.getTotalLength();
      return Array.from({ length: 12 }, (_, i) => { const q = el.getPointAtLength((L * i) / 11); return [q.x, q.y]; });
    }), paden);
    return pts.map((s) => s.map(([x, y]) => [box.x + (x / 109) * box.width, box.y + (y / 109) * box.height]));
  };
  const teken = async (st) => {
    await p.mouse.move(...st[0]); await p.mouse.down();
    for (const q of st.slice(1)) await p.mouse.move(...q, { steps: 2 });
    await p.mouse.up();
  };
  const streken = await strekenNaarScherm();
  // Een verkeerde streek, en die met Ctrl+Z weer weg.
  await teken(streken[2]);
  await p.keyboard.press('Control+z');
  ok(await p.locator('.rit-vak .tv-inkt > *').count() === 0, `${toestel}: Ctrl+Z haalt de laatste streek weg`);
  for (const st of streken) await teken(st);
  await p.getByRole('button', { name: /Klaar/ }).click();
  await p.waitForSelector('.terugkoppeling');
  ok(!(await p.locator('.terugkoppeling.fout').count()), `${toestel}: か goed geschreven wordt goed gerekend`);
  ok(!(await p.locator('.rit-vak .schrijf-blok').isVisible()), `${toestel}: na het nakijken staat het tekenvak niet meer in de weg`);
  await p.waitForTimeout(700);
  const verder = await p.locator('.terugkoppeling .fb-verder .knop.hoofd').last().boundingBox();
  ok(verder && verder.y + verder.height <= p.viewportSize().height + 400, `${toestel}: Verder staat (bijna) meteen in beeld`);
  ok(await p.locator('.terugkoppeling .vergelijk .vg-vak').count() === 2, `${toestel}: jij en het voorbeeld staan naast elkaar`);
  // De oefenlus: streken in de verkeerde volgorde worden afgekeurd, met uitleg.
  await p.getByRole('button', { name: /Nog eens schrijven/ }).click();
  await p.waitForSelector('.oefenlus .tv-svg');
  const omgezet = await strekenNaarScherm('.oefenlus .tv-svg');
  for (const st of [omgezet[1], omgezet[0], omgezet[2]]) {
    await p.mouse.move(...st[0]); await p.mouse.down();
    for (const q of st.slice(1)) await p.mouse.move(...q, { steps: 2 });
    await p.mouse.up();
  }
  await p.locator('.oefenlus').getByRole('button', { name: 'Controleer' }).click();
  await p.waitForSelector('.oefenlus .vg-punten');
  ok(/volgorde klopt niet/.test(await p.locator('.oefenlus .vg-punten').innerText()), `${toestel}: verkeerde volgorde wordt uitgelegd`);
  await p.keyboard.press('Escape');
  ok(!(await p.locator('.oefenlus').count()), `${toestel}: oefenlus sluit met Escape`);
  await p.locator('.terugkoppeling .knop.hoofd').first().click();
  await p.waitForSelector('.tv-svg');
  const box = await p.locator('.rit-vak .tv-svg').boundingBox();
  await p.mouse.move(box.x + 20, box.y + 20); await p.mouse.down();
  await p.mouse.move(box.x + box.width - 20, box.y + box.height - 20, { steps: 8 }); await p.mouse.up();
  await p.getByRole('button', { name: /Klaar/ }).click();
  await p.waitForSelector('.terugkoppeling');
  ok(await p.locator('.terugkoppeling.fout').count() === 1, `${toestel}: één streep in plaats van か wordt fout gerekend`);
}

// Met accounts aan (een nep-Supabase zonder netwerk): eerst welkom, dan rondkijken als gast of inloggen, en pas daarna kiezen waar je instapt.
const nepSupabase = () => {
  const luisteraars = [];
  let sessie = JSON.parse(sessionStorage.getItem('nep-sessie') || 'null');
  const zet = (s, ev) => { sessie = s; sessionStorage.setItem('nep-sessie', JSON.stringify(s)); setTimeout(() => luisteraars.forEach((f) => f(ev, s)), 0); };
  const rij = () => JSON.parse(localStorage.getItem('nep-rij') || 'null');
  // Vastgezet, zodat de meegeleverde echte bibliotheek (js/vendor/supabase.js) hem niet overschrijft.
  Object.defineProperty(window, 'supabase', { configurable: false, writable: false, value: { createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: sessie } }),
      onAuthStateChange: (f) => { luisteraars.push(f); return { data: { subscription: { unsubscribe() {} } } }; },
      signInWithPassword: async ({ email }) => { const s = { user: { id: 'u1', email } }; zet(s, 'SIGNED_IN'); return { data: { session: s }, error: null }; },
      signUp: async ({ email }) => { const s = { user: { id: 'u1', email } }; zet(s, 'SIGNED_IN'); return { data: { session: s, user: s.user }, error: null }; },
      signOut: async () => { zet(null, 'SIGNED_OUT'); return { error: null }; },
      resetPasswordForEmail: async () => ({ error: null }),
    },
    from: () => ({
      // Een trage server (zoals op een telefoon): het antwoord komt pas na een halve seconde.
      select: () => ({ eq: () => ({ maybeSingle: async () => { await new Promise((r) => setTimeout(r, 500)); return { data: rij(), error: null }; } }) }),
      upsert: async (r) => { localStorage.setItem('nep-rij', JSON.stringify({ data: r.data, updated_at: r.updated_at })); return { error: null }; },
    }),
  }) } });
};

async function accounts(browser, basis, toestel) {
  const ctx = await browser.newContext(toestel === 'telefoon' ? { ...devices['iPhone 12'] } : { viewport: { width: 1366, height: 900 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx.addInitScript(nepSupabase);
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const js = [];
  p.on('pageerror', (e) => js.push(e.message));
  try {
    await p.goto(basis + '/#/vandaag');
    await p.waitForSelector('.welkom');
    ok(p.url().endsWith('#/welkom'), `${toestel}: zonder account kom je op de welkomstpagina`);
    ok(!(await p.getByText('Ik begin bij nul').count()), `${toestel}: welkom vraagt nog niet hoe ver je bent`);
    await p.getByRole('button', { name: /rondkijken zonder account/i }).click();
    await p.waitForSelector('text=Hoe ver ben je al?');
    ok(await p.locator('#gastbalk').isVisible(), `${toestel}: als gast staat er dat niets bewaard wordt`);
    await p.getByRole('button', { name: /Ik begin bij nul/ }).click();
    await p.waitForSelector('.vertrek');
    ok((await p.evaluate(() => localStorage.getItem('kotobasen:v1:local'))) === null, `${toestel}: gast schrijft niets in localStorage`);
    await p.locator('#gastbalk-knop').click();
    await p.waitForSelector('.welkom .account-form');
    await p.locator('.welkom input[type=email]').fill('test@example.com');
    await p.locator('.welkom input[type=password]').fill('geheim-wachtwoord');
    await p.locator('.welkom .account-form button[type=submit]').click();
    await p.waitForSelector('.vertrek');
    ok(p.url().endsWith('#/vandaag') && !(await p.locator('#gastbalk').isVisible()), `${toestel}: na een account maken ga je verder waar je als gast was`);
    await p.reload();
    await p.waitForSelector('.vertrek');
    ok(true, `${toestel}: na herladen blijf je ingelogd en hoef je niet opnieuw te kiezen`);
    await p.goto(basis + '/#/lijnen/hira/~'); // alles dicht, dan kan er boven het station niets inklappen
    await p.waitForSelector('.stationslijst');
    await p.evaluate(() => window.scrollTo(0, 200));
    const knop = p.locator('.station-knop').nth(3);
    const voor = (await knop.boundingBox()).y;
    await knop.click();
    await p.waitForTimeout(250);
    const na = (await p.locator('.station-knop').nth(3).boundingBox()).y;
    ok(Math.abs(na - voor) < 4 && (await p.evaluate(() => window.scrollY)) > 0, `${toestel}: een station openen springt niet naar boven (${Math.round(voor)} → ${Math.round(na)})`);
    ok(await p.locator('.stationslijst li.is-open').count() === 1, `${toestel}: het station klapt open in de lijst`);
  } catch (e) { ok(false, `${toestel}: accounts liep vast: ${e.message.split('\n')[0]}`); }
  ok(js.length === 0, `${toestel}: geen JavaScript-fouten bij accounts ${js.join(' | ')}`);
  await ctx.close();

  // Inloggen op een ander apparaat (niets in deze browser), terwijl je account al begonnen is: nooit "Hoe ver ben je al?".
  const ctx2 = await browser.newContext(toestel === 'telefoon' ? { ...devices['iPhone 12'] } : { viewport: { width: 1366, height: 900 } });
  await ctx2.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx2.addInitScript(nepSupabase);
  await ctx2.addInitScript(() => {
    if (localStorage.getItem('nep-rij')) return;
    const nu = Date.now();
    localStorage.setItem('nep-rij', JSON.stringify({ data: { v: 1, profile: { name: '', onboarded: true, path: 'hira', createdAt: nu - 9e8, updatedAt: nu - 9e8 }, settings: { retention: 0.95, newPerDay: 14, updatedAt: nu - 9e8 }, cards: {}, log: [], updatedAt: nu - 9e8 } }));
  });
  const p2 = await ctx2.newPage();
  p2.setDefaultTimeout(5000);
  const js2 = [];
  p2.on('pageerror', (e) => js2.push(e.message));
  try {
    await p2.goto(basis + '/#/vandaag');
    await p2.waitForSelector('.welkom .account-form');
    let startGezien = false;
    await p2.exposeFunction('zagStart', () => { startGezien = true; });
    await p2.evaluate(() => new MutationObserver(() => { if (/Hoe ver ben je al/.test(document.getElementById('view').textContent)) window.zagStart(); }).observe(document.getElementById('view'), { childList: true, subtree: true }));
    const tab = p2.getByRole('tab', { name: /Inloggen/ });
    if (await tab.count()) await tab.click();
    await p2.locator('.welkom input[type=email]').fill('test@example.com');
    await p2.locator('.welkom input[type=password]').fill('geheim-wachtwoord');
    await p2.locator('.welkom .account-form button[type=submit]').click();
    await p2.waitForSelector('.vertrek');
    await p2.waitForTimeout(300);
    ok(!startGezien && p2.url().endsWith('#/vandaag'), `${toestel}: inloggen op een nieuw apparaat vraagt niet opnieuw hoe ver je bent`);
    // Instellingen horen bij je account: ook op een nieuw apparaat, en na uitloggen en weer inloggen.
    const inst = () => p2.evaluate(async () => { const s = (await import('/js/store.js')).get().settings; return `${s.retention}/${s.newPerDay}`; });
    ok(await inst() === '0.95/14', `${toestel}: je instellingen gelden ook op een nieuw apparaat (${await inst()})`);
    await naarPagina(p2, 'instellingen');
    await p2.getByRole('button', { name: '85%' }).click();
    await p2.getByRole('button', { name: 'Uitloggen' }).click();
    await p2.waitForSelector('.welkom');
    await p2.evaluate(() => localStorage.removeItem('kotobasen:v1:u1')); // ook als de browser zelf niets bewaart
    const tab2 = p2.getByRole('tab', { name: /Inloggen/ });
    if (await tab2.count()) await tab2.click();
    await p2.locator('.welkom input[type=email]').fill('test@example.com');
    await p2.locator('.welkom input[type=password]').fill('geheim-wachtwoord');
    await p2.locator('.welkom .account-form button[type=submit]').click();
    await p2.waitForSelector('.vertrek');
    await p2.waitForTimeout(300);
    ok(await inst() === '0.85/14', `${toestel}: na uitloggen en inloggen staan je instellingen er nog (${await inst()})`);
  } catch (e) { ok(false, `${toestel}: inloggen op nieuw apparaat liep vast: ${e.message.split('\n')[0]}`); }
  ok(js2.length === 0, `${toestel}: geen JavaScript-fouten bij inloggen op een nieuw apparaat ${js2.join(' | ')}`);
  await ctx2.close();
}

// Iemand die al een tijd bezig is: alle kana, 260 woorden, 30 kanji en 20 lessen.
const gevorderd = (p) => p.evaluate(async () => {
  const [m, e, srs] = await Promise.all(['store', 'engine', 'srs'].map((x) => import(`/js/${x}.js`)));
  const nu = Date.now();
  const ids = [...Object.keys(e.KANA_BY_ID), ...Object.keys(e.VOCAB_BY_ID).slice(0, 260), ...Object.keys(e.KANJI_BY_ID).slice(0, 30), ...Object.keys(e.GRAMMAR_BY_ID).slice(0, 20).map((g) => 'g:' + g)];
  m.update((s) => { ids.forEach((id, i) => { let c = srs.newCard(); for (let k = 0; k < 4; k++) c = srs.review(c, 3, nu - 864e5 * (20 - k * 5)); s.cards[id] = { ...c, due: nu + 864e5 * (i % 9 ? 5 : -1) }; }); });
});
const naarPagina = async (p, hash) => { await p.evaluate(async (x) => (await import('/js/ui.js')).naar(x), hash); await p.waitForTimeout(250); };
const knop = (p, naam) => p.locator('main').getByRole('button', { name: naam, exact: true });
const oefeningen = (p) => p.evaluate(async () => (await import('/js/store.js')).get().oefen || []);
// Op de telefoon hoort een oefening in één scherm te passen.
const past = async (p, toestel, wat) => { if (toestel === 'telefoon') ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 2), `${toestel}: ${wat} past op het scherm zonder scrollen`); };

// Een hele reeks aflopen met opzettelijk foute antwoorden en zelf beoordelen.
async function loopReeks(p, max = 60) {
  for (let n = 0; n < max; n++) {
    if (await p.locator('.einde, .uitslag').count()) return n;
    const verder = p.locator('.terugkoppeling .fb-verder .knop.hoofd');
    if (await verder.count()) await verder.click();
    else if (await knop(p, 'Weet ik niet').count()) await knop(p, 'Weet ik niet').click();
    else if (await p.locator('.oordeel-knop.is-ja').count()) { await p.locator('.oordeel-knop.is-ja').click(); await p.waitForTimeout(380); }
    else await p.locator('.bedenk-blok .knop.hoofd').first().click();
    await p.waitForTimeout(60);
  }
  return max;
}

async function kanji(p, toestel) {
  await startRit(p, [{ kind: 'intro', id: 'j:一' }]);
  await p.waitForSelector('.rit-vak');
  ok(/一/.test(await p.locator('.rit-vak').innerText()), `${toestel}: een nieuwe kanji wordt voorgesteld`);
  const ids = await p.evaluate(async () => { const e = await import('/js/engine.js'); return e.leertrap(Object.keys(e.KANJI_BY_ID)[0], { ttsOk: true, meerkeuze: false }); });
  for (const fmt of ids) {
    await startRit(p, [{ kind: 'ex', id: 'j:一', forceFmt: fmt }]);
    await p.waitForTimeout(250);
    ok(await p.locator('.rit-vak .kaart, .rit-vak .bord').count() > 0, `${toestel}: kanji-oefening ${fmt} opent`);
    await past(p, toestel, `kanji-oefening ${fmt}`);
  }
}

async function trainers(p, toestel) {
  for (const soort of ['vervoegen', 'getallen', 'partikels', 'zinnen', 'nazeggen']) {
    await naarPagina(p, 'train/' + soort);
    if (await knop(p, 'Beginnen').count()) await knop(p, 'Beginnen').click();
    await p.waitForSelector('.rit-scherm .kaart');
    await past(p, toestel, `trainer ${soort}`);
    const n = await loopReeks(p);
    ok(n < 60 && (await oefeningen(p)).some((o) => o.s === soort), `${toestel}: trainer ${soort} loopt tot het eind en wordt bewaard`);
  }
}

async function goedAntwoord(p, toestel) {
  // Een goed antwoord typen in de trainer: de juiste vorm van een werkwoord telt.
  await p.evaluate(async () => {
    const [r, t] = await Promise.all([import('/js/reeks.js'), import('/js/trainers.js')]);
    window.reeks = t.vervoegVragen(['ww-te'], 1);
    r.startReeks(document.getElementById('view'), { titel: 'Proef', soort: 'proef', vragen: window.reeks });
  });
  await p.locator('.invoer').fill(await p.evaluate(() => window.reeks[0].goed[0]));
  await p.keyboard.press('Enter');
  await p.waitForSelector('.terugkoppeling');
  ok(!(await p.locator('.terugkoppeling.fout').count()), `${toestel}: een goede vervoeging telt als goed`);
}

async function lezenEnLuisteren(p, toestel) {
  await naarPagina(p, 'tekst/t1');
  for (let i = 0; i < 10 && await knop(p, 'Toon antwoord').count(); i++) { await knop(p, 'Toon antwoord').click(); await knop(p, 'Ja').click(); }
  ok((await oefeningen(p)).some((o) => o.s === 'lezen' && o.ok === o.n), `${toestel}: een tekst met vragen lezen wordt bewaard`);
  await p.locator('.tekst-zin').first().click();
  ok(await p.locator('.tekst-regels .vert').first().isVisible(), `${toestel}: tik op een zin geeft de vertaling`);
  for (const soort of ['taak', 'punt', 'zeg', 'snel']) {
    await naarPagina(p, 'luisteren/' + soort);
    await p.waitForSelector('.bedenk-blok');
    ok(await loopReeks(p) < 60, `${toestel}: luisteren (${soort}) loopt tot het eind`);
  }
}

async function proefexamen(p, toestel) {
  await naarPagina(p, 'examen');
  await p.locator('main .kaartje').first().click();
  for (let deel = 0; deel < 3; deel++) {
    await knop(p, 'Begin').click();
    for (let i = 0; i < 40; i++) {
      await p.locator('.examen-keuzes .keuze').first().click();
      if (!i && deel < 2) await past(p, toestel, `examenvraag in deel ${deel + 1}`);
      const eind = await knop(p, 'Deel afronden').count();
      await knop(p, eind ? 'Deel afronden' : 'Volgende').click();
      if (eind) break;
    }
  }
  await p.waitForSelector('.uitslag-balk');
  const e = await p.evaluate(async () => (await import('/js/store.js')).get().examens?.at(-1));
  ok(e && e.totaal >= 0 && e.totaal <= 180 && e.luister != null, `${toestel}: een kort proefexamen geeft een uitslag (${e?.totaal} van 180)`);
  await knop(p, 'Klaar').click();
  await p.waitForTimeout(200);
  ok(await p.locator('.examen-lijst li').count() === 1, `${toestel}: het examen staat bij Eerder gemaakt`);
  await naarPagina(p, 'voortgang');
  ok(/Proefexamens: \d+ van 180/.test(await p.locator('.n5-bord').innerText()), `${toestel}: Voortgang toont de N5-meter met het examen`);
}

async function vandaagKlopt(p, toestel) {
  await naarPagina(p, 'vandaag');
  const t = await p.locator('main').innerText();
  ok(/kanji/.test(t), `${toestel}: Vandaag telt ook kanji om te herhalen`);
  ok(await p.locator('.daarna-bord li').count() <= 2 && await p.locator('.n5-kort').count() === 1, `${toestel}: Vandaag geeft hooguit twee tips en toont N5`);
}

// De AI-pagina's, met nagebootste antwoorden.
async function leraar(p, toestel, ai) {
  await naarPagina(p, 'leraar');
  await knop(p, 'Begin de les').click();
  await p.waitForSelector('.les-opdracht');
  for (const antw of ['sushi wo tabemasu', 'sushi wo tabetai desu']) {
    await p.locator('.praat-veld').fill(antw);
    await p.keyboard.press('Enter');
    await p.waitForFunction((n) => document.querySelectorAll('.bericht.ai').length > n, await p.locator('.bericht.ai').count() - 1 || 1);
    await p.waitForTimeout(150);
  }
  ok(/すしをたべたいです/.test(await p.locator('.gesprek').innerText()), `${toestel}: romaji in de les wordt kana`);
  ok(!(await p.locator('.praat-kana input').isChecked()), `${toestel}: vraagt de leraar om Nederlands, dan staat kana uit`);
  await p.locator('.praat-veld').fill('Ik wil naar Japan gaan');
  await p.keyboard.press('Enter');
  await p.waitForSelector('text=Les klaar');
  const o = (await oefeningen(p)).find((x) => x.s === 'les');
  ok(o && o.n === 2 && o.ok === 1, `${toestel}: de les wordt bewaard; een herkansing telt niet als in één keer goed (${o?.ok} van ${o?.n})`);
  const laatste = ai.filter((b) => b.task === 'les').at(-1);
  ok(laatste.lesson.titel && laatste.known.length > 50 && laatste.history.length === 6, `${toestel}: de leraar krijgt de les, je woorden en het verloop mee`);
  ok(!JSON.stringify(ai).includes('test@example.com'), `${toestel}: je e-mailadres gaat niet naar de AI`);
}

async function vertalen(p, toestel, ai) {
  await p.evaluate(async () => {
    const [r, t] = await Promise.all([import('/js/reeks.js'), import('/js/views/vertalen.js')]);
    window.reeks = t.vertaalVragen(3);
    r.startReeks(document.getElementById('view'), { titel: 'Proef', soort: 'vertalen', vragen: window.reeks });
  });
  await past(p, toestel, 'zelf zinnen maken');
  const voor = ai.length;
  await p.locator('.invoer').fill(await p.evaluate(() => window.reeks[0].spreek));
  await p.keyboard.press('Enter');
  await p.waitForSelector('.terugkoppeling');
  ok(ai.length === voor && !(await p.locator('.terugkoppeling.fout').count()), `${toestel}: precies het voorbeeld is goed zonder AI`);
  await p.locator('.fb-verder .knop.hoofd').click();
  await p.locator('.invoer').fill('nihongo wo benkyou shimasu');
  await p.keyboard.press('Enter');
  await p.waitForSelector('.terugkoppeling');
  ok(/Ook goed/.test(await p.locator('.terugkoppeling').innerText()), `${toestel}: een andere goede zin wordt door de AI goedgekeurd`);
  await p.locator('.fb-verder .knop.hoofd').click();
  await p.locator('.invoer').fill('baka');
  await p.keyboard.press('Enter');
  await p.waitForSelector('text=Klopt jouw zin ook?');
  await knop(p, 'Nee').click();
  await p.waitForSelector('.terugkoppeling.fout');
  ok(true, `${toestel}: doet de AI het niet, dan oordeel je zelf met het voorbeeld erbij`);
  // Wegklikken midden in een oefening: Enter mag de oude oefening niet terughalen.
  await naarPagina(p, 'voortgang');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(150);
  ok(await p.locator('.rit-scherm').count() === 0, `${toestel}: Enter na het verlaten van een oefening doet niets`);
}

async function gesprek(p, toestel) {
  await naarPagina(p, 'praten');
  if (await knop(p, 'Typen').count()) await knop(p, 'Typen').click();
  await p.getByRole('button', { name: /In het café/ }).click();
  await p.waitForSelector('.bericht.ai');
  for (let i = 1; i <= 3; i++) {
    await p.locator('.praat-veld').fill('ko-hi- wo kudasai');
    await p.keyboard.press('Enter');
    await p.waitForFunction((n) => document.querySelectorAll('.bericht.ai').length > n, i);
  }
  ok(await p.locator('.praat-veld').evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), `${toestel}: in een gesprek blijft het invoerveld in beeld`);
  ok(!/null/.test(await p.locator('main').innerText()), `${toestel}: geen null in het gesprek`);
  await knop(p, 'Klaar, kijk hoe het ging').click();
  await p.waitForSelector('.doelen-af');
  ok(await p.locator('.doelen-af .is-af').count() === 2, `${toestel}: na een gesprek zie je welke doelen lukten`);
}

async function dagboek(p, toestel) {
  await naarPagina(p, 'dagboek');
  await p.locator('.praat-veld').fill('kyou ha sushi wo tabemashita');
  await knop(p, 'Laat verbeteren').click();
  await p.waitForSelector('.verbetering');
  ok(await p.locator('.punten li').count() === 1, `${toestel}: het dagboek geeft uitleg bij een verbetering`);
  await naarPagina(p, 'oefenen'); await naarPagina(p, 'dagboek');
  ok(await p.locator('.dagboek-oud').count() === 1, `${toestel}: je stukje blijft bewaard`);
}

// Wegklikken uit een rit: Enter mag hem op een andere pagina niet terughalen. En nergens staat een losse 'null'.
async function wegklikken(p, toestel) {
  await p.locator('main .vertrek .knop.hoofd').click();
  await p.waitForSelector('.rit');
  await naarPagina(p, 'voortgang');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(150);
  ok(await p.locator('.rit').count() === 0, `${toestel}: Enter na het verlaten van een rit doet niets`);
  const fout = [];
  for (const r of ['vandaag', 'lijnen', 'voortgang', 'oefenen', 'praten', 'lezen', 'teksten', 'tekst/t2', 'luisteren', 'luisteren/zeg', 'examen', 'leraar', 'dagboek', 'train/vervoegen', 'lastig', 'instellingen']) {
    await naarPagina(p, r);
    if (/\b(null|undefined|NaN)\b/.test(await p.locator('main').innerText())) fout.push(r);
  }
  ok(!fout.length, `${toestel}: nergens staat null of undefined op de pagina ${fout.join(', ')}`);
}

// Met je stem: na de zin van de partner gaat de microfoon vanzelf open (nagebootste spraakherkenning).
async function spraakgesprek(p, toestel, ai) {
  await naarPagina(p, 'oefenen'); await naarPagina(p, 'praten');
  await p.getByRole('button', { name: /Ander gesprek/ }).click().catch(() => {});
  await knop(p, 'Met je stem').click();
  await p.getByRole('button', { name: /Kennismaken/ }).click();
  await p.waitForFunction(() => window.oren >= 4, null, { timeout: 15000 });
  ok(ai.filter((b) => b.task === 'chat' && b.spraak).length >= 4, `${toestel}: je praat en de partner antwoordt, zonder te tikken`);
  await past(p, toestel, 'het spraakgesprek');
  await knop(p, 'Klaar, kijk hoe het ging').click();
  await p.waitForSelector('.doelen-af');
  const n = await p.evaluate(() => window.oren);
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => window.oren) === n, `${toestel}: na het gesprek staat de microfoon uit`);
}

const DELEN = {
  async basis(browser, basis, toestel) {
    const { ctx, p, js } = await nieuweTab(browser, toestel, basis);
    for (const test of [paginas, heleRit]) await test(p, js, toestel);
    await proeven(p, js, toestel, basis, [bovenrand, ritBalk, leertrapVolgorde, schrijven, kanaVormen, popups, hoofdstukken, doorElkaar]);
    await ctx.close();
  },
  async nieuw(browser, basis, toestel) {
    const { ctx, p, js } = await nieuweTab(browser, toestel, basis);
    await gevorderd(p);
    await proeven(p, js, toestel, basis, [wegklikken, vandaagKlopt, kanji, goedAntwoord, trainers, lezenEnLuisteren, proefexamen]);
    await ctx.close();
  },
  async ai(browser, basis, toestel) {
    const { ctx, p, js, ai } = await nieuweTab(browser, toestel, basis);
    await gevorderd(p);
    await proeven(p, js, toestel, basis, [leraar, vertalen, gesprek, dagboek, spraakgesprek], ai);
    await ctx.close();
  },
  accounts,
};
async function proeven(p, js, toestel, basis, tests, extra) {
  for (const test of tests) {
    await naarPagina(p, 'vandaag'); await p.waitForSelector('main .vertrek .knop.hoofd');
    try { await test(p, toestel, extra); } catch (e) { ok(false, `${toestel}: ${test.name} liep vast: ${e.message.split('\n')[0]}`); if (process.env.BEELD) await p.screenshot({ path: `${process.env.BEELD}/vast-${toestel}-${test.name}.png` }); }
  }
  ok(js.length === 0, `${toestel}: geen JavaScript-fouten ${[...new Set(js)].join(' | ')}`);
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const basis = `http://127.0.0.1:${server.address().port}`;
  const wil = process.argv.slice(2);
  const kies = (alle) => { const x = alle.filter((n) => wil.includes(n)); return x.length ? x : alle; };
  const browser = await chromium.launch();
  try {
    for (const deel of kies(Object.keys(DELEN))) await Promise.all(kies(['telefoon', 'laptop']).map((toestel) => DELEN[deel](browser, basis, toestel)));
  } finally {
    await browser.close();
    server.close();
  }
  console.log(fouten.length ? `\n${fouten.length} fout(en):\n${fouten.join('\n')}` : '\nAlles goed');
  process.exit(fouten.length ? 1 : 0);
})();
