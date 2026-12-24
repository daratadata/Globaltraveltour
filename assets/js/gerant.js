// Espace gérant
(function (AK) {
  const U = AK.ui, { esc, icon, money, date } = U;
  const NAV = [['g-accueil', 'Accueil', 'home'], ['g-demandes', 'Dossiers', 'ticket'], ['g-offres', 'Offres', 'tag'], ['g-publications', 'À la une', 'news'], ['g-clients', 'Clients', 'users'], ['g-reglages', 'Réglages', 'gear']];
  AK.shellGerant = (html, name) => {
    const cur = { 'g-demande': 'g-demandes', 'g-nouvelle': 'g-demandes' }[name] || name, ok = AK.S.user?.role === 'gerant';
    return `<header class="top g"><div class="bar"><a class="brand" href="#g-accueil">${U.brand(AK.S.settings.agency_name)}</a>${ok ? `<nav class="mainnav" aria-label="Navigation">${NAV.map(([h, l, i]) => `<a href="#${h}" ${cur === h ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></a>`).join('')}</nav>` : ''}</div></header>${html}`;
  };
  AK.viewGate = async () => AK.S.user
    ? `<main class="wrap"><div class="narrow"><h1>Espace réservé au gérant</h1><p>Le compte ${esc(AK.tel.show(AK.S.user.phone) || AK.S.user.full_name)} est un compte client.</p><button class="btn" data-act="logout">Changer de compte</button></div></main>`
    : `<main class="wrap">${AK.loginForm(false, 'Espace du gérant de l’agence.')}<p class="center"><button class="link" data-act="forgot">Mot de passe oublié</button></p></main>`;

  const open = b => !['emise', 'annulee'].includes(b.status);
  const row = b => `<a class="trip ${b.unread_manager ? 'new' : ''}" href="#g-demande-${esc(b.id)}"><span class="codes"><b>${esc(U.code(b.from_code, b.from_city))}</b>${U.plane}<b>${esc(U.code(b.to_code, b.to_city))}</b></span><span class="what"><b>${esc(b.contact_name)}</b><small>${esc(b.ref)}, départ ${U.dateShort(b.depart_on)}, ${U.pax(b)}${b.source === 'telephone' ? ', par téléphone' : b.source === 'invite' ? ', sans compte' : ''}</small></span><span class="rt">${U.badge(b.status)}${b.total ? `<b>${money(b.total, b.currency)}</b>` : ''}</span></a>`;
  const sums = l => { const t = {}; l.forEach(b => t[b.currency] = (t[b.currency] || 0) + Number(b.total || 0)); return Object.entries(t).map(([c, n]) => money(n, c)).join(' et ') || money(0); };

  AK.routes['g-accueil'] = async () => {
    const l = await AK.store.bookings(), T = U.today(), ym = d => { const x = U.parse(d); return x.getFullYear() * 12 + x.getMonth(); }, cur = ym(T);
    const todo = [
      ['Demandes à chiffrer', l.filter(b => b.status === 'recue'), 'recue'],
      ['Paiements à vérifier', l.filter(b => b.status === 'acceptee' && b.payment_declared_at), 'verifier'],
      ['Billets à émettre', l.filter(b => b.status === 'payee'), 'payee']];
    const sold = l.filter(b => b.paid_at && ['payee', 'emise'].includes(b.status)), month = sold.filter(b => ym(b.paid_at) === cur);
    const tally = {}; sold.forEach(b => tally[b.currency] = (tally[b.currency] || 0) + 1);
    const main = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0] || 'XOF';
    const bars = Array.from({ length: 6 }, (_, i) => { const m = cur - 5 + i, v = sold.filter(b => ym(b.paid_at) === m && b.currency === main).reduce((a, b) => a + Number(b.total || 0), 0); return [new Intl.DateTimeFormat('fr-CA', { month: 'long' }).format(new Date(Math.floor(m / 12), m % 12, 1)), v]; });
    const mx = Math.max(1, ...bars.map(b => b[1]));
    const urgent = l.filter(b => b.unread_manager && open(b)), soon = l.filter(b => ['payee', 'emise'].includes(b.status) && b.depart_on >= T && b.depart_on <= U.plusDays(30)).sort((a, b) => a.depart_on.localeCompare(b.depart_on));
    return `<main class="wrap"><div class="head"><h1>Aujourd’hui</h1><div class="row"><a class="btn" href="#g-nouvelle">${icon('phone')}Saisir un appel</a><button class="btn ghost" data-act="share">${icon('share')}Partager l’application</button></div></div>
      <div class="todo rv">${todo.map(([t, x, f]) => `<a href="#g-demandes-${f}" class="${x.length ? 'on' : ''}"><strong data-count="${x.length}">${x.length}</strong><span>${t}</span></a>`).join('')}</div>
      <div class="cols"><div><section><h2>À regarder en premier</h2>${urgent.length ? urgent.slice(0, 6).map(row).join('') : '<p class="hint">Rien de nouveau. Les demandes et messages des clients s’affichent ici dès leur arrivée.</p>'}</section>
      <section><h2>Départs des 30 prochains jours</h2>${soon.length ? soon.slice(0, 8).map(row).join('') : '<p class="hint">Aucun départ prévu.</p>'}</section></div>
      <aside class="card"><h2>Ventes du mois</h2><p class="sum">${sums(month)}</p><p class="hint">${U.plural(month.length, 'dossier payé', 'dossiers payés')}. Montants encaissés, avant le coût des billets.</p><h3>Six derniers mois, en ${{ XOF: 'francs CFA', CAD: 'dollars canadiens', EUR: 'euros' }[main]}</h3><ul class="bars">${bars.map(([m, v]) => `<li><span>${m}</span><i><u style="width:${v / mx * 100}%"></u></i><b>${money(v, main)}</b></li>`).join('')}</ul></aside></div></main>`;
  };

  const FILT = [['', 'En cours'], ['recue', 'À chiffrer'], ['proposee', 'Proposés'], ['acceptee', 'À payer'], ['verifier', 'À vérifier'], ['payee', 'À émettre'], ['emise', 'Émis'], ['annulee', 'Annulés'], ['tous', 'Tous']];
  const filt = (l, f) => l.filter(b => f === 'tous' ? true : f === 'verifier' ? b.status === 'acceptee' && b.payment_declared_at : f ? b.status === f : open(b));
  let cache = [], query = '';
  const listHtml = () => { const f = location.hash.split('-')[2] || '', q = AK.norm(query), l = filt(cache, q ? 'tous' : f).filter(b => !q || AK.norm([b.ref, b.contact_name, b.contact_phone, U.digits(b.contact_phone), b.contact_email, b.from_city, b.to_city].join(' ')).includes(q)); return l.length ? l.map(row).join('') : `<div class="empty"><p>${q ? 'Aucun dossier ne correspond à cette recherche.' : 'Aucun dossier dans cette liste.'}</p></div>`; };
  AK.routes['g-demandes'] = async f => {
    cache = await AK.store.bookings();
    AK.after = () => { const i = U.$('#gq'); if (i) i.oninput = () => { query = i.value; U.$('#glist').innerHTML = listHtml(); }; };
    return `<main class="wrap"><div class="head"><h1>Dossiers</h1><a class="btn" href="#g-nouvelle">${icon('phone')}Saisir un appel</a></div><input type="search" id="gq" placeholder="Nom, téléphone, ville ou numéro de dossier" aria-label="Chercher un dossier" value="${esc(query)}"><nav class="chips" aria-label="Filtrer">${FILT.map(([k, t]) => `<a href="#g-demandes${k ? '-' + k : ''}" ${k === f ? 'aria-current="true"' : ''}>${t}<small>${filt(cache, k).length}</small></a>`).join('')}</nav><div id="glist">${listHtml()}</div></main>`;
  };

  AK.routes['g-demande'] = async id => {
    const b = await AK.store.booking(id);
    const twin = !b.user_id && (await AK.store.clients()).find(c => U.digits(c.phone) && U.digits(c.phone) === U.digits(b.contact_phone));
    if (b.unread_manager) AK.store.markRead(id).catch(() => {});
    const main = {
      recue: `<h2>Envoyez un prix</h2><p>Ajoutez une ou plusieurs propositions. Le client choisit dans son application.</p><button class="btn wide" data-act="gQuote" data-id="${esc(id)}">Ajouter une proposition</button>`,
      proposee: `<h2>Le client doit choisir</h2><p>Il voit ${U.plural(b.quotes.length, 'proposition')}. S’il a répondu par téléphone, choisissez le vol à sa place plus bas.</p><button class="btn ghost" data-act="gQuote" data-id="${esc(id)}">Ajouter une proposition</button>`,
      acceptee: `<h2>${b.payment_declared_at ? 'Paiement à vérifier' : 'En attente de paiement'} : ${money(b.total, b.currency)}</h2>${b.payment_declared_at ? `<p>Le client indique avoir payé par <b>${esc(b.payment_method)}</b> le ${U.dateTime(b.payment_declared_at)}${b.payment_reference ? `, confirmation <b>${esc(b.payment_reference)}</b>` : ''}. Vérifiez votre compte avant de valider.</p>` : ''}<button class="btn wide" data-act="gStatus" data-id="${esc(id)}" data-v="payee" data-t="Confirmer la réception de ${esc(money(b.total, b.currency))} ?">Paiement reçu</button>
        <form data-form="gLink" class="inline"><input type="hidden" name="id" value="${esc(id)}"><label for="gPl">Lien de paiement par carte (Stripe, Square, PayPal…)</label><div class="row"><input id="gPl" name="payment_link" type="url" pattern="https://.*" placeholder="https://" value="${esc(b.payment_link)}"><button class="btn ghost" type="submit">Enregistrer</button></div><p class="err" role="alert"></p></form>`,
      payee: `<h2>Émettez le billet</h2><p>Ajoutez le billet en PDF ci-dessous, puis marquez le dossier comme émis.</p><button class="btn wide" data-act="gStatus" data-id="${esc(id)}" data-v="emise" data-docs="${b.documents.length}" data-t="Marquer le billet comme émis ?">Billet émis</button>`,
      emise: `<h2>Billet émis</h2><p>Le dossier est complet${b.documents.length ? '' : ', mais aucun billet n’a été ajouté. Le client ne peut rien télécharger'}.</p>`,
      annulee: `<h2>Dossier annulé</h2><button class="btn ghost" data-act="gStatus" data-id="${esc(id)}" data-v="recue" data-t="Rouvrir ce dossier ?">Rouvrir le dossier</button>`
    }[b.status];
    const wa = `Bonjour ${b.contact_name}, votre dossier ${b.ref} (${b.from_city} vers ${b.to_city}) : `;
    return `<main class="wrap"><a class="backl" href="#g-demandes">${icon('back')}Dossiers</a><div class="head"><h1>${esc(b.contact_name)}</h1>${U.badge(b.status)}</div>
      <div class="row acts"><a class="btn ghost" href="${U.telLink(b.contact_phone)}">${icon('phone')}${esc(AK.tel.show(b.contact_phone))}</a><a class="btn ghost" href="${esc(U.waLink(b.contact_phone, wa))}" target="_blank" rel="noopener">${icon('chat')}WhatsApp</a>${b.contact_email ? `<a class="btn ghost" href="mailto:${esc(b.contact_email)}">${esc(b.contact_email)}</a>` : ''}</div>
      ${U.pass(b)}${U.steps(b.status)}
      <p class="hint">${b.source === 'telephone' ? (b.user_id ? 'Saisi par téléphone, relié au compte du client.' : 'Saisi par téléphone, sans compte client.') : b.source === 'invite' && !b.user_id ? 'Envoyé sans compte : le client ne voit pas les propositions dans l’application. Répondez-lui sur WhatsApp ou par téléphone.' : 'Envoyé depuis l’application.'} Cabine ${U.CABIN[b.cabin].toLowerCase()}${b.flexible ? ', dates flexibles' : ''}.</p>
      ${twin ? `<p class="note">Un compte existe avec ce numéro : ${esc(twin.full_name)}. <button type="button" class="link" data-act="gLinkUser" data-id="${esc(id)}" data-u="${esc(twin.id)}" data-t="${esc(twin.full_name)}">Relier ce dossier au compte</button></p>` : ''}
      <div class="cols"><div><section class="next">${main}</section>${b.note ? `<section class="card"><h2>Précisions du client</h2>${U.para(b.note)}</section>` : ''}
      <section><h2>Propositions</h2>${b.quotes.length ? b.quotes.map(q => AK.quoteCard(q, !q.selected && ['recue', 'proposee', 'acceptee'].includes(b.status) ? `<div class="row"><button class="btn ghost" data-act="gPick" data-id="${esc(q.id)}" data-t="${esc(q.airline)}, ${esc(money(q.price, q.currency))}">Choisir pour le client</button><button class="link danger" data-act="gDelQ" data-id="${esc(q.id)}">Supprimer</button></div>` : '')).join('') : '<p class="hint">Aucune proposition pour l’instant.</p>'}</section>
      <section class="card docs"><h2>Billets et documents</h2>${b.documents.map(d => `<div class="docrow"><button class="doc" data-act="doc" data-b="${esc(id)}" data-id="${esc(d.id)}" data-name="${esc(d.name)}">${icon('file')}<span>${esc(d.name)}<small>Ajouté le ${U.dateShort(d.created_at)}</small></span></button><button class="icon" data-act="gDelDoc" data-b="${esc(id)}" data-id="${esc(d.id)}" aria-label="Supprimer ${esc(d.name)}">${icon('trash')}</button></div>`).join('')}<label class="btn ghost file">${icon('plus')}Ajouter un fichier<input type="file" id="gFile" data-id="${esc(id)}" accept="application/pdf,image/jpeg,image/png,image/webp"></label><p class="hint">PDF ou image, 10 Mo au maximum. Seul ce client y a accès.</p></section></div>
      <div>${AK.thread(b, 'gerant')}<section class="card"><h2>Passagers</h2><ul class="plain">${b.passengers.map(p => `<li><b>${esc(p.full_name || 'Nom à compléter')}</b><small>${U.KIND[p.kind]}${p.birth_date ? ', ' + date(p.birth_date) : ''}${p.sex ? ', ' + p.sex : ''}</small><button class="icon" data-act="gPax" data-b="${esc(id)}" data-id="${esc(p.id)}" aria-label="Corriger ${esc(p.full_name)}">${icon('edit')}</button></li>`).join('')}</ul></section>
      <section class="card"><h2>Notes internes</h2><form data-form="gNotes"><input type="hidden" name="id" value="${esc(id)}"><textarea id="gNo" name="body" rows="3" aria-label="Notes internes" placeholder="Visible par vous seul">${esc(b.notes)}</textarea><button class="btn ghost" type="submit">Enregistrer la note</button></form></section>
      <section class="card"><h2>Historique</h2><ul class="plain">${b.events.map(e => `<li><b>${U.STATUS[e.status].label}</b><small>${U.dateTime(e.created_at)}</small></li>`).join('')}</ul></section>
      <p class="center">${open(b) ? `<button class="link danger" data-act="gStatus" data-id="${esc(id)}" data-v="annulee" data-t="Annuler ce dossier ?">Annuler le dossier</button>` : `<button class="link danger" data-act="gDel" data-id="${esc(id)}" data-t="${esc(b.ref)}">Supprimer définitivement</button>`}</p></div></div></main>`;
  };
  document.addEventListener('change', async e => {
    if (e.target.id !== 'gFile' || !e.target.files[0]) return;
    const f = e.target.files[0], id = e.target.dataset.id;
    if (f.size > 10485760) return U.toast('Ce fichier dépasse 10 Mo.', true);
    U.toast('Envoi du fichier…');
    try { await AK.store.addDocument(id, f); U.toast('Fichier ajouté.'); AK.refresh(true); } catch (x) { U.toast(AK.err(x), true); }
  });
  AK.acts.gStatus = async d => { const extra = d.v === 'emise' && d.docs === '0' ? ' Aucun billet n’est encore ajouté au dossier.' : ''; if (await U.confirmBox(d.t, 'Le client verra ce changement dans son application.' + extra, 'Confirmer', d.v === 'annulee')) { await AK.store.updateBooking(d.id, { status: d.v }); U.toast('Dossier mis à jour.'); AK.refresh(); } };
  AK.acts.gLinkUser = async d => { if (await U.confirmBox('Relier ce dossier ?', `${d.t} verra ce dossier, ses passagers et ses billets. Vérifiez d’abord sur WhatsApp que c’est bien cette personne.`, 'Relier')) { await AK.store.updateBooking(d.id, { user_id: d.u }); U.toast('Dossier relié.'); AK.refresh(); } };
  AK.acts.gReset = async d => {
    if (!await U.confirmBox('Nouveau mot de passe ?', `L’ancien mot de passe de ${d.t} ne marchera plus. Faites-le seulement si la demande vient de son numéro WhatsApp.`, 'Créer un mot de passe')) return;
    const A = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint32Array(10)), code = [...r].map(x => A[x % A.length]).join('');
    await AK.store.resetClient(d.id, code);
    U.dialog('Mot de passe créé', `<p>Pour ${esc(d.t)} :</p><p class="urlbox">${code}</p><a class="btn wide waBtn" href="${esc(U.waLink(d.p, `Bonjour, voici votre nouveau mot de passe : ${code}\nConnectez-vous avec votre numéro, puis changez-le dans Compte.`))}" target="_blank" rel="noopener">${icon('chat')}Envoyer sur WhatsApp</a><p class="hint">Notez-le maintenant : il ne sera plus affiché.</p>`, 'small');
  };
  AK.acts.gPick = async d => { if (await U.confirmBox('Choisir pour le client ?', d.t, 'Choisir ce vol')) { await AK.store.acceptQuote(d.id); AK.refresh(); } };
  AK.acts.gDelQ = async d => { if (await U.confirmBox('Supprimer cette proposition ?', 'Le client ne la verra plus.', 'Supprimer', true)) { await AK.store.deleteQuote(d.id); AK.refresh(); } };
  AK.acts.gDelDoc = async d => { if (await U.confirmBox('Supprimer ce fichier ?', 'Le client ne pourra plus l’ouvrir.', 'Supprimer', true)) { const b = await AK.store.booking(d.b); await AK.store.deleteDocument(b.documents.find(x => x.id === d.id)); AK.refresh(); } };
  AK.acts.gDel = async d => { if (await U.confirmBox(`Supprimer ${d.t} ?`, 'Messages, passagers et billets seront effacés pour toujours.', 'Supprimer', true)) { await AK.store.deleteBooking(d.id); AK.go('g-demandes'); } };
  AK.forms.gLink = async d => { if (d.payment_link && !U.safeUrl(d.payment_link)) throw Error('Le lien doit commencer par https://'); await AK.store.updateBooking(d.id, { payment_link: d.payment_link }); U.toast('Lien enregistré. Le client peut payer.'); AK.refresh(); };
  AK.forms.gNotes = async d => { await AK.store.saveNotes(d.id, d.body); U.toast('Note enregistrée.'); AK.refresh(); };
  AK.acts.gPax = async d => { const p = (await AK.store.booking(d.b)).passengers.find(x => x.id === d.id); U.dialog('Corriger le passager', `<form data-form="gPax"><input type="hidden" name="id" value="${esc(p.id)}">${AK.paxFields(p, 0)}<p class="err" role="alert"></p><button class="btn wide" type="submit">Enregistrer</button></form>`); };
  AK.forms.gPax = async d => { await AK.store.savePassenger({ id: d.id, full_name: d.pn0, birth_date: d.pb0, sex: d.ps0 }); U.closeDialog(); AK.refresh(true); };

  const cur = v => `<select name="currency" aria-label="Devise">${[['XOF', 'FCFA'], ['CAD', '$ CA'], ['EUR', '€']].map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const price = v => { const n = Number(String(v).replace(/[\s\u00a0]/g, '').replace(',', '.')); if (!(n > 0)) throw Error('Indiquez un prix, par exemple 485000.'); return n; };
  AK.acts.gQuote = async d => {
    const b = await AK.store.booking(d.id), o = b.offer_id ? (await AK.store.offers(true)).find(x => x.id === b.offer_id) : null, n = b.adults + b.children + b.infants;
    U.dialog('Nouvelle proposition', `<form data-form="gQuote"><input type="hidden" name="id" value="${esc(d.id)}">${o ? `<p class="note">Le client a choisi l’offre ${esc(o.airline)} à ${money(o.price, o.currency)} par adulte.</p>` : ''}<label for="qA">Compagnie</label><input id="qA" name="airline" required value="${esc(o?.airline || '')}">
      <label for="qP">Prix total pour ${U.plural(n, 'passager')}, taxes et frais compris</label><div class="row"><input id="qP" name="price" inputmode="decimal" required>${cur(o?.currency || b.currency)}</div>
      <label for="qS">Trajet</label><input id="qS" name="stops" placeholder="1 escale à Casablanca"><label for="qO">Aller</label><input id="qO" name="outbound" placeholder="Départ 20 h 15, arrivée le lendemain à 17 h 40">${b.trip_type === 'ar' ? '<label for="qI">Retour</label><input id="qI" name="inbound" placeholder="Départ 04 h 30, arrivée à 14 h 05">' : ''}
      <label for="qB">Bagages</label><input id="qB" name="baggage" placeholder="2 bagages de 23 kg" value="${esc(o?.baggage || '')}"><label for="qC">Conditions</label><input id="qC" name="conditions" placeholder="Modification possible avec frais" value="${esc(o?.conditions || '')}"><label for="qV">Valable jusqu’au</label><input id="qV" name="valid_until" type="date" min="${U.today()}" value="${U.plusDays(2)}"><p class="err" role="alert"></p><button class="btn wide" type="submit">Envoyer la proposition</button></form>`);
  };
  AK.forms.gQuote = async ({ id, ...q }) => { q.price = price(q.price); q.valid_until ||= null; await AK.store.addQuote(id, q); U.closeDialog(); U.toast('Proposition envoyée.'); AK.refresh(); };

  // ---- Demande prise au téléphone ----
  let call = null;
  const cityPick = (s, l) => `<button type="button" class="city" data-act="gCity" data-side="${s}"><small>${l}</small><b>${esc(U.code(call[s + '_code'], call[s + '_city']))}</b><span>${esc(call[s + '_city'])}</span></button>`;
  AK.routes['g-nouvelle'] = async () => {
    call ||= { from_code: 'ABJ', from_city: 'Abidjan', to_code: 'CDG', to_city: 'Paris Charles-de-Gaulle' };
    return `<main class="wrap"><div class="narrow"><a class="backl" href="#g-demandes">${icon('back')}Dossiers</a><h1>Saisir un appel</h1><p class="lead">Notez l’essentiel pendant l’appel. Les noms des passagers se complètent plus tard.</p><form data-form="gCall"><label for="kN">Nom du client</label><input id="kN" name="contact_name" required>${AK.tel.field('kT', '', 'Téléphone ou WhatsApp')}<label for="kE">Adresse courriel (facultatif)</label><input id="kE" name="contact_email" type="email">
      <div class="cities noswap">${cityPick('from', 'Départ')}${cityPick('to', 'Destination')}</div><div class="two"><div><label for="kD">Départ le</label><input id="kD" name="depart_on" type="date" required min="${U.today()}"></div><div><label for="kR">Retour le (vide si aller simple)</label><input id="kR" name="return_on" type="date" min="${U.today()}"></div></div>
      <div class="three">${[['adulte', 'Adultes', 1], ['enfant', 'Enfants', 0], ['bebe', 'Bébés', 0]].map(([k, l, v]) => `<div><label for="k${k}">${l}</label><input id="k${k}" name="${k}" type="number" min="${v}" max="9" value="${v}" required></div>`).join('')}</div>
      <label class="chk"><input type="checkbox" name="flexible" id="kF">Dates flexibles</label><label for="kO">Précisions</label><textarea id="kO" name="note" rows="3"></textarea><p class="err" role="alert"></p><button class="btn wide" type="submit">Créer le dossier</button></form></div></main>`;
  };
  AK.acts.gCity = async d => { const c = await U.pickCity(d.side === 'from' ? 'Ville de départ' : 'Destination'); if (c) { call[d.side + '_code'] = c.code; call[d.side + '_city'] = c.city; AK.refresh(true); } };
  AK.forms.gCall = async ({ adulte, enfant, bebe, ...d }) => {
    d.contact_phone = AK.tel.read(d);
    const n = { adulte: +adulte, enfant: +enfant, bebe: +bebe };
    if (n.adulte + n.enfant + n.bebe > 9) throw Error('Un dossier compte 9 passagers au maximum.');
    if (d.return_on && d.return_on < d.depart_on) throw Error('Le retour doit être après le départ.');
    const passengers = Object.entries(n).flatMap(([kind, c]) => Array.from({ length: c }, () => ({ kind, full_name: '', birth_date: '', sex: '' })));
    const id = await AK.store.createBooking({ ...call, ...d, cabin: 'eco', trip_type: d.return_on ? 'ar' : 'as', passengers });
    call = null; U.toast('Dossier créé.'); AK.go('g-demande-' + id);
  };

  // ---- Offres ----
  const state = o => !o.published ? '<span class="badge s-annulee">Masquée</span>' : o.expires_on && o.expires_on < U.today() ? '<span class="badge s-acceptee">Expirée</span>' : `<span class="badge s-emise">En ligne</span>`;
  AK.routes['g-offres'] = async () => { const l = await AK.store.offers(true); return `<main class="wrap"><div class="head"><h1>Offres</h1><button class="btn" data-act="gOffer">${icon('plus')}Nouvelle offre</button></div>${l.length ? l.map(o => `<button class="trip" data-act="gOffer" data-id="${esc(o.id)}"><span class="codes"><b>${esc(U.code(o.from_code, o.from_city))}</b>${U.plane}<b>${esc(U.code(o.to_code, o.to_city))}</b></span><span class="what"><b>${money(o.price, o.currency)}</b><small>${esc([o.airline, o.period].filter(Boolean).join(', '))}</small></span><span class="rt">${state(o)}${o.featured ? '<small>En page d’accueil</small>' : ''}</span></button>`).join('') : '<div class="empty"><p>Publiez un premier tarif : il s’affiche aussitôt chez vos clients.</p></div>'}</main>`; };
  const opts = sel => AK.AIRPORTS.map(a => `<option value="${a[0]}" ${a[0] === sel ? 'selected' : ''}>${esc(a[1])} (${a[0]})</option>`).join('');
  AK.acts.gOffer = async d => {
    const o = d.id ? (await AK.store.offers(true)).find(x => x.id === d.id) : { from_code: 'ABJ', to_code: 'CDG', trip_type: 'ar', currency: 'XOF', published: true, featured: true };
    U.dialog(d.id ? 'Modifier l’offre' : 'Nouvelle offre', `<form data-form="gOffer"><input type="hidden" name="id" value="${esc(o.id || '')}"><label for="oF">Départ</label><select id="oF" name="from_code">${opts(o.from_code)}</select><label for="oT">Destination</label><select id="oT" name="to_code">${opts(o.to_code)}</select><label for="oY">Type</label><select id="oY" name="trip_type"><option value="ar">Aller-retour</option><option value="as" ${o.trip_type === 'as' ? 'selected' : ''}>Aller simple</option></select><label for="oP">Prix par adulte, toutes taxes comprises</label><div class="row"><input id="oP" name="price" inputmode="decimal" required value="${esc(o.price || '')}">${cur(o.currency)}</div><label for="oA">Compagnie</label><input id="oA" name="airline" value="${esc(o.airline || '')}"><label for="oE">Période</label><input id="oE" name="period" placeholder="Départs en février et mars" value="${esc(o.period || '')}"><label for="oB">Bagages</label><input id="oB" name="baggage" value="${esc(o.baggage || '')}"><label for="oC">Conditions</label><textarea id="oC" name="conditions" rows="2">${esc(o.conditions || '')}</textarea><label for="oX">Retirer automatiquement après le</label><input id="oX" name="expires_on" type="date" value="${esc(o.expires_on || '')}"><label class="chk"><input type="checkbox" name="featured" ${o.featured ? 'checked' : ''}>Montrer en page d’accueil</label><label class="chk"><input type="checkbox" name="published" ${o.published ? 'checked' : ''}>Visible par les clients</label><p class="err" role="alert"></p><button class="btn wide" type="submit">${d.id ? 'Enregistrer' : 'Publier l’offre'}</button>${d.id ? `<p class="center"><button type="button" class="link danger" data-act="gDelOffer" data-id="${esc(o.id)}">Supprimer l’offre</button></p>` : ''}</form>`);
  };
  AK.forms.gOffer = async d => { const c = k => AK.AIRPORTS.find(a => a[0] === k)[1]; if (d.from_code === d.to_code) throw Error('Le départ et la destination sont identiques.'); d.price = price(d.price); d.expires_on ||= null; d.from_city = c(d.from_code); d.to_city = c(d.to_code); if (!d.id) delete d.id; await AK.store.saveOffer(d); U.closeDialog(); U.toast('Offre enregistrée.'); AK.refresh(); };
  AK.acts.gDelOffer = async d => { if (await U.confirmBox('Supprimer cette offre ?', 'Les dossiers déjà ouverts ne changent pas.', 'Supprimer', true)) { await AK.store.deleteOffer(d.id); AK.refresh(); } };

  // ---- À la une ----
  AK.routes['g-publications'] = async () => { const l = await AK.store.posts(true); return `<main class="wrap"><div class="head"><h1>À la une</h1><button class="btn" data-act="gPost">${icon('plus')}Nouvelle publication</button></div><p class="lead">La publication épinglée, ou la plus récente, ouvre la page d’accueil de vos clients.</p>${l.length ? l.map(p => `<button class="trip" data-act="gPost" data-id="${esc(p.id)}"><span class="what"><b>${esc(p.title)}</b><small>${esc(p.category)}, ${date(p.created_at)}</small></span><span class="rt">${p.published ? '<span class="badge s-emise">En ligne</span>' : '<span class="badge s-annulee">Brouillon</span>'}${p.pinned ? '<small>Épinglée</small>' : ''}</span></button>`).join('') : '<div class="empty"><p>Écrivez une première nouvelle : promotion, rappel sur les documents, horaires des fêtes…</p></div>'}</main>`; };
  AK.acts.gPost = async d => { const p = d.id ? (await AK.store.posts(true)).find(x => x.id === d.id) : { published: true, category: 'Info voyage' }; U.dialog(d.id ? 'Modifier la publication' : 'Nouvelle publication', `<form data-form="gPost"><input type="hidden" name="id" value="${esc(p.id || '')}"><label for="nT">Titre</label><input id="nT" name="title" required maxlength="140" value="${esc(p.title || '')}"><label for="nC">Rubrique</label><select id="nC" name="category">${U.CATS.map(c => `<option ${p.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select><label for="nB">Texte</label><textarea id="nB" name="body" rows="7" required>${esc(p.body || '')}</textarea><label for="nI">Image (facultatif, 5 Mo au maximum)</label><input id="nI" name="file" type="file" accept="image/jpeg,image/png,image/webp">${p.image_url ? '<p class="hint">Une image est déjà en place. En choisir une autre la remplace.</p>' : ''}<label class="chk"><input type="checkbox" name="pinned" ${p.pinned ? 'checked' : ''}>Épingler en tête</label><label class="chk"><input type="checkbox" name="published" ${p.published ? 'checked' : ''}>Visible par les clients</label><p class="err" role="alert"></p><button class="btn wide" type="submit">${d.id ? 'Enregistrer' : 'Publier'}</button>${d.id ? `<p class="center"><button type="button" class="link danger" data-act="gDelPost" data-id="${esc(p.id)}">Supprimer</button></p>` : ''}</form>`); };
  AK.forms.gPost = async ({ file, ...p }) => { if (file && file.size > 5242880) throw Error('Cette image dépasse 5 Mo.'); if (!p.id) delete p.id; await AK.store.savePost(p, file); U.closeDialog(); U.toast('Publication enregistrée.'); AK.refresh(); };
  AK.acts.gDelPost = async d => { if (await U.confirmBox('Supprimer cette publication ?', 'Elle disparaîtra chez tous les clients.', 'Supprimer', true)) { await AK.store.deletePost(d.id); AK.refresh(); } };

  // ---- Clients ----
  AK.routes['g-clients'] = async () => {
    const [c, b] = await Promise.all([AK.store.clients(), AK.store.bookings()]), m = new Map();
    c.forEach(x => m.set(x.id, { ...x, list: [] }));
    b.forEach(x => { const k = x.user_id && m.has(x.user_id) ? x.user_id : 't' + U.digits(x.contact_phone); if (!m.has(k)) m.set(k, { full_name: x.contact_name, phone: x.contact_phone, email: x.contact_email, city: '', list: [] }); m.get(k).list.push(x); });
    const l = [...m.values()].sort((a, z) => z.list.length - a.list.length || a.full_name.localeCompare(z.full_name));
    AK.csv = l;
    return `<main class="wrap"><div class="head"><h1>Clients</h1>${AK.store.demo ? '' : '<button class="btn ghost" data-act="gCsv">Exporter en CSV</button>'}</div><p class="lead">${U.plural(l.length, 'client')}, avec ou sans compte.</p>${l.map(x => `<div class="trip"><span class="what"><b>${esc(x.full_name || x.email)}</b><small>${esc([AK.tel.show(x.phone), x.email, x.city].filter(Boolean).join(', '))}</small></span><span class="rt"><b>${sums(x.list.filter(y => y.paid_at))}</b><small>${U.plural(x.list.length, 'dossier')}</small></span>${x.id ? `<button class="icon" data-act="gReset" data-id="${esc(x.id)}" data-p="${esc(x.phone)}" data-t="${esc(x.full_name || x.phone)}" aria-label="Nouveau mot de passe pour ${esc(x.full_name)}" title="Nouveau mot de passe">${icon('key')}</button>` : ''}${x.phone ? `<a class="icon" href="${U.telLink(x.phone)}" aria-label="Appeler ${esc(x.full_name)}">${icon('phone')}</a>` : ''}</div>`).join('')}</main>`;
  };
  AK.acts.gCsv = () => { const q = s => '"' + String(s ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"', t = '\ufeff' + [['Nom', 'Téléphone', 'Courriel', 'Ville', 'Dossiers'], ...AK.csv.map(x => [x.full_name, x.phone, x.email, x.city, x.list.length])].map(r => r.map(q).join(';')).join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'clients.csv'; a.click(); };

  // ---- Réglages ----
  AK.routes['g-reglages'] = async () => {
    const s = AK.S.settings, f = (k, l, h, t = 'text') => `<label for="s_${k}">${l}</label><input id="s_${k}" name="${k}" type="${t}" value="${esc(s[k])}">${h ? `<p class="hint">${h}</p>` : ''}`;
    return `<main class="wrap"><div class="narrow"><h1>Réglages</h1><form data-form="gSet"><h2 class="sub">Agence</h2>${f('agency_name', 'Nom affiché')}${f('phone', 'Téléphone', '', 'tel')}${f('whatsapp', 'Numéro WhatsApp', 'Commencez par + et l’indicatif du pays, par exemple +225… ou +1… Ce numéro ouvre le bouton WhatsApp de vos clients. Laissez vide pour retirer le bouton.', 'tel')}${f('email', 'Adresse courriel', '', 'email')}${f('address', 'Adresse')}${f('hours', 'Horaires')}<h2 class="sub">Message en haut de l’accueil</h2>${f('announcement', 'Annonce', 'Laissez vide pour la retirer.')}<h2 class="sub">Paiement</h2>${f('momo_number', 'Numéro mobile money', 'Wave, Orange Money, MTN ou Moov. Laissez vide si vous n’en utilisez pas.', 'tel')}${f('interac_email', 'Adresse pour les virements Interac', '', 'email')}<label for="s_pn">Consignes de paiement</label><textarea id="s_pn" name="payment_notes" rows="3">${esc(s.payment_notes)}</textarea><p class="err" role="alert"></p><button class="btn wide" type="submit">Enregistrer les réglages</button></form>${U.standalone() ? '' : '<h2>Application du gérant</h2><button class="btn ghost" data-act="install">Installer l’application</button>'}<h2>Partager avec vos clients</h2><p class="hint">Lien et code QR de l’application des clients, à envoyer ou à faire scanner.</p><button class="btn ghost" data-act="share">${icon('share')}Partager l’application</button><p><button class="link danger" data-act="logout">Se déconnecter</button></p></div></main>`;
  };
  AK.forms.gSet = async d => { if (d.whatsapp && !U.waNumber(d.whatsapp)) throw Error('Le numéro WhatsApp doit commencer par + et l’indicatif du pays, par exemple +225 07 07 63 82 01.'); await AK.store.saveSettings(d); U.toast('Réglages enregistrés.'); AK.refresh(); };
})(window.AK);
