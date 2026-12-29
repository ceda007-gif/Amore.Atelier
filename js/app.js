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
    const STORAGE_KEY = 'aa_chat_session_v2';
    const TTL_MS = 8 * 60 * 60 * 1000;
    const AMORE_DATA = {"business":"Amore Atelier","sources":["https://amoreatelierdesign.com/","https://amoreatelierdesign.com/servicios/","https://amoreatelierdesign.com/en/services/","https://amoreatelierdesign.com/llms.txt","https://www.instagram.com/amoreatelier.design"],"links":{"es":"/servicios/","en":"/en/services/","instagram":"https://www.instagram.com/amoreatelier.design","whatsapp":"https://wa.me/526243552989","email":"mailto:ventas@amoreatelierdesign.com"},"services":[{"id":"welcome","es":"Letreros de bienvenida","en":"Welcome signs","detailEs":"Para los letreros de bienvenida solemos trabajar formatos en arco, medio arco o verticales en acrílico, espejo o lino.","detailEn":"For welcome signs we commonly craft arch, half-arch, or tall formats in acrylic, mirror, or linen.","materialsEs":"acrílico, espejo, madera, lino, tablero textura piedra y papel artesanal","materialsEn":"acrylic, mirror, wood, linen, stone-textured board, and handmade paper","recommendationEs":"Al aire libre o en playa funcionan muy bien el lino en estructura o el acrílico en medio arco; para recepciones de noche o terraza, el espejo en arco o lino entre velas crea una entrada protagonista.","recommendationEn":"Outdoors or by the beach, framed linen or half-arch acrylic hold up beautifully; for evening terraces, an arched mirror or candlelit linen creates a striking entrance.","complements":["seating","essentials"],"photos":[{"url":"https://amoreatelierdesign.com/assets/portfolio/08-lisa-mike-letrero-arco.webp","es":"Letrero medio arco con agaves","en":"Half-arch welcome sign among agaves"},{"url":"https://amoreatelierdesign.com/assets/catalog/ws/ws-08-welcome-9.webp","es":"Letrero de espejo en arco para jardín","en":"Arched mirror welcome sign on lawn"}],"match":"bienvenida|welcome|letrero|welcome sign"},{"id":"seating","es":"Asignación de asientos","en":"Seating charts","detailEs":"Diseñamos seating charts por mesa o alfabéticos en acrílico, espejo, arcos o azulejos talavera personalizados.","detailEn":"We design seating charts by table or alphabetically in acrylic, mirror, arched panels, or custom talavera tiles.","materialsEs":"acrílico, espejo, madera, azulejos talavera y papel fino","materialsEn":"acrylic, mirror, wood, talavera tiles, and fine paper","recommendationEs":"Si buscas un punto focal limpio, un doble o triple arco funciona muy bien; para un guiño local en Los Cabos o La Paz, los azulejos talavera pintados resultan memorables.","recommendationEn":"For a clean focal point, a double or triple arch works wonderfully; for a local Baja touch, custom talavera tile displays double as keepsakes.","complements":["place","welcome"],"photos":[{"url":"https://amoreatelierdesign.com/assets/catalog/sc/sc-02-seating-2.webp","es":"Seating chart doble arco en acrílico y beige","en":"Double-arch acrylic and beige seating chart"},{"url":"https://amoreatelierdesign.com/assets/catalog/sc/sc-05-seating-5.webp","es":"Seating chart enmarcado con azulejos talavera","en":"Framed seating chart with talavera tiles"}],"match":"seating|asientos|asignacion|acomodo de mesa|plano de mesa|escort"},{"id":"menus","es":"Menús de mesa","en":"Dinner menus","detailEs":"Los menús de mesa se imprimen en papeles seleccionados con acabados como lazos de organza, bordes festoneados o detalles en madera.","detailEn":"Dinner menus are printed on fine papers with details like sheer organza ribbons, scalloped edges, or engraved wood tags.","materialsEs":"papeles seleccionados, papel algodón/artesanal, lazo de organza y detalles en madera","materialsEn":"fine papers, cotton/handmade paper, organza ribbon, and engraved wood tags","recommendationEs":"Elegir el papel y la silueta en sintonía con la servilleta y la vajilla hace que cada lugar se sienta cuidado.","recommendationEn":"Matching the paper texture and silhouette to your napkin and dinnerware makes every place setting feel intentional.","complements":["place","bar"],"photos":[{"url":"https://amoreatelierdesign.com/assets/portfolio/02-heloise-maxime-menu-organza.webp","es":"Menú con lazo de organza","en":"Menu with sheer organza ribbon"},{"url":"https://amoreatelierdesign.com/assets/catalog/m/m-08-men-8.webp","es":"Menú festoneado con detalle de madera grabada","en":"Scalloped-edge menu with engraved wood tag"}],"match":"menus?|minuta|dinner menu|papeleria de mesa"},{"id":"bar","es":"Menús de barra","en":"Bar menus","detailEs":"Para la barra diseñamos menús con ilustraciones de tus cócteles o mascotas en acrílico, lino, marco dorado o piedra travertino.","detailEn":"For the bar we design custom cocktail or pet-illustrated menus in acrylic, linen, gold frames, or natural travertine stone.","materialsEs":"acrílico, lino, marco dorado y piedra travertino natural","materialsEn":"acrylic, linen, gold frame, and natural travertine stone","recommendationEs":"La piedra travertino o el medio arco con ilustraciones en acuarela lucen especialmente bien en terrazas y cócteles al atardecer.","recommendationEn":"Natural travertine stone or half-arch menus with watercolor cocktail art stand out beautifully at sunset cocktail hours.","complements":["menus","essentials"],"photos":[{"url":"https://amoreatelierdesign.com/assets/catalog/mb/mb-07-bar-7.webp","es":"Letrero The Bar en piedra travertino natural","en":"Natural travertine stone bar menu"},{"url":"https://amoreatelierdesign.com/assets/catalog/mb/mb-03-bar-3-jpeg.webp","es":"Menú de barra medio arco con cócteles ilustrados","en":"Half-arch bar menu with illustrated cocktails"}],"match":"barra|bar menu|coctel|cocktail"},{"id":"place","es":"Tarjetas de nombres y números de mesa","en":"Place cards and table numbers","detailEs":"Las tarjetas de nombres y números de mesa las coordinamos en papel fino, portatarjetas de madera o azulejos talavera.","detailEn":"We coordinate place cards and table numbers on fine paper, wooden holders, or custom talavera tiles.","materialsEs":"papel fino, portatarjetas de madera y azulejos talavera","materialsEn":"fine paper, wooden holders, and talavera tiles","recommendationEs":"Mantener la misma tipografía de tus menús en las tarjetas de nombres unifica la mesa sin recargarla.","recommendationEn":"Echoing your menu typography on the place cards ties the tablescape together effortlessly.","complements":["menus","seating"],"photos":[{"url":"https://amoreatelierdesign.com/assets/portfolio/04-heloise-maxime-place-cards.webp","es":"Tarjetas de mesa en portatarjetas de madera","en":"Place cards on wooden holders"}],"match":"place cards?|tarjetas?.*nombre|numeros?.*mesa|table numbers?"},{"id":"favors","es":"Recuerdos de boda","en":"Wedding favors","detailEs":"Como recuerdos preparamos azulejos talavera personalizados, tarjetas QR para compartir fotos y estaciones de libro de firmas.","detailEn":"For favors and keepsakes we craft custom talavera tiles, QR photo-sharing table cards, and guest book stations.","materialsEs":"azulejos talavera, papel fino y señalética coordinada","materialsEn":"talavera tiles, fine paper, and coordinated signage","recommendationEs":"Un azulejo talavera con el nombre de cada invitado funciona a la vez como recuerdo y marcador de asiento.","recommendationEn":"A custom talavera tile with each guest’s name works seamlessly as both a favor and a place marker.","complements":["seating","essentials"],"photos":[{"url":"https://amoreatelierdesign.com/assets/catalog/wf/wf-02-recuerdo-1.webp","es":"Azulejo talavera con lazo azul marino y ojo turco","en":"Talavera tile favor with navy ribbon"}],"match":"recuerdos?|favors?|azulejo|talavera|guest book|libro de firmas|tarjeta qr"},{"id":"essentials","es":"Esenciales de boda y señalética","en":"Wedding essentials and signage","detailEs":"En esenciales del día creamos libros de votos, programas de ceremonia, letreros de ceremonia desconectada y señalética direccional.","detailEn":"For day-of essentials we create vow books, ceremony programs, unplugged ceremony signs, and directional signage.","materialsEs":"papel fino, papel artesanal, madera, acrílico y lino","materialsEn":"fine paper, handmade paper, wood, acrylic, and linen","recommendationEs":"Un letrero de ceremonia desconectada sobre caballete de madera y los libros de votos a juego enmarcan la ceremonia con discreción.","recommendationEn":"An unplugged ceremony sign on a wooden easel paired with matching vow books frames the ceremony gracefully.","complements":["welcome","bar"],"photos":[{"url":"https://amoreatelierdesign.com/assets/portfolio/06-lisa-mike-unplugged-ceremony.webp","es":"Letrero de ceremonia desconectada en caballete","en":"Unplugged ceremony sign on wooden easel"}],"match":"esencial|essentials|senal|signage|programa|votos|vow|direccional|unplugged"}],"facts":["Estudio de papelería y señalética personalizada para bodas y eventos, ubicado en Los Cabos, BCS (fundado por Dariana y Aldo).","Cobertura con entrega e instalación directa en hoteles, villas y venues de Los Cabos (Cabo San Lucas y San José del Cabo) y La Paz.","Proceso: conversación inicial, diseño a medida, mockups digitales para aprobación previa, producción y montaje coordinado en el venue.","Los tiempos de diseño y producción dependen de las piezas, cantidades y características del proyecto; los pedidos urgentes se evalúan según disponibilidad.","Colabora directamente con parejas, wedding planners y organizadores de eventos.","Todas las cotizaciones son personalizadas según piezas, materiales y cantidades; no existen precios fijos ni plazos universales garantizados.","No están confirmados en catálogo invitaciones previas, save the dates, renta de piezas ni envíos fuera de Los Cabos y La Paz.","Canales oficiales: WhatsApp (https://wa.me/526243552989), correo ventas@amoreatelierdesign.com e Instagram @amoreatelier.design."]};
    const createAmoreEngine = function createAmoreEngine(a, lang = 'es') {
  const T = (es, en) => (lang === 'es' ? es : en);
  const norm = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const fields = [
    ['role', '¿Eres parte de la pareja, wedding planner u organizador de eventos?', 'Are you part of the couple, a wedding planner, or an event organizer?'],
    ['date', '¿Qué fecha tienes en mente para el evento?', 'What date do you have in mind for the event?'],
    ['venue', '¿En qué venue o zona será (Los Cabos o La Paz)?', 'Which venue or area will it be in (Los Cabos or La Paz)?'],
    ['guests', '¿Cuántos invitados aproximados contemplan?', 'Roughly how many guests are you expecting?'],
    ['services', '¿Qué piezas te gustaría incluir?', 'Which pieces would you like to include?'],
    ['style', '¿Tienes algún estilo, material o paleta en mente? (Puedes escribir "Omitir")', 'Do you have a style, material, or color palette in mind? (Or type "Skip")'],
    ['contact', '¿Cómo prefieres que te contacte el equipo: WhatsApp o correo?', 'How would you prefer our team to reach out: WhatsApp or email?']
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
      .map(([k, l]) => l + ': ' + d[k])
      .join('\n');

  const ensureCtx = (state) => {
    if (!state.context) state.context = {};
    if (!state.data) state.data = {};
    if (!state.context.suggested) state.context.suggested = {};
    return state.context;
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
  };

  const eventPhrase = (ctx) => {
    const parts = [];
    if (ctx.guests) parts.push(T(`de ${ctx.guests} invitados`, `for ${ctx.guests} guests`));
    if (ctx.venue) parts.push(T(`en ${ctx.venue}`, `in ${ctx.venue}`));
    if (ctx.date) parts.push(T(`en ${ctx.date}`, `in ${ctx.date}`));
    return parts.join(' ');
  };

  const matchServices = (q) => {
    const bar = /barra|bar menu|coctel|cocktail/.test(q);
    const ess = /votos|vow|unplugged|desconectada|programa|direccional/.test(q);
    return a.services.filter(
      (s) => new RegExp(s.match).test(q) && (s.id !== 'menus' || !bar) && (s.id !== 'welcome' || !ess)
    );
  };

  function next(state) {
    const ctx = ensureCtx(state);
    for (const k of ['role', 'date', 'venue', 'guests', 'style']) {
      if (!state.data[k] && ctx[k]) state.data[k] = ctx[k];
    }
    const f = fields.find(([k]) => !state.data[k]);
    if (!f) {
      state.await = 'confirm';
      return say(
        T(
          'Aquí tienes el resumen de tu solicitud para revisarlo antes de enviarlo:',
          'Here is your quote summary to review before sending:'
        ) + '\n\n' + summary(state.data),
        { confirm: true }
      );
    }
    state.await = f[0];
    const choices =
      f[0] === 'role'
        ? [T('Soy parte de la pareja', 'Couple'), 'Wedding planner', T('Organizador de eventos', 'Event organizer')]
        : f[0] === 'services'
          ? a.services.map((s) => s[lang])
          : f[0] === 'contact'
            ? ['WhatsApp', T('Correo', 'Email')]
            : undefined;
    return say(T(f[1], f[2]), choices ? { choices } : {});
  }

  function facts(text, state = {}) {
    const ctx = ensureCtx(state);
    const q = norm(text);
    captureContext(text, q, ctx, state.data);

    // Out-of-scope / unconfirmed services
    if (/invitacion|invitations?|save the date|renta de|rentals?|shipping|envio fuera|otros estados|cdmx|cancun|tulum|vallarta/.test(q)) {
      return say(
        T(
          'Ese servicio no forma parte de nuestro catálogo habitual, ya que nos enfocamos en piezas del día del evento en Los Cabos y La Paz; si gustas, nuestro equipo puede revisar tu caso por WhatsApp o correo.',
          'That isn’t part of our standard catalog since we focus on day-of pieces in Los Cabos and La Paz, though our team would be happy to review your request via WhatsApp or email.'
        )
      );
    }

    const matched = matchServices(q);
    if (matched.length) ctx.product = matched[0].id;
    const activeSvc = matched[0] || (ctx.product ? a.services.find((s) => s.id === ctx.product) : null);
    const ep = eventPhrase(ctx);

    // Photos / portfolio / examples
    if (/instagram|portafolio|portfolio|ejemplos|examples|inspiracion|inspiration|fotos|photos|ver piezas|show me/.test(q)) {
      const photos = activeSvc && activeSvc.photos ? activeSvc.photos.slice(0, 2) : [];
      const wantsIg = /instagram/.test(q);
      const extra = photos.length
        ? { photos, ...(wantsIg ? { links: [links.instagram()] } : {}) }
        : { links: ctx.shownLinks ? [links.instagram()] : [links.services(), links.instagram()] };
      if (!photos.length) ctx.shownLinks = true;
      return say(
        activeSvc
          ? T(
              `Aquí tienes referencias reales de ${activeSvc.es.toLowerCase()} que hemos diseñado${ep ? ' —podemos adaptarlas al estilo de tu evento ' + ep : ''}.`,
              `Here are real examples of ${activeSvc.en.toLowerCase()} we’ve designed${ep ? '—we can tailor them for your event ' + ep : ''}.`
            )
          : T(
              'Puedes ver piezas reales de nuestros eventos en la galería de servicios y en nuestro Instagram.',
              'You can explore real pieces from our events in the services gallery and on Instagram.'
            ),
        extra
      );
    }

    // Materials or style recommendation strictly anchored to active product
    if (/material|acabado|finish|recomienda|recommend|sugier|suggest|playa|beach|jardin|garden|terraza|terrace|minimal|elegant|romantic|boho|estilo|style|paleta|palette/.test(q)) {
      if (activeSvc) {
        const isRec = /recomienda|recommend|sugier|suggest|playa|beach|jardin|garden|terraza|terrace|estilo|style/.test(q);
        const core = isRec
          ? T(activeSvc.recommendationEs, activeSvc.recommendationEn)
          : T(
              `Para ${activeSvc.es.toLowerCase()} trabajamos ${activeSvc.materialsEs}.`,
              `For ${activeSvc.en.toLowerCase()}, we work with ${activeSvc.materialsEn}.`
            );
        const prefix = ep
          ? T(`Para un evento ${ep}, `, `For an event ${ep}, `)
          : '';
        const body = prefix ? prefix + core.charAt(0).toLowerCase() + core.slice(1) : core;

        let compHint = '';
        const compId = activeSvc.complements && activeSvc.complements[0];
        if (isRec && compId && !ctx.suggested[activeSvc.id]) {
          const compSvc = a.services.find((s) => s.id === compId);
          if (compSvc) {
            ctx.suggested[activeSvc.id] = true;
            compHint =
              ' ' +
              T(
                `Si buscas continuidad visual, suele integrarse muy bien con ${compSvc.es.toLowerCase()}.`,
                `For visual continuity, it pairs nicely with ${compSvc.en.toLowerCase()}.`
              );
          }
        }
        return say(body + compHint);
      }
      return say(
        T(
          'Trabajamos acrílico, espejo, madera, lino, piedra natural y papel artesanal. ¿Para qué pieza te gustaría explorar opciones?',
          'We work with acrylic, mirror, wood, linen, natural stone, and handmade paper. Which piece would you like to explore options for?'
        )
      );
    }

    // Delivery, setup & coverage
    if (/instal|entreg|montaje|delivery|setup|cobertura|coverage|la paz|cabo san lucas|san jose|donde estan|ubicacion|location/.test(q)) {
      const roleNote =
        ctx.roleType === 'planner'
          ? T(
              ' Nos coordinamos directo con tu cronograma de montaje para dejar todo instalado antes de la llegada de los invitados.',
              ' We coordinate directly with your setup timeline so everything is installed before guests arrive.'
            )
          : '';
      return say(
        T(
          `Nuestro estudio está en Los Cabos y cubrimos entrega e instalación en hoteles, villas y venues de Los Cabos y La Paz${ep ? ' (ideal para tu evento ' + ep + ')' : ''}.`,
          `Our studio is based in Los Cabos, and we handle delivery and on-site installation across Los Cabos and La Paz${ep ? ' (great fit for your event ' + ep + ')' : ''}.`
        ) + roleNote
      );
    }

    // Lead times & rush orders
    if (/tiempo|anticip|urgente|rush|lead time|how long|deadline|plazo|cuando/.test(q)) {
      return say(
        T(
          `Los tiempos dependen de las piezas, cantidades y acabados${ep ? ' de tu evento ' + ep : ''}; siempre conviene contactarnos con anticipación y evaluamos pedidos urgentes según disponibilidad.`,
          `Timelines depend on the pieces, quantities, and finishes${ep ? ' for your event ' + ep : ''}; reaching out in advance is ideal, and rush requests are reviewed subject to availability.`
        )
      );
    }

    // Wedding planners, event organizers & mockup process
    if (/planner|organizador|organizer|corporativo|corporate|mockup|proceso|process|aprobacion|approval|como trabajan|how do you work/.test(q)) {
      if (ctx.roleType === 'planner') {
        return say(
          T(
            'Con wedding planners trabajamos de forma ágil: alineamos paleta y piezas, preparamos mockups digitales para aprobación con tus novios y coordinamos producción y montaje en el venue.',
            'With wedding planners we keep the workflow agile: we align on palette and pieces, share digital mockups for client approval, and handle production and on-site venue setup.'
          )
        );
      }
      if (ctx.roleType === 'organizer') {
        return say(
          T(
            'También diseñamos señalética, menús y papelería para galas, cenas privadas y eventos corporativos, con mockups previos para aprobación y montaje en Los Cabos o La Paz.',
            'We also design custom signage, menus, and stationery for galas, private dinners, and corporate events, including digital mockups for approval and on-site setup in Los Cabos or La Paz.'
          )
        );
      }
      return say(
        T(
          'Nuestro proceso es cercano: conversamos sobre la estética de tu evento, te enviamos mockups digitales para aprobación antes de producir y dejamos todo montado en el venue.',
          'Our process is personal and seamless: we align on your event aesthetic, share digital mockups for approval before production, and handle setup at the venue.'
        )
      );
    }

    // Specific product match — natural sentence without mechanical "Product:" prefix
    if (matched.length) {
      const s = matched[0];
      const base = T(s.detailEs, s.detailEn);
      const tail = ep
        ? T(` Para tu evento ${ep}, podemos adaptar la escala y el acabado al espacio.`, ` For your event ${ep}, we can tailor the scale and finish to the setting.`)
        : '';
      return say(base + tail);
    }

    // General services inquiry — no numeric service-count cliché, no repeated link
    if (/servici|services|catalog|catalogo|products|piezas|que hacen|what do|stationery|papeleria|opciones|options/.test(q)) {
      const names = a.services.map((s) => s[lang]).join(' · ');
      const extra = ctx.shownLinks ? {} : { links: [links.services()] };
      ctx.shownLinks = true;
      return say(
        T(
          'Diseñamos señalética y papelería personalizada para bodas y eventos: ',
          'We design custom signage and day-of stationery for weddings and events: '
        ) +
          names +
          T('. ¿Qué pieza te llama más la atención?', '. Which piece are you drawn to most?'),
        extra
      );
    }

    // Human contact alternatives
    if (/whatsapp|contact|correo|email|telefono|phone|hablar con|humano|asesor/.test(q)) {
      return say(
        T(
          'Con gusto te atiende nuestro equipo personalmente por WhatsApp o por correo en ventas@amoreatelierdesign.com.',
          'Our team will be happy to assist you personally on WhatsApp or by email at ventas@amoreatelierdesign.com.'
        ),
        { links: [links.whatsapp(), links.email()] }
      );
    }

    // Warm greeting (personalize if user already shared role/event context in the greeting!)
    if (/^(hola|hi|hello|buenas|hey|buenos dias|buenas tardes)[!. ]*$/.test(q)) {
      return say(
        T(
          '¡Hola! Qué gusto saludarte. ¿Qué piezas o estilo estás imaginando para tu evento?',
          'Hi! Lovely to connect with you. What pieces or aesthetic are you imagining for your event?'
        )
      );
    }

    // If user shared event context (date/guests/venue/role) without a specific product yet, acknowledge actively!
    if (ep || ctx.roleType) {
      const roleGreeting =
        ctx.roleType === 'planner'
          ? T('¡Qué gusto colaborar contigo! ', 'Great to partner with you! ')
          : ctx.roleType === 'organizer'
            ? T('Con gusto te apoyamos con tu evento. ', 'We’d be glad to support your event. ')
            : '';
      return say(
        roleGreeting +
          T(
            `Tomé nota de tu evento${ep ? ' ' + ep : ''}. ¿Qué piezas te gustaría explorar primero: letrero de bienvenida, seating chart o papelería de mesa?`,
            `I’ve noted your event${ep ? ' ' + ep : ''}. Which pieces would you like to explore first—a welcome sign, seating chart, or table stationery?`
          )
      );
    }

    return null;
  }

  function handle(text, state) {
    const ctx = ensureCtx(state);
    const q = norm(text);
    captureContext(text, q, ctx, state.data);

    if (/^(reiniciar|nuevo chat|new chat|reset)$/.test(q)) {
      state.data = {};
      state.await = null;
      state.context = {};
      return say(T('Listo, empezamos de cero. ¿Qué piezas estás buscando para tu evento?', 'All set, let’s start fresh. What pieces are you looking for?'));
    }

    if (/^(cancelar solicitud|cancel request|cancelar)$/.test(q)) {
      state.data = {};
      state.await = null;
      return say(T('Sin problema, dejé el borrador en pausa. Si quieres ver materiales o ideas de diseño, aquí sigo.', 'No problem, I paused the quote draft. If you’d like to explore materials or design ideas, I’m right here.'));
    }

    if (state.await === 'confirm') {
      if (/^(si|yes|confirmar|confirm|correcto)$/.test(q)) {
        state.await = null;
        return say(
          T(
            'Tu resumen quedó listo. Puedes copiarlo o enviarlo directo a nuestro equipo por WhatsApp o correo para preparar tu propuesta.',
            'Your summary is ready. You can copy it or send it straight to our team on WhatsApp or email so we can prepare your proposal.'
          ),
          { copy: summary(state.data), links: [links.whatsapp(), links.email()] }
        );
      }
      if (/^(no|editar|edit|cambiar)$/.test(q)) {
        state.await = 'edit';
        return say(T('¿Qué dato te gustaría ajustar?', 'Which detail would you like to adjust?'), {
          choices: fields.map(([k]) => labels[k])
        });
      }
      return say(T('¿Confirmamos este resumen o prefieres cambiar algún dato?', 'Should we confirm this summary or adjust any detail?'), { confirm: true });
    }

    if (state.await === 'edit') {
      const m = {
        fecha: 'date',
        date: 'date',
        venue: 'venue',
        invitados: 'guests',
        guests: 'guests',
        piezas: 'services',
        pieces: 'services',
        estilo: 'style',
        style: 'style',
        contacto: 'contact',
        contact: 'contact',
        perfil: 'role',
        role: 'role',
        soy: 'role',
        'i am': 'role'
      };
      if (!m[q]) return say(T('¿Cuál de los datos quieres cambiar (fecha, venue, invitados, piezas, estilo o contacto)?', 'Which detail should we update (date, venue, guests, pieces, style, or contact)?'));
      delete state.data[m[q]];
      delete ctx[m[q]];
      return next(state);
    }

    if (state.await && /^(servicios|services|ver ejemplos|view examples|materiales|materials)$/.test(q)) {
      const f = facts(text, state);
      if (f) return { ...f, text: f.text + '\n\n' + next(state).text };
    }

    if (state.await) {
      if (state.await === 'guests' && !/\d|aproxim|no se|aun|todavia|not sure|unknown|pendiente|por definir|skip|omitir/.test(q)) {
        return say(T('¿Tienes un número aproximado de invitados o aún está por definir?', 'Do you have a rough guest count, or is it still to be decided?'));
      }
      if (text.length > 180) return say(T('¿Podrías resumir ese dato un poco para anotarlo claro?', 'Could you keep that detail a little shorter so I can note it clearly?'));
      const val = /^(omitir|skip|no se|not sure|aun no se|no tengo|pending)$/.test(q) ? T('Por definir', 'To be decided') : text;
      state.data[state.await] = val;
      ctx[state.await] = val;
      return next(state);
    }

    if (/\b(cotiz\w*|quote\w*|presupuest\w*|precio\w*|pricing|cost\w*|how much|cuanto cuesta|cuanto cobran|tarifas?)\b/.test(q)) {
      state.data = {};
      const n = next(state);
      return say(
        T('Cada proyecto se cotiza a medida según piezas, materiales y cantidades. ', 'Every project is custom-quoted based on pieces, materials, and quantities. ') + n.text,
        n.choices ? { choices: n.choices } : {}
      );
    }

    return (
      facts(text, state) ||
      say(
        T(
          'Puedo orientarte sobre letreros de bienvenida, seating charts, menús, recuerdos, materiales o armar una cotización para tu evento. ¿Por dónde te gustaría empezar?',
          'I can help with welcome signs, seating charts, menus, favors, materials, or putting together a quote for your event. Where would you like to start?'
        ),
        { unknown: true }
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

    const isSensitive = (s) => /\b(?:nombre|name|llamo|soy|i am|direcci[oó]n|address|venue|hotel|boda (?:el|de)|wedding (?:on|at)|contacto|contact|whatsapp|email|correo|tel[eé]fono|phone)\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d .()-]{7,}\d)/iu.test(s);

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
      ? 'Hi! Lovely to meet you. Tell me a bit about the wedding or event you’re planning and what pieces you have in mind.'
      : '¡Hola! Qué gusto saludarte. Cuéntame un poco sobre tu boda o evento y qué piezas estás imaginando.';

    const defaultChips = (l) => l === 'en'
      ? ['Welcome signs', 'Seating charts', 'Request a quote']
      : ['Letreros de bienvenida', 'Seating charts', 'Cotizar'];

    let chat = loadSession() || {
      open: false,
      engineState: { data: {}, await: null, context: {} },
      history: [],
      messages: [{ role: 'bot', text: defaultGreeting(lang), chips: defaultChips(lang) }]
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
        +     '<button type="button" class="aa-fc-reset"></button>'
        +     '<button type="button" class="aa-fc-close" aria-label="Cerrar">&times;</button>'
        +   '</div>'
        + '</div>'
        + '<div class="aa-fc-body">'
        +   '<div class="aa-fc-messages" id="aa-fc-messages" aria-live="polite"></div>'
        +   '<form class="aa-fc-form" id="aa-fc-form">'
        +     '<input type="text" class="aa-fc-input" id="aa-fc-input" maxlength="500" autocomplete="off" />'
        +     '<button type="submit" class="aa-fc-send" id="aa-fc-send">'
        +       '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>'
        +     '</button>'
        +   '</form>'
        +   '<div class="aa-fc-human">'
        +     '<a class="aa-fc-btn aa-fc-btn--wa" target="_blank" rel="noopener">'
        +       '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>'
        +       '<span></span>'
        +     '</a>'
        +     '<a class="aa-fc-btn aa-fc-btn--mail">'
        +       '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>'
        +       '<span></span>'
        +     '</a>'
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
        if (open) {
          card.hidden = false;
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
          bub.textContent = m.text;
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

          if (Array.isArray(m.chips) && m.chips.length) {
            const chipsEl = document.createElement('div');
            chipsEl.className = 'aa-fc-chips';
            m.chips.forEach((ch) => {
              const cb = document.createElement('button');
              cb.type = 'button';
              cb.className = 'aa-fc-chip';
              cb.textContent = ch;
              cb.addEventListener('click', (e) => { e.stopPropagation(); handleUserText(ch); });
              chipsEl.appendChild(cb);
            });
            item.appendChild(chipsEl);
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

        if (det.unknown && !chat.engineState.await && CHAT_API && !isSensitive(text) && !chat.history.some((m) => isSensitive(m.text))) {
          try {
            const safeCtx = {};
            const c0 = chat.engineState.context || {};
            if (c0.product) safeCtx.product = String(c0.product).slice(0, 40);
            if (c0.setting) safeCtx.setting = String(c0.setting).slice(0, 40);
            if (c0.roleType) safeCtx.role = String(c0.roleType).slice(0, 40);
            if (c0.guests) safeCtx.guests = String(c0.guests).slice(0, 40);
            const res = await fetch(CHAT_API, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ locale: curLang, message: text, history: chat.history.slice(-6), context: safeCtx })
            });
            if (res.ok) {
              const data = await res.json();
              if (data && typeof data.text === 'string' && data.text.trim()) {
                reply = { text: data.text.trim() };
                chat.history = [...chat.history.slice(-4), { role: 'user', text }, { role: 'assistant', text: reply.text }];
              }
            }
          } catch {}
        }

        if (reply.copy) {
          const waSum = waHref((curLang === 'en' ? 'Hello, Amore Atelier. 🤍\n\n' : 'Hola, Amore Atelier. 🤍\n\n') + reply.copy);
          const mailSum = 'mailto:ventas@amoreatelierdesign.com?subject=' + encodeURIComponent(curLang === 'en' ? 'Quote — Amore Atelier' : 'Cotización — Amore Atelier') + '&body=' + encodeURIComponent(reply.copy);
          reply = {
            ...reply,
            links: [
              { label: curLang === 'en' ? 'Send on WhatsApp' : 'Enviar por WhatsApp', url: waSum },
              { label: curLang === 'en' ? 'Send an email' : 'Enviar por correo', url: mailSum }
            ]
          };
        }

        const elapsed = Date.now() - started;
        if (elapsed < 520) await new Promise((r) => setTimeout(r, 520 - elapsed));

        chat.messages.push({ role: 'bot', ...reply });
        if (chat.messages.length > 30) chat.messages = chat.messages.slice(-30);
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
          messages: [{ role: 'bot', text: defaultGreeting(curLang), chips: defaultChips(curLang) }]
        };
        saveSession(chat);
        renderMessages(false);
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleUserText(input.value);
      });
      document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target) && !card.hidden && lb.hidden) setOpen(false);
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

    const btn = document.getElementById('aa-floating-cta');
    btn.setAttribute('aria-label', T.floatingCta);
    btn.setAttribute('title', T.floatingCta);
    wrap.querySelector('.aa-fc-close').setAttribute('aria-label', window.AA_SITE_LANG === 'en' ? 'Close' : 'Cerrar');
    wrap.querySelector('.aa-fc-reset').textContent = window.AA_SITE_LANG === 'en' ? 'New' : 'Nuevo';
    wrap.querySelector('.aa-fc-sub').textContent = T.floatingSub;
    const inp = document.getElementById('aa-fc-input');
    if (inp) inp.placeholder = window.AA_SITE_LANG === 'en' ? 'Write your question…' : 'Escribe tu consulta…';
    const snd = document.getElementById('aa-fc-send');
    if (snd) snd.setAttribute('aria-label', window.AA_SITE_LANG === 'en' ? 'Send' : 'Enviar');
    const waBtn = wrap.querySelector('.aa-fc-btn--wa');
    waBtn.querySelector('span').textContent = 'WhatsApp';
    waBtn.href = waHref(T.floatingInquiryMsg || T.waPrefill);
    const mailBtn = wrap.querySelector('.aa-fc-btn--mail');
    mailBtn.querySelector('span').textContent = window.AA_SITE_LANG === 'en' ? 'Email' : 'Correo';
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
