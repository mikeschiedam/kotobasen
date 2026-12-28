// Rooktest voor Kotobasen: start een kleine webserver op public/ en klikt de belangrijkste dingen door
// op een telefoon en een laptop. Faalt (exit 1) bij een JavaScript-fout of als iets niet werkt zoals verwacht.
// Draaien: cd tests && npm install && npx playwright install chromium && npm test
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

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
  await ctx.addInitScript(nepSupabase);
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const js = [];
  p.on('pageerror', (e) => js.push(e.message));
  await p.goto(basis + '/#/vandaag');
  await p.waitForSelector('main .knop.hoofd');
  return { ctx, p, js };
}

const startRit = (p, steps) => p.evaluate(async (steps) => {
  const m = await import('/js/views/rit.js');
  m.startRit(document.getElementById('view'), steps, { titel: 'Rooktest' });
}, steps);

async function paginas(p, js, toestel) {
  for (const r of ['vandaag', 'lijnen', 'voortgang', 'instellingen', 'lastig', 'praten']) {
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
// De leertrap: eerst lezen, dan overtrekken, dan ophalen; uit je hoofd schrijven en dictee pas bij het herhalen.
async function leertrapVolgorde(p, toestel) {
  const r = await p.evaluate(async () => {
    const e = await import('/js/engine.js');
    return { met: e.leertrap('h:ka', { ttsOk: true, meerkeuze: false }), zonder: e.leertrap('h:ka', { ttsOk: false, meerkeuze: false }) };
  });
  ok(JSON.stringify(r.met) === JSON.stringify(['kana-type', 'kana-overtrek', 'kana-hoor']), `${toestel}: nieuw teken: lezen, overtrekken, horen en bedenken (${r.met})`);
  ok(!r.met.includes('kana-dictee') && !r.zonder.includes('kana-dictee'), `${toestel}: geen dictee bij een teken dat je net leert`);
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
  const verder = await p.locator('.terugkoppeling .rij .knop.hoofd').last().boundingBox();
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
    localStorage.setItem('nep-rij', JSON.stringify({ data: { v: 1, profile: { name: '', onboarded: true, path: 'hira', createdAt: nu - 9e8, updatedAt: nu - 9e8 }, settings: {}, cards: {}, log: [], updatedAt: nu - 9e8 } }));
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
  } catch (e) { ok(false, `${toestel}: inloggen op nieuw apparaat liep vast: ${e.message.split('\n')[0]}`); }
  ok(js2.length === 0, `${toestel}: geen JavaScript-fouten bij inloggen op een nieuw apparaat ${js2.join(' | ')}`);
  await ctx2.close();
}

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const basis = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    for (const toestel of ['telefoon', 'laptop']) {
      console.log(toestel);
      const { ctx, p, js } = await nieuweTab(browser, toestel, basis);
      for (const test of [paginas, heleRit]) await test(p, js, toestel);
      for (const test of [bovenrand, ritBalk, leertrapVolgorde, schrijven]) {
        await p.goto(basis + '/#/vandaag'); await p.waitForSelector('main .knop.hoofd');
        try { await test(p, toestel); } catch (e) { ok(false, `${toestel}: ${test.name} liep vast: ${e.message.split('\n')[0]}`); }
      }
      ok(js.length === 0, `${toestel}: geen JavaScript-fouten ${js.join(' | ')}`);
      await ctx.close();
      await accounts(browser, basis, toestel);
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(fouten.length ? `\n${fouten.length} fout(en)` : '\nAlles goed');
  process.exit(fouten.length ? 1 : 0);
})();
