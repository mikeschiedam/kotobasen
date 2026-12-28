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

// Een gebruiker die al begonnen is, zonder netwerk (geen Google Fonts en geen Supabase nodig).
const begin = () => {
  if (sessionStorage.getItem('rook')) return;
  sessionStorage.setItem('rook', '1');
  const nu = Date.now();
  localStorage.setItem('kotobasen:v1:local', JSON.stringify({ v: 1, profile: { name: 'Test', onboarded: true, path: 'kana', createdAt: nu, updatedAt: nu } }));
};

async function nieuweTab(browser, toestel, basis) {
  const ctx = await browser.newContext(toestel === 'telefoon' ? { ...devices['iPhone 12'] } : { viewport: { width: 1366, height: 900 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await ctx.addInitScript(begin);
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
async function schrijven(p, toestel) {
  await startRit(p, [{ kind: 'ex', id: 'h:ka', forceFmt: 'kana-schrijf' }, { kind: 'ex', id: 'h:ka', forceFmt: 'kana-schrijf' }]);
  await p.waitForSelector('.tv-svg');
  await p.waitForTimeout(300);
  const strekenNaarScherm = async () => {
    const box = await p.locator('.tv-svg').boundingBox();
    const paden = await p.evaluate(async () => (await import('/js/data/streken.js')).STREKEN['か']);
    const pts = await p.evaluate((paden) => paden.map((d) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
      const L = el.getTotalLength();
      return Array.from({ length: 12 }, (_, i) => { const q = el.getPointAtLength((L * i) / 11); return [q.x, q.y]; });
    }), paden);
    return pts.map((s) => s.map(([x, y]) => [box.x + (x / 109) * box.width, box.y + (y / 109) * box.height]));
  };
  for (const s of await strekenNaarScherm()) {
    await p.mouse.move(...s[0]); await p.mouse.down();
    for (const q of s.slice(1)) await p.mouse.move(...q, { steps: 2 });
    await p.mouse.up();
  }
  await p.getByRole('button', { name: /Klaar/ }).click();
  await p.waitForSelector('.terugkoppeling');
  ok(!(await p.locator('.terugkoppeling.fout').count()), `${toestel}: か goed geschreven wordt goed gerekend`);
  await p.locator('.terugkoppeling .knop.hoofd').first().click();
  await p.waitForSelector('.tv-svg');
  const box = await p.locator('.tv-svg').boundingBox();
  await p.mouse.move(box.x + 20, box.y + 20); await p.mouse.down();
  await p.mouse.move(box.x + box.width - 20, box.y + box.height - 20, { steps: 8 }); await p.mouse.up();
  await p.getByRole('button', { name: /Klaar/ }).click();
  await p.waitForSelector('.terugkoppeling');
  ok(await p.locator('.terugkoppeling.fout').count() === 1, `${toestel}: één streep in plaats van か wordt fout gerekend`);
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
      for (const test of [bovenrand, ritBalk, schrijven]) {
        await p.goto(basis + '/#/vandaag'); await p.waitForSelector('main .knop.hoofd');
        try { await test(p, toestel); } catch (e) { ok(false, `${toestel}: ${test.name} liep vast: ${e.message.split('\n')[0]}`); }
      }
      ok(js.length === 0, `${toestel}: geen JavaScript-fouten ${js.join(' | ')}`);
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(fouten.length ? `\n${fouten.length} fout(en)` : '\nAlles goed');
  process.exit(fouten.length ? 1 : 0);
})();
