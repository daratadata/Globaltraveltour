// Espace client
(function (AK) {
  const U = AK.ui, { esc, icon, money, date, plural } = U;

  // ---- Brouillon de demande, gardé sur l'appareil jusqu'à l'envoi ----
  const KEY = 'gtt-brouillon';
  const blank = () => ({ step: 1, trip_type: 'ar', from_code: 'ABJ', from_city: 'Abidjan', to_code: '', to_city: '', depart_on: '', return_on: '', flexible: false, cabin: 'eco', adulte: 1, enfant: 0, bebe: 0, passengers: [], contact_name: '', contact_phone: '', contact_email: '', note: '', offer_id: '', offer_label: '' });
  try { AK.draft = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { AK.draft = blank(); }
  const keepDraft = () => { try { localStorage.setItem(KEY, JSON.stringify(AK.draft)); } catch {} };
  const D = () => AK.draft;

  const NAV = [['accueil', 'Accueil', 'home'], ['offres', 'Offres', 'tag'], ['voyages', 'Mes voyages', 'ticket'], ['infos', 'À la une', 'news'], ['compte', 'Compte', 'user']];
  const parent = { offre: 'offres', demande: 'accueil', voyage: 'voyages', info: 'infos' };
  // Bouton WhatsApp : le numéro vient uniquement des réglages du gérant. Sans numéro valide, pas de bouton.
  let topic = '';
  const waButton = name => {
    const n = U.waNumber(AK.S.settings.whatsapp); if (!n) return '';
    const t = topic || 'Bonjour, je souhaite un renseignement pour un billet d’avion.'; topic = '';
    return `<a class="wa ${AK.S.fresh ? 'pop' : ''}" href="${esc(U.waLink(n, t))}" target="_blank" rel="noopener" aria-label="Écrire à l’agence sur WhatsApp">${icon('chat')}<span>WhatsApp</span></a>`;
  };
  AK.shellClient = (html, name) => {
    const s = AK.S.settings, cur = parent[name] || name;
    return `<div class="${name === 'accueil' ? 'home' : ''}"><header class="top"><div class="bar"><a class="brand" href="#accueil">${U.brand(AK.S.settings.agency_name)}</a>
      <nav class="mainnav" aria-label="Navigation">${NAV.map(([h, l, i]) => `<a href="#${h}" ${cur === h ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></a>`).join('')}</nav>
      ${s.phone ? `<a class="call" href="${U.telLink(s.phone)}" aria-label="Appeler l’agence au ${esc(s.phone)}">${icon('phone')}<span>${esc(s.phone)}</span></a>` : ''}${AK.S.user?.role === 'gerant' ? `<a class="call gest" href="../gerant/" aria-label="Ouvrir l’espace gérant">${icon('gear')}<span>Espace gérant</span></a>` : ''}<button class="call share" data-act="share" aria-label="Partager l’application">${icon('share')}<span>Partager</span></button></div></header>
      ${html}
      <footer class="foot"><div class="wrap"><div><a class="brand" href="#accueil">${U.brand(AK.S.settings.agency_name)}</a><p>Votre voyage commence ici. Agence de voyages, tourisme, événementiel et coaching.</p></div>
      <div><h2>Nous joindre</h2><p>${[s.phone, s.whatsapp && 'WhatsApp : ' + s.whatsapp, s.email, s.address, s.hours].filter(Boolean).map(esc).join('<br>')}</p></div>
      <div><h2>Vos données</h2><p>Vos renseignements servent uniquement à réserver votre voyage. Écrivez-nous pour les consulter, les corriger ou les supprimer.</p></div>
      <div><h2>Aller à</h2><div class="links">${NAV.map(([h, l]) => `<a href="#${h}">${l}</a>`).join('')}<button class="link" data-act="calm">${AK.fx.calm() ? 'Activer' : 'Arrêter'} les animations</button></div></div></div>
      <p class="word" aria-hidden="true">${esc((s.agency_name || 'Global Travel & Tours').split(' ')[0].slice(0, 9))}</p></footer></div>${waButton(name)}`;
  };

  const cityBtn = (side, label) => `<button type="button" class="city" data-act="city" data-side="${side}"><small>${label}</small><b>${esc(U.code(D()[side + '_code'], D()[side + '_city']) || '+')}</b><span>${esc(D()[side + '_city'] || 'Choisir une ville')}</span></button>`;
  const tripFields = p => `<div class="seg" role="group" aria-label="Type de voyage">${[['ar', 'Aller-retour'], ['as', 'Aller simple']].map(([v, l]) => `<button type="button" data-act="trip" data-v="${v}" aria-pressed="${D().trip_type === v}">${l}</button>`).join('')}</div>
    <div class="cities">${cityBtn('from', 'Départ')}<button type="button" class="icon swap" data-act="swap" aria-label="Inverser départ et destination">${icon('swap')}</button>${cityBtn('to', 'Destination')}</div>
    <div class="two"><div><label for="${p}Dep">Départ le</label><input id="${p}Dep" name="depart_on" type="date" required min="${U.today()}" value="${esc(D().depart_on)}"></div>
    ${D().trip_type === 'ar' ? `<div><label for="${p}Ret">Retour le</label><input id="${p}Ret" name="return_on" type="date" required min="${U.today()}" value="${esc(D().return_on)}"></div>` : ''}</div>`;
  const grabDates = () => { for (const k of ['depart_on', 'return_on']) { const i = U.$(`[name=${k}]`, U.$('#app')); if (i) D()[k] = i.value; } for (const k of ['note', 'cabin']) { const i = U.$(`#app [name=${k}]`); if (i) D()[k] = i.value; } const f = U.$('#app [name=flexible]'); if (f) D().flexible = f.checked; };
  AK.acts.trip = d => { grabDates(); D().trip_type = d.v; keepDraft(); AK.refresh(true); };
  AK.acts.swap = () => { grabDates(); const x = D();[x.from_code, x.to_code, x.from_city, x.to_city] = [x.to_code, x.from_code, x.to_city, x.from_city]; keepDraft(); AK.refresh(true); };
  AK.acts.city = async d => { grabDates(); const c = await U.pickCity(d.side === 'from' ? 'Ville de départ' : 'Destination'); if (!c) return; D()[d.side + '_code'] = c.code; D()[d.side + '_city'] = c.city; keepDraft(); AK.refresh(true); };
  const checkTrip = d => {
    Object.assign(D(), { depart_on: d.depart_on, return_on: D().trip_type === 'ar' ? d.return_on : '' });
    if (!D().from_city) throw Error('Choisissez la ville de départ.');
    if (!D().to_city) throw Error('Choisissez votre destination.');
    if (D().from_city === D().to_city) throw Error('Le départ et la destination sont identiques.');
    if (D().depart_on < U.today()) throw Error('La date de départ est déjà passée.');
    if (D().trip_type === 'ar' && D().return_on < D().depart_on) throw Error('Le retour doit être après le départ.');
  };
  AK.forms.quick = async d => { checkTrip(d); D().step = 1; D().offer_id = D().offer_label = ''; keepDraft(); AK.go('demande'); };

  const offerCard = o => `<a class="offer" href="#offre-${esc(o.id)}"><div class="route"><b>${esc(U.code(o.from_code, o.from_city))}</b><i>${U.plane}</i><b>${esc(U.code(o.to_code, o.to_city))}</b></div>
    <p class="names">${esc(o.from_city)} vers ${esc(o.to_city)}</p><p class="price"><strong>${money(o.price, o.currency)}</strong> ${o.trip_type === 'ar' ? 'aller-retour' : 'aller simple'}</p><p class="meta">${[o.airline, o.period].filter(Boolean).map(esc).join('<br>')}</p></a>`;
  const ticket = o => `<div><a class="tk tilt" href="#offre-${esc(o.id)}"><div class="up"><div class="route"><b>${esc(U.code(o.from_code, o.from_city))}</b><i>${U.plane}</i><b>${esc(U.code(o.to_code, o.to_city))}</b></div><p class="names">${esc(o.from_city)} vers ${esc(o.to_city)}</p></div><div class="dn"><p class="price"><strong>${money(o.price, o.currency)}</strong>${o.trip_type === 'ar' ? 'aller-retour' : 'aller simple'}, par adulte</p><p class="meta">${[o.airline, o.period].filter(Boolean).map(esc).join('<br>')}</p><span class="go">Voir ce tarif</span></div></a></div>`;
  const newsItem = (p, big, cls = '') => `<a class="news c${U.CATS.indexOf(p.category)} ${big ? 'big' : ''} ${cls}" href="#info-${esc(p.id)}">${p.image_url ? `<img src="${esc(p.image_url)}" alt="" loading="lazy" decoding="async">` : ''}<div><small>${esc(p.category)}, ${U.dateShort(p.created_at)}</small><h3>${U.typo(p.title)}</h3>${big ? `<p>${U.typo(p.body.split('\n')[0].slice(0, 170))}</p>` : ''}</div></a>`;

  AK.routes.accueil = async () => {
    const [offers, posts, mine] = await Promise.all([AK.store.offers(), AK.store.posts(), AK.S.user ? AK.store.bookings() : []]);
    const s = AK.S.settings, open = mine.filter(b => b.status !== 'annulee' && (b.return_on || b.depart_on) >= U.today()), act = open.find(b => b.status === 'proposee' || b.status === 'acceptee') || open[0];
    const feat = [...offers.filter(o => o.featured), ...offers.filter(o => !o.featured)].slice(0, 6), name = s.agency_name || 'Global Travel & Tours';
    const short = U.standalone() || !!act;   // un client qui a un dossier en cours va droit au but
    const words = t => t.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');
    const flakes = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--s:${3 + i % 4 * 1.5}px;--t:${7 + i % 5 * 2}s;--d:-${i * 1.3 % 12}s"></i>`).join('');
    const K = AK.REGIONS, EX = { afrique: 'Dakar, Casablanca, Johannesburg', europe: 'Paris, Bruxelles, Londres', orient: 'Dubaï, Doha, Djeddah', oceanie: 'Sydney, Auckland, Nouméa', amerique: 'Montréal, New York, Rio', asie: 'Canton, Bangkok, Delhi' };
    const TXT = { europe: 'Études, famille, affaires ou week-end : Paris, Bruxelles, Londres, Istanbul et bien d’autres.', orient: 'Dubaï, Doha, Djeddah ou Médine : dites-nous le but du voyage, on cherche le bon vol.', oceanie: 'Le bout du monde se prépare : Sydney, Auckland, Nouméa, avec les bonnes escales.', amerique: 'Montréal, New York, Toronto ou São Paulo. Que vous partiez ou que vous rentriez.' };
    const wa = U.waNumber(s.whatsapp), serv = [['plane', 'Billets d’avion', 'Vous donnez vos dates, nous proposons le vol, le prix et les bagages.', 'Demander un prix', ''], ['sun', 'Tourisme', 'Séjours, circuits et visites, seul, en famille ou en groupe.', 'Parler de mon séjour', 'Bonjour, je voudrais organiser un séjour touristique.'], ['star', 'Événementiel', 'Un déplacement de groupe, une cérémonie, une rencontre à organiser.', 'Parler de mon événement', 'Bonjour, j’ai un événement à organiser.'], ['user', 'Coaching', 'Un accompagnement personnel pour préparer votre projet.', 'Poser ma question', 'Bonjour, je souhaite des informations sur le coaching.']];
    return `<main><section class="story ${short ? 'short' : ''} ${AK.S.fresh ? 'fresh' : ''}" aria-label="Le tour du monde"><div class="stage"><div class="sky"></div><div class="sky s2"></div><div class="sky s3"></div><div class="stars"></div><div class="aurora"><i></i><i></i></div><div class="sun"></div><div class="moon"></div>${AK.art.scene}<div class="jet">${AK.art.jet}</div><div class="snow">${flakes}</div>
      <div class="cap">${s.announcement ? `<p class="ann">${U.typo(s.announcement)}</p>` : ''}<h1>${words('Votre voyage commence ici')}</h1><div class="late"><p>Partout dans le monde. Dites où et quand : un conseiller vous répond avec un prix, et le billet arrive dans l’application.</p><div class="row"><button class="btn light mag" data-act="toForm">Demander un prix</button><a class="btn ghost glass mag" href="#offres">Voir les tarifs</a></div></div></div>
      ${AK.art.stops.slice(1).map(x => `<div class="cap"><h2 class="h">${K[x.k]}</h2><p>${TXT[x.k]}</p><button class="btn ghost glass" data-act="region" data-k="${x.k}">Choisir une ville</button></div>`).join('')}
      <div class="hud glass"><span class="trav where">Abidjan</span><span class="way trav"><i></i></span><span class="trav"><output class="km" aria-hidden="true">0</output> km</span><button class="icon" data-act="calm" aria-pressed="${AK.fx.calm()}" aria-label="Arrêter les animations" title="Arrêter les animations">${icon(AK.fx.calm() ? 'play' : 'pause')}</button></div></div></section>
    <section class="dest"><div class="wrap"><form class="search" data-form="quick"><h2>Où allez-vous ?</h2>${tripFields('q')}<p class="err" role="alert"></p><button class="btn wide mag" type="submit">Demander un prix</button></form>
    ${D().step > 1 ? `<a class="resume" href="#demande"><b>Votre demande ${esc(D().from_city)} vers ${esc(D().to_city)} n’est pas encore partie</b><span>Reprendre et envoyer</span></a>` : ''}
    ${act ? `<section class="rv"><h2>Votre voyage en cours</h2>${tripRow(act)}</section>` : ''}</div></section>
    <section class="sec world"><div class="wrap"><div class="head rv"><h2>Le monde entier</h2><p>${AK.AIRPORTS.length} villes à choisir d’un geste, et toutes les autres sur demande.</p></div><div class="regions">${Object.keys(K).map(k => `<button class="rg r-${k} tilt rv" data-act="region" data-k="${k}">${AK.art.crop(k)}<span><b>${K[k]}</b><small>${EX[k]}…</small></span></button>`).join('')}</div></div></section>
    ${feat.length ? `<section class="sec fares"><div class="wrap"><div class="head rv"><h2>Les tarifs du moment</h2><div class="arrows"><a href="#offres">Tout voir</a><button class="icon" data-act="rail" data-v="-1" aria-label="Tarifs précédents">${icon('back')}</button><button class="icon" data-act="rail" data-v="1" aria-label="Tarifs suivants">${icon('back')}</button></div></div></div><div class="rail" tabindex="0" role="region" aria-label="Tarifs du moment">${feat.map(ticket).join('')}</div></section>` : ''}
    <section class="sec"><div class="wrap"><div class="head rv"><h2>Quatre services, une seule agence</h2></div><div class="serv">${serv.map(([i, t, p, c, m]) => `<article class="rv"><i>${i === 'plane' ? U.plane : icon(i)}</i><h3>${t}</h3><p>${p}</p>${!m ? `<button class="link" data-act="toForm">${c}</button>` : wa ? `<a href="${esc(U.waLink(wa, m))}" target="_blank" rel="noopener">${c}</a>` : ''}</article>`).join('')}</div></div></section>
    ${posts.length ? `<section class="sec tint"><div class="wrap"><div class="head rv"><h2>À la une</h2><a href="#infos">Toutes les nouvelles</a></div><div class="bento">${posts.slice(0, 3).map((p, i) => newsItem(p, !i, i ? 'wide rv' : 'rv')).join('')}</div></div></section>` : ''}
    <section class="sec"><div class="wrap"><div class="head rv"><h2>Quatre temps, et vous partez</h2></div><ol class="steps4">
      <li class="rv"><div class="viz v1" aria-hidden="true"><b>Abidjan ${U.plane} Paris</b><b>2 adultes, 1 enfant</b></div><h3>Vous dites où et quand</h3><p>Villes, dates et passagers. Pas besoin de rappeler : tout est noté.</p></li>
      <li class="rv"><div class="viz v2" aria-hidden="true"><b>1 escale</b><b>${icon('check')}Choisir ce vol</b><b>2 bagages</b></div><h3>Nous proposons</h3><p>Un ou plusieurs vols, avec le prix total, les bagages et les conditions.</p></li>
      <li class="rv"><div class="viz v3" aria-hidden="true"><b>${icon('check')}Paiement reçu</b></div><h3>Vous payez</h3><p>Par le moyen convenu avec l’agence, seulement après avoir choisi.</p></li>
      <li class="rv"><div class="viz v4" aria-hidden="true"><b>${icon('ticket')}Votre billet est prêt</b></div><h3>Votre billet arrive ici</h3><p>Vous l’ouvrez depuis Mes voyages et l’enregistrez sur votre téléphone pour l’aéroport.</p></li></ol></div></section>
    ${/^global travel/i.test(name) ? `<section class="sec name"><div class="wrap">${U.logo()}</div><h2 aria-label="Global Travel"><span class="a" aria-hidden="true">Global</span> <span class="b" aria-hidden="true">Travel</span></h2><div class="wrap"><p>Agence de voyages, tourisme, événementiel et coaching.${s.address ? ' ' + esc(s.address) + '.' : ''}</p></div></section>` : ''}
    ${!U.standalone() ? `<section class="sec inst"><div class="wrap"><div class="rv"><h2>L’agence reste sur votre téléphone</h2><p>L’application s’installe depuis cette page, sans passer par un magasin d’applications.</p><div class="row"><button class="btn light mag" data-act="install">Installer l’application</button><button class="btn ghost" data-act="share">${icon('share')}Partager</button></div></div><div class="phone" aria-hidden="true">${U.logo()}<span>${esc(name)}</span></div></div></section>` : ''}
    </main>`;
  };
  AK.acts.region = async d => { const c = await U.pickCity(AK.REGIONS[d.k], d.k); if (!c) return; grabDates(); if (D().from_code && D().from_code === c.code) { D().from_code = ''; D().from_city = ''; } D().to_code = c.code; D().to_city = c.city; keepDraft(); await AK.refresh(true); AK.acts.toForm(); };

  AK.routes.offres = async () => { const l = await AK.store.offers(); return `<main class="wrap"><h1>Les tarifs du moment</h1><p class="lead">Prix par adulte, toutes taxes comprises. Les places changent vite : l’agence confirme le prix avant tout paiement.</p>${l.length ? `<div class="offers">${l.map(o => offerCard(o).replace('class="offer"', 'class="offer rv"')).join('')}</div>` : `<div class="empty"><p>Aucune offre publiée en ce moment. Envoyez vos dates, nous cherchons pour vous.</p><a class="btn" href="#demande">Demander un prix</a></div>`}</main>`; };
  AK.routes.offre = async id => {
    const o = (await AK.store.offers()).find(x => x.id === id);
    if (!o) return `<main class="wrap"><h1>Cette offre est terminée</h1><p>Envoyez vos dates, nous cherchons le meilleur tarif disponible.</p><a class="btn" href="#demande">Demander un prix</a></main>`;
    topic = `Bonjour, l’offre ${o.from_city} vers ${o.to_city} à ${money(o.price, o.currency)} m’intéresse.`;
    const rows = [['Compagnie', o.airline], ['Période', o.period], ['Bagages', o.baggage], ['Conditions', o.conditions], ['Offre valable jusqu’au', o.expires_on && date(o.expires_on)]].filter(r => r[1]);
    return `<main class="wrap"><a class="backl" href="#offres">${icon('back')}Toutes les offres</a><div class="pass solo"><div class="legs"><div><b>${esc(U.code(o.from_code, o.from_city))}</b><span>${esc(o.from_city)}</span></div><i>${U.plane}</i><div><b>${esc(U.code(o.to_code, o.to_city))}</b><span>${esc(o.to_city)}</span></div></div></div>
      <div class="cols"><div><h1>${esc(o.from_city)} vers ${esc(o.to_city)}</h1><dl class="facts">${rows.map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div>
      <aside class="buy"><strong>${money(o.price, o.currency)}</strong><p>${o.trip_type === 'ar' ? 'Aller-retour' : 'Aller simple'}, par adulte, toutes taxes comprises. L’agence confirme la place et le prix avant le paiement.</p><button class="btn wide" data-act="takeOffer" data-id="${esc(o.id)}">Réserver cette offre</button><button class="btn ghost wide" data-act="share" data-h="offre-${esc(o.id)}" data-t="${esc(o.from_city)} vers ${esc(o.to_city)} à ${esc(money(o.price, o.currency))}">${icon('share')}Partager cette offre</button></aside></div></main>`;
  };
  AK.acts.takeOffer = async d => { const o = (await AK.store.offers()).find(x => x.id === d.id); Object.assign(D(), { step: 1, offer_id: o.id, offer_label: `${o.airline || 'Offre'}, ${money(o.price, o.currency)}`, trip_type: o.trip_type, from_code: o.from_code, from_city: o.from_city, to_code: o.to_code, to_city: o.to_city }); keepDraft(); AK.go('demande'); };

  AK.routes.infos = async () => { const l = await AK.store.posts(); return `<main class="wrap"><h1>À la une</h1>${l.length ? `<div class="bento">${l.map((p, i) => newsItem(p, !i, 'rv')).join('')}</div>` : '<p>Les nouvelles de l’agence s’afficheront ici.</p>'}</main>`; };
  AK.routes.info = async id => { const p = (await AK.store.posts()).find(x => x.id === id); if (!p) return `<main class="wrap"><h1>Cette nouvelle n’est plus en ligne</h1><a class="btn" href="#infos">Voir les nouvelles</a></main>`; return `<main class="wrap"><article class="narrow left"><a class="backl" href="#infos">${icon('back')}À la une</a><p class="cat">${esc(p.category)}, ${date(p.created_at)}</p><h1>${U.typo(p.title)}</h1>${p.image_url ? `<img class="cover" src="${esc(p.image_url)}" alt="">` : ''}<div class="prose">${U.para(p.body)}</div><div class="row"><a class="btn" href="#demande">Demander un prix</a><button class="btn ghost" data-act="share" data-h="info-${esc(p.id)}" data-t="${esc(p.title)}">${icon('share')}Partager</button></div></article></main>`; };

  // ---- Demande en trois étapes ----
  const syncPax = () => { const want = ['adulte', 'enfant', 'bebe'].flatMap(k => Array(D()[k]).fill(k)), old = [...D().passengers]; D().passengers = want.map(k => { const i = old.findIndex(p => p.kind === k); return i >= 0 ? old.splice(i, 1)[0] : { kind: k, full_name: '', birth_date: '', sex: '' }; }); };
  const count = (k, l, s, min, max) => `<div class="count"><span>${l}<small>${s}</small></span><button type="button" class="icon" data-act="cnt" data-k="${k}" data-v="-1" aria-label="Retirer : ${l}" ${D()[k] <= min ? 'disabled' : ''}>−</button><output>${D()[k]}</output><button type="button" class="icon" data-act="cnt" data-k="${k}" data-v="1" aria-label="Ajouter : ${l}" ${D()[k] >= max ? 'disabled' : ''}>+</button></div>`;
  AK.acts.cnt = d => { grabDates(); const x = D(); const n = x[d.k] + +d.v; if (+d.v > 0 && x.adulte + x.enfant + x.bebe >= 9) return U.toast('Au-delà de 9 passagers, appelez l’agence pour un tarif de groupe.'); x[d.k] = n; if (x.bebe > x.adulte) { x.bebe = x.adulte; U.toast('Un bébé voyage avec un adulte.'); } keepDraft(); AK.refresh(true); };
  AK.acts.stepback = () => { D().step--; keepDraft(); AK.refresh(); scrollTo({ top: 0, behavior: 'instant' }); };
  AK.paxFields = (p, i) => `<fieldset><legend>Passager ${i + 1}, ${U.KIND[p.kind].toLowerCase()}</legend><label for="pn${i}">Nom et prénoms, comme sur le passeport</label><input id="pn${i}" name="pn${i}" required autocomplete="off" autocapitalize="characters" value="${esc(p.full_name)}"><div class="two"><div><label for="pb${i}">Date de naissance</label><input id="pb${i}" name="pb${i}" type="date" required max="${U.today()}" value="${esc(p.birth_date || '')}"></div><div><label for="ps${i}">Sexe au passeport</label><select id="ps${i}" name="ps${i}" required><option value="">Choisir</option>${['F', 'M', 'X'].map(v => `<option ${p.sex === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div></fieldset>`;
  AK.routes.demande = async () => {
    const x = D(); syncPax();
    const u = AK.S.user; if (u) { x.contact_name ||= u.full_name; x.contact_phone ||= u.phone; }
    const head = `<ol class="wiz">${['Voyage', 'Passagers', 'Envoi'].map((l, i) => `<li class="${i + 1 < x.step ? 'done' : ''}" ${i + 1 === x.step ? 'aria-current="step"' : ''}>${l}</li>`).join('')}</ol>`;
    const offer = x.offer_id ? `<p class="note">Offre choisie : ${esc(x.offer_label)}. <button type="button" class="link" data-act="dropOffer">Retirer</button></p>` : '';
    if (x.step === 1) return `<main class="wrap"><div class="narrow">${head}<h1>Votre voyage</h1>${offer}<form data-form="d1">${tripFields('d')}
      <label class="chk"><input type="checkbox" name="flexible" id="dFlex" ${x.flexible ? 'checked' : ''}>Mes dates peuvent bouger de quelques jours</label>
      <h2 class="sub">Qui voyage ?</h2>${count('adulte', 'Adultes', '12 ans et plus', 1, 9)}${count('enfant', 'Enfants', '2 à 11 ans', 0, 8)}${count('bebe', 'Bébés', 'moins de 2 ans', 0, 4)}
      <label for="dCab">Cabine</label><select id="dCab" name="cabin">${Object.entries(U.CABIN).map(([k, l]) => `<option value="${k}" ${x.cabin === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <p class="err" role="alert"></p><button class="btn wide" type="submit">Continuer vers les passagers</button></form></div></main>`;
    if (x.step === 2) return `<main class="wrap"><div class="narrow">${head}<h1>Les passagers</h1><p class="lead">Recopiez les noms du passeport. Une erreur de nom peut empêcher d’embarquer.</p><form data-form="d2">${x.passengers.map(AK.paxFields).join('')}<p class="err" role="alert"></p><div class="row"><button type="button" class="btn ghost" data-act="stepback">Retour</button><button class="btn grow" type="submit">Continuer vers l’envoi</button></div></form></div></main>`;
    if (x.step === 3) return `<main class="wrap"><div class="narrow">${head}<h1>Vérifiez et envoyez</h1>${offer}
      <div class="pass"><div class="legs"><div><b>${esc(U.code(x.from_code, x.from_city))}</b><span>${esc(x.from_city)}</span></div><i>${U.plane}</i><div><b>${esc(U.code(x.to_code, x.to_city))}</b><span>${esc(x.to_city)}</span></div></div><dl><div><dt>Départ</dt><dd>${date(x.depart_on)}</dd></div><div><dt>Retour</dt><dd>${x.trip_type === 'ar' ? date(x.return_on) : 'Aller simple'}</dd></div><div><dt>Passagers</dt><dd>${x.passengers.map(p => esc(p.full_name)).join('<br>')}</dd></div><div><dt>Cabine</dt><dd>${U.CABIN[x.cabin]}</dd></div></dl></div>
      <form data-form="d3"><h2 class="sub">Comment vous joindre ?</h2><label for="cN">Nom complet</label><input id="cN" name="contact_name" required autocomplete="name" value="${esc(x.contact_name)}">${AK.tel.field('cT', x.contact_phone, 'Téléphone ou WhatsApp')}<label for="cE">Adresse courriel (facultatif)</label><input id="cE" name="contact_email" type="email" autocomplete="email" value="${esc(x.contact_email)}"><label for="cO">Précisions (facultatif)</label><textarea id="cO" name="note" rows="3" maxlength="2000" placeholder="Horaires, budget, bagages, assistance…">${esc(x.note)}</textarea>
      <p class="hint">Cette demande ne vous engage pas. Vous ne payez qu’après avoir accepté une proposition.</p><p class="err" role="alert"></p><div class="row"><button type="button" class="btn ghost" data-act="stepback">Retour</button>${u ? '<button class="btn grow" type="submit">Envoyer la demande</button></div>' : `<button class="btn grow" type="submit" name="mode" value="invite">Envoyer sans compte</button></div><p class="hint">Sans compte, l’agence vous répond sur WhatsApp ou par téléphone. Avec un compte, vous suivez aussi le dossier et recevez le billet ici.</p><button class="btn ghost wide" type="submit" name="mode" value="compte">Créer un compte pour suivre</button>`}</form></div></main>`;
    if (u) { x.step = 3; return AK.routes.demande(); }
    return `<main class="wrap">${AK.loginForm(x.signup !== false, 'Votre demande est prête. Le compte sert à suivre votre dossier et à recevoir le billet.')}<p class="center"><button class="link" data-act="toggleAuth">${x.signup !== false ? 'J’ai déjà un compte' : 'Créer un compte'}</button></p><p class="center"><button class="link" data-act="stepback">Revenir à la demande</button></p></main>`;
  };
  AK.acts.dropOffer = () => { grabDates(); D().offer_id = D().offer_label = ''; keepDraft(); AK.refresh(); };
  AK.forms.d1 = async d => { checkTrip(d); D().flexible = d.flexible; D().cabin = d.cabin; D().step = 2; keepDraft(); await AK.refresh(); scrollTo({ top: 0, behavior: 'instant' }); };
  AK.readPax = (d, list) => list.map((p, i) => {
    const full_name = d['pn' + i].replace(/\s+/g, ' '), birth_date = d['pb' + i];
    if (full_name.split(' ').length < 2) throw Error(`Passager ${i + 1} : écrivez le nom et le prénom.`);
    if (birth_date > U.today()) throw Error(`Passager ${i + 1} : vérifiez la date de naissance.`);
    return { ...p, full_name, birth_date, sex: d['ps' + i] };
  });
  AK.forms.d2 = async d => {
    const l = AK.readPax(d, D().passengers), end = U.parse(D().return_on || D().depart_on);
    l.forEach((p, i) => { const b = U.parse(p.birth_date); let a = end.getFullYear() - b.getFullYear(); if (end < new Date(end.getFullYear(), b.getMonth(), b.getDate())) a--; const k = a < 2 ? 'bebe' : a < 12 ? 'enfant' : 'adulte'; if (k !== p.kind) throw Error(`Passager ${i + 1} aura ${a} an${a > 1 ? 's' : ''} pendant le voyage. Revenez à l’étape Voyage et comptez-le comme ${k === 'bebe' ? 'bébé' : k}.`); });
    D().passengers = l; D().step = 3; keepDraft(); await AK.refresh(); scrollTo({ top: 0, behavior: 'instant' });
  };
  const send = async () => {
    const { step, signup, offer_label, adulte, enfant, bebe, ...p } = D();
    const id = await AK.store.createBooking(p);
    AK.draft = blank(); try { localStorage.removeItem(KEY); } catch {}
    U.toast('Demande envoyée.'); AK.go('voyage-' + id);
  };
  AK.forms.d3 = async ({ mode, ...d }) => { d.contact_phone = AK.tel.read(d); Object.assign(D(), d); keepDraft(); if (AK.S.user) return send(); if (mode === 'invite') return sendGuest(); D().step = 4; keepDraft(); await AK.refresh(); scrollTo({ top: 0, behavior: 'instant' }); };
  // ---- Sans compte ----
  const GK = 'gtt-sans-compte';
  const guests = () => { try { return JSON.parse(localStorage.getItem(GK) || '[]'); } catch { return []; } };
  const sendGuest = async () => {
    const { step, signup, offer_label, adulte, enfant, bebe, ...p } = D();
    const ref = await AK.store.createGuestBooking(p);
    try { localStorage.setItem(GK, JSON.stringify([{ ref, from: p.from_city, to: p.to_city, dep: p.depart_on, phone: p.contact_phone, at: new Date().toISOString() }, ...guests()].slice(0, 10))); } catch {}
    AK.draft = blank(); try { localStorage.removeItem(KEY); } catch {}
    AK.go('envoyee-' + ref);
  };
  const guestList = () => { const l = guests(); return l.length ? `<section class="card"><h2>Demandes envoyées sans compte</h2><ul class="plain">${l.map(g => `<li><b>${esc(g.ref)} : ${esc(g.from)} vers ${esc(g.to)}</b><small>Départ le ${date(g.dep)}. L’agence vous répond sur WhatsApp.</small></li>`).join('')}</ul></section>` : ''; };
  AK.routes.envoyee = async ref => {
    const g = guests().find(x => x.ref === ref), n = U.waNumber(AK.S.settings.whatsapp);
    return `<main class="wrap"><div class="narrow"><div class="sent">${icon('check')}</div><h1>Demande envoyée</h1><p class="lead">Notez votre numéro de dossier :</p><p class="urlbox big">${esc(ref)}</p>
      <p>L’agence prépare un prix et vous répond sur WhatsApp ou par téléphone${g ? ` au <b>${esc(AK.tel.show(g.phone))}</b>` : ''}. Vous ne payez qu’après avoir accepté une proposition.</p>
      ${n ? `<a class="btn wide waBtn" href="${esc(U.waLink(n, `Bonjour, je viens d’envoyer la demande ${ref}${g ? ` (${g.from} vers ${g.to})` : ''}.`))}" target="_blank" rel="noopener">${icon('chat')}Écrire à l’agence sur WhatsApp</a>` : ''}
      <h2>Suivre le dossier dans l’application ?</h2><p>Créez un compte avec le même numéro. L’agence pourra y relier cette demande.</p><a class="btn ghost wide" href="#compte">Créer un compte</a><p class="center"><a href="#accueil">Retour à l’accueil</a></p></div></main>`;
  };
  AK.acts.toggleAuth = () => { D().signup = D().signup === false; AK.refresh(); };
  AK.pending = () => location.hash.startsWith('#demande') && D().step === 4;
  AK.afterLogin = async pend => { if (pend) { D().step = 3; keepDraft(); await send(); } else AK.refresh(); };
  AK.forms.signup = async d => {
    const pend = AK.pending(); d.phone = AK.tel.read(d);
    await AK.store.signUp(d); AK.S.user = await AK.store.session(); await AK.afterLogin(pend);
  };

  // ---- Mes voyages ----
  const tripRow = b => `<a class="trip ${b.unread_client ? 'new' : ''}" href="#voyage-${esc(b.id)}"><span class="codes"><b>${esc(U.code(b.from_code, b.from_city))}</b>${U.plane}<b>${esc(U.code(b.to_code, b.to_city))}</b></span><span class="what"><b>${U.STATUS[b.status].client}</b><small>${date(b.depart_on)}, ${U.pax(b)}</small></span>${b.unread_client ? '<em>Nouveau</em>' : ''}</a>`;
  const needLogin = (signup, t) => `<main class="wrap">${AK.loginForm(signup, t)}<p class="center"><button class="link" data-act="toggleAuth">${signup ? 'J’ai déjà un compte' : 'Créer un compte'}</button>${signup ? '' : '<br><button class="link" data-act="forgot">Mot de passe oublié</button>'}</p></main>`;
  AK.routes.voyages = async () => {
    if (!AK.S.user) return needLogin(D().signup === true, 'Retrouvez vos demandes, vos paiements et vos billets.').replace('</main>', guestList() + '</main>');
    const l = await AK.store.bookings(), old = b => b.status === 'annulee' || (b.return_on || b.depart_on) < U.today(), now = l.filter(b => !old(b)), past = l.filter(old);
    return `<main class="wrap"><div class="head"><h1>Mes voyages</h1><a class="btn" href="#demande">Nouvelle demande</a></div>${now.length ? now.map(tripRow).join('') : '<div class="empty"><p>Aucun voyage en cours. Votre prochaine demande s’affichera ici.</p></div>'}${past.length ? `<h2>Terminés ou annulés</h2>${past.map(tripRow).join('')}` : ''}</main>`;
  };
  AK.thread = (b, me) => `<section class="card"><h2>Messages</h2><div class="thread">${b.messages.length ? b.messages.map(m => `<div class="msg ${m.sender === me ? 'mine' : ''}"><p>${esc(m.body).replace(/\n/g, '<br>')}</p><small>${m.sender === me ? 'Vous' : me === 'client' ? 'L’agence' : esc(b.contact_name)}, ${U.dateTime(m.created_at)}</small></div>`).join('') : `<p class="hint">${me === 'client' ? 'Une question sur ce voyage ? Écrivez-la ici.' : 'Aucun message pour l’instant.'}</p>`}</div><form class="compose" data-form="msg"><input type="hidden" name="id" value="${esc(b.id)}"><textarea id="msgBody" name="body" rows="2" required maxlength="4000" aria-label="Votre message" placeholder="Votre message"></textarea><button class="btn" type="submit">Envoyer</button></form></section>`;
  AK.forms.msg = async (d, f) => { await AK.store.addMessage(d.id, d.body); f.reset(); AK.refresh(); };
  AK.acts.doc = async (d, el) => { const b = await AK.store.booking(d.b), url = await AK.store.docUrl(b.documents.find(x => x.id === d.id)); U.dialog('Votre document', `<p>${esc(el.dataset.name)}</p><a class="btn wide" href="${esc(url)}" target="_blank" rel="noopener">Ouvrir le fichier</a><p class="hint">Enregistrez-le sur votre téléphone pour l’avoir sans réseau à l’aéroport.</p>`, 'small'); };
  AK.quoteCard = (q, extra) => `<article class="quote ${q.selected ? 'sel' : ''}"><div class="qh"><h3>${esc(q.airline)}</h3><strong>${money(q.price, q.currency)}</strong></div><dl class="facts">${[['Trajet', q.stops], ['Aller', q.outbound], ['Retour', q.inbound], ['Bagages', q.baggage], ['Conditions', q.conditions], ['Valable jusqu’au', q.valid_until && date(q.valid_until)]].filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>${q.selected ? `<p class="picked">${icon('check')}Proposition choisie</p>` : ''}${extra || ''}</article>`;
  AK.routes.voyage = async id => {
    if (!AK.S.user) return needLogin(false, 'Connectez-vous pour ouvrir ce dossier.');
    const b = await AK.store.booking(id), s = AK.S.settings;
    topic = `Bonjour, je vous écris pour mon dossier ${b.ref}.`;
    if (b.unread_client) AK.store.markRead(id).catch(() => {});
    const canPick = ['recue', 'proposee', 'acceptee'].includes(b.status) && !b.payment_declared_at;
    const quotes = b.quotes.filter(q => canPick || q.selected);
    let next = '';
    if (b.status === 'recue') next = `<section class="next"><h2>L’agence cherche votre tarif</h2><p>Vous verrez la proposition ici dès qu’elle est prête.</p></section>`;
    if (b.status === 'acceptee') {
      const link = U.safeUrl(b.payment_link);
      next = b.payment_declared_at ? `<section class="next"><h2>Paiement signalé</h2><p>L’agence vérifie la réception de ${money(b.total, b.currency)}. Le billet est émis juste après.</p></section>`
        : `<section class="next pay"><h2>À payer : ${money(b.total, b.currency)}</h2>${link ? `<a class="btn wide" href="${esc(link)}" target="_blank" rel="noopener">Payer par carte, page sécurisée</a><p class="hint">Le paiement se fait sur ${esc(new URL(link).hostname)}. L’application ne voit jamais votre carte.</p>` : ''}
        ${s.interac_email ? `<p>Virement Interac à <b>${esc(s.interac_email)}</b>, avec <b>${esc(b.ref)}</b> dans le message.</p><button class="btn ghost" data-act="copy" data-v="${esc(s.interac_email)}">Copier l’adresse Interac</button>` : ''}${s.payment_notes ? `<p>${esc(s.payment_notes)}</p>` : ''}
        ${s.momo_number ? `<p>Mobile money (Wave, Orange, MTN ou Moov) au <b>${esc(s.momo_number)}</b>, avec <b>${esc(b.ref)}</b> en motif.</p><button class="btn ghost" data-act="copy" data-v="${esc(s.momo_number)}">Copier le numéro</button>` : ''}
        ${!link && !s.interac_email && !s.momo_number ? '<p>L’agence vous indique le moyen de paiement dans les messages.</p>' : ''}
        <form data-form="paid"><input type="hidden" name="id" value="${esc(b.id)}"><label for="pmM">J’ai payé par</label><select id="pmM" name="method">${['Mobile money', 'Virement Interac', 'Carte', 'Espèces', 'Autre'].map(m => `<option>${m}</option>`).join('')}</select><label for="pmR">Numéro de confirmation (facultatif)</label><input id="pmR" name="reference" maxlength="120"><p class="err" role="alert"></p><button class="btn wide" type="submit">Signaler mon paiement</button></form></section>`;
    }
    if (b.status === 'payee') next = `<section class="next"><h2>Paiement reçu</h2><p>${money(b.total, b.currency)}. Votre billet est en préparation et arrivera sur cette page.</p></section>`;
    if (b.status === 'annulee') next = `<section class="next"><h2>Dossier annulé</h2><p>Vous pouvez refaire une demande quand vous voulez.</p><a class="btn" href="#demande">Nouvelle demande</a></section>`;
    const docs = b.documents.length ? `<section class="card docs"><h2>${b.status === 'emise' ? 'Votre billet est prêt' : 'Documents'}</h2>${b.documents.map(d => `<button class="doc" data-act="doc" data-b="${esc(b.id)}" data-id="${esc(d.id)}" data-name="${esc(d.name)}">${icon('file')}<span>${esc(d.name)}<small>Ajouté le ${U.dateShort(d.created_at)}</small></span></button>`).join('')}</section>` : '';
    return `<main class="wrap"><a class="backl" href="#voyages">${icon('back')}Mes voyages</a><h1 class="vh">Dossier ${esc(b.ref)}</h1>${U.pass(b)}${U.steps(b.status)}
      <div class="cols"><div>${next}${docs}${quotes.length ? `<section><h2>${b.status === 'proposee' ? 'Choisissez votre vol' : 'Votre vol'}</h2>${quotes.map(q => { const exp = q.valid_until && q.valid_until < U.today(); return AK.quoteCard(q, canPick && !q.selected ? exp ? '<p class="hint">Cette proposition a expiré. Demandez un nouveau prix par message.</p>' : `<button class="btn wide" data-act="pick" data-id="${esc(q.id)}" data-t="${esc(q.airline)}, ${esc(money(q.price, q.currency))}">Choisir ce vol</button>` : ''); }).join('')}<p class="hint">Prix total pour tous les passagers, taxes comprises.</p></section>` : ''}</div>
      <div>${AK.thread(b, 'client')}<section class="card"><h2>Passagers</h2><ul class="plain">${b.passengers.map(p => `<li><b>${esc(p.full_name)}</b><small>${U.KIND[p.kind]}${p.birth_date ? ', né(e) le ' + date(p.birth_date) : ''}</small></li>`).join('')}</ul><p class="hint">Un nom à corriger ? Dites-le par message avant l’émission du billet.</p></section>
      ${canPick ? `<p class="center"><button class="link danger" data-act="cancel" data-id="${esc(b.id)}">Annuler cette demande</button></p>` : ''}</div></div></main>`;
  };
  AK.acts.pick = async d => { if (await U.confirmBox('Choisir ce vol ?', `${d.t}. L’agence garde ce choix et vous passez au paiement.`, 'Choisir ce vol')) { await AK.store.acceptQuote(d.id); U.toast('Vol choisi.'); await AK.refresh(); scrollTo({ top: 0, behavior: 'instant' }); } };
  AK.acts.cancel = async d => { if (await U.confirmBox('Annuler cette demande ?', 'L’agence arrêtera de chercher un tarif pour ce voyage.', 'Annuler la demande', true)) { await AK.store.cancelBooking(d.id); AK.refresh(); } };
  AK.acts.copy = async d => { try { await navigator.clipboard.writeText(d.v); U.toast('Copié.'); } catch { U.toast(d.v); } };
  AK.forms.paid = async d => { await AK.store.declarePayment(d.id, d.method, d.reference); U.toast('Paiement signalé.'); AK.refresh(); };

  // ---- Compte ----
  AK.routes.compte = async () => {
    const u = AK.S.user, s = AK.S.settings;
    if (!u) return needLogin(D().signup === true);
    return `<main class="wrap"><div class="narrow"><h1>Votre compte</h1>${u.role === 'gerant' ? `<a class="btn wide gestbtn" href="../gerant/">${icon('gear')}Ouvrir l’espace gérant</a>` : ''}<form data-form="profile"><label for="prN">Nom complet</label><input id="prN" name="full_name" required autocomplete="name" value="${esc(u.full_name)}"><label for="prC">Ville</label><input id="prC" name="city" autocomplete="address-level2" value="${esc(u.city)}"><p class="hint">Connecté avec le ${esc(AK.tel.show(u.phone))}</p><p class="err" role="alert"></p><button class="btn wide" type="submit">Enregistrer</button></form>
      <h2>Mot de passe</h2><button class="btn ghost" data-act="newPw">Changer le mot de passe</button>
      <h2>Joindre l’agence</h2><div class="row">${s.phone ? `<a class="btn ghost" href="${U.telLink(s.phone)}">${icon('phone')}Appeler</a>` : ''}${s.whatsapp ? `<a class="btn ghost" href="${esc(U.waLink(s.whatsapp))}" target="_blank" rel="noopener">${icon('chat')}WhatsApp</a>` : ''}</div>
      <h2>Application</h2><div class="row">${U.standalone() ? '' : '<button class="btn ghost" data-act="install">Installer</button>'}<button class="btn ghost" data-act="share">${icon('share')}Partager l’application</button></div><p><button class="link danger" data-act="logout">Se déconnecter</button></p></div></main>`;
  };
  AK.acts.newPw = () => U.dialog('Changer le mot de passe', '<form data-form="newpw"><label for="npw2">Nouveau mot de passe (8 caractères ou plus)</label><input id="npw2" name="password" type="password" required minlength="8" autocomplete="new-password"><p class="err" role="alert"></p><button class="btn wide" type="submit">Enregistrer</button></form>', 'small');
  AK.forms.profile = async d => { await AK.store.saveProfile(d); U.toast('Compte enregistré.'); AK.refresh(); };
})(window.AK);
