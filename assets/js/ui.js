// Outils communs : textes, formats, dialogues, icônes, navigation.
window.AK = window.AK || {};
(function (AK) {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const typo = s => esc(s).replace(/ (?=[:;!?»](?!\w))/g, '\u00a0');
  const $ = (s, r = document) => r.querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const parse = s => { if (!s) return null; if (s.length === 10) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); } return new Date(s); };
  const fmt = (s, o) => { const d = parse(s); return d && !isNaN(d) ? new Intl.DateTimeFormat('fr-CA', o).format(d) : ''; };
  const date = s => fmt(s, { day: 'numeric', month: 'long', year: 'numeric' });
  const dateShort = s => fmt(s, { day: 'numeric', month: 'short' });
  const dateTime = s => fmt(s, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const money = (n, c = 'XOF') => {
    if (n == null || n === '') return '';
    const v = new Intl.NumberFormat('fr-CA', { maximumFractionDigits: Number(n) % 1 ? 2 : 0, minimumFractionDigits: Number(n) % 1 ? 2 : 0 }).format(n);
    return v + '\u00a0' + ({ CAD: '$\u00a0CA', XOF: 'FCFA', EUR: '€' }[c] || c);
  };
  const plural = (n, a, b) => `${n}\u00a0${n > 1 ? (b || a + 's') : a}`;
  const safeUrl = u => /^https:\/\//i.test(u || '') ? u : '';
  const digits = p => String(p || '').replace(/\D/g, '');
  const telLink = p => 'tel:' + String(p || '').replace(/[^\d+]/g, '');
  // Numéro international complet (+ ou 00) : sinon WhatsApp ouvre la mauvaise personne
  const waNumber = p => { const t = String(p || '').trim(), d = digits(t).replace(/^00/, ''); return /^(\+|00)/.test(t) && d.length >= 8 && d.length <= 15 ? d : ''; };
  const waLink = (p, text) => `https://wa.me/${digits(p).replace(/^00/, '')}${text ? '?text=' + encodeURIComponent(text) : ''}`;
  const para = s => typo(s).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

  const STATUS = {
    recue:    { label: 'Demande reçue',        client: 'L’agence cherche votre tarif',      step: 0 },
    proposee: { label: 'Proposition envoyée',  client: 'Une proposition vous attend',       step: 1 },
    acceptee: { label: 'À payer',              client: 'En attente de votre paiement',      step: 2 },
    payee:    { label: 'Paiement reçu',        client: 'Votre billet est en préparation',   step: 3 },
    emise:    { label: 'Billet émis',          client: 'Votre billet est prêt',             step: 4 },
    annulee:  { label: 'Annulée',              client: 'Ce dossier est annulé',             step: -1 }
  };
  const CABIN = { eco: 'Économique', premium: 'Premium économique', affaires: 'Affaires' };
  const KIND = { adulte: 'Adulte', enfant: 'Enfant (2 à 11 ans)', bebe: 'Bébé (moins de 2 ans)' };
  const CATS = ['Promotion', 'Info voyage', 'Visa et documents', 'Agence'];

  const P = {
    home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    tag: 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01',
    ticket: 'M3 8a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.5a1.5 1.5 0 0 0 0 3V16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2.500a1.500 1.500 0 0 0 0-3zM14 7v10',
    news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6 8-6s8 2 8 6',
    users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20c0-3.500 3-5.500 7-5.500s7 2 7 5.500M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.800c2.500.700 4 2.500 4 5.200',
    gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M6.500 14.500v5',
    plus: 'M12 5v14M5 12h14', back: 'M15 5l-7 7 7 7', swap: 'M7 4v15M3.500 15.500 7 19l3.500-3.500M17 20V5M13.500 8.500 17 5l3.500 3.500',
    phone: 'M5 4h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z',
    chat: 'M4 5h16v11H10l-5 4v-4H4z', file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6', check: 'M5 12.500 10 17 19 7',
    edit: 'M4 20h4L19 9l-4-4L4 16z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 14h8l1-14', search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500 21 21',
    close: 'M6 6l12 12M18 6 6 18', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M5.300 18.700 7 17M17 7l1.700-1.700', star: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z', key: 'M8 15.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12.500 11H21v4M17 11v3', share: 'M12 15V3.500M7.500 8 12 3.500 16.500 8M5 12v7a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7', pause: 'M9 6v12M15 6v12', play: 'M8 5l11 7-11 7z', pin: 'M9 3h6l-1 7 4 4H6l4-4zM12 14v7'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const plane = '<svg class="plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12c0-.900-1-1.500-2.300-1.500H15L9.500 2H7.300l2.600 8.500H5.400L3.500 8H2l1.200 4L2 16h1.500l1.900-2.500h4.500L7.300 22h2.200l5.500-8.500h4.700C21 13.500 22 12.900 22 12z"/></svg>';
  // Logo redessiné en vectoriel d'après le papier à en-tête
  let lid = 0;
  const SWOOSH = 'M74 252C38 290 26 322 40 344 58 374 112 374 162 363 282 336 392 250 447 144 384 236 280 314 168 335 112 345 68 341 61 318 57 302 63 278 74 252z';
  const logo = () => { const m = 'lg' + ++lid; return `<svg class="mark" viewBox="20 26 566 440" aria-hidden="true"><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="620" height="500"><path fill="#fff" d="M0 0h620v500H0z"/><path d="${SWOOSH}" stroke="#000" stroke-width="30"/><path d="M400 180 470 90" stroke="#000" stroke-width="34"/></mask><g mask="url(#${m})" fill="none" stroke="var(--globe,#85929A)" stroke-width="14"><ellipse cx="263" cy="264" rx="171" ry="184"/><ellipse cx="263" cy="264" rx="97" ry="184"/><path d="M263 80v368M92 269h342M126 152C210 203 318 203 400 152M126 380C210 347 318 347 400 380"/></g><path d="${SWOOSH}" fill="var(--or,#D5BC9A)"/><path fill="var(--or,#D5BC9A)" d="M574 40C560 37 545 44 532 54L508 72C480 64 440 58 412 56L407 68 468 98 446 120 404 112 399 122 430 136 418 151 446 142 486 110 487 165H500C512 140 520 116 522 92L552 68C566 58 577 48 574 40z"/></svg>`; };
  const brand = n => /^global travel/i.test(n || 'Global Travel') ? `${logo()}<span class="wm"><b>GLOBAL TRAVEL</b><i>&amp; TOURS</i></span>` : `${logo()}<span>${esc(n)}</span>`;

  // ---- Message bref ----
  let tt;
  function toast(msg, bad) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.className = 'on' + (bad ? ' bad' : '');
    clearTimeout(tt); tt = setTimeout(() => t.className = '', 4200);
  }

  // ---- Dialogue ----
  function dialog(title, html, cls) {
    closeDialog();
    const d = document.createElement('dialog');
    d.id = 'dlg'; d.className = cls || '';
    d.innerHTML = `<header><h2>${esc(title)}</h2><button type="button" class="icon" data-act="close" aria-label="Fermer">${icon('close')}</button></header><div class="dbody">${html}</div>`;
    d.addEventListener('click', e => { if (e.target === d) closeDialog(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
    return d;
  }
  function closeDialog() { const d = $('#dlg'); if (d) { d.close(); d.remove(); } }
  function confirmBox(title, text, yes, danger) {
    return new Promise(res => {
      const d = dialog(title, `<p>${esc(text)}</p><div class="row end"><button type="button" class="btn ghost" data-act="close">Garder</button><button type="button" class="btn ${danger ? 'danger' : ''}" id="dlgYes">${esc(yes)}</button></div>`, 'small');
      let ok = false;
      $('#dlgYes', d).onclick = () => { ok = true; closeDialog(); };
      d.addEventListener('close', () => res(ok));
    });
  }

  // ---- Choix d'une ville ----
  function pickCity(title, region) {
    return new Promise(res => {
      const d = dialog(title, `<input id="cityQ" type="search" placeholder="Ville, pays ou code" aria-label="Chercher une ville" autocomplete="off"><div id="cityL" class="citylist"></div>`, 'sheet');
      const q = $('#cityQ', d), l = $('#cityL', d);
      let done = null;
      const draw = () => {
        const t = AK.norm(q.value), raw = q.value.trim();
        const hits = AK.AIRPORTS.filter(a => (!region || AK.region(a) === region) && (!t || AK.norm(a.join(' ')).includes(t))).slice(0, 60);
        l.innerHTML = hits.map(a => `<button type="button" data-c="${a[0]}"><b>${a[0]}</b><span>${esc(a[1])}<small>${esc(a[2])}</small></span></button>`).join('')
          + (raw.length > 1 && !hits.some(a => AK.norm(a[1]) === t) ? `<button type="button" data-free="1"><b>?</b><span>Utiliser «\u00a0${esc(raw)}\u00a0»<small>L’agence trouvera l’aéroport le plus proche</small></span></button>` : '');
      };
      q.oninput = draw; draw();
      l.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.free) done = { code: '', city: q.value.trim().slice(0, 80) };
        else { const a = AK.AIRPORTS.find(x => x[0] === b.dataset.c); done = { code: a[0], city: a[1] }; }
        closeDialog();
      };
      d.addEventListener('close', () => res(done));
    });
  }

  // ---- Clics et formulaires : un seul écouteur ----
  AK.acts = { close: closeDialog };
  AK.forms = {};
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const fn = AK.acts[el.dataset.act]; if (!fn) return;
    e.preventDefault();
    if (el.dataset.busy) return;
    el.dataset.busy = '1';
    try { await fn(el.dataset, el); } catch (err) { toast(AK.err(err), true); }
    delete el.dataset.busy;
  });
  document.addEventListener('submit', async e => {
    const f = e.target.closest('form[data-form]'); if (!f) return;
    e.preventDefault();
    const btn = f.querySelector('[type=submit]'), er = $('.err', f);
    if (btn?.disabled) return;
    if (er) er.textContent = '';
    const data = {};
    for (const x of f.elements) if (x.name) {
      if (x.type === 'radio') { if (x.checked) data[x.name] = x.value; }
      else data[x.name] = x.type === 'checkbox' ? x.checked : x.type === 'file' ? x.files[0] || null : x.value.trim();
    }
    if (e.submitter?.name) data[e.submitter.name] = e.submitter.value;
    if (btn) btn.disabled = true;
    try { await AK.forms[f.dataset.form](data, f); }
    catch (err) { if (er && er.isConnected) { er.textContent = AK.err(err); er.scrollIntoView({ block: 'center' }); } else toast(AK.err(err), true); }
    if (btn) btn.disabled = false;
  });

  AK.err = e => {
    const m = String(e?.message || e || '');
    if (/Invalid login/i.test(m)) return 'Numéro ou mot de passe incorrect.';
    if (/already registered/i.test(m)) return 'Ce numéro a déjà un compte. Connectez-vous.';
    if (/not confirmed/i.test(m)) return 'Ouvrez d’abord le courriel de confirmation que vous avez reçu.';
    if (/password.*(6|8|short|weak)|weak/i.test(m)) return 'Choisissez un mot de passe plus long, avec au moins 8 caractères.';
    if (/rate limit|too many/i.test(m)) return 'Trop d’essais. Attendez quelques minutes puis réessayez.';
    if (/fetch|network|load failed/i.test(m)) return 'Pas de connexion internet. Vérifiez le réseau puis réessayez.';
    if (/exceeded the maximum/i.test(m)) return 'Ce fichier est trop lourd.';
    if (/row-level|permission denied/i.test(m)) return 'Votre compte n’a pas accès à cette action.';
    return m || 'L’action n’a pas abouti. Réessayez.';
  };

  // ---- Affichage : garde ce qui est tapé quand une nouvelle arrive ----
  function paint(root, html, keep) {
    const was = {};
    const foc = document.activeElement?.id;
    const val = i => i.type === 'checkbox' ? i.checked : i.value;
    const base = i => i.type === 'checkbox' ? i.defaultChecked : i.tagName === 'SELECT' ? ([...i.options].find(o => o.defaultSelected) || i.options[0])?.value : i.defaultValue;
    if (keep) root.querySelectorAll('input[id],textarea[id],select[id]').forEach(i => { if (i.type !== 'file' && val(i) !== base(i)) was[i.id] = val(i); });
    root.innerHTML = html;
    if (keep) { for (const k in was) { const i = document.getElementById(k); if (i) i[i.type === 'checkbox' ? 'checked' : 'value'] = was[k]; } if (foc) document.getElementById(foc)?.focus({ preventScroll: true }); }
    const t = $('.thread', root); if (t) t.scrollTop = t.scrollHeight;
  }

  // ---- Installation ----
  let evt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; document.documentElement.classList.add('can-install'); });
  addEventListener('appinstalled', () => { evt = null; document.documentElement.classList.remove('can-install'); toast('Application installée.'); });
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  AK.acts.install = async () => {
    if (AK.store.demo && location.hostname !== 'localhost') return void dialog('Installer l’application', '<p>Vous êtes dans la démonstration. L’installation sur téléphone fonctionnera dès que l’application sera en ligne à sa propre adresse.</p><button class="btn wide" data-act="close">J’ai compris</button>', 'small');
    if (evt) { evt.prompt(); await evt.userChoice; evt = null; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    dialog('Installer l’application', ios
      ? '<ol class="steps"><li>Touchez le bouton Partager du navigateur, un carré avec une flèche vers le haut.</li><li>Choisissez «\u00a0Sur l’écran d’accueil\u00a0», puis Ajouter.</li></ol>'
      : '<ol class="steps"><li>Ouvrez le menu de votre navigateur, les trois points en haut à droite.</li><li>Choisissez «\u00a0Installer l’application\u00a0» ou «\u00a0Ajouter à l’écran d’accueil\u00a0».</li></ol>', 'small');
  };

  // ---- Partage : toujours le lien de l'application des clients, même depuis l'espace du gérant ----
  const clientUrl = () => {
    const own = safeUrl(window.AK_CONFIG?.SHARE_URL); if (own) return own.replace(/#.*$/, '');
    return new URL(/\/gerant\//.test(location.pathname) ? '../app/' : './', location.origin + location.pathname).href;
  };
  const qr = text => { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`; return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="Code QR vers ${esc(text)}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#1F2D36" d="${d}"/></svg>`; };
  AK.acts.share = d => {
    const url = clientUrl() + (d.h ? '#' + d.h : ''), name = AK.S.settings.agency_name || 'Global Travel & Tours';
    const text = d.t ? `${d.t}, avec ${name}` : `${name} : demandez votre billet d’avion et suivez votre voyage en ligne`;
    const box = dialog(d.t ? 'Partager' : 'Partager l’application', `${d.t ? `<p><b>${typo(d.t)}</b></p>` : ''}<div class="qrbox">${qr(url)}<p>Faites scanner ce code</p></div><p class="urlbox">${esc(url.replace(/^https?:\/\//, ''))}</p>
      <a class="btn wide waBtn" href="https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}" target="_blank" rel="noopener">${icon('chat')}Envoyer sur WhatsApp</a>
      <div class="row"><button type="button" class="btn ghost grow" data-act="copyLink" data-v="${esc(url)}">Copier le lien</button>${navigator.share ? '<button type="button" class="btn ghost grow" id="shMore">Autres applications</button>' : ''}</div><p id="shOk" class="hint" role="status"></p>`, 'small');
    const m = $('#shMore', box); if (m) m.onclick = async () => { try { await navigator.share({ title: name, text, url }); closeDialog(); } catch (e) { if (e.name !== 'AbortError') $('#shOk', box).textContent = 'Utilisez WhatsApp ou copiez le lien.'; } };
  };
  AK.acts.copyLink = async (d, el) => { const o = $('#shOk'); try { await navigator.clipboard.writeText(d.v); el.textContent = 'Lien copié'; o.textContent = 'Collez-le où vous voulez : SMS, Facebook, courriel…'; } catch { o.textContent = 'La copie est bloquée ici. Appuyez longuement sur le lien pour le copier.'; } };

  // Étapes d'un dossier
  const steps = s => {
    const n = STATUS[s].step; if (n < 0) return '';
    return `<ol class="track" aria-label="Avancement">${['Demande', 'Prix', 'Paiement', 'Émission', 'Billet'].map((l, i) => `<li class="${i < n || n === 4 ? 'done' : i === n ? 'now' : ''}"${i === n ? ' aria-current="step"' : ''}>${l}</li>`).join('')}</ol>`;
  };
  const badge = s => `<span class="badge s-${s}">${STATUS[s].label}</span>`;
  const pax = b => [plural(b.adults, 'adulte'), b.children ? plural(b.children, 'enfant') : '', b.infants ? plural(b.infants, 'bébé') : ''].filter(Boolean).join(', ');
  const code = (c, city) => c || (city || '').slice(0, 3).toUpperCase();
  const pass = b => `<div class="pass"><div class="legs"><div><b>${esc(code(b.from_code, b.from_city))}</b><span>${esc(b.from_city)}</span></div><i>${plane}</i><div><b>${esc(code(b.to_code, b.to_city))}</b><span>${esc(b.to_city)}</span></div></div>
    <dl><div><dt>Départ</dt><dd>${date(b.depart_on)}</dd></div><div><dt>Retour</dt><dd>${b.return_on ? date(b.return_on) : 'Aller simple'}</dd></div><div><dt>Passagers</dt><dd>${pax(b)}</dd></div><div><dt>Dossier</dt><dd>${esc(b.ref)}</dd></div></dl></div>`;

  AK.ui = { waNumber, esc, typo, $, iso, today, plusDays, parse, date, dateShort, dateTime, money, plural, brand, safeUrl, digits, telLink, waLink, para, STATUS, CABIN, KIND, CATS, icon, plane, logo, toast, dialog, closeDialog, confirmBox, pickCity, paint, standalone, steps, badge, pax, pass, code };
})(window.AK);
