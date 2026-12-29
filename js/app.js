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
    const AMORE_DATA = {"business":"Amore Atelier","sources":["https://amoreatelierdesign.com/","https://amoreatelierdesign.com/servicios/","https://amoreatelierdesign.com/en/services/","https://amoreatelierdesign.com/llms.txt","https://www.instagram.com/amoreatelier.design"],"links":{"es":"/servicios/","en":"/en/services/","instagram":"https://www.instagram.com/amoreatelier.design","whatsapp":"https://wa.me/526243552989","email":"mailto:ventas@amoreatelierdesign.com"},"services":[{"id":"welcome","es":"Letreros de bienvenida","en":"Welcome signs","materialsListEs":["Acrílico (arco, medio arco o vertical)","Lino (en estructura, colgante o sobre caballete)","Espejo en arco","Madera o tablero textura piedra","Papel artesanal"],"materialsListEn":["Acrylic (arch, half-arch, or tall)","Linen (framed, hanging, or on an easel)","Arched mirror","Wood or stone-textured board","Handmade paper"],"materialsEs":"acrílico, lino, espejo, madera, tablero textura piedra y papel artesanal","materialsEn":"acrylic, linen, mirror, wood, stone-textured board, and handmade paper","recommendationEs":"Al aire libre o en playa funcionan muy bien el lino en estructura o el acrílico en medio arco; para terraza o noche, el espejo en arco o lino entre velas.","recommendationEn":"Outdoors or by the beach, framed linen or half-arch acrylic work beautifully; for evening terraces, an arched mirror or candlelit linen stands out.","complements":["seating","essentials"],"photos":[{"mat":"acrilico","url":"https://amoreatelierdesign.com/assets/portfolio/08-lisa-mike-letrero-arco.webp","es":"Letrero medio arco con agaves","en":"Half-arch welcome sign among agaves"},{"mat":"espejo","url":"https://amoreatelierdesign.com/assets/catalog/ws/ws-08-welcome-9.webp","es":"Letrero de espejo en arco para jardín","en":"Arched mirror welcome sign on lawn"},{"mat":"lino","url":"https://amoreatelierdesign.com/assets/portfolio/01-heloise-maxime-letrero-lino.webp","es":"Letrero de bienvenida en lino","en":"Linen welcome sign on wooden frame"},{"mat":"lino","url":"https://amoreatelierdesign.com/assets/catalog/ws/ws-02-welcome-1.webp","es":"Letrero en lino blanco bajo árbol con velas","en":"White linen welcome sign with candles"},{"mat":"piedra","url":"https://amoreatelierdesign.com/assets/catalog/ws/ws-03-welcome-2.webp","es":"Letrero textura piedra con drapeado marfil","en":"Stone-textured welcome sign with draping"}],"match":"bienvenida|welcome|letreros?|welcome sign|entrada"},{"id":"seating","es":"Asignación de asientos","en":"Seating charts","materialsListEs":["Acrílico (arco sencillo, doble o triple)","Espejo","Tríptico o paneles en madera","Marco con azulejos talavera personalizados","Tarjetas individuales en portatarjetas de madera"],"materialsListEn":["Acrylic (single, double, or triple arch)","Mirror","Triptych or wood panels","Framed custom talavera tiles","Individual escort cards on wooden holders"],"materialsEs":"acrílico, espejo, madera, azulejos talavera y papel fino","materialsEn":"acrylic, mirror, wood, talavera tiles, and fine paper","recommendationEs":"Para un punto focal limpio, un doble o triple arco luce increíble; para un guiño local en Los Cabos o La Paz, los azulejos talavera funcionan además como recuerdo.","recommendationEn":"For a clean focal point, a double or triple arch works wonderfully; for a local Baja touch, custom talavera tiles double as keepsakes.","complements":["place","welcome"],"photos":[{"mat":"acrilico","url":"https://amoreatelierdesign.com/assets/catalog/sc/sc-02-seating-2.webp","es":"Seating chart doble arco en acrílico y beige","en":"Double-arch acrylic and beige seating chart"},{"mat":"talavera","url":"https://amoreatelierdesign.com/assets/catalog/sc/sc-05-seating-5.webp","es":"Seating chart enmarcado con azulejos talavera","en":"Framed seating chart with talavera tiles"},{"mat":"madera","url":"https://amoreatelierdesign.com/assets/portfolio/04-heloise-maxime-place-cards.webp","es":"Tarjetas de asignación en portatarjetas de madera","en":"Escort cards on wooden holders"}],"match":"seating|asientos|asignacion|acomodo de mesa|plano de mesa|escort"},{"id":"menus","es":"Menús de mesa","en":"Dinner menus","materialsListEs":["Papel algodón o papeles seleccionados","Papel artesanal","Acabados con lazo de organza","Bordes festoneados o detalle en madera grabada"],"materialsListEn":["Cotton or fine selected papers","Handmade paper","Sheer organza ribbon accents","Scalloped edges or engraved wood tags"],"materialsEs":"papeles seleccionados, papel algodón/artesanal, lazo de organza y detalles en madera","materialsEn":"fine papers, cotton/handmade paper, organza ribbon, and engraved wood tags","recommendationEs":"Coordinar la textura del papel y la silueta con la servilleta y las tarjetas de nombres hace que cada lugar en la mesa se vea impecable.","recommendationEn":"Matching the paper texture and silhouette to your napkin and place cards makes every setting feel intentional.","complements":["place","bar"],"photos":[{"mat":"organza","url":"https://amoreatelierdesign.com/assets/portfolio/02-heloise-maxime-menu-organza.webp","es":"Menú con lazo de organza","en":"Menu with sheer organza ribbon"},{"mat":"madera","url":"https://amoreatelierdesign.com/assets/catalog/m/m-08-men-8.webp","es":"Menú festoneado con detalle de madera grabada","en":"Scalloped-edge menu with engraved wood tag"},{"mat":"papel","url":"https://amoreatelierdesign.com/assets/portfolio/07-lisa-mike-menu-floral.webp","es":"Menú floral en papel algodón","en":"Floral menu on cotton paper"}],"match":"menus?|minuta|dinner menu|papeleria de mesa"},{"id":"bar","es":"Menús de barra","en":"Bar menus","materialsListEs":["Acrílico (recto o medio arco con ilustraciones)","Lino colgante ilustrado","Marco dorado con papel fino","Piedra travertino natural"],"materialsListEn":["Acrylic (straight or half-arch with illustrations)","Illustrated hanging linen","Gold frame with fine paper","Natural travertine stone"],"materialsEs":"acrílico, lino, marco dorado y piedra travertino natural","materialsEn":"acrylic, linen, gold frame, and natural travertine stone","recommendationEs":"El lino ilustrado o la piedra travertino aportan muchísima textura; además podemos ilustrar tus cócteles insignia o mascotas.","recommendationEn":"Illustrated linen or natural travertine stone add rich texture, and we can include custom watercolor cocktails or pet portraits.","complements":["menus","essentials"],"photos":[{"mat":"travertino","url":"https://amoreatelierdesign.com/assets/catalog/mb/mb-07-bar-7.webp","es":"Letrero The Bar en piedra travertino natural","en":"Natural travertine stone bar menu"},{"mat":"acrilico","url":"https://amoreatelierdesign.com/assets/catalog/mb/mb-03-bar-3-jpeg.webp","es":"Menú de barra medio arco con cócteles ilustrados","en":"Half-arch bar menu with illustrated cocktails"},{"mat":"lino","url":"https://amoreatelierdesign.com/assets/portfolio/03-heloise-maxime-the-bar-lino.webp","es":"Letrero The Bar en lino ilustrado","en":"Illustrated linen bar sign"},{"mat":"marco","url":"https://amoreatelierdesign.com/assets/catalog/mb/mb-01-bar-1.webp","es":"Menú de barra ilustrado en marco dorado","en":"Illustrated bar menu in gold frame"}],"match":"barra|bar menu|coctel|cocktail"},{"id":"place","es":"Tarjetas de nombres y números de mesa","en":"Place cards and table numbers","materialsListEs":["Papel fino o papel algodón","Portatarjetas de madera","Azulejos talavera personalizados"],"materialsListEn":["Fine or cotton paper","Wooden card holders","Custom talavera tiles"],"materialsEs":"papel fino, portatarjetas de madera y azulejos talavera","materialsEn":"fine paper, wooden holders, and talavera tiles","recommendationEs":"Mantener la misma tipografía de tus menús en las tarjetas de nombres y números de mesa unifica toda la recepción.","recommendationEn":"Echoing your menu typography across place cards and table numbers unifies the entire reception.","complements":["menus","seating"],"photos":[{"mat":"madera","url":"https://amoreatelierdesign.com/assets/portfolio/04-heloise-maxime-place-cards.webp","es":"Tarjetas de mesa en portatarjetas de madera","en":"Place cards on wooden holders"},{"mat":"talavera","url":"https://amoreatelierdesign.com/assets/portfolio/09-ja-talavera-etiqueta.webp","es":"Etiqueta de nombre con detalle talavera","en":"Place card with talavera accent"}],"match":"place cards?|tarjetas?.*nombre|numeros?.*mesa|table numbers?"},{"id":"favors","es":"Recuerdos de boda","en":"Wedding favors","materialsListEs":["Azulejos talavera pintados con lazo","Tarjetas QR en papel fino para compartir fotos","Estaciones de libro de firmas con señalética"],"materialsListEn":["Hand-styled talavera tiles with ribbon","Fine-paper QR photo-sharing cards","Guest book signage stations"],"materialsEs":"azulejos talavera, papel fino y señalética coordinada","materialsEn":"talavera tiles, fine paper, and coordinated signage","recommendationEs":"Un azulejo talavera con el nombre de cada invitado cumple doble función: recuerdo y tarjeta de lugar.","recommendationEn":"A personalized talavera tile works seamlessly as both a favor and a guest place card.","complements":["seating","essentials"],"photos":[{"mat":"talavera","url":"https://amoreatelierdesign.com/assets/catalog/wf/wf-02-recuerdo-1.webp","es":"Azulejo talavera con lazo azul marino y ojo turco","en":"Talavera tile favor with navy ribbon"},{"mat":"papel","url":"https://amoreatelierdesign.com/assets/catalog/wf/wf-01-recuerdo-2.webp","es":"Tarjeta Capture the Love con código QR","en":"Capture the Love QR table card"}],"match":"recuerdos?|favors?|azulejo|talavera|guest book|libro de firmas|tarjeta qr"},{"id":"essentials","es":"Esenciales de boda y señalética","en":"Wedding essentials and signage","materialsListEs":["Libros de votos en papel fino o artesanal","Programas de ceremonia y abanicos impresos","Letrero de ceremonia desconectada en madera o acrílico","Señalética direccional en madera, acrílico o lino"],"materialsListEn":["Vow books in fine or handmade paper","Ceremony programs and printed fans","Unplugged ceremony signs in wood or acrylic","Directional signage in wood, acrylic, or linen"],"materialsEs":"papel fino, papel artesanal, madera, acrílico y lino","materialsEn":"fine paper, handmade paper, wood, acrylic, and linen","recommendationEs":"Un letrero de ceremonia desconectada sobre caballete de madera y los libros de votos a juego enmarcan la ceremonia con sutileza.","recommendationEn":"An unplugged ceremony sign on a wooden easel paired with matching vow books frames the ceremony gracefully.","complements":["welcome","bar"],"photos":[{"mat":"madera","url":"https://amoreatelierdesign.com/assets/portfolio/06-lisa-mike-unplugged-ceremony.webp","es":"Letrero de ceremonia desconectada en caballete","en":"Unplugged ceremony sign on wooden easel"},{"mat":"papel","url":"https://amoreatelierdesign.com/assets/portfolio/05-lisa-mike-programas-ceremonia.webp","es":"Programas de ceremonia en papel fino","en":"Ceremony programs on fine paper"}],"match":"esencial|essentials|senal|signage|programa|votos|vow|direccional|unplugged|abanico"}],"facts":["Estudio de papelería y señalética personalizada para bodas y eventos en Los Cabos, BCS (Dariana y Aldo).","Entrega e instalación directa en hoteles, villas y venues de Los Cabos (Cabo San Lucas y San José del Cabo) y La Paz.","Proceso: diseño personalizado, mockups digitales para aprobación previa, producción y montaje en el venue.","Tiempos según piezas y cantidades; pedidos urgentes sujetos a disponibilidad.","Atención a parejas, wedding planners y organizadores de eventos.","Cotizaciones 100% personalizadas (sin precios fijos publicados).","No incluye invitaciones previas, save the dates, renta de mobiliario ni envíos fuera de Los Cabos y La Paz.","Contacto directo: WhatsApp (https://wa.me/526243552989), ventas@amoreatelierdesign.com e Instagram @amoreatelier.design."]};
    const createAmoreEngine = function createAmoreEngine(a, lang = 'es') {
  const T = (es, en) => (lang === 'es' ? es : en);
  const norm = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const fields = [
    ['role', '¿Nos escribes como pareja, wedding planner u organizador de eventos?', 'Are you reaching out as a couple, wedding planner, or event organizer?'],
    ['date', '¿Qué fecha tienes contemplada para el evento?', 'What date do you have in mind for the event?'],
    ['venue', '¿En qué venue o zona será (Los Cabos o La Paz)?', 'Which venue or area will it be in (Los Cabos or La Paz)?'],
    ['guests', '¿Cuántos invitados aproximados esperan?', 'Roughly how many guests are you expecting?'],
    ['services', '¿Qué piezas te gustaría incluir en la propuesta?', 'Which pieces would you like to include in the proposal?'],
    ['style', '¿Tienes algún material, acabado o paleta de color en mente? (Puedes escribir "Omitir")', 'Do you have a material, finish, or color palette in mind? (Or type "Skip")'],
    ['contact', '¿Prefieres continuar tu propuesta por WhatsApp o por correo?', 'Would you prefer to continue your proposal via WhatsApp or email?']
  ];

  const links = {
    services: () => ({ label: T('Ver galería de servicios', 'View services gallery'), url: a.links[lang] }),
    instagram: () => ({ label: 'Instagram · @amoreatelier.design', url: a.links.instagram }),
    whatsapp: () => ({ label: 'WhatsApp', url: a.links.whatsapp }),
    email: () => ({ label: 'ventas@amoreatelierdesign.com', url: a.links.email })
  };

  const say = (text, extra = {}) => ({ text, ...extra });

  const labels = {
    role: T('Perfil', 'Role'),
    date: T('Fecha', 'Date'),
    venue: 'Venue',
    guests: T('Invitados', 'Guests'),
    services: T('Piezas', 'Pieces'),
    style: T('Estilo', 'Style'),
    contact: T('Contacto', 'Contact')
  };

  const summary = (d) =>
    fields
      .map(([k]) => [k, labels[k]])
      .filter(([k]) => d[k])
      .map(([k, l]) => `• **${l}:** ${d[k]}`)
      .join('\n');

  const MATERIAL_MAP = [
    ['lino', /\b(lino|linen|tela|fabric)\b/, 'lino', 'linen'],
    ['acrilico', /\b(acrilico|acrylic)\b/, 'acrílico', 'acrylic'],
    ['espejo', /\b(espejo|mirror)\b/, 'espejo', 'mirror'],
    ['madera', /\b(madera|wood|wooden|caballete|easel)\b/, 'madera', 'wood'],
    ['travertino', /\b(travertino|travertine|piedra|stone)\b/, 'piedra travertino', 'travertine stone'],
    ['talavera', /\b(talavera|azulejos?|tiles?|ceramica)\b/, 'azulejo talavera', 'talavera tile'],
    ['organza', /\b(organza|liston|lazo|ribbon)\b/, 'lazo de organza', 'organza ribbon'],
    ['marco', /\b(marco dorado|gold frame|enmarcado|framed)\b/, 'marco dorado', 'gold frame'],
    ['papel', /\b(papel|paper|algodon|cotton|artesanal|handmade)\b/, 'papel artesanal', 'handmade paper']
  ];

  const COLOR_MAP = [
    [/\b(blanco|blanca|white)\b/, 'blanco', 'white'],
    [/\b(marfil|ivory|crema|cream|beige)\b/, 'marfil', 'ivory'],
    [/\b(vino|borgoña|burgundy|guinda)\b/, 'vino', 'burgundy'],
    [/\b(olivo|oliva|salvia|olive|sage|verde)\b/, 'olivo', 'olive'],
    [/\b(dorado|gold)\b/, 'dorado', 'gold'],
    [/\b(negro|black)\b/, 'negro', 'black'],
    [/\b(azul|navy|marino|blue)\b/, 'azul', 'blue'],
    [/\b(rosa|blush)\b/, 'rosa empolvado', 'blush']
  ];

  const ensureCtx = (state) => {
    if (!state.context) state.context = {};
    if (!state.data) state.data = {};
    if (!state.context.suggested) state.context.suggested = {};
    return state.context;
  };

  const matchServices = (q) => {
    const bar = /barra|bar menu|coctel|cocktail/.test(q);
    const ess = /votos|vow|unplugged|desconectada|programa|direccional|abanico/.test(q);
    return a.services.filter(
      (s) => new RegExp(s.match).test(q) && (s.id !== 'menus' || !bar) && (s.id !== 'welcome' || !ess)
    );
  };

  const selectPhotos = (svc, matKey) => {
    if (!svc || !Array.isArray(svc.photos) || !svc.photos.length) return [];
    if (matKey) {
      const byMat = svc.photos.filter((p) => p.mat === matKey);
      if (byMat.length) return byMat.slice(0, 2);
    }
    return svc.photos.slice(0, 2);
  };

  const captureContext = (raw, q, ctx, data) => {
    const guestsM = q.match(/\b(\d{2,4})\s*(?:invitados|personas|guests|pax|asistentes)\b/);
    if (guestsM) {
      ctx.guests = guestsM[1];
      if (!data.guests) data.guests = guestsM[1];
    }
    const dateM = q.match(/\b((?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+de)?(?:\s+20\d{2})?|\d{1,2}[\/\-]\d{1,2}[\/\-]20\d{2})\b/i);
    if (dateM && !ctx.date) {
      ctx.date = dateM[0];
      if (!data.date) data.date = dateM[0];
    }
    if (/\b(wedding planner|planner|coordinador|we are planners|para una clienta|para unos novios)\b/.test(q)) {
      ctx.role = 'Wedding planner';
      ctx.roleType = 'planner';
      if (!data.role) data.role = 'Wedding planner';
    } else if (/\b(corporativo|corporate|gala|evento privado|organizador|organizer|aniversario|cumpleanos|birthday|dinner party)\b/.test(q)) {
      ctx.role = T('Organizador de eventos', 'Event organizer');
      ctx.roleType = 'organizer';
      if (!data.role) data.role = ctx.role;
    } else if (/\b(mi boda|nuestra boda|my wedding|our wedding|nos casamos|pareja|novia|novio)\b/.test(q)) {
      ctx.role = T('Pareja', 'Couple');
      ctx.roleType = 'couple';
      if (!data.role) data.role = ctx.role;
    }
    if (/\b(la paz|cabo san lucas|san jose del cabo|los cabos)\b/.test(q)) {
      const vm = q.match(/\b(la paz|cabo san lucas|san jose del cabo|los cabos)\b/);
      if (vm) {
        ctx.venue = vm[1].replace(/\b\w/g, (c) => c.toUpperCase());
        if (!data.venue) data.venue = ctx.venue;
      }
    }
    if (/\b(playa|beach|mar|ocean)\b/.test(q)) ctx.setting = 'beach';
    else if (/\b(jardin|garden|aire libre|outdoor)\b/.test(q)) ctx.setting = 'garden';
    else if (/\b(terraza|terrace|salon|indoor|noche|evening)\b/.test(q)) ctx.setting = 'terrace';

    // Detect explicit product or ordinal reference to lastOptions
    const matched = matchServices(q);
    if (matched.length) {
      if (ctx.product && ctx.product !== matched[0].id && /\b(tambien|ademas|otro|otra|also|another|plus)\b/.test(q)) {
        ctx.prevProduct = ctx.product;
      }
      ctx.product = matched[0].id;
      ctx.material = undefined;
    } else if (Array.isArray(ctx.lastOptions) && ctx.lastOptions.length) {
      const ordIdx = /\b(primer[oa]?|first|1)\b/.test(q) ? 0
        : /\b(segund[oa]?|second|2)\b/.test(q) ? 1
        : /\b(tercer[oa]?|third|3)\b/.test(q) ? 2
        : /\b(cuart[oa]?|fourth|4)\b/.test(q) ? 3 : -1;
      if (ordIdx >= 0 && ctx.lastOptions[ordIdx]) {
        const opt = ctx.lastOptions[ordIdx];
        if (opt.type === 'service') { ctx.product = opt.id; ctx.material = undefined; }
        if (opt.type === 'material') { ctx.material = opt.key; ctx.materialLabel = opt.label; }
      }
    }

    // Detect material selection
    for (const [key, rx, esLbl, enLbl] of MATERIAL_MAP) {
      if (rx.test(q)) {
        ctx.material = key;
        ctx.materialLabel = T(esLbl, enLbl);
        break;
      }
    }
    // Detect color preference
    for (const [rx, esCol, enCol] of COLOR_MAP) {
      if (rx.test(q)) {
        ctx.color = T(esCol, enCol);
        break;
      }
    }
  };

  const eventPhrase = (ctx) => {
    const parts = [];
    if (ctx.guests) parts.push(T(`de ${ctx.guests} invitados`, `for ${ctx.guests} guests`));
    if (ctx.venue) parts.push(T(`en ${ctx.venue}`, `in ${ctx.venue}`));
    if (ctx.date) parts.push(T(`en ${ctx.date}`, `in ${ctx.date}`));
    return parts.join(' ');
  };

  const bullets = (arr) => arr.map((x) => `• ${x}`).join('\n');

  function next(state) {
    const ctx = ensureCtx(state);
    for (const k of ['role', 'date', 'venue', 'guests', 'style']) {
      if (!state.data[k] && ctx[k]) state.data[k] = ctx[k];
    }
    if (!state.data.services && ctx.product) {
      const svc = a.services.find((s) => s.id === ctx.product);
      if (svc) {
        const matSuffix = ctx.materialLabel ? ` (${ctx.materialLabel}${ctx.color ? ', ' + ctx.color : ''})` : '';
        state.data.services = svc[lang] + matSuffix;
      }
    }
    if (!state.data.style && (ctx.materialLabel || ctx.color)) {
      state.data.style = [ctx.materialLabel, ctx.color].filter(Boolean).join(', ');
    }
    const f = fields.find(([k]) => !state.data[k]);
    if (!f) {
      state.await = 'confirm';
      return say(
        T(
          'Aquí tienes el resumen de tu solicitud para revisarlo antes de enviarlo:',
          'Here is your quote summary to review before sending:'
        ) + '\n\n' + summary(state.data) + '\n\n' + T('¿Confirmamos este resumen o deseas ajustar algún dato?', 'Shall we confirm this summary, or would you like to adjust any detail?'),
        { confirm: true }
      );
    }
    state.await = f[0];
    return say(T(f[1], f[2]));
  }

  function facts(text, state = {}, preCaptured = false) {
    const ctx = ensureCtx(state);
    const prevProduct = preCaptured ? state._prevProduct : ctx.product;
    const prevMaterial = preCaptured ? state._prevMaterial : ctx.material;
    const q = norm(text);
    if (!preCaptured) captureContext(text, q, ctx, state.data);

    // 1. Hard commercial restriction: unconfirmed services (no AI needed)
    if (/invitacion|invitations?|save the date|renta de|rentals?|shipping|envio fuera|otros estados|cdmx|cancun|tulum|vallarta/.test(q)) {
      return say(
        T(
          'Ese servicio no forma parte de nuestro catálogo habitual, ya que nos especializamos en piezas del día del evento con entrega y montaje en Los Cabos y La Paz. Si gustas, nuestro equipo puede revisar tu caso por WhatsApp o correo.',
          'That isn’t part of our standard catalog since we specialize in day-of event pieces delivered and installed in Los Cabos and La Paz, though our team can gladly review your case via WhatsApp or email.'
        )
      );
    }

    const matched = matchServices(q);
    const activeSvc = matched[0] || (ctx.product ? a.services.find((s) => s.id === ctx.product) : null);
    const ep = eventPhrase(ctx);
    const productChanged = Boolean(ctx.product && ctx.product !== prevProduct);
    const materialChanged = Boolean(ctx.material && ctx.material !== prevMaterial);
    const colorAsked = /\b(blanco|blanca|white|marfil|ivory|crema|vino|burgundy|olivo|dorado|gold|negro|azul|rosa|color|tono)\b/.test(q);
    const ordinalUsed = /\b(primer[oa]?|segund[oa]?|tercer[oa]?|cuart[oa]?|first|second|third|fourth)\b/.test(q);

    // 2. Explicit photo / example requests -> pertinent product + material photos
    if (/instagram|portafolio|portfolio|ejemplos|examples|inspiracion|inspiration|fotos|photos|ver piezas|show me/.test(q)) {
      const photos = selectPhotos(activeSvc, ctx.material);
      const wantsIg = /instagram/.test(q);
      const extra = photos.length
        ? { photos, ...(wantsIg ? { links: [links.instagram()] } : {}) }
        : { links: ctx.shownLinks ? [links.instagram()] : [links.services(), links.instagram()] };
      if (!photos.length) ctx.shownLinks = true;
      return say(
        activeSvc
          ? T(
              `Aquí tienes referencias reales de **${activeSvc.es.toLowerCase()}**${ctx.materialLabel ? ' en **' + ctx.materialLabel + '**' : ''}${ep ? ' para tu evento ' + ep : ''}.`,
              `Here are real examples of **${activeSvc.en.toLowerCase()}**${ctx.materialLabel ? ' in **' + ctx.materialLabel + '**' : ''}${ep ? ' for your event ' + ep : ''}.`
            )
          : T(
              'Puedes explorar piezas reales de nuestras bodas y eventos en la galería de servicios o en Instagram.',
              'You can explore real pieces from our weddings and events in the services gallery or on Instagram.'
            ),
        extra
      );
    }

    // 3. Follow-up selecting/changing material, color, or ordinal on active product ("En lino me gustaría", "Mejor en acrílico", "¿Y en blanco?", "El segundo")
    if (activeSvc && !productChanged && !matched.length && (materialChanged || colorAsked || ordinalUsed)) {
      const matAllowed = !ctx.material || norm(activeSvc.materialsEs + ' ' + activeSvc.materialsEn).includes(norm(ctx.material));
      const photos = matAllowed ? selectPhotos(activeSvc, ctx.material) : [];
      if (!matAllowed) {
        const list = bullets(T(activeSvc.materialsListEs, activeSvc.materialsListEn));
        return say(
          T(
            `Para **${activeSvc.es.toLowerCase()}** los materiales que trabajamos en catálogo son:\n\n${list}\n\n¿Te gustaría alguno de estos acabados?`,
            `For **${activeSvc.en.toLowerCase()}**, the materials we craft in our catalog are:\n\n${list}\n\nWould one of these finishes work for you?`
          ),
          { needsAi: true }
        );
      }
      const descParts = [
        ctx.materialLabel ? T(`en **${ctx.materialLabel}**`, `in **${ctx.materialLabel}**`) : '',
        ctx.color ? T(`en tono **${ctx.color}**`, `in **${ctx.color}**`) : ''
      ].filter(Boolean).join(' ');
      return say(
        T(
          `Excelente elección: **${activeSvc.es.toLowerCase()}** ${descParts} luce muy elegante${ep ? ' para tu evento ' + ep : ''}. Podemos personalizar la tipografía, el formato y los detalles a tu gusto.\n\n¿Ya tienes fecha o venue definidos, o te gustaría sumar alguna otra pieza?`,
          `Lovely choice—**${activeSvc.en.toLowerCase()}** ${descParts} looks refined${ep ? ' for your event ' + ep : ''}. We can tailor the typography, format, and details to your aesthetic.\n\nDo you already have a date or venue in mind, or would you like to add another piece?`
        ),
        { needsAi: true, ...(photos.length ? { photos } : {}) }
      );
    }

    // 4. Material list or recommendation anchored to active product
    if (/material|acabado|finish|recomienda|recommend|sugier|suggest|playa|beach|jardin|garden|terraza|terrace|minimal|elegant|romantic|boho|estilo|style|paleta|palette/.test(q)) {
      if (activeSvc) {
        const isRec = /recomienda|recommend|sugier|suggest|playa|beach|jardin|garden|terraza|terrace|estilo|style/.test(q);
        if (!isRec) {
          const mList = T(activeSvc.materialsListEs, activeSvc.materialsListEn);
          ctx.lastOptions = mList.map((label) => {
            const found = MATERIAL_MAP.find(([, rx]) => rx.test(norm(label)));
            return { type: 'material', key: found ? found[0] : 'papel', label };
          });
          return say(
            T(
              `Para **${activeSvc.es.toLowerCase()}** trabajamos estos materiales y formatos:\n\n${bullets(mList)}\n\n¿Alguno va más con la idea de tu evento?`,
              `For **${activeSvc.en.toLowerCase()}**, we work with these materials and formats:\n\n${bullets(mList)}\n\nDoes one of these fit your event aesthetic?`
            ),
            { needsAi: true }
          );
        }
        const core = T(activeSvc.recommendationEs, activeSvc.recommendationEn);
        const prefix = ep ? T(`Para un evento ${ep}, `, `For an event ${ep}, `) : '';
        const body = prefix ? prefix + core.charAt(0).toLowerCase() + core.slice(1) : core;
        let compHint = '';
        const compId = activeSvc.complements && activeSvc.complements[0];
        if (compId && !ctx.suggested[activeSvc.id]) {
          const compSvc = a.services.find((s) => s.id === compId);
          if (compSvc) {
            ctx.suggested[activeSvc.id] = true;
            compHint = ' ' + T(
              `Si buscas continuidad visual, suele integrarse muy bien con **${compSvc.es.toLowerCase()}**.`,
              `For visual continuity, it pairs nicely with **${compSvc.en.toLowerCase()}**.`
            );
          }
        }
        return say(body + compHint, { needsAi: true });
      }
      return say(
        T(
          'Trabajamos materiales como:\n\n• Acrílico y espejo\n• Madera y piedra travertino natural\n• Lino y lazos de organza\n• Papel algodón, papel artesanal y azulejos talavera\n\n¿Para qué pieza te gustaría ver opciones?',
          'We work with materials such as:\n\n• Acrylic and mirror\n• Wood and natural travertine stone\n• Linen and sheer organza ribbons\n• Cotton paper, handmade paper, and talavera tiles\n\nWhich piece are you exploring options for?'
        ),
        { needsAi: true }
      );
    }

    // 5. Delivery, setup & coverage
    if (/instal|entreg|montaje|delivery|setup|cobertura|coverage|la paz|cabo san lucas|san jose|donde estan|ubicacion|location/.test(q) && !matched.length) {
      const roleNote =
        ctx.roleType === 'planner'
          ? T(
              ' Nos coordinamos directo con tu cronograma de montaje para dejar todo listo a tiempo.',
              ' We coordinate directly with your setup schedule so everything is installed on time.'
            )
          : '';
      return say(
        T(
          `Nuestro estudio está en Los Cabos y realizamos entrega e instalación directa en hoteles, villas y venues de **Los Cabos** y **La Paz**${ep ? ' (ideal para tu evento ' + ep + ')' : ''}.`,
          `Our studio is based in Los Cabos, and we handle delivery and on-site installation across **Los Cabos** and **La Paz**${ep ? ' (great fit for your event ' + ep + ')' : ''}.`
        ) + roleNote,
        { needsAi: true }
      );
    }

    // 6. Lead times & rush orders
    if (/tiempo|anticip|urgente|rush|lead time|how long|deadline|plazo/.test(q)) {
      return say(
        T(
          `Los tiempos dependen de las piezas, cantidades y acabados${ep ? ' de tu evento ' + ep : ''}; conviene escribirnos con anticipación, y también evaluamos pedidos urgentes según disponibilidad.`,
          `Timelines depend on the pieces, quantities, and finishes${ep ? ' for your event ' + ep : ''}; reaching out early is ideal, and rush orders are reviewed subject to availability.`
        )
      );
    }

    // 7. Planners, organizers & mockup process
    if (/planner|organizador|organizer|corporativo|corporate|mockup|proceso|process|aprobacion|approval|como trabajan|how do you work/.test(q) && !matched.length) {
      if (ctx.roleType === 'planner') {
        return say(
          T(
            'Con wedding planners trabajamos de forma ágil: alineamos paleta y piezas, enviamos **mockups digitales** para aprobación con tus novios y nos encargamos de la producción y el montaje en el venue.',
            'With wedding planners we keep the workflow agile: we align on palette and pieces, share **digital mockups** for client approval, and handle production and on-site venue setup.'
          )
        );
      }
      if (ctx.roleType === 'organizer') {
        return say(
          T(
            'Diseñamos señalética, menús y papelería personalizada para galas, cenas privadas y eventos corporativos, con **mockups digitales** previos y montaje en Los Cabos o La Paz.',
            'We design custom signage, menus, and stationery for galas, private dinners, and corporate events, including **digital mockups** for approval and setup in Los Cabos or La Paz.'
          )
        );
      }
      return say(
        T(
          'Conversamos sobre la estética de tu evento, preparamos **mockups digitales** para tu aprobación antes de producir y dejamos todo instalado en el venue.',
          'We align on your event aesthetic, share **digital mockups** for approval before production, and handle setup directly at the venue.'
        )
      );
    }

    // 8. Specific product inquiry (explicit or ordinal) -> vertical bullet list of options + pertinent photos
    if (matched.length || (productChanged && activeSvc)) {
      const s = matched[0] || activeSvc;
      const mList = T(s.materialsListEs, s.materialsListEn);
      ctx.lastOptions = mList.map((label) => {
        const found = MATERIAL_MAP.find(([, rx]) => rx.test(norm(label)));
        return { type: 'material', key: found ? found[0] : 'papel', label };
      });
      const photos = ctx.material ? selectPhotos(s, ctx.material) : [];
      const addNote = ctx.prevProduct && ctx.prevProduct !== s.id
        ? T('¡Claro, podemos coordinarlo con la pieza anterior! ', 'Of course, we can coordinate it with your previous piece! ')
        : '';
      return say(
        addNote +
          T(
            `Para **${s.es.toLowerCase()}**${ctx.materialLabel ? ' en **' + ctx.materialLabel + '**' : ''} podemos trabajar estas opciones:\n\n${bullets(mList)}\n\n¿Qué acabado o estilo tienes en mente${ep ? ' para tu evento ' + ep : ''}?`,
            `For **${s.en.toLowerCase()}**${ctx.materialLabel ? ' in **' + ctx.materialLabel + '**' : ''}, we offer these options:\n\n${bullets(mList)}\n\nWhich finish or style do you have in mind${ep ? ' for your event ' + ep : ''}?`
          ),
        { needsAi: Boolean(ctx.material || ctx.prevProduct), ...(photos.length ? { photos } : {}) }
      );
    }

    // 9. General services inquiry -> vertical bullet list (one per line, NO buttons)
    if (/servici|services|catalog|catalogo|products|piezas|que hacen|what do|stationery|papeleria|opciones|options/.test(q)) {
      ctx.lastOptions = a.services.map((s) => ({ type: 'service', id: s.id, label: s[lang] }));
      const svcBullets = bullets(a.services.map((s) => s[lang]));
      return say(
        T(
          `Diseñamos piezas personalizadas para bodas y eventos:\n\n${svcBullets}\n\n¿Buscas alguna pieza en particular?`,
          `We design custom pieces for weddings and events:\n\n${svcBullets}\n\nAre you looking for a particular piece?`
        )
      );
    }

    // 10. Human contact
    if (/whatsapp|contact|correo|email|telefono|phone|hablar con|humano|asesor/.test(q)) {
      return say(
        T(
          'Nuestro equipo te atiende personalmente por WhatsApp o en ventas@amoreatelierdesign.com.',
          'Our team will gladly assist you personally on WhatsApp or at ventas@amoreatelierdesign.com.'
        ),
        { links: [links.whatsapp(), links.email()] }
      );
    }

    // 11. Brief, warm greeting
    if (/^(hola|hi|hello|buenas|hey|buenos dias|buenas tardes)[!. ]*$/.test(q)) {
      return say(
        T(
          '¡Hola! Qué gusto saludarte. ¿Qué pieza o idea tienes en mente para tu evento?',
          'Hi! Lovely to meet you. What piece or idea do you have in mind for your event?'
        )
      );
    }

    // 12. Shared event context without explicit product
    if (ep || ctx.roleType) {
      return say(
        T(
          `Tomé nota de tu evento${ep ? ' ' + ep : ''}. ¿Qué piezas te gustaría explorar primero?`,
          `I’ve noted your event${ep ? ' ' + ep : ''}. Which pieces would you like to explore first?`
        ),
        { needsAi: true }
      );
    }

    return null;
  }

  function handle(text, state) {
    const ctx = ensureCtx(state);
    state._prevProduct = ctx.product;
    state._prevMaterial = ctx.material;
    const q = norm(text);
    captureContext(text, q, ctx, state.data);

    if (/^(reiniciar|nuevo chat|new chat|reset)$/.test(q)) {
      state.data = {};
      state.await = null;
      state.context = {};
      return say(T('Conversación reiniciada. ¿En qué pieza te gustaría que trabajemos?', 'Conversation restarted. Which piece would you like to explore?'));
    }

    if (/^(cancelar solicitud|cancel request|cancelar)$/.test(q)) {
      state.data = {};
      state.await = null;
      return say(T('Dejé el borrador en pausa. Si quieres revisar materiales o ideas de diseño, cuéntame.', 'I paused the quote draft. Let me know if you’d like to explore materials or design ideas.'));
    }

    if (state.await === 'confirm') {
      if (/^(si|yes|confirmar|confirm|correcto)$/.test(q)) {
        state.await = null;
        return say(
          T(
            'Tu resumen quedó listo. Puedes enviarlo directo a nuestro equipo por WhatsApp o correo para preparar tu propuesta.',
            'Your summary is ready. You can send it straight to our team on WhatsApp or email so we can prepare your proposal.'
          ),
          { copy: summary(state.data), links: [links.whatsapp(), links.email()] }
        );
      }
      if (/^(no|editar|edit|cambiar)$/.test(q)) {
        state.await = 'edit';
        return say(
          T(
            '¿Qué dato te gustaría ajustar?\n\n• Perfil\n• Fecha\n• Venue\n• Invitados\n• Piezas\n• Estilo\n• Contacto',
            'Which detail would you like to adjust?\n\n• Role\n• Date\n• Venue\n• Guests\n• Pieces\n• Style\n• Contact'
          )
        );
      }
      return say(T('¿Confirmamos este resumen o prefieres ajustar algún dato?', 'Should we confirm this summary or adjust any detail?'), { confirm: true });
    }

    if (state.await === 'edit') {
      const m = {
        fecha: 'date', date: 'date', venue: 'venue', invitados: 'guests', guests: 'guests',
        piezas: 'services', pieces: 'services', estilo: 'style', style: 'style',
        contacto: 'contact', contact: 'contact', perfil: 'role', role: 'role', soy: 'role', 'i am': 'role'
      };
      if (!m[q]) return say(T('Indícame qué dato deseas cambiar: fecha, venue, invitados, piezas, estilo o contacto.', 'Let me know which detail to change: date, venue, guests, pieces, style, or contact.'));
      delete state.data[m[q]];
      delete ctx[m[q]];
      return next(state);
    }

    if (state.await && /^(servicios|services|ver ejemplos|view examples|materiales|materials)$/.test(q)) {
      const f = facts(text, state, true);
      if (f) return { ...f, text: f.text + '\n\n' + next(state).text };
    }

    if (state.await) {
      if (state.await === 'guests' && !/\d|aproxim|no se|aun|todavia|not sure|unknown|pendiente|por definir|skip|omitir/.test(q)) {
        return say(T('¿Tienes un número aproximado de invitados o aún está por definir?', 'Do you have a rough guest count, or is it still to be decided?'));
      }
      if (text.length > 180) return say(T('¿Podrías resumir ese dato brevemente para anotarlo?', 'Could you keep that detail brief so I can note it?'));
      const val = /^(omitir|skip|no se|not sure|aun no se|no tengo|pending)$/.test(q) ? T('Por definir', 'To be decided') : text;
      state.data[state.await] = val;
      ctx[state.await] = val;
      return next(state);
    }

    if (/\b(cotiz\w*|quote\w*|presupuest\w*|precio\w*|pricing|cost\w*|how much|cuanto cuesta|cuanto cobran|cuanto sale|tarifas?)\b/.test(q)) {
      state.data = {};
      const n = next(state);
      const prodNote = ctx.product
        ? (() => {
            const sv = a.services.find((s) => s.id === ctx.product);
            return sv ? (lang === 'en' ? ` for **${sv.en.toLowerCase()}**` : ` de **${sv.es.toLowerCase()}**`) : '';
          })()
        : '';
      return say(
        T(
          `Cada propuesta${prodNote} se cotiza a medida según formato, material y cantidad. `,
          `Every proposal${prodNote} is custom-quoted based on format, material, and quantity. `
        ) + n.text
      );
    }

    return (
      facts(text, state, true) ||
      say(
        T(
          'Puedo ayudarte con ideas de materiales, medidas, recomendaciones por estilo o preparar tu cotización. ¿Qué pieza tienes en mente?',
          'I can help with material ideas, recommendations for your venue, or preparing a custom quote. Which piece do you have in mind?'
        ),
        { unknown: true, needsAi: true }
      )
    );
  }

  return { handle, facts, summary };
};
    const swanSvg = '<svg class="aa-swan-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">'
      + '<path d="M40 16c0-4-3-7-6.8-7-3.3 0-5.7 2.4-5.7 5.6 0 3.7 3.4 5.9 5.5 10.6 1.8 4 .9 8.7-2.2 12.2-2.7 3-7.5 3.6-12.5 2.4-3-.7-5.8-2.3-7.5-4.3-.4 4.9 2.3 9.7 7.1 12.5 5.4 3.2 13.7 3.7 20.6 1.7 8.4-2.5 13.9-8.5 14.5-15.4.5-5.6-2.8-10.2-8.2-11.2-2.7-.5-4.8-2.7-4.8-7.1z" fill="currentColor"/>'
      + '<path d="M27.5 14.6l-3.2 1.1 2.7 1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M31.5 24.5c2.2-1.2 4.8-1.2 6.8 0M34.9 24.5l-2.6 4.5M34.9 24.5l2.6 4.5" stroke="var(--aa-ribbon, #730121)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '</svg>';
    const resetIconSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>';

    const piiRe = /\b(?:me llamo|mi nombre es|my name is|mi correo es|my email is|mi tel[eé]fono|mi celular|my phone|pasaporte|passport|tarjeta de cr[eé]dito|credit card)\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d .()-]{7,}\d)/iu;
    const sanitizeForHistory = (txt) => String(txt || '')
      .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, '[email]')
      .replace(/\+?\d[\d .()-]{7,}\d/g, '[tel]')
      .replace(/\*\*/g, '')
      .slice(0, 900);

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
      engineState: { data: {}, await: null, context: {} },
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
        const uClean = sanitizeForHistory(uText);
        const bClean = sanitizeForHistory(bText);
        if (!piiRe.test(uClean) && !piiRe.test(bClean)) {
          chat.history = [...(chat.history || []).slice(-4), { role: 'user', text: uClean }, { role: 'assistant', text: bClean }];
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
        if (!chat.engineState) chat.engineState = { data: {}, await: null, context: {} };
        const det = createAmoreEngine(AMORE_DATA, curLang).handle(text, chat.engineState);
        let reply = det;

        const shouldCallAi = Boolean(CHAT_API) && (window.location.origin === 'https://amoreatelierdesign.com' || Boolean(window.AA_CHAT_API))
          && !chat.engineState.await
          && !det.confirm
          && !det.copy
          && (det.unknown || det.needsAi)
          && !piiRe.test(text);

        if (shouldCallAi) {
          try {
            const safeCtx = {};
            const c0 = chat.engineState.context || {};
            for (const k of ['product', 'material', 'color', 'setting', 'roleType', 'guests', 'venue', 'date']) {
              const outKey = k === 'roleType' ? 'role' : k;
              if (c0[k] && !piiRe.test(String(c0[k]))) safeCtx[outKey] = String(c0[k]).slice(0, 50);
            }
            const cleanHist = (chat.history || []).filter((m) => !piiRe.test(m.text)).slice(-6);
            const res = await fetch(CHAT_API, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ locale: curLang, message: text, history: cleanHist, context: safeCtx })
            });
            if (res.ok) {
              const data = await res.json();
              if (data && typeof data.text === 'string' && data.text.trim()) {
                reply = {
                  text: data.text.trim(),
                  ...(det.photos ? { photos: det.photos } : {}),
                  ...(det.links ? { links: det.links } : {})
                };
              }
            }
          } catch {}
        }

        if (reply.copy) {
          const plainCopy = String(reply.copy).replace(/\*\*/g, '');
          const waSum = waHref((curLang === 'en' ? 'Hello, Amore Atelier. 🤍\n\n' : 'Hola, Amore Atelier. 🤍\n\n') + plainCopy);
          const mailSum = 'mailto:ventas@amoreatelierdesign.com?subject=' + encodeURIComponent(curLang === 'en' ? 'Quote — Amore Atelier' : 'Cotización — Amore Atelier') + '&body=' + encodeURIComponent(plainCopy);
          reply = {
            ...reply,
            links: [
              { label: curLang === 'en' ? 'Send on WhatsApp' : 'Enviar por WhatsApp', url: waSum },
              { label: curLang === 'en' ? 'Send by email' : 'Enviar por correo', url: mailSum }
            ]
          };
        }

        recordTurn(text, reply.text);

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
          engineState: { data: {}, await: null, context: {} },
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
