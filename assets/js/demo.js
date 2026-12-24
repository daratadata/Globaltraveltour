// Données fictives. Utilisées seulement quand config.js est vide.
window.AK = window.AK || {};
AK.demoDriver = function () {
  const U = AK.ui, uid = () => Math.random().toString(36).slice(2, 12), ago = h => new Date(Date.now() - h * 36e5).toISOString();
  const clone = x => JSON.parse(JSON.stringify(x));
  const ME = 'client-demo';
  const pax = (...l) => l.map(([kind, full_name, birth_date, sex], position) => ({ id: uid(), kind, full_name, birth_date, sex, position }));
  const bk = o => Object.assign({ id: uid(), user_id: null, source: 'app', offer_id: null, trip_type: 'ar', flexible: false, cabin: 'eco', adults: 1, children: 0, infants: 0, contact_email: '', note: '', total: null, currency: 'XOF', payment_link: '', payment_method: '', payment_reference: '', payment_declared_at: null, paid_at: null, unread_client: false, unread_manager: false, passengers: [], quotes: [], messages: [], documents: [], events: [], notes: '' }, o);
  const ev = (...l) => l.map(([status, h]) => ({ status, created_at: ago(h) }));
  const q = o => Object.assign({ id: uid(), currency: 'XOF', stops: '', outbound: '', inbound: '', baggage: '2 bagages de 23 kg', conditions: '', valid_until: U.plusDays(3), selected: false, created_at: ago(3) }, o);
  const AB = { from_code: 'ABJ', from_city: 'Abidjan' }, MO = { from_code: 'ABJ', from_city: 'Abidjan' };
  const toA = { to_code: 'CDG', to_city: 'Paris Charles-de-Gaulle' }, toM = { to_code: 'YUL', to_city: 'Montréal' };
  const awa = { user_id: ME, contact_name: 'Awa Konan', contact_phone: '+225 00 00 00 00 01', contact_email: 'awa@exemple.ci' };
  const db = {
    settings: { id: 1, agency_name: 'Global Travel & Tours', phone: '', whatsapp: '+225 07 07 63 82 01', email: '', address: 'Cocody, Angré Soleil 3, Abidjan, Côte d’Ivoire', hours: '', permit: '', announcement: '', momo_number: '', interac_email: '', payment_notes: '' },
    profiles: [
      { id: ME, full_name: 'Awa Konan', phone: '+225 00 00 00 00 02', city: 'Cocody', email: 'awa@exemple.ci', role: 'client', created_at: ago(900) },
      { id: 'c2', full_name: 'Serge Kouadio', phone: '+225 00 00 00 00 03', city: 'Yopougon', email: 'serge@exemple.ci', role: 'client', created_at: ago(700) },
      { id: 'c3', full_name: 'Mariam Traoré', phone: '+225 00 00 00 00 04', city: 'Bouaké', email: 'mariam@exemple.ci', role: 'client', created_at: ago(300) }],
    offers: [
      { id: 'o1', ...AB, to_code: 'CDG', to_city: 'Paris Charles-de-Gaulle', airline: 'Compagnie A', trip_type: 'ar', price: 485000, currency: 'XOF', baggage: '2 bagages de 23 kg', period: 'Départs en février', conditions: 'Offre d’exemple. Vol direct.', expires_on: U.plusDays(18), featured: true, published: true, created_at: ago(20) },
      { id: 'o2', ...AB, to_code: 'DXB', to_city: 'Dubaï', airline: 'Compagnie B', trip_type: 'ar', price: 520000, currency: 'XOF', baggage: '2 bagages de 23 kg', period: 'Départs en mars', conditions: 'Offre d’exemple. Une escale.', expires_on: U.plusDays(12), featured: true, published: true, created_at: ago(40) },
      { id: 'o3', ...AB, to_code: 'YUL', to_city: 'Montréal', airline: 'Compagnie C', trip_type: 'ar', price: 690000, currency: 'XOF', baggage: '2 bagages de 23 kg', period: 'Départs en février et mars', conditions: 'Offre d’exemple. Une escale.', expires_on: U.plusDays(25), featured: true, published: true, created_at: ago(60) },
      { id: 'o4', ...AB, to_code: 'SYD', to_city: 'Sydney', airline: 'Compagnie D', trip_type: 'ar', price: 1250000, currency: 'XOF', baggage: '1 bagage de 30 kg', period: 'Départs en avril', conditions: 'Offre d’exemple. Deux escales.', expires_on: U.plusDays(30), featured: true, published: true, created_at: ago(80) },
      { id: 'o5', ...AB, to_code: 'DSS', to_city: 'Dakar', airline: 'Compagnie E', trip_type: 'ar', price: 195000, currency: 'XOF', baggage: '1 bagage de 23 kg', period: 'Départs en janvier', conditions: 'Offre d’exemple. Vol direct.', expires_on: U.plusDays(14), featured: true, published: true, created_at: ago(100) },
      { id: 'o6', ...AB, to_code: 'JFK', to_city: 'New York JFK', airline: 'Compagnie C', trip_type: 'as', price: 430000, currency: 'XOF', baggage: '2 bagages de 23 kg', period: 'Départs en mars', conditions: 'Offre d’exemple. Une escale.', expires_on: U.plusDays(20), featured: false, published: true, created_at: ago(120) }],
    posts: [
      { id: 'p1', title: 'Global Travel & Tours arrive sur votre téléphone', body: 'Demandez un prix, suivez votre dossier et recevez votre billet sans vous déplacer.\n\nVous préférez parler à quelqu’un ? Le bouton WhatsApp est sur toutes les pages.', category: 'Agence', image_url: '', pinned: true, published: true, created_at: ago(12) },
      { id: 'p2', title: 'Avant de réserver, regardez la date de votre passeport', body: 'Beaucoup de pays demandent un passeport encore valide plusieurs mois après le voyage. Vérifiez la règle de votre destination et de votre escale sur les sites officiels avant d’acheter.\n\nLe nom sur le billet doit être exactement celui du passeport, dans le même ordre.', category: 'Visa et documents', image_url: '', pinned: false, published: true, created_at: ago(60) },
      { id: 'p3', title: 'Deux ou trois dates possibles font souvent baisser le prix', body: 'Si vos dates peuvent bouger, cochez la case prévue dans votre demande. Nous chercherons autour des jours que vous avez choisis.', category: 'Info voyage', image_url: '', pinned: false, published: true, created_at: ago(130) }],
    bookings: [
      bk({ ...awa, ref: 'GTT-7KM4PX', status: 'proposee', ...MO, ...toA, depart_on: U.plusDays(52), return_on: U.plusDays(80), flexible: true, adults: 1, children: 1, unread_client: true, created_at: ago(26), updated_at: ago(3), note: 'Je peux partir deux jours plus tôt ou plus tard.',
        passengers: pax(['adulte', 'KONAN Awa Marie', '1988-04-12', 'F'], ['enfant', 'KONAN Yann', '2018-09-03', 'M']),
        quotes: [q({ airline: 'Compagnie A', price: 985000, stops: '1 escale', outbound: 'Départ 20 h 15, arrivée le lendemain à 17 h 40', inbound: 'Départ 04 h 30, arrivée à 14 h 05', conditions: 'Modification possible avec frais' }), q({ airline: 'Compagnie B', price: 1090000, stops: '1 escale', outbound: 'Départ 18 h 50, arrivée le lendemain à 16 h 10', inbound: 'Départ 22 h 55, arrivée le lendemain à 13 h 20', conditions: 'Non remboursable' })],
        messages: [{ id: uid(), sender: 'gerant', body: 'Bonjour Awa, voici deux possibilités. La première est la moins chère, la seconde a une escale plus courte.', created_at: ago(3) }], events: ev(['recue', 26], ['proposee', 3]) }),
      bk({ ...awa, ref: 'GTT-Q2D8WT', status: 'emise', trip_type: 'as', ...AB, ...toM, depart_on: U.plusDays(9), return_on: null, total: 390000, created_at: ago(240), updated_at: ago(90), paid_at: ago(140), payment_method: 'Mobile money',
        passengers: pax(['adulte', 'KONAN Jean-Luc', '1961-01-22', 'M']), quotes: [q({ airline: 'Compagnie B', price: 390000, stops: '1 escale', outbound: 'Départ 23 h 10, arrivée le lendemain à 13 h 20', baggage: '1 bagage de 23 kg', selected: true })],
        documents: [{ id: uid(), name: 'Billet KONAN Jean-Luc.pdf', path: '', created_at: ago(90) }], events: ev(['recue', 240], ['proposee', 220], ['acceptee', 200], ['payee', 140], ['emise', 90]) }),
      bk({ user_id: 'c2', ref: 'GTT-H9RB3C', status: 'recue', contact_name: 'Serge Kouadio', contact_phone: '+225 00 00 00 00 05', contact_email: 'serge@exemple.ci', ...MO, ...toA, depart_on: U.plusDays(33), return_on: U.plusDays(61), adults: 2, unread_manager: true, created_at: ago(1), updated_at: ago(1), note: 'C’est pour un mariage, nous devons absolument arriver le vendredi.', passengers: pax(['adulte', 'KOUADIO Serge', '720000-02-11', 'M'], ['adulte', 'KOUADIO Estelle', '1984-07-30', 'F']), events: ev(['recue', 1]) }),
      bk({ user_id: 'c3', ref: 'GTT-5VNL6E', status: 'acceptee', contact_name: 'Mariam Traoré', contact_phone: '+225 00 00 00 00 06', contact_email: 'mariam@exemple.ci', ...AB, to_code: 'DXB', to_city: 'Dubaï', depart_on: U.plusDays(40), return_on: U.plusDays(70), total: 560000, unread_manager: true, created_at: ago(72), updated_at: ago(5), payment_method: 'Mobile money', payment_reference: 'CA1x8Kd2', payment_declared_at: ago(5), passengers: pax(['adulte', 'TRAORE Mariam', '1992-11-05', 'F']), quotes: [q({ airline: 'Compagnie C', price: 560000, stops: '2 escales', selected: true })], events: ev(['recue', 72], ['proposee', 50], ['acceptee', 30]) }),
      bk({ ref: 'GTT-X3GU8Z', source: 'telephone', status: 'payee', contact_name: 'Paul N’Guessan', contact_phone: '+225 00 00 00 02 00', trip_type: 'as', ...AB, ...toM, depart_on: U.plusDays(21), total: 410000, created_at: ago(120), updated_at: ago(20), paid_at: ago(20), payment_method: 'Espèces', passengers: pax(['adulte', 'N’GUESSAN Paul', '1975-06-18', 'M']), quotes: [q({ airline: 'Compagnie B', price: 410000, selected: true })], events: ev(['recue', 120], ['proposee', 110], ['acceptee', 100], ['payee', 20]), notes: 'Son frère règle pour lui.' }),
      ...[[1, 980000], [1, 540000], [2, 1480000], [3, 870000], [4, 720000], [5, 495000]].map(([m, total], i) => { const h = m * 730 + i * 9; return bk({ ref: 'GTT-A' + (i + 2) + 'TR' + 'BCDEFG'[i] + '4', status: 'emise', contact_name: ['Serge Kouadio', 'Fatou Bamba', 'Famille Yao', 'Koffi Assi', 'Mariam Traoré', 'Nadia Coulibaly'][i], contact_phone: '+225 00 00 00 01 0' + i, ...MO, ...toA, depart_on: U.iso(new Date(Date.now() - (h - 300) * 36e5)), return_on: null, trip_type: 'as', total, paid_at: ago(h), created_at: ago(h + 80), updated_at: ago(h), passengers: pax(['adulte', 'Passager', '720000-01-01', 'M']), events: ev(['emise', h]) }); })
    ]
  };
  const files = {}; let role = 'client', inn = true; const subs = new Set();
  const ping = () => setTimeout(() => subs.forEach(f => f()), 0);
  const find = id => { const b = db.bookings.find(x => x.id === id); if (!b) throw Error('Ce dossier est introuvable.'); return b; };
  const touch = (b, st) => { b.updated_at = new Date().toISOString(); if (st && st !== b.status) { b.status = st; b.events.push({ status: st, created_at: b.updated_at }); if (['payee', 'emise'].includes(st) && !b.paid_at) b.paid_at = b.updated_at; if (['recue', 'proposee', 'acceptee'].includes(st)) b.paid_at = null; if (role === 'gerant') b.unread_client = true; } ping(); };
  const upsert = (t, o) => { const i = db[t].findIndex(x => x.id === o.id); if (i >= 0) Object.assign(db[t][i], o); else db[t].unshift({ ...o, id: uid(), created_at: new Date().toISOString() }); ping(); };
  const sortB = l => l.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return {
    demo: true,
    as(r) { if (r !== role) { role = r; inn = true; } },
    async session() { if (!inn) return null; return role === 'gerant' ? { id: 'g', email: 'gerant@gtt.exemple', role: 'gerant', full_name: 'Gérant', phone: '', city: '' } : clone({ ...db.profiles[0] }); },
    onAuth() {}, async signIn() { inn = true; }, async signUp() { inn = true; return true; }, async signOut() { inn = false; }, async resetClient() {}, async newPassword() {},
    async saveProfile(p) { Object.assign(db.profiles[0], p); },
    async settings() { return clone(db.settings); }, async saveSettings(s) { Object.assign(db.settings, s); ping(); },
    async offers(all) { return clone(db.offers.filter(o => all || (o.published && (!o.expires_on || o.expires_on >= U.today())))); },
    async saveOffer(o) { upsert('offers', o); }, async deleteOffer(id) { db.offers = db.offers.filter(x => x.id !== id); ping(); },
    async posts(all) { return clone(db.posts.filter(o => all || o.published)).sort((a, b) => b.pinned - a.pinned || b.created_at.localeCompare(a.created_at)); },
    async savePost(o, file) { if (file) o.image_url = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(file); }); upsert('posts', o); },
    async deletePost(id) { db.posts = db.posts.filter(x => x.id !== id); ping(); },
    async bookings() { return clone(sortB(db.bookings.filter(b => role === 'gerant' || b.user_id === ME))); },
    async booking(id) { const b = clone(find(id)); if (role !== 'gerant') delete b.notes; return b; },
    async createBooking(p) {
      const n = k => p.passengers.filter(x => x.kind === k).length, A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const b = bk({ ...p, return_on: p.trip_type === 'ar' ? p.return_on : null, offer_id: p.offer_id || null, ref: 'GTT-' + Array.from({ length: 6 }, () => A[Math.random() * A.length | 0]).join(''), user_id: role === 'gerant' ? null : ME, source: role === 'gerant' ? 'telephone' : 'app', status: 'recue', adults: n('adulte'), children: n('enfant'), infants: n('bebe'), passengers: p.passengers.map((x, i) => ({ ...x, id: uid(), position: i })), unread_manager: role !== 'gerant', created_at: ago(0), updated_at: ago(0), events: ev(['recue', 0]) });
      db.bookings.push(b); ping(); return b.id;
    },
    async createGuestBooking(p) { const was = role; role = 'invite'; const id = await this.createBooking(p); role = was; const b = find(id); b.user_id = null; b.source = 'invite'; b.unread_manager = true; return b.ref; },
    async acceptQuote(id) { const b = db.bookings.find(x => x.quotes.some(y => y.id === id)); b.quotes.forEach(y => { y.selected = y.id === id; if (y.selected) { b.total = y.price; b.currency = y.currency; } }); b.unread_manager = true; touch(b, 'acceptee'); },
    async declarePayment(id, m, r) { const b = find(id); b.payment_method = m; b.payment_reference = r; b.payment_declared_at = new Date().toISOString(); b.unread_manager = true; touch(b); },
    async cancelBooking(id) { const b = find(id); b.unread_manager = true; touch(b, 'annulee'); },
    async markRead(id) { find(id)[role === 'gerant' ? 'unread_manager' : 'unread_client'] = false; },
    async updateBooking(id, p) { const b = find(id), { status, ...r } = p; Object.assign(b, r); touch(b, status); },
    async deleteBooking(id) { db.bookings = db.bookings.filter(b => b.id !== id); ping(); },
    async savePassenger(p) { db.bookings.forEach(b => b.passengers.forEach(x => x.id === p.id && Object.assign(x, p))); ping(); },
    async addQuote(id, o) { const b = find(id); b.quotes.push({ ...o, id: uid(), selected: false, created_at: ago(0) }); b.unread_client = true; touch(b, b.status === 'recue' ? 'proposee' : null); },
    async deleteQuote(id) { db.bookings.forEach(b => b.quotes = b.quotes.filter(x => x.id !== id)); ping(); },
    async addMessage(id, body) { const b = find(id); b.messages.push({ id: uid(), sender: role === 'gerant' ? 'gerant' : 'client', body, created_at: ago(0) }); b[role === 'gerant' ? 'unread_client' : 'unread_manager'] = true; touch(b); },
    async addDocument(id, file) { const b = find(id), d = { id: uid(), name: file.name, path: uid(), created_at: ago(0) }; files[d.path] = URL.createObjectURL(file); b.documents.push(d); b.unread_client = true; touch(b); },
    async deleteDocument(d) { db.bookings.forEach(b => b.documents = b.documents.filter(x => x.id !== d.id)); ping(); },
    async docUrl(d) { if (!files[d.path]) throw Error('Dans la démonstration, ce billet est un exemple sans fichier.'); return files[d.path]; },
    async saveNotes(id, body) { find(id).notes = body; },
    async clients() { return clone(db.profiles.filter(p => p.role === 'client')); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); }
  };
};
