// Accès aux données. Même interface pour Supabase et pour la démonstration.
window.AK = window.AK || {};
// Supabase exige un SMS payant pour se connecter avec un téléphone. Le numéro sert donc
// d'identifiant sous cette forme. Aucun message n'est envoyé à cette adresse.
// NE JAMAIS CHANGER ce domaine : tous les comptes existants en dépendent.
AK.LOGIN_DOMAIN = 'tel.demoakwanord.netlify.app';
const loginId = phone => String(phone).replace(/\D/g, '') + '@' + AK.LOGIN_DOMAIN;
AK.supaDriver = function (cfg) {
  const sb = supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, { auth: { flowType: 'pkce', storageKey: 'gtt-auth' } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  // Copie locale : sans réseau, le client revoit ses dossiers.
  const cached = async (key, fn) => {
    const k = 'gtt:' + key;
    try { const d = await fn(); AK.offline?.(false); try { localStorage.setItem(k, JSON.stringify(d)); } catch {} return d; }
    catch (e) { if (/fetch|network|load failed/i.test(e.message || '')) { const c = localStorage.getItem(k); if (c) { AK.offline?.(true); return JSON.parse(c); } } throw e; }
  };
  const purge = () => { try { Object.keys(localStorage).filter(k => k.startsWith('gtt:')).forEach(k => localStorage.removeItem(k)); } catch {} };
  const gone = r => { if (!r || !r.length) throw Error('Votre compte n’a pas accès à cette action.'); return r; };
  const save = async (t, { id, ...o }) => gone(ok(id ? await sb.from(t).update(o).eq('id', id).select('id') : await sb.from(t).insert(o).select('id')));
  const clean = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').slice(-80);
  const me = async () => (await sb.auth.getSession()).data.session?.user || null;
  let role = 'client';
  return {
    demo: false, as() {},
    async session() {
      const u = await me(); if (!u) return null;
      return cached('me', async () => {
        const p = ok(await sb.from('profiles').select('*').eq('id', u.id).single());
        role = p.role; return p;
      }).then(p => { role = p.role; return p; });
    },
    onAuth(f) { sb.auth.onAuthStateChange((e) => { if (['SIGNED_IN', 'SIGNED_OUT', 'PASSWORD_RECOVERY'].includes(e)) setTimeout(() => f(e), 0); }); },
    async signIn(phone, password) { ok(await sb.auth.signInWithPassword({ email: loginId(phone), password })); },
    async signUp({ phone, password, full_name }) {
      const d = ok(await sb.auth.signUp({ email: loginId(phone), password, options: { data: { full_name } } }));
      if (d.user && d.user.identities && !d.user.identities.length) throw Error('already registered');
      if (!d.session) throw Error('Les comptes ne sont pas encore ouverts : dans Supabase, désactivez « Confirm email ».');
    },
    async resetClient(id, password) { ok(await sb.rpc('reset_client_password', { p_user: id, p_password: password })); },
    async signOut() { purge(); await sb.auth.signOut({ scope: 'local' }); },
    async newPassword(password) { ok(await sb.auth.updateUser({ password })); },
    async saveProfile(p) { const u = await me(); ok(await sb.from('profiles').update(p).eq('id', u.id)); },
    settings: () => cached('settings', async () => ok(await sb.from('settings').select('*').single())),
    async saveSettings(s) { await save('settings', { ...s, id: 1 }); },
    offers: all => cached('offers' + (all ? '-all' : ''), async () => {
      let q = sb.from('offers').select('*').order('created_at', { ascending: false });
      if (!all) q = q.eq('published', true).or(`expires_on.is.null,expires_on.gte.${AK.ui.today()}`);
      return ok(await q);
    }),
    saveOffer: o => save('offers', o),
    async deleteOffer(id) { gone(ok(await sb.from('offers').delete().eq('id', id).select('id'))); },
    posts: all => cached('posts' + (all ? '-all' : ''), async () => {
      let q = sb.from('posts').select('*').order('pinned', { ascending: false }).order('created_at', { ascending: false }).limit(100);
      if (!all) q = q.eq('published', true);
      return ok(await q);
    }),
    async savePost(o, file) {
      if (file) { const path = crypto.randomUUID() + '-' + clean(file.name); ok(await sb.storage.from('images').upload(path, file)); o.image_url = sb.storage.from('images').getPublicUrl(path).data.publicUrl; }
      await save('posts', o);
    },
    async deletePost(id) { gone(ok(await sb.from('posts').delete().eq('id', id).select('id'))); },
    bookings: () => cached('bookings', async () => ok(await sb.from('bookings').select('*').order('updated_at', { ascending: false }).limit(1000))),
    booking: id => cached('b-' + id, async () => {
      const by = t => sb.from(t).select('*').eq('booking_id', id);
      const [b, p, q, m, d, e, n] = await Promise.all([
        sb.from('bookings').select('*').eq('id', id).maybeSingle(), by('passengers').order('position'), by('quotes').order('created_at'),
        by('messages').order('created_at'), by('documents').order('created_at'), by('booking_events').order('id'),
        role === 'gerant' ? by('booking_notes').maybeSingle() : { data: null }]);
      if (!ok(b)) throw Error('Ce dossier est introuvable.');
      return { ...b.data, passengers: ok(p), quotes: ok(q), messages: ok(m), documents: ok(d), events: ok(e), notes: ok(n)?.body || '' };
    }),
    createBooking: async p => ok(await sb.rpc('create_booking', { p })),
    createGuestBooking: async p => ok(await sb.rpc('create_guest_booking', { p })),
    acceptQuote: async id => ok(await sb.rpc('accept_quote', { p_quote: id })),
    declarePayment: async (id, m, r) => ok(await sb.rpc('declare_payment', { p_booking: id, p_method: m, p_reference: r })),
    cancelBooking: async id => ok(await sb.rpc('cancel_booking', { p_booking: id })),
    async markRead(id) { if (role === 'gerant') await sb.from('bookings').update({ unread_manager: false }).eq('id', id); else await sb.rpc('mark_read', { p_booking: id }); },
    updateBooking: (id, p) => save('bookings', { ...p, id }),
    async deleteBooking(id) {
      const docs = ok(await sb.from('documents').select('path').eq('booking_id', id));
      if (docs.length) ok(await sb.storage.from('billets').remove(docs.map(d => d.path)));
      gone(ok(await sb.from('bookings').delete().eq('id', id).select('id')));
    },
    savePassenger: p => save('passengers', p),
    async addQuote(id, o) { ok(await sb.from('quotes').insert({ ...o, booking_id: id })); },
    async deleteQuote(id) { gone(ok(await sb.from('quotes').delete().eq('id', id).select('id'))); },
    async addMessage(id, body) { const u = await me(); ok(await sb.from('messages').insert({ booking_id: id, body, sender: role, author_id: u.id })); },
    async addDocument(id, file) {
      const path = `${id}/${crypto.randomUUID()}-${clean(file.name)}`;
      ok(await sb.storage.from('billets').upload(path, file));
      ok(await sb.from('documents').insert({ booking_id: id, name: file.name.slice(0, 160), path }));
    },
    async deleteDocument(d) { ok(await sb.storage.from('billets').remove([d.path])); ok(await sb.from('documents').delete().eq('id', d.id)); },
    async docUrl(d) { return ok(await sb.storage.from('billets').createSignedUrl(d.path, 300)).signedUrl; },
    async saveNotes(id, body) { ok(await sb.from('booking_notes').upsert({ booking_id: id, body, updated_at: new Date().toISOString() })); },
    clients: async () => ok(await sb.from('profiles').select('*').eq('role', 'client').order('created_at', { ascending: false }).limit(1000)),
    subscribe(f) {
      let t; const go = () => { clearTimeout(t); t = setTimeout(f, 350); };
      let c = sb.channel('gtt-' + Math.random().toString(36).slice(2));
      for (const table of ['bookings', 'quotes', 'messages', 'documents', 'offers', 'posts', 'settings']) c = c.on('postgres_changes', { event: '*', schema: 'public', table }, go);
      c.subscribe();
      return () => sb.removeChannel(c);
    }
  };
};
AK.makeStore = () => {
  const c = window.AK_CONFIG || {};
  return c.SUPABASE_URL && c.SUPABASE_KEY && window.supabase ? AK.supaDriver(c) : AK.demoDriver();
};
