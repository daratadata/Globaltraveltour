// Mouvement : tout part du défilement ou d'un geste. Rien ne tourne quand la page est immobile,
// sauf la neige et l'avion, que le visiteur peut arrêter.
window.AK = window.AK || {};
(function (AK) {
  const U = AK.ui, html = document.documentElement, KEY = 'gtt-calme';
  const pref = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)');
  let off = false; try { off = localStorage.getItem(KEY) === '1'; } catch {}
  const calm = () => off || pref.matches || !!navigator.connection?.saveData;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  let io = null, st = null, ticking = false;

  const setClass = () => html.classList.toggle('calm', calm());
  setClass(); html.classList.add('fx');
  pref.addEventListener?.('change', () => { setClass(); AK.refresh?.(true); });
  AK.acts.calm = () => { off = !calm(); try { localStorage.setItem(KEY, off ? '1' : '0'); } catch {} setClass(); const y = scrollY; AK.refresh(true).then(() => scrollTo({ top: off ? Math.min(y, innerHeight) : y, behavior: 'instant' })); U.toast(off ? 'Animations arrêtées.' : pref.matches ? 'Votre appareil demande moins d’animations.' : 'Animations activées.'); };

  function measure(root) {
    const s = U.$('.story', root); st = null;
    if (s) {
      const stage = U.$('.stage', s), w = stage.clientWidth;
      st = { s, w, h: stage.clientHeight, lays: [...s.querySelectorAll('.lay')].map(e => [e, Math.max(0, e.getBoundingClientRect().width - w)]), caps: [...s.querySelectorAll('.cap')], jet: U.$('.jet', s), km: U.$('.km', s), city: U.$('.where', s), dot: U.$('.way i', s), sun: U.$('.sun', s), moon: U.$('.moon', s), s2: U.$('.s2', s), s3: U.$('.s3', s), stars: U.$('.stars', s), aurora: U.$('.aurora', s), snow: U.$('.snow', s), hud: U.$('.hud', s), last: -1 };
    }
  }
  function frame() {
    ticking = false;
    html.classList.toggle('scrolled', scrollY > 40);
    if (st && st.s.isConnected) {
      const r = st.s.getBoundingClientRect(), p = html.classList.contains('calm') || st.s.classList.contains('short') ? 0 : clamp(-r.top / Math.max(1, r.height - st.h));
      if (p !== st.last && r.bottom > -50) {
        st.last = p;
        for (const [e, d] of st.lays) e.style.transform = `translate3d(${-d * p}px,0,0)`;
        const small = st.w < 760, hop = Math.abs(Math.sin(p * Math.PI * 4)), x = small ? mix(.06, .34, p) : .47 + .06 * Math.sin(p * Math.PI), y = mix(small ? .58 : .54, .58, p) - hop * .1;
        const next = p * 4 % 1, tilt = p > .995 ? 6 : -13 * Math.cos(next * Math.PI);
        st.jet.style.transform = `translate3d(${x * st.w}px,${y * st.h}px,0) rotate(${tilt.toFixed(2)}deg)`;
        st.sun.style.transform = `translate3d(${-p * st.w * .35}px,${(clamp((p - .55) / .35) * .7 - Math.sin(clamp(p / .6) * Math.PI) * .12) * st.h}px,0)`;
        st.moon.style.transform = `translate3d(0,${(1 - clamp((p - .72) / .26)) * st.h * .5}px,0)`; st.moon.style.opacity = clamp((p - .74) / .2);
        st.s2.style.opacity = clamp((p - .3) / .2); st.s3.style.opacity = clamp((p - .62) / .3);
        st.stars.style.opacity = clamp((p - .7) / .25); st.aurora.style.opacity = clamp((p - .78) / .2) * .7;
        st.snow.classList.toggle('on', p > .84); st.hud.classList.toggle('end', p > .985);
        const n = st.caps.length - 1;
        st.caps.forEach((c, i) => { const u = (p * n - i), o = clamp(1.9 - Math.abs(u) * 3.8); c.style.opacity = o; c.style.transform = `translate3d(0,${(-u * 90).toFixed(1)}px,0)`; c.style.visibility = o < .02 ? 'hidden' : 'visible'; });
        const S = AK.art.stops, i = Math.min(n - 1, Math.floor(p * n)), km = Math.round(mix(S[i].km, S[i + 1].km, p * n - i));
        st.km.textContent = km.toLocaleString('fr-CA'); const near = S[Math.round(p * n)].city; if (st.city.textContent !== near) st.city.textContent = near; st.dot.style.transform = `scaleX(${p})`;
      }
      st.s.classList.toggle('away', r.bottom < 0);
    }
    const n = U.$('.name'); if (n && !html.classList.contains('calm')) { const r = n.getBoundingClientRect(), t = clamp((innerHeight - r.top) / (innerHeight * .5 + r.height * .5)), k = 1 - t * (2 - t); n.style.setProperty('--gap', k.toFixed(3)); }
    document.querySelectorAll('[data-plx]').forEach(e => { if (html.classList.contains('calm')) return; const r = e.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) e.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * +e.dataset.plx}px,0)`; });
  }
  const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', tick, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(document); tick(); }, 120); });

  function count(e) {
    const end = +e.dataset.count; if (calm() || !end) return;
    const t0 = performance.now(), d = 1100, step = t => { const k = clamp((t - t0) / d); e.textContent = Math.round(end * (1 - (1 - k) ** 3)).toLocaleString('fr-CA'); if (k < 1 && e.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // Boutons attirés par le pointeur, cartes qui s'inclinent : souris seulement
  addEventListener('pointermove', e => {
    if (!fine.matches || calm()) return;
    const b = e.target.closest?.('.mag'), c = e.target.closest?.('.tilt');
    if (b) { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .28}px`; }
    if (c) { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 9}deg) rotateY(${(x - .5) * 11}deg)`; c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); }
  }, { passive: true });
  addEventListener('pointerout', e => { const x = e.target.closest?.('.mag,.tilt'); if (x && !x.contains(e.relatedTarget)) { x.style.translate = ''; x.style.transform = ''; } }, { passive: true });

  AK.fx = {
    calm,
    mount(root, keep) {
      io?.disconnect();
      const l = [...root.querySelectorAll('.rv')];
      if (keep || calm() || !('IntersectionObserver' in window)) l.forEach(e => e.classList.add('in', 'now'));
      else {
        io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); e.target.querySelectorAll('[data-count]').forEach(count); if (e.target.dataset.count) count(e.target); }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
        l.forEach(e => { const sib = [...e.parentElement.children].filter(x => x.classList.contains('rv')); e.style.setProperty('--i', Math.min(sib.indexOf(e), 6)); io.observe(e); });
      }
      measure(root); frame();
    }
  };
  AK.acts.toForm = () => { const f = U.$('.search'); f?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' }); U.$('.city', f)?.focus({ preventScroll: true }); };
  AK.acts.rail = d => { const r = U.$('.rail'); r?.scrollBy({ left: +d.v * r.clientWidth * .8, behavior: calm() ? 'auto' : 'smooth' }); };

  // ---- Proposition d'installation à l'ouverture ----
  const SEEN = 'gtt-install', seen = () => { try { return +localStorage.getItem(SEEN) || 0; } catch { return 0; } };
  const closeSheet = () => { const d = U.$('#isheet'); if (d) { d.close(); d.remove(); } try { localStorage.setItem(SEEN, Date.now()); } catch {} };
  AK.acts.laterInstall = closeSheet;
  AK.acts.goInstall = () => { closeSheet(); return AK.acts.install(); };
  // Seulement sur l'accueil, et jamais par-dessus quelqu'un qui a déjà commencé à toucher la page
  let timer, busy = false;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { busy = true; }, { passive: true, capture: true });
  AK.offerInstall = g => {
    clearTimeout(timer); busy = false;
    if (U.standalone() || Date.now() - seen() < 7 * 864e5) return;
    timer = setTimeout(() => {
      if (busy || !['', '#accueil', '#g-accueil'].includes(location.hash) || U.$('dialog[open]') || U.$('#isheet') || U.standalone() || document.activeElement?.matches('input,textarea,select')) return;
      const d = document.createElement('dialog'), n = U.esc(AK.S.settings.agency_name || 'Global Travel & Tours'); d.id = 'isheet'; d.setAttribute('aria-labelledby', 'isT');
      d.innerHTML = `<div class="isky" aria-hidden="true"><i class="isun"></i><div class="ijet">${AK.art.jet}</div><div class="iapp">${U.logo(g)}</div></div><div class="ibody"><h2 id="isT">${g ? 'L’agence dans votre poche' : 'Votre voyage commence ici'}</h2><p>${g ? 'Ouvrez vos dossiers d’un geste, sans chercher l’adresse du site.' : `Installez ${n} : vos demandes, vos messages et vos billets s’ouvrent d’un geste.`}</p><button class="btn wide light" data-act="goInstall">Installer l’application</button><button class="link" data-act="laterInstall">Continuer dans le navigateur</button></div>`;
      d.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); }); d.addEventListener('click', e => { if (e.target === d) closeSheet(); });
      document.body.append(d); d.showModal();
    }, 1600);
  };
})(window.AK);
