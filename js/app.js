/* Amore Atelier — static application logic (ES/EN routes, local portfolio, hero video & a11y). */
(function () {
  const WA_NUMBER = '526243552989';
  const I18N = window.AA_I18N;
  const DEFAULTS = window.AA_DEFAULTS;

  const state = {
    lang: window.AA_SITE_LANG || 'es',
    page: 'inicio',
    filter: 'todos',
    content: JSON.parse(JSON.stringify(DEFAULTS)),
    settings: { showNavCta: true, showHeroCta1: false, showHeroCta2: false, showPortfolio: false },
    form: { nombre: '', fecha: '', venue: '', servicio: '', mensaje: '' }
  };
  state.form.servicio = I18N[state.lang].selectOpts[0];
  state.svcSegment = null;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const t = () => I18N[state.lang];
  const c = () => state.content[state.lang];

  function waHref(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text || t().waPrefill);
  }
  function formWaHref() {
    return waHref(t().formMsg(state.form));
  }

  /* ---------------- routing ---------------- */
  const ROUTES = ['inicio', 'nosotros', 'servicios', 'portafolio', 'contacto'];
  function pageFromHash() {
    const h = (location.hash || '').replace(/^#\/?/, '');
    return ROUTES.includes(h) ? h : (window.AA_DEFAULT_PAGE || 'inicio');
  }
  function urlForPage(page) {
    const langBase = window.AA_LANG_BASE != null ? window.AA_LANG_BASE : '';
    const map = window.AA_SITE_LANG === 'en'
      ? { inicio: '', nosotros: 'about/', servicios: 'services/', portafolio: 'portfolio/', contacto: 'contact/' }
      : { inicio: '', nosotros: 'nosotros/', servicios: 'servicios/', portafolio: 'portafolio/', contacto: 'contacto/' };
    if (page in map) return langBase + map[page];
    return null;
  }
  function redirectForMissingPage(page) {
    const u = urlForPage(page);
    if (u != null) { location.href = u; return; }
    location.href = (window.AA_SITE_BASE || '../') + '#/' + page;
  }
  function goTo(page) {
    if (location.protocol !== 'file:') {
      const u = urlForPage(page);
      if (u != null && page !== state.page) {
        location.href = u;
        return;
      }
      if (u != null && page === state.page) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    if (!document.querySelector('.aa-page[data-page="' + page + '"]')) {
      redirectForMissingPage(page);
      return;
    }
    const target = page === 'inicio' ? '' : '/' + page;
    if (location.hash === '#' + target || (target === '' && (location.hash === '' || location.hash === '#'))) {
      applyRoute();
    } else {
      location.hash = target;
    }
  }
  function applyRoute() {
    const p = pageFromHash();
    if (p === 'portafolio' && !state.settings.showPortfolio) {
      if (window.AA_DEFAULT_PAGE === 'portafolio' && location.protocol !== 'file:') {
        location.replace(urlForPage('inicio') || '../');
        return;
      }
      location.hash = '';
      return;
    }
    if (location.protocol !== 'file:' && location.hash) {
      const defPage = window.AA_DEFAULT_PAGE || 'inicio';
      const targetUrl = urlForPage(p);
      if (targetUrl != null && p !== defPage) {
        location.replace(targetUrl);
        return;
      }
      if (p === defPage && window.history && history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    }
    if (!document.querySelector('.aa-page[data-page="' + p + '"]')) {
      redirectForMissingPage(p);
      return;
    }
    state.page = p;
    syncPage();
    updateSeo();
    window.scrollTo({ top: 0, behavior: 'auto' });
    syncHeroVideo();
    onScroll();
  }

  /* ---------------- responsive hero video ---------------- */
  function isMobileHero() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 860px), (orientation: portrait) and (max-width: 1024px)').matches);
  }
  function syncHeroVideo() {
    const v = document.getElementById('aa-hero-video');
    if (!v) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const mobile = isMobileHero();
    const mode = mobile ? 'mobile' : 'desktop';
    const base = v.getAttribute('data-asset-base') || ((window.AA_ASSET_BASE || '') + 'assets/');
    if (v.getAttribute('data-hero-mode') !== mode) {
      v.poster = base + (mobile ? 'hero-mobile-poster.jpg' : 'hero-poster.jpg');
      v.setAttribute('data-hero-mode', mode);
      if (state.page === 'inicio' && !reduce && !saveData) {
        while (v.firstChild) v.removeChild(v.firstChild);
        const prefix = mobile ? 'hero-mobile' : 'hero-video';
        [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(([ext, type]) => {
          const s = document.createElement('source');
          s.src = base + prefix + '.' + ext;
          s.type = type;
          v.appendChild(s);
        });
        v.load();
      }
    }
    if (state.page === 'inicio' && !reduce && !saveData && !document.hidden) {
      v.muted = true;
      const pr = v.play();
      if (pr && pr.catch) pr.catch(() => {});
    } else {
      v.pause();
    }
  }

  /* ---------------- lightweight DOM syncs ---------------- */
  function syncPage() {
    $$('.aa-page').forEach((el) => el.classList.toggle('aa-hidden', el.getAttribute('data-page') !== state.page));
    $$('[data-nav]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-nav') === state.page));
    if (state.page === 'inicio') {
      const rule = $('.aa-hero-rule');
      if (rule) {
        rule.classList.remove('is-drawn');
        void rule.offsetWidth;
        requestAnimationFrame(() => rule.classList.add('is-drawn'));
      }
    }
    refreshReveal();
  }
  function syncVisibilityFlags() {
    const s = state.settings;
    const flags = {
      showNavCta: s.showNavCta,
      showHeroCta1: s.showHeroCta1,
      showHeroCta2: s.showHeroCta2 && s.showPortfolio,
      showPortfolio: s.showPortfolio
    };
    $$('[data-if]').forEach((el) => el.classList.toggle('aa-hidden', !flags[el.getAttribute('data-if')]));
  }
  function syncFilterUI() {
    $$('.aa-filter-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-filter') === state.filter));
    $$('.aa-gallery-item').forEach((el) => {
      const show = state.filter === 'todos' || el.getAttribute('data-cat') === state.filter;
      el.classList.toggle('is-hidden', !show);
    });
  }
  function syncTextBindings() {
    const V = Object.assign({}, t(), c());
    $$('[data-t]').forEach((el) => {
      const key = el.getAttribute('data-t');
      if (key in V) el.textContent = V[key];
    });
    const wa = waHref();
    ['aa-nav-cta', 'aa-about-cta', 'aa-svc-cta', 'aa-planners-cta', 'aa-closing-wa', 'aa-contact-wa', 'aa-footer-wa'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.href = wa;
    });
  }
  function updateFormSubmitHref() {
    const el = document.getElementById('aa-f-submit');
    if (el) el.href = formWaHref();
  }
  function updateSeo() {
    const T = t();
    const title = (T.seoTitles[state.page] || T.seoTitles.inicio) + ' | ' + T.seoBrand;
    const desc = (T.seoDescs && T.seoDescs[state.page]) || T.seoDesc;
    document.title = title;
    document.documentElement.lang = state.lang;
    const setMeta = (sel, val) => { const m = document.querySelector(sel); if (m) m.setAttribute('content', val); };
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[property="og:locale"]', state.lang === 'es' ? 'es_MX' : 'en_US');
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
  }

  /* ---------------- dynamic list builders ---------------- */
  function buildLbGallery(list) {
    const base = window.AA_ASSET_BASE || '';
    return list.map((p) => {
      const m = p[state.lang] || p.es;
      return {
        src: base + p.src,
        alt: m.alt || m.title,
        caption: m.title + (m.event ? ' — ' + m.event : '')
      };
    });
  }

  function renderFeaturedWork() {
    const grid = document.getElementById('aa-featured-grid');
    if (!grid) return;
    const ids = window.AA_FEATURED || [];
    const items = window.AA_PORTFOLIO || [];
    const modifiers = ['aa-featured-item--lead', 'aa-featured-item--mid', 'aa-featured-item--detail'];
    const featItems = ids.map((id) => items.find((item) => item.id === id)).filter(Boolean);
    const lbList = buildLbGallery(featItems);

    grid.innerHTML = '';
    featItems.forEach((p, i) => {
      const meta = p[state.lang] || p.es;
      const fig = document.createElement('figure');
      fig.className = 'aa-featured-item ' + (modifiers[i] || '');
      fig.setAttribute('data-reveal', '');

      const frame = document.createElement('div');
      frame.className = 'aa-featured-frame';
      const slot = window.AACreateImageSlot('feat-' + p.id, {
        src: p.src,
        pos: p.pos || '50% 50%',
        alt: meta.alt || meta.title,
        placeholder: meta.title,
        caption: meta.title + ' — ' + meta.event,
        gallery: lbList,
        index: i,
        className: 'aa-featured-photo'
      });
      frame.appendChild(slot);

      const cap = document.createElement('figcaption');
      cap.className = 'aa-featured-cap';
      cap.innerHTML = '<span class="aa-featured-event"></span><strong class="aa-featured-title"></strong>';
      cap.querySelector('.aa-featured-event').textContent = meta.event;
      cap.querySelector('.aa-featured-title').textContent = meta.title;

      fig.appendChild(frame);
      fig.appendChild(cap);
      grid.appendChild(fig);
    });
  }

  function renderServicesCatalog() {
    const rows = document.getElementById('aa-svc-rows');
    if (!rows) return;
    const T = t();
    const cats = window.AA_SERVICE_CATALOGS || [];
    const items = window.AA_PORTFOLIO || [];
    const base = window.AA_ASSET_BASE || '';
    rows.innerHTML = '';

    if (!state.svcSegment) {
      const grid = document.createElement('div');
      grid.className = 'aa-svc-covers';
      cats.forEach((seg) => {
        const meta = seg[state.lang] || seg.es;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'aa-svc-cover';
        btn.setAttribute('data-seg', seg.id);

        const frame = document.createElement('div');
        frame.className = 'aa-svc-cover-frame';
        const img = document.createElement('img');
        img.src = base + seg.cover;
        img.alt = meta.title + ' — ' + meta.sub;
        img.loading = 'eager';
        img.decoding = 'async';
        frame.appendChild(img);

        const cap = document.createElement('div');
        cap.className = 'aa-svc-cover-cap';
        cap.innerHTML = '<span class="aa-svc-cover-sub"></span><strong class="aa-svc-cover-title"></strong><span class="aa-svc-cover-cta"></span>';
        cap.querySelector('.aa-svc-cover-sub').textContent = meta.sub;
        cap.querySelector('.aa-svc-cover-title').textContent = meta.title;
        cap.querySelector('.aa-svc-cover-cta').textContent = T.svcOpenCatalog;

        btn.appendChild(frame);
        btn.appendChild(cap);
        btn.addEventListener('click', () => {
          state.svcSegment = seg.id;
          renderServicesCatalog();
          rows.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        grid.appendChild(btn);
      });
      rows.appendChild(grid);
      return;
    }

    const seg = cats.find((s) => s.id === state.svcSegment) || cats[0];
    if (!seg) return;
    const meta = seg[state.lang] || seg.es;
    const segItems = (seg.items || []).map((id) => items.find((p) => p.id === id)).filter(Boolean);
    const lbList = buildLbGallery(segItems);

    const wrap = document.createElement('div');
    wrap.className = 'aa-svc-catalog';

    const head = document.createElement('div');
    head.className = 'aa-svc-catalog-head';
    head.innerHTML =
      '<button type="button" class="aa-link-underline aa-svc-back"></button>' +
      '<div class="aa-svc-catalog-titlewrap"><span class="aa-eyebrow"></span><h2></h2></div>' +
      '<a class="aa-link-underline aa-svc-cta-link" target="_blank" rel="noopener"></a>';
    const backBtn = head.querySelector('.aa-svc-back');
    backBtn.textContent = T.svcBack;
    backBtn.addEventListener('click', () => {
      state.svcSegment = null;
      renderServicesCatalog();
    });
    head.querySelector('.aa-eyebrow').textContent = meta.sub;
    head.querySelector('h2').textContent = meta.title;
    const ctaLink = head.querySelector('.aa-svc-cta-link');
    ctaLink.textContent = T.svcCtaLink;
    ctaLink.href = waHref(T.svcWaMsg(meta.title));
    wrap.appendChild(head);

    if (segItems.length) {
      const gal = document.createElement('div');
      gal.className = 'aa-svc-catalog-grid';
      segItems.forEach((p, idx) => {
        const pm = p[state.lang] || p.es;
        const fig = document.createElement('figure');
        fig.className = 'aa-gallery-item';

        const frame = document.createElement('div');
        frame.className = 'aa-gallery-frame';
        frame.style.aspectRatio = p.ratio || '3 / 4';
        const slot = window.AACreateImageSlot('cat-' + seg.id + '-' + p.id, {
          src: p.src,
          pos: p.pos || '50% 50%',
          alt: pm.alt || pm.title,
          placeholder: pm.title,
          caption: pm.title + ' — ' + pm.event,
          gallery: lbList,
          index: idx,
          className: 'aa-gallery-photo'
        });
        frame.appendChild(slot);

        const cap = document.createElement('figcaption');
        cap.className = 'aa-gallery-cap';
        cap.innerHTML = '<strong class="aa-gallery-title"></strong><span class="aa-gallery-event"></span>';
        cap.querySelector('.aa-gallery-title').textContent = pm.title;
        cap.querySelector('.aa-gallery-event').textContent = pm.event;

        fig.appendChild(frame);
        fig.appendChild(cap);
        gal.appendChild(fig);
      });
      wrap.appendChild(gal);
    } else {
      const empty = document.createElement('div');
      empty.className = 'aa-svc-empty';
      empty.innerHTML = '<p></p><a class="aa-btn-solid-lg" target="_blank" rel="noopener"></a>';
      empty.querySelector('p').textContent = T.svcSoon;
      const waBtn = empty.querySelector('a');
      waBtn.textContent = T.svcSoonCta;
      waBtn.href = waHref(T.svcWaMsg(meta.title));
      wrap.appendChild(empty);
    }

    rows.appendChild(wrap);
  }

  function renderServicesAndSteps() {
    const grid = document.getElementById('aa-services-grid');
    if (!grid) return;
    const C = c(), T = t();
    const svcHref = urlForPage('servicios') || '#/servicios';

    grid.innerHTML = '';

    const proc = document.getElementById('aa-process-grid');
    proc.innerHTML = '';
    C.steps.forEach((st, i) => {
      const div = document.createElement('div');
      div.className = 'aa-step';
      div.setAttribute('data-reveal', '');
      div.innerHTML = '<span class="aa-step-n">0' + (i + 1) + '</span><h3></h3><p></p>';
      div.querySelector('h3').textContent = st.title;
      div.querySelector('p').textContent = st.desc;
      proc.appendChild(div);
    });

    renderServicesCatalog();
  }

  function renderGallery() {
    const filtersEl = document.getElementById('aa-filters');
    if (!filtersEl) return;
    const T = t();
    const items = window.AA_PORTFOLIO || [];
    const lbList = buildLbGallery(items);

    filtersEl.innerHTML = '';
    [{ key: 'todos' }, { key: 'letreros' }, { key: 'seating' }, { key: 'papeleria' }, { key: 'senaletica' }].forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'aa-filter-btn';
      btn.setAttribute('data-filter', f.key);
      btn.textContent = T.filters[f.key];
      btn.addEventListener('click', () => { state.filter = f.key; syncFilterUI(); });
      filtersEl.appendChild(btn);
    });

    const gal = document.getElementById('aa-gallery');
    gal.innerHTML = '';
    items.forEach((p, idx) => {
      const meta = p[state.lang] || p.es;
      const fig = document.createElement('figure');
      fig.className = 'aa-gallery-item';
      fig.setAttribute('data-cat', p.cat);

      const frame = document.createElement('div');
      frame.className = 'aa-gallery-frame';
      frame.style.aspectRatio = p.ratio || '3 / 4';

      const slot = window.AACreateImageSlot(p.id, {
        src: p.src,
        pos: p.pos || '50% 50%',
        alt: meta.alt || meta.title,
        placeholder: meta.title,
        caption: meta.title + ' — ' + meta.event,
        gallery: lbList,
        index: idx,
        className: 'aa-gallery-photo'
      });
      frame.appendChild(slot);

      const cap = document.createElement('figcaption');
      cap.className = 'aa-gallery-cap';
      cap.innerHTML = '<strong class="aa-gallery-title"></strong><span class="aa-gallery-event"></span>';
      cap.querySelector('.aa-gallery-title').textContent = meta.title;
      cap.querySelector('.aa-gallery-event').textContent = meta.event + ' · ' + meta.tag;

      fig.appendChild(frame);
      fig.appendChild(cap);
      gal.appendChild(fig);
    });
    syncFilterUI();
  }

  function renderContactSelect() {
    const sel = document.getElementById('aa-f-servicio');
    if (!sel) return;
    const T = t();
    const prevValue = sel.value;
    const prevOpts = $$('option', sel).map((o) => o.value);
    const prevIdx = prevOpts.indexOf(prevValue);
    sel.innerHTML = '';
    T.selectOpts.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt; o.textContent = opt;
      sel.appendChild(o);
    });
    const idx = prevIdx >= 0 ? prevIdx : 0;
    sel.value = T.selectOpts[idx] || T.selectOpts[0];
    state.form.servicio = sel.value;

    const fNombre = document.getElementById('aa-f-nombre');
    const fFecha = document.getElementById('aa-f-fecha');
    const fVenue = document.getElementById('aa-f-venue');
    const fMensaje = document.getElementById('aa-f-mensaje');
    if (fNombre) fNombre.placeholder = T.fNombrePh;
    if (fFecha) fFecha.placeholder = T.fFechaPh;
    if (fVenue) fVenue.placeholder = T.fVenuePh;
    if (fMensaje) fMensaje.placeholder = T.fMensajePh;
  }

  function renderStaticImageSlots() {
    const about1Wrap = document.getElementById('aa-about1-slot');
    if (!about1Wrap) return;
    about1Wrap.innerHTML = '';
    about1Wrap.appendChild(window.AACreateImageSlot('aa-about1', {
      placeholder: 'Amore Atelier · Los Cabos',
      alt: state.lang === 'en' ? 'Amore Atelier custom wedding welcome sign in Los Cabos' : 'Letrero de bienvenida a medida de Amore Atelier en Los Cabos',
      className: 'aa-about-photo'
    }));

    const about2Wrap = document.getElementById('aa-about2-slot');
    about2Wrap.innerHTML = '';
    about2Wrap.appendChild(window.AACreateImageSlot('aa-about2', {
      placeholder: 'Dariana & Aldo',
      alt: 'Dariana & Aldo — Amore Atelier',
      className: 'aa-about-photo2'
    }));
  }

  /* ---------------- reveal-on-scroll ---------------- */
  let revealObserver = null;
  function setupRevealObserver() {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          revealObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  }
  function refreshReveal() {
    const activePage = $('.aa-page[data-page="' + state.page + '"]');
    if (!activePage) return;
    $$('[data-reveal]', activePage).forEach((el, i) => {
      if (!el.classList.contains('is-visible')) {
        el.style.transitionDelay = Math.min(i * 0.05, 0.3) + 's';
        revealObserver.observe(el);
      }
    });
  }

  /* ---------------- scroll effects ---------------- */
  let lastScrollY = window.scrollY || 0;
  function onScroll() {
    const nav = document.getElementById('aa-nav');
    const links = document.getElementById('aa-navlinks');
    const y = window.scrollY || 0;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 30);
      if ((links && links.classList.contains('is-open')) || y <= 80) {
        nav.classList.remove('is-nav-hidden');
      } else if (y > lastScrollY + 6) {
        nav.classList.add('is-nav-hidden');
      } else if (y < lastScrollY - 6) {
        nav.classList.remove('is-nav-hidden');
      }
    }
    lastScrollY = y;
    const heroVideo = document.getElementById('aa-hero-video');
    if (nav) nav.classList.toggle('is-over-hero', !!heroVideo && state.page === 'inicio' && y <= 30);
    if (heroVideo && state.page === 'inicio') {
      heroVideo.style.transform = isMobileHero() ? '' : 'translateY(' + (y * 0.25) + 'px) scale(1.04)';
    }
  }

  function ensureFloatingCta() {
    const CHAT_API = window.AA_CHAT_API || 'https://webnova-chatbot-hoteles.ceda007.workers.dev/public-amore/chat';
    const STORAGE_KEY = 'aa_chat_session_v3';
    const TTL_MS = 8 * 60 * 60 * 1000;
    const MIN_TYPING_MS = 2000;
    const swanSvg = '<svg class="aa-swan-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">'
      + '<path d="M40 16c0-4-3-7-6.8-7-3.3 0-5.7 2.4-5.7 5.6 0 3.7 3.4 5.9 5.5 10.6 1.8 4 .9 8.7-2.2 12.2-2.7 3-7.5 3.6-12.5 2.4-3-.7-5.8-2.3-7.5-4.3-.4 4.9 2.3 9.7 7.1 12.5 5.4 3.2 13.7 3.7 20.6 1.7 8.4-2.5 13.9-8.5 14.5-15.4.5-5.6-2.8-10.2-8.2-11.2-2.7-.5-4.8-2.7-4.8-7.1z" fill="currentColor"/>'
      + '<path d="M27.5 14.6l-3.2 1.1 2.7 1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M31.5 24.5c2.2-1.2 4.8-1.2 6.8 0M34.9 24.5l-2.6 4.5M34.9 24.5l2.6 4.5" stroke="var(--aa-ribbon, #730121)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg>';
    const resetIconSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>';

    const officialRe = /ventas@amoreatelierdesign\.com|\+?52\s*624\s*355\s*2989|wa\.me\/526243552989/gi;
    const dateMaskRe = /\b\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}\b/g;
    const isSensitive = (txt) => {
      const cleaned = String(txt || '').replace(officialRe, '').replace(dateMaskRe, ' ');
      return /\b(?:tarjeta(?:\s+de\s+(?:cr[eé]dito|d[eé]bito|banco))?|credit\s+card|debit\s+card|cvv|cvc|clabe|contrase[nñ]a|password|clave\s+de\s+acceso|nip|pin\s+de|pasaporte|passport|curp|rfc|ssn|ine|nss|alerg(?:ia|ias|ic[oa]?)|allergy|allergies|medicaci[oó]n|medical|diagn[oó]stic[oa]?)\b|(?:\d[ -]*){13,19}/iu.test(cleaned);
    };
    const maskContactPii = (txt, lang) => {
      const tokens = [];
      const keep = (m) => { const i = tokens.length; tokens.push(m); return '__KEEP_' + i + '__'; };
      let out = String(txt || '')
        .replace(officialRe, keep)
        .replace(dateMaskRe, keep)
        .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, lang === 'en' ? '[email provided]' : '[correo proporcionado]')
        .replace(/(?:\+?\d[\d .()-]{6,}\d)/g, lang === 'en' ? '[phone provided]' : '[teléfono proporcionado]');
      tokens.forEach((v, i) => { out = out.replace('__KEEP_' + i + '__', v); });
      return out;
    };
    const sanitizeForHistory = (txt, lang) => maskContactPii(txt, lang).replace(/\*\*/g, '').slice(0, 1200);

    // Normalize inline bullet separators if model ever emits "• a • b" on a single line
    const normalizeVerticalLists = (raw) => {
      let s = String(raw || '').replace(/\r\n/g, '\n').trim();
      s = s.replace(/([^\n])\s+•\s+/g, '$1\n• ');
      return s;
    };

    // Safe Markdown & vertical bullet DOM renderer (zero innerHTML with untrusted text)
    const appendInlineFormatted = (parent, text) => {
      const tokenRe = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
      let last = 0;
      let m;
      while ((m = tokenRe.exec(text)) !== null) {
        if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
        if (m[1] !== undefined) {
          const strong = document.createElement('strong');
          strong.textContent = m[1];
          parent.appendChild(strong);
        } else if (m[2] !== undefined) {
          const em = document.createElement('em');
          em.textContent = m[2];
          parent.appendChild(em);
        }
        last = tokenRe.lastIndex;
      }
      if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
    };

    const renderFormattedText = (container, rawText) => {
      const clean = normalizeVerticalLists(rawText);
      const lines = clean.split('\n');
      let curList = null;
      let curPara = null;
      const flushPara = () => { if (curPara) { container.appendChild(curPara); curPara = null; } };
      const flushList = () => { if (curList) { container.appendChild(curList); curList = null; } };

      lines.forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed) {
          flushPara();
          flushList();
          return;
        }
        const bulletMatch = trimmed.match(/^(?:•|-|\*)\s+(.*)$/);
        if (bulletMatch) {
          flushPara();
          if (!curList) {
            curList = document.createElement('ul');
            curList.className = 'aa-fc-list';
          }
          const li = document.createElement('li');
          appendInlineFormatted(li, bulletMatch[1]);
          curList.appendChild(li);
        } else {
          flushList();
          if (!curPara) {
            curPara = document.createElement('p');
          } else {
            curPara.appendChild(document.createElement('br'));
          }
          appendInlineFormatted(curPara, trimmed);
        }
      });
      flushPara();
      flushList();
    };

    const loadSession = () => {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || Date.now() - (parsed.ts || 0) > TTL_MS) return null;
        return parsed;
      } catch { return null; }
    };
    const saveSession = (chat) => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...chat, ts: Date.now() }));
      } catch {}
    };

    const lang = window.AA_SITE_LANG === 'en' ? 'en' : 'es';
    const T = t();

    const defaultGreeting = (l) => l === 'en'
      ? "Hi! I'm Amore Atelier's virtual advisor. Tell me a bit about your wedding or event and the pieces you have in mind."
      : '¡Hola! Soy la asesora virtual de Amore Atelier. Cuéntame un poco sobre tu boda o evento y qué piezas tienes en mente.';

    let chat = loadSession() || {
      open: false,
      history: [],
      messages: [{ role: 'bot', text: defaultGreeting(lang) }]
    };

    let wrap = document.getElementById('aa-floating-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'aa-floating-wrap';
      wrap.className = 'aa-floating-wrap';
      wrap.innerHTML =
        '<div id="aa-floating-card" class="aa-floating-card" role="dialog" aria-modal="false" aria-labelledby="aa-fc-title" hidden>'
        + '<div class="aa-fc-head">'
        +   '<div class="aa-fc-avatar">' + swanSvg + '</div>'
        +   '<div class="aa-fc-meta">'
        +     '<div id="aa-fc-title" class="aa-fc-title">Amore Atelier</div>'
        +     '<div class="aa-fc-sub"></div>'
        +   '</div>'
        +   '<div class="aa-fc-actions-head">'
        +     '<button type="button" class="aa-fc-reset">' + resetIconSvg + '</button>'
        +     '<button type="button" class="aa-fc-close" aria-label="Cerrar">&times;</button>'
        +   '</div>'
        + '</div>'
        + '<div class="aa-fc-body">'
        +   '<div class="aa-fc-messages" id="aa-fc-messages" aria-live="polite"></div>'
        +   '<div class="aa-fc-composer">'
        +     '<form class="aa-fc-form" id="aa-fc-form">'
        +       '<input type="text" class="aa-fc-input" id="aa-fc-input" maxlength="500" autocomplete="off" />'
        +       '<button type="submit" class="aa-fc-send" id="aa-fc-send">'
        +         '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>'
        +       '</button>'
        +     '</form>'
        +     '<div class="aa-fc-footer">'
        +       '<span class="aa-fc-footer-lbl"></span>'
        +       '<div class="aa-fc-footer-links">'
        +         '<a class="aa-fc-discreet aa-fc-btn--wa" target="_blank" rel="noopener">WhatsApp</a>'
        +         '<a class="aa-fc-discreet aa-fc-btn--mail"></a>'
        +       '</div>'
        +     '</div>'
        +   '</div>'
        + '</div>'
        + '</div>'
        + '<button type="button" id="aa-floating-cta" class="aa-floating-cta" aria-expanded="false" aria-controls="aa-floating-card">'
        + swanSvg
        + '</button>'
        + '<div class="aa-chat-lb" id="aa-chat-lb" hidden role="dialog" aria-modal="true">'
        +   '<button type="button" class="aa-chat-lb-close" id="aa-chat-lb-close" aria-label="Cerrar">&times;</button>'
        +   '<img id="aa-chat-lb-img" alt="" />'
        +   '<div class="aa-chat-lb-cap" id="aa-chat-lb-cap"></div>'
        + '</div>';
      document.body.appendChild(wrap);

      const btn = document.getElementById('aa-floating-cta');
      const card = document.getElementById('aa-floating-card');
      const closeBtn = wrap.querySelector('.aa-fc-close');
      const resetBtn = wrap.querySelector('.aa-fc-reset');
      const form = document.getElementById('aa-fc-form');
      const input = document.getElementById('aa-fc-input');
      const sendBtn = document.getElementById('aa-fc-send');
      const msgBox = document.getElementById('aa-fc-messages');
      const lb = document.getElementById('aa-chat-lb');
      const lbImg = document.getElementById('aa-chat-lb-img');
      const lbCap = document.getElementById('aa-chat-lb-cap');
      const lbClose = document.getElementById('aa-chat-lb-close');

      const syncMobileViewport = () => {
        if (!card || card.hidden) return;
        if (window.innerWidth <= 600 && window.visualViewport) {
          const vv = window.visualViewport;
          card.style.top = Math.max(4, vv.offsetTop + 6) + 'px';
          card.style.height = Math.max(220, vv.height - 12) + 'px';
          card.style.bottom = 'auto';
          msgBox.scrollTop = msgBox.scrollHeight;
        } else {
          card.style.top = '';
          card.style.height = '';
          card.style.bottom = '';
        }
      };
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', syncMobileViewport);
        window.visualViewport.addEventListener('scroll', syncMobileViewport);
      }
      window.addEventListener('resize', syncMobileViewport);

      const openPhoto = (url, cap) => {
        lbImg.src = url;
        lbImg.alt = cap;
        lbCap.textContent = cap;
        lb.hidden = false;
      };
      lbClose.addEventListener('click', (e) => { e.stopPropagation(); lb.hidden = true; });
      lb.addEventListener('click', (e) => { if (e.target === lb) lb.hidden = true; });

      const setOpen = (open) => {
        chat.open = open;
        saveSession(chat);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        wrap.classList.toggle('has-open-chat', open);
        if (open) {
          card.hidden = false;
          syncMobileViewport();
          requestAnimationFrame(() => {
            card.classList.add('is-open');
            msgBox.scrollTop = msgBox.scrollHeight;
          });
        } else {
          card.classList.remove('is-open');
          setTimeout(() => { if (!card.classList.contains('is-open')) card.hidden = true; }, 220);
        }
      };

      const renderMessages = (typing = false) => {
        const curLang = window.AA_SITE_LANG === 'en' ? 'en' : 'es';
        msgBox.innerHTML = '';
        chat.messages.forEach((m) => {
          const item = document.createElement('div');
          item.className = 'aa-fc-msg ' + (m.role === 'user' ? 'aa-fc-msg--user' : 'aa-fc-msg--bot');
          const bub = document.createElement('div');
          bub.className = 'aa-fc-bubble';
          if (m.role === 'user') {
            bub.textContent = m.text;
          } else {
            renderFormattedText(bub, m.text);
          }
          item.appendChild(bub);

          if (Array.isArray(m.photos) && m.photos.length) {
            const pgrid = document.createElement('div');
            pgrid.className = 'aa-fc-photos';
            m.photos.slice(0, 2).forEach((ph) => {
              const pb = document.createElement('button');
              pb.type = 'button';
              pb.className = 'aa-fc-photo-btn';
              const cap = ph[curLang] || ph.es || '';
              const pimg = document.createElement('img');
              pimg.src = ph.url;
              pimg.alt = cap;
              pimg.loading = 'lazy';
              pimg.decoding = 'async';
              const pcap = document.createElement('span');
              pcap.className = 'aa-fc-photo-cap';
              pcap.textContent = cap;
              pb.appendChild(pimg);
              pb.appendChild(pcap);
              pb.addEventListener('click', (e) => { e.stopPropagation(); openPhoto(ph.url, cap); });
              pgrid.appendChild(pb);
            });
            item.appendChild(pgrid);
          }

          if (Array.isArray(m.links) && m.links.length) {
            const linksEl = document.createElement('div');
            linksEl.className = 'aa-fc-links';
            m.links.forEach((lk) => {
              const a = document.createElement('a');
              a.className = 'aa-fc-link';
              a.href = lk.url;
              if (lk.url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
              a.textContent = lk.label;
              linksEl.appendChild(a);
            });
            item.appendChild(linksEl);
          }
          msgBox.appendChild(item);
        });

        if (typing) {
          const tp = document.createElement('div');
          tp.className = 'aa-fc-msg aa-fc-msg--bot';
          tp.innerHTML = '<div class="aa-fc-bubble aa-fc-typing" aria-label="Escribiendo"><span></span><span></span><span></span></div>';
          msgBox.appendChild(tp);
        }
        msgBox.scrollTop = msgBox.scrollHeight;
      };

      const recordTurn = (uText, bText) => {
        const langNow = window.AA_SITE_LANG === 'en' ? 'en' : 'es';
        const uClean = sanitizeForHistory(uText, langNow);
        const bClean = String(bText || '').replace(/\*\*/g, '').slice(0, 1200);
        if (!isSensitive(uClean)) {
          chat.history = [...(chat.history || []).slice(-18), { role: 'user', text: uClean }, { role: 'assistant', text: bClean }].slice(-20);
        }
      };

      const handleUserText = async (rawText) => {
        const text = String(rawText || '').trim();
        if (!text || sendBtn.disabled) return;
        const curLang = window.AA_SITE_LANG === 'en' ? 'en' : 'es';
        input.value = '';
        sendBtn.disabled = true;
        chat.messages.push({ role: 'user', text });
        saveSession(chat);
        renderMessages(true);

        const started = Date.now();
        const directLinks = [
          { label: 'WhatsApp', url: waHref(curLang === 'en' ? 'Hello, Amore Atelier. I would like information for my event.' : 'Hola, Amore Atelier. Me gustaría solicitar información para mi evento.') },
          { label: curLang === 'en' ? 'Email' : 'Correo', url: 'mailto:ventas@amoreatelierdesign.com' }
        ];
        const privacyReply = () => ({
          text: curLang === 'en'
            ? 'Feel free to share your event details and preferred contact method; for your security, avoid sharing payment cards, passwords, official IDs, or medical details here. You can reach our team directly below.'
            : 'Puedes compartirnos los detalles de tu evento y medio de contacto; por seguridad, evita enviar tarjetas bancarias, contraseñas, documentos oficiales o datos médicos por aquí. Puedes contactar a nuestro equipo directamente abajo.',
          links: directLinks
        });
        const errorReply = () => ({
          text: curLang === 'en'
            ? 'I had a brief issue processing your message. Could you try again in a moment, or reach us directly by WhatsApp or email?'
            : 'Tuve un inconveniente momentáneo para procesar tu mensaje. ¿Podrías intentar de nuevo en un momento o escribirnos por WhatsApp o correo?',
          links: directLinks
        });

        let reply = null;
        let skipHistory = false;
        if (isSensitive(text)) {
          reply = privacyReply();
          skipHistory = true;
        } else {
          try {
            const cleanHist = (chat.history || [])
              .filter((m) => m && (m.role === 'assistant' || !isSensitive(m.text)))
              .slice(-20);
            const res = await fetch(CHAT_API, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ locale: curLang, message: maskContactPii(text, curLang), history: cleanHist.map((m) => m.role === 'user' ? { role: 'user', text: maskContactPii(m.text, curLang) } : m), channel: 'web' })
            });
            if (res.ok) {
              const data = await res.json();
              if (data && typeof data.text === 'string' && data.text.trim()) {
                reply = { text: data.text.trim(), ...(Array.isArray(data.photos) && data.photos.length ? { photos: data.photos.slice(0, 2) } : {}), ...(Array.isArray(data.links) && data.links.length ? { links: data.links.slice(0, 2) } : {}) };
              }
            } else if (res.status === 400) {
              reply = privacyReply();
              skipHistory = true;
            } else {
              console.error('[amore-web-chat-error]', 'HTTP_' + res.status);
            }
          } catch (err) {
            console.error('[amore-web-chat-error]', err && err.message ? err.message : 'NETWORK_ERROR');
          }
          if (!reply) {
            reply = errorReply();
            skipHistory = true;
          }
        }

        if (!skipHistory) {
          const markers = [];
          if (Array.isArray(reply.photos) && reply.photos.length) markers.push('[photos: ' + reply.photos.map((ph) => ph.url).join(', ') + ']');
          if (Array.isArray(reply.links) && reply.links.some((lk) => lk && lk.url && (lk.url.indexOf('?text=') !== -1 || lk.url.indexOf('subject=') !== -1))) markers.push('[handoff_sent]');
          const histBotText = markers.length ? markers.join(' ') + '\n' + reply.text : reply.text;
          recordTurn(text, histBotText);
        }

        const elapsed = Date.now() - started;
        if (elapsed < MIN_TYPING_MS) {
          await new Promise((r) => setTimeout(r, MIN_TYPING_MS - elapsed));
        }

        chat.messages.push({ role: 'bot', ...reply });
        if (chat.messages.length > 36) chat.messages = chat.messages.slice(-36);
        saveSession(chat);
        sendBtn.disabled = false;
        renderMessages(false);
        input.focus();
      };

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(card.hidden || !card.classList.contains('is-open'));
      });
      closeBtn.addEventListener('click', () => setOpen(false));
      resetBtn.addEventListener('click', () => {
        const curLang = window.AA_SITE_LANG === 'en' ? 'en' : 'es';
        chat = {
          open: true,
          history: [],
          messages: [{ role: 'bot', text: defaultGreeting(curLang) }]
        };
        saveSession(chat);
        renderMessages(false);
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleUserText(input.value);
      });
      input.addEventListener('focus', () => {
        setTimeout(syncMobileViewport, 120);
      });
      document.addEventListener('click', (e) => {
        if (window.innerWidth > 600 && !wrap.contains(e.target) && !card.hidden && lb.hidden) setOpen(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (!lb.hidden) lb.hidden = true;
          else if (!card.hidden) setOpen(false);
        }
      });

      renderMessages(false);
      if (chat.open) setOpen(true);
    }

    const isEn = window.AA_SITE_LANG === 'en';
    const btn = document.getElementById('aa-floating-cta');
    btn.setAttribute('aria-label', T.floatingCta);
    btn.setAttribute('title', T.floatingCta);
    wrap.querySelector('.aa-fc-close').setAttribute('aria-label', isEn ? 'Close' : 'Cerrar');
    const rst = wrap.querySelector('.aa-fc-reset');
    rst.setAttribute('aria-label', isEn ? 'Restart conversation' : 'Reiniciar conversación');
    rst.setAttribute('title', isEn ? 'Restart conversation' : 'Reiniciar conversación');
    wrap.querySelector('.aa-fc-sub').textContent = isEn ? 'Virtual advisor' : 'Asesora virtual';
    const inp = document.getElementById('aa-fc-input');
    if (inp) inp.placeholder = isEn ? 'Write your message…' : 'Escribe tu mensaje…';
    const snd = document.getElementById('aa-fc-send');
    if (snd) snd.setAttribute('aria-label', isEn ? 'Send' : 'Enviar');
    const flbl = wrap.querySelector('.aa-fc-footer-lbl');
    if (flbl) flbl.textContent = isEn ? 'Direct contact:' : 'Contacto directo:';
    const waBtn = wrap.querySelector('.aa-fc-btn--wa');
    waBtn.href = waHref(T.floatingInquiryMsg || T.waPrefill);
    const mailBtn = wrap.querySelector('.aa-fc-btn--mail');
    mailBtn.textContent = isEn ? 'Email' : 'Correo';
    mailBtn.href = 'mailto:ventas@amoreatelierdesign.com?subject=' + encodeURIComponent(T.floatingEmailSubj || 'Amore Atelier') + '&body=' + encodeURIComponent(T.floatingInquiryMsg || '');
  }

  function renderAll() {
    ensureFloatingCta();
    renderStaticImageSlots();
    renderFeaturedWork();
    renderServicesAndSteps();
    renderGallery();
    renderContactSelect();
    syncTextBindings();
    syncVisibilityFlags();
    updateFormSubmitHref();
    refreshReveal();
  }
  function syncSiteLangButtons() {
    $$('[data-site-lang]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-site-lang') === window.AA_SITE_LANG));
  }
  function goToLangSite(l) {
    if (l === window.AA_SITE_LANG) return;
    if (window.AA_ALT_LANG_URL) { location.href = window.AA_ALT_LANG_URL; return; }
    const target = l === 'en' ? 'en/' : '../';
    location.href = target + location.hash;
  }

  /* ---------------- mobile nav ---------------- */
  function closeMobileNav(returnFocus) {
    const nav = document.getElementById('aa-nav');
    const toggle = document.getElementById('aa-nav-toggle');
    const links = document.getElementById('aa-navlinks');
    if (!toggle || !links) return;
    const wasOpen = links.classList.contains('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    links.classList.remove('is-open');
    if (nav) nav.classList.remove('is-menu-open');
    if (returnFocus && wasOpen) toggle.focus();
  }
  function bindMobileNav() {
    const nav = document.getElementById('aa-nav');
    const toggle = document.getElementById('aa-nav-toggle');
    const links = document.getElementById('aa-navlinks');
    if (!toggle || !links) return;
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      links.classList.toggle('is-open', !open);
      if (nav) nav.classList.toggle('is-menu-open', !open);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && links.classList.contains('is-open')) closeMobileNav(true);
    });
    document.addEventListener('click', (e) => {
      if (links.classList.contains('is-open') && nav && !nav.contains(e.target)) closeMobileNav(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && links.classList.contains('is-open')) closeMobileNav(false);
    }, { passive: true });
  }

  /* ---------------- init ---------------- */
  function bindStaticEvents() {
    document.addEventListener('click', (e) => {
      const goBtn = e.target.closest('[data-go]');
      if (goBtn) {
        if (goBtn.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
        if (goBtn.tagName === 'A') e.preventDefault();
        goTo(goBtn.getAttribute('data-go'));
        closeMobileNav(false);
        return;
      }
      const siteLangBtn = e.target.closest('[data-site-lang]');
      if (siteLangBtn) { goToLangSite(siteLangBtn.getAttribute('data-site-lang')); return; }
      const faqBtn = e.target.closest('[data-faq-btn]');
      if (faqBtn) {
        const item = faqBtn.closest('.aa-faq-item');
        if (item) {
          const open = !item.classList.contains('is-open');
          item.classList.toggle('is-open', open);
          faqBtn.setAttribute('aria-expanded', String(open));
        }
        return;
      }
    });
    bindMobileNav();
    syncSiteLangButtons();

    const fNombre = document.getElementById('aa-f-nombre');
    const fFecha = document.getElementById('aa-f-fecha');
    const fVenue = document.getElementById('aa-f-venue');
    const fServicio = document.getElementById('aa-f-servicio');
    const fMensaje = document.getElementById('aa-f-mensaje');
    if (fNombre) fNombre.addEventListener('input', () => { state.form.nombre = fNombre.value; updateFormSubmitHref(); });
    if (fFecha) fFecha.addEventListener('input', () => { state.form.fecha = fFecha.value; updateFormSubmitHref(); });
    if (fVenue) fVenue.addEventListener('input', () => { state.form.venue = fVenue.value; updateFormSubmitHref(); });
    if (fServicio) fServicio.addEventListener('change', () => { state.form.servicio = fServicio.value; updateFormSubmitHref(); });
    if (fMensaje) fMensaje.addEventListener('input', () => { state.form.mensaje = fMensaje.value; updateFormSubmitHref(); });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', applyRoute);
    document.addEventListener('visibilitychange', syncHeroVideo);
    window.addEventListener('resize', syncHeroVideo, { passive: true });
  }

  function setupSmoothPageTransitions() {
    window.addEventListener('pageshow', () => {
      document.documentElement.classList.remove('aa-is-leaving');
    });
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const rawHref = a.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return;
      let dest;
      try { dest = new URL(a.href, window.location.href); } catch { return; }
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      document.documentElement.classList.add('aa-is-leaving');
      setTimeout(() => { window.location.href = dest.href; }, 400);
    });
  }

  function init() {
    setupRevealObserver();
    bindStaticEvents();
    setupSmoothPageTransitions();
    renderAll();
    applyRoute();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
