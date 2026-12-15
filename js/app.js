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
    const swanSvg = '<svg class="aa-swan-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">'
      + '<path d="M40 16c0-4-3-7-6.8-7-3.3 0-5.7 2.4-5.7 5.6 0 3.7 3.4 5.9 5.5 10.6 1.8 4 .9 8.7-2.2 12.2-2.7 3-7.5 3.6-12.5 2.4-3-.7-5.8-2.3-7.5-4.3-.4 4.9 2.3 9.7 7.1 12.5 5.4 3.2 13.7 3.7 20.6 1.7 8.4-2.5 13.9-8.5 14.5-15.4.5-5.6-2.8-10.2-8.2-11.2-2.7-.5-4.8-2.7-4.8-7.1z" fill="currentColor"/>'
      + '<path d="M27.5 14.6l-3.2 1.1 2.7 1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M31.5 24.5c2.2-1.2 4.8-1.2 6.8 0M34.9 24.5l-2.6 4.5M34.9 24.5l2.6 4.5" stroke="var(--aa-ribbon, #730121)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg>';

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
        +   '<button type="button" class="aa-fc-close" aria-label="Cerrar">&times;</button>'
        + '</div>'
        + '<div class="aa-fc-body">'
        +   '<div class="aa-fc-bubble"></div>'
        +   '<a class="aa-fc-btn aa-fc-btn--wa" target="_blank" rel="noopener">'
        +     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path><path d="M9.5 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4 0 .6l-.5.6c-.1.1-.1.3 0 .5.4.8 1.1 1.5 1.9 1.9.2.1.4.1.5 0l.6-.5c.2-.1.4-.1.6 0l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.6.3-1.4.4-2.2.2-1.8-.5-3.6-2.3-4.1-4.1-.2-.8-.1-1.6.2-2.2z"></path></svg>'
        +     '<span></span>'
        +   '</a>'
        +   '<a class="aa-fc-btn aa-fc-btn--mail">'
        +     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>'
        +     '<span></span>'
        +   '</a>'
        + '</div>'
        + '</div>'
        + '<button type="button" id="aa-floating-cta" class="aa-floating-cta" aria-expanded="false" aria-controls="aa-floating-card">'
        + swanSvg
        + '</button>';
      document.body.appendChild(wrap);

      const btn = document.getElementById('aa-floating-cta');
      const card = document.getElementById('aa-floating-card');
      const closeBtn = wrap.querySelector('.aa-fc-close');
      const setOpen = (open) => {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          card.hidden = false;
          requestAnimationFrame(() => card.classList.add('is-open'));
        } else {
          card.classList.remove('is-open');
          setTimeout(() => { if (!card.classList.contains('is-open')) card.hidden = true; }, 220);
        }
      };
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(card.hidden || !card.classList.contains('is-open'));
      });
      closeBtn.addEventListener('click', () => setOpen(false));
      document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target) && !card.hidden) setOpen(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !card.hidden) setOpen(false);
      });
    }
    const T = t();
    const btn = document.getElementById('aa-floating-cta');
    btn.setAttribute('aria-label', T.floatingCta);
    btn.setAttribute('title', T.floatingCta);
    wrap.querySelector('.aa-fc-close').setAttribute('aria-label', window.AA_SITE_LANG === 'en' ? 'Close' : 'Cerrar');
    wrap.querySelector('.aa-fc-sub').textContent = T.floatingSub;
    wrap.querySelector('.aa-fc-bubble').textContent = T.floatingMsg;
    const waBtn = wrap.querySelector('.aa-fc-btn--wa');
    waBtn.querySelector('span').textContent = T.floatingWa;
    waBtn.href = waHref(T.floatingInquiryMsg || T.waPrefill);
    const mailBtn = wrap.querySelector('.aa-fc-btn--mail');
    mailBtn.querySelector('span').textContent = T.floatingEmail;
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
