// Inloggen en een account maken. Gebruikt op de welkomstpagina en bij Instellingen.
import { signIn, signUp, resetPassword } from '../store.js';
import { h, knop, toast } from '../ui.js';

export function vertaalFout(m = '') {
  if (/invalid login/i.test(m)) return 'E-mailadres of wachtwoord klopt niet.';
  if (/already registered|already exists/i.test(m)) return 'Er bestaat al een account met dit e-mailadres. Log in, of vraag een nieuw wachtwoord aan.';
  if (/email not confirmed/i.test(m)) return 'Je e-mailadres is nog niet bevestigd. Klik eerst op de link in de bevestigingsmail.';
  if (/rate limit/i.test(m)) return 'Te veel pogingen achter elkaar. Wacht een paar minuten en probeer het opnieuw.';
  if (/fetch|network/i.test(m)) return 'Geen verbinding met de server. Controleer je internet.';
  if (/password/i.test(m) && /6|8|short|weak/i.test(m)) return 'Kies een langer of sterker wachtwoord (minstens 8 tekens).';
  return m;
}

// Formulier met twee standen: inloggen of account maken. Na inloggen wisselt de app vanzelf van scherm (store meldt het).
export function accountFormulier({ modus = 'maken', id = 'acc' } = {}) {
  let stand = modus;
  const box = h('form', { class: 'account-form', novalidate: true });
  const tabs = h('div', { class: 'segment account-tabs', role: 'tablist' });
  const email = h('input', { class: 'veld', type: 'email', autocomplete: 'email', required: true, id: id + '-email', inputmode: 'email' });
  const pw = h('input', { class: 'veld', type: 'password', minlength: 8, required: true, id: id + '-pw' });
  const pwLabel = h('span', {});
  const melding = h('div', { class: 'account-melding', 'aria-live': 'polite' });
  const hoofd = h('button', { type: 'submit', class: 'knop hoofd groot' });
  const vergeten = knop('Wachtwoord vergeten?', async () => {
    if (!email.value) { fout('Vul eerst je e-mailadres in.'); return; }
    try { await resetPassword(email.value.trim()); meld('Als dit adres bij ons bekend is, staat er een mail klaar om je wachtwoord opnieuw in te stellen.'); }
    catch (err) { fout(vertaalFout(err.message)); }
  }, 'stil klein');

  const fout = (t) => melding.replaceChildren(h('p', { class: 'melding fout' }, t));
  const meld = (t) => melding.replaceChildren(h('p', { class: 'melding' }, t));
  const zet = (s) => {
    stand = s;
    [...tabs.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stand === s)));
    hoofd.textContent = s === 'maken' ? 'Account maken' : 'Inloggen';
    pwLabel.textContent = s === 'maken' ? 'Kies een wachtwoord (minstens 8 tekens)' : 'Wachtwoord';
    pw.autocomplete = s === 'maken' ? 'new-password' : 'current-password';
    vergeten.hidden = s === 'maken';
    melding.replaceChildren();
  };
  for (const [s, label] of [['maken', 'Nieuw account'], ['inloggen', 'Ik heb al een account']]) {
    tabs.append(h('button', { type: 'button', 'data-stand': s, onclick: () => zet(s) }, label));
  }

  box.addEventListener('submit', async (e) => {
    e.preventDefault();
    const adres = email.value.trim();
    if (!adres || !adres.includes('@')) { fout('Vul je e-mailadres in.'); email.focus(); return; }
    if (stand === 'maken' && pw.value.length < 8) { fout('Kies een wachtwoord van minstens 8 tekens.'); pw.focus(); return; }
    if (!pw.value) { fout('Vul je wachtwoord in.'); pw.focus(); return; }
    hoofd.disabled = true;
    const label = hoofd.textContent;
    hoofd.innerHTML = `<span class="laden"></span> ${stand === 'maken' ? 'Account maken…' : 'Inloggen…'}`;
    try {
      if (stand === 'maken') {
        const r = await signUp(adres, pw.value);
        if (!r.session) meld(`Bijna klaar. We stuurden een mail naar ${adres}. Klik op de link daarin; daarna ben je ingelogd en kies je waar je begint.`);
        else toast('Account gemaakt. Welkom!');
      } else {
        await signIn(adres, pw.value);
        toast('Ingelogd.');
      }
    } catch (err) { console.warn('Account:', err); fout(vertaalFout(err.message)); }
    finally { hoofd.disabled = false; hoofd.textContent = label; }
  });

  box.append(tabs,
    h('label', { class: 'naam-veld', for: email.id }, 'E-mailadres', email),
    h('label', { class: 'naam-veld', for: pw.id }, pwLabel, pw),
    hoofd, vergeten, melding);
  zet(stand);
  return box;
}
