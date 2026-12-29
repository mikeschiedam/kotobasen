// Eigen pop-ups bij aanwijzen, in plaats van die van de browser. Eén ballon voor de hele app.
// Met de muis: aanwijzen. Met het toetsenbord: naartoe gaan. Op een telefoon: tikken (alleen bij { tik: true }).
const wat = new WeakMap();
let ballon = null, bij = null, open = null, dicht = null;

export function zetPop(el, inhoud, { tik = false } = {}) {
  if (!inhoud) { el.removeAttribute('data-pop'); wat.delete(el); return; }
  wat.set(el, { inhoud, tik });
  el.dataset.pop = '';
}

export function sluitPop() {
  clearTimeout(open); clearTimeout(dicht);
  bij?.removeAttribute('aria-describedby');
  ballon?.remove(); ballon = bij = null;
}

function toon(el) {
  clearTimeout(dicht);
  if (bij === el) return;
  sluitPop();
  const info = wat.get(el);
  if (!info || !el.isConnected) return;
  const inhoud = typeof info.inhoud === 'function' ? info.inhoud() : info.inhoud;
  ballon = document.createElement('div');
  ballon.className = 'pop' + (typeof inhoud === 'string' ? ' is-kort' : '');
  ballon.id = 'pop'; ballon.setAttribute('role', 'tooltip');
  ballon.append(inhoud);
  document.body.append(ballon);
  bij = el;
  el.setAttribute('aria-describedby', 'pop');
  // Liefst erboven, anders eronder; nooit buiten beeld.
  const r = el.getBoundingClientRect(), b = ballon.getBoundingClientRect(), rand = 8;
  const breed = document.documentElement.clientWidth;
  const boven = r.top - b.height - 10 >= rand;
  const x = Math.max(rand, Math.min(breed - b.width - rand, r.left + r.width / 2 - b.width / 2));
  const y = boven ? r.top - b.height - 10 : Math.min(r.bottom + 10, innerHeight - b.height - rand);
  ballon.style.left = x + 'px'; ballon.style.top = Math.max(rand, y) + 'px';
  ballon.style.setProperty('--punt', Math.max(14, Math.min(b.width - 14, r.left + r.width / 2 - x)) + 'px');
  ballon.classList.add(boven ? 'is-boven' : 'is-onder');
}

const doel = (e) => e.target instanceof Element ? e.target.closest('[data-pop]') : null;
const inBallon = (n) => Boolean(ballon && n instanceof Node && ballon.contains(n));
const straksDicht = () => { clearTimeout(open); clearTimeout(dicht); dicht = setTimeout(sluitPop, 140); };

document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  if (inBallon(e.target)) { clearTimeout(dicht); return; }
  const el = doel(e);
  if (!el) return;
  clearTimeout(open); clearTimeout(dicht);
  if (el !== bij) open = setTimeout(() => toon(el), bij ? 0 : 180);
});
document.addEventListener('pointerout', (e) => {
  if (e.pointerType !== 'mouse') return;
  if (!doel(e) && !inBallon(e.target)) return;
  if (inBallon(e.relatedTarget) || doel(e)?.contains(e.relatedTarget)) return;
  straksDicht();
});
document.addEventListener('focusin', (e) => { const el = doel(e); if (el && el.matches(':focus-visible') && wat.get(el)?.tik) toon(el); });
document.addEventListener('focusout', () => { if (bij) straksDicht(); });
document.addEventListener('click', (e) => {
  if (inBallon(e.target)) return;
  const el = doel(e);
  if (el && wat.get(el)?.tik) toon(el); else sluitPop();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sluitPop(); });
window.addEventListener('scroll', (e) => { if (!inBallon(e.target)) sluitPop(); }, { capture: true, passive: true });
window.addEventListener('hashchange', sluitPop);
