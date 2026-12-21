// Moteur : navigation, session, mise à jour en direct.
window.AK = window.AK || {};
(function (AK) {
  const U = AK.ui;
  AK.S = { user: null, settings: {}, recovery: false };
  AK.routes = {};
  let mode, root, seq = 0, last = null;

  AK.go = h => { if (location.hash === '#' + h) AK.refresh(); else location.hash = h; };
  AK.refresh = (keep = false) => render(keep);
  const home = () => mode === 'gerant' ? 'g-accueil' : 'accueil';
  const parse = () => {
    let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch {}
    const key = Object.keys(AK.routes).sort((a, b) => b.length - a.length).find(k => h === k || h.startsWith(k + '-'));
    if (!key || (mode === 'client' && key.startsWith('g-')) || (mode === 'gerant' && !key.startsWith('g-'))) return [home(), ''];
    return [key, h.slice(key.length + 1)];
  };
  async function render(keep) {
    const n = ++seq, [name, arg] = parse(), id = name + '/' + arg, g = name.startsWith('g-');
    if (AK.store.demo) AK.store.as(g ? 'gerant' : 'client');
    document.documentElement.dataset.space = g ? 'gerant' : 'client';
    const same = last === id;
    if (!same) { U.closeDialog(); AK.leave?.(); AK.leave = null; }
    const wait = !same && setTimeout(() => n === seq && (root.innerHTML = '<main class="wrap load"><p>Chargement…</p></main>'), 250);
    AK.S.fresh = !same;
    let html;
    try {
      [AK.S.user, AK.S.settings] = await Promise.all([AK.store.session(), AK.store.settings()]);
      if (n !== seq) return;
      const view = AK.S.recovery ? AK.viewRecovery : g && AK.S.user?.role !== 'gerant' ? AK.viewGate : AK.routes[name];
      html = await view(arg);
      html = (g ? AK.shellGerant : AK.shellClient)(html, name);
      if (AK.store.demo && mode !== 'demo') html = '<p class="trial">Version d’essai : les offres, les prix et les dossiers sont des exemples.</p>' + html;
      if (AK.store.demo && mode === 'demo') html = `<nav class="demobar" aria-label="Démonstration"><a href="#accueil" ${g ? '' : 'aria-current="true"'}>Espace client</a><a href="#g-accueil" ${g ? 'aria-current="true"' : ''}>Espace gérant</a></nav>` + html;
    } catch (e) {
      html = `<main class="wrap load"><h1>Cette page ne s’est pas chargée</h1><p>${U.esc(AK.err(e))}</p><p><button class="btn" data-act="retry">Réessayer</button> <a class="btn ghost" href="#${home()}">Accueil</a></p></main>`;
    }
    clearTimeout(wait); if (n !== seq) return;
    const draw = () => { U.paint(root, html, keep && same); last = id; if (!same) scrollTo({ top: 0, behavior: 'instant' }); AK.fx.mount(root, same); };
    if (!same && last && document.startViewTransition && !AK.fx.calm() && document.visibilityState === 'visible') { const t = document.startViewTransition(draw); t.ready.catch(() => {}); t.finished.catch(() => {}); await t.updateCallbackDone.catch(() => {}); } else draw();
    AK.S.fresh = false;
    if (!same && name === home()) AK.offerInstall(g);
    document.title = (U.$('h1', root)?.textContent || 'Global Travel & Tours').trim() + (g ? ' | Gérant Global Travel' : ' | Global Travel & Tours');
    AK.after?.(); AK.after = null;
  }
  AK.acts.retry = () => AK.refresh();
  AK.acts.logout = async () => { await AK.store.signOut(); AK.S.user = null; if (AK.store.demo) U.toast('Vous êtes déconnecté.'); AK.go(home()); };
  AK.offline = on => { let b = U.$('#offline'); if (on && !b) { b = document.createElement('div'); b.id = 'offline'; b.textContent = 'Hors connexion : vous voyez la dernière copie enregistrée.'; document.body.append(b); } if (!on && b) b.remove(); };

  // Connexion, commune aux deux espaces
  const pw = (id, label, auto) => `<label for="${id}">${label}</label><input id="${id}" name="password" type="password" required minlength="8" autocomplete="${auto}">`;
  AK.loginForm = (signup, intro) => `<div class="narrow"><h1>${signup ? 'Créer votre compte' : 'Se connecter'}</h1>${intro ? `<p class="lead">${intro}</p>` : ''}
    <form data-form="${signup ? 'signup' : 'signin'}">
    ${signup ? `<label for="suName">Nom complet</label><input id="suName" name="full_name" required autocomplete="name" value="${U.esc(AK.draft?.contact_name || '')}">` : ''}
    ${AK.tel.field('auTel', AK.draft?.contact_phone || '', 'Numéro de téléphone', 'tel-national')}
    ${pw('auPw', signup ? 'Mot de passe (8 caractères ou plus)' : 'Mot de passe', signup ? 'new-password' : 'current-password')}
    <p class="err" role="alert"></p><button class="btn wide" type="submit">${signup ? 'Créer mon compte' : 'Se connecter'}</button></form></div>`;
  AK.forms.signin = async d => { const pend = AK.pending?.(); await AK.store.signIn(AK.tel.read(d), d.password); AK.offline(false); AK.S.user = await AK.store.session(); if (AK.afterLogin) await AK.afterLogin(pend); else AK.refresh(); };
  // Sans SMS ni courriel, c'est l'agence qui vérifie la personne sur WhatsApp
  AK.acts.forgot = () => {
    const g = document.documentElement.dataset.space === 'gerant', n = U.waNumber(AK.S.settings.whatsapp);
    U.dialog('Mot de passe oublié', g ? '<p>Demandez à la personne qui gère la base de vous en définir un nouveau.</p><button class="btn wide" data-act="close">J’ai compris</button>'
      : n ? `<p>Écrivez à l’agence <b>depuis le numéro de votre compte</b>. Après vérification, elle vous envoie un nouveau mot de passe.</p><a class="btn wide waBtn" href="${U.esc(U.waLink(n, 'Bonjour, j’ai oublié mon mot de passe pour l’application. Pouvez-vous m’en donner un nouveau ?'))}" target="_blank" rel="noopener">${U.icon('chat')}Écrire sur WhatsApp</a>`
      : '<p>Contactez l’agence : elle peut vous donner un nouveau mot de passe.</p><button class="btn wide" data-act="close">J’ai compris</button>', 'small');
  };
  AK.viewRecovery = async () => `<main class="wrap"><div class="narrow"><h1>Nouveau mot de passe</h1><form data-form="newpw">${pw('npw', 'Nouveau mot de passe (8 caractères ou plus)', 'new-password')}<p class="err" role="alert"></p><button class="btn wide" type="submit">Enregistrer</button></form></div></main>`;
  AK.forms.newpw = async d => { await AK.store.newPassword(d.password); AK.S.recovery = false; U.closeDialog(); U.toast('Mot de passe enregistré.'); AK.refresh(); };

  AK.start = m => {
    mode = m; root = U.$('#app'); AK.store = AK.makeStore();
    addEventListener('hashchange', () => render());
    AK.store.onAuth(async e => {
      if (e === 'PASSWORD_RECOVERY') AK.S.recovery = true;
      render(true);
    });
    AK.store.subscribe(() => render(true));
    addEventListener('online', () => { AK.offline(false); render(true); });
    if ('serviceWorker' in navigator && location.protocol === 'https:' && m !== 'demo' || location.hostname === 'localhost') navigator.serviceWorker?.register('../sw.js', { scope: '../' }).catch(() => {});
    render();
  };
})(window.AK);
