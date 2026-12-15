/* Amore Atelier — static content: UI strings (i18n) and editable defaults. */
window.AA_WA_BASE = 'https://wa.me/526243552989';

window.AA_I18N = {
  es: {
    navInicio: 'Inicio', navNosotros: 'Nosotros', navServicios: 'Servicios', navPortafolio: 'Portafolio', navContacto: 'Contacto',
    cotizar: 'Cotizar', heroCta1: 'Solicitar cotización', heroCta2: 'Ver portafolio', verTodo: 'Ver todo →',
    ctaWhatsapp: 'Escríbenos por WhatsApp', floatingCta: 'Hablemos sobre tu gran día', floatingSub: 'Te respondemos pronto', floatingMsg: 'Hola, hablemos de tu gran día. Escríbenos tu fecha más el venue por WhatsApp. ♥', floatingWa: 'Chat por WhatsApp', floatingEmail: 'Enviar por correo', floatingEmailSubj: 'Cotización — Amore Atelier', floatingInquiryMsg: 'Hola, Amore Atelier. 🤍\n\nMe gustaría solicitar información para mi evento.\n\nFecha:\nVenue / Hotel:\nTipo de evento:\n\n¡Muchas gracias! Quedo pendiente.', ebNosotros: 'Nosotros', ebServicios: 'Servicios', ebPortafolio: 'Portafolio', ebContacto: 'Contacto',
    waLabel: 'WhatsApp', fNombre: 'Nombre', fNombrePh: 'Tu nombre', fFecha: 'Fecha de la boda', fFechaPh: 'Ej. 14 de febrero, 2027',
    fVenue: 'Venue o zona del evento (opcional)', fVenuePh: 'Ej. Hotel, jardín o ciudad',
    fServicio: 'Servicio de interés', fMensaje: 'Mensaje', fMensajePh: 'Cuéntanos tu idea…', fEnviar: 'Enviar por WhatsApp',
    svcCtaLink: 'Solicitar propuesta →',
    svcBack: '← Volver a servicios',
    svcOpenCatalog: 'Ver catálogo →',
    svcSoon: 'Próximamente agregaremos fotografías reales de este segmento. Escríbenos por WhatsApp para recibir muestras y cotizar.',
    svcSoonCta: 'Solicitar catálogo por WhatsApp',
    svcWaMsg: (title) => `Hola Amore Atelier 👋 Me gustaría solicitar una propuesta para ${title}.`,
    lEstudio: 'Estudio', lCobertura: 'Cobertura', footNav: 'Navegación', footContacto: 'Contacto', footEditar: 'Editar sitio',
    copyright: '© 2026 Amore Atelier · Hecho con amor en Los Cabos',
    heroPh: 'Foto principal — un letrero de bienvenida', galPh: 'Foto de portafolio ',
    selectOpts: ['Letreros de bienvenida', 'Seating chart', 'Papelería de mesa', 'Señalética del evento', 'Todo lo anterior'],
    filters: { todos: 'Todos', letreros: 'Letreros', seating: 'Seating', papeleria: 'Papelería', senaletica: 'Señalética' },
    gtags: ['Bienvenida', 'Seating', 'Menú', 'Bienvenida', 'Señalética', 'Place cards', 'Seating', 'Bienvenida', 'Minuta'],
    tags: [['Acrílico', 'Espejo', 'Tipografía caligráfica', 'Gran formato'], ['Por mesa', 'Alfabético', 'Impreso', 'Montaje'], ['Menús', 'Minutas', 'Place cards', 'Números'], ['Direccionales', 'Programa', 'Bar', 'Detalles']],
    seoBrand: 'Amore Atelier',
    seoDesc: 'Piezas hechas a mano para tu boda en Los Cabos: letreros de bienvenida, seating charts y menús a medida, con entrega e instalación en tu venue.',
    seoDescs: {
      inicio: 'Piezas hechas a mano para tu boda en Los Cabos: letreros de bienvenida, seating charts y menús a medida, con entrega e instalación en tu venue.',
      nosotros: 'Conoce a Dariana y Aldo, fundadores de Amore Atelier en Los Cabos. Diseñamos papelería de boda y señalética a medida con atención personalizada.',
      servicios: 'Letreros de bienvenida en acrílico y espejo, seating charts, menús, minutas y señalética de boda en Los Cabos con entrega e instalación en tu venue.',
      portafolio: 'Explora letreros de bienvenida, seating charts, menús y señalética real diseñada a mano por Amore Atelier para bodas en Los Cabos.',
      contacto: 'Solicita tu cotización por WhatsApp para letreros de bienvenida, seating charts y papelería de boda en Los Cabos y La Paz.'
    },
    seoTitles: {
      inicio: 'Papelería y Señalética de Bodas Los Cabos',
      nosotros: 'Nosotros · Papelería de Bodas Los Cabos',
      servicios: 'Letreros, Seating Charts y Menús Los Cabos',
      portafolio: 'Portafolio de Bodas en Los Cabos',
      contacto: 'Cotiza tu Papelería de Boda · Los Cabos',
      admin: 'Panel de edición'
    },
    waPrefill: 'Hola Amore Atelier 👋 Me gustaría cotizar la papelería de mi boda.',
    formMsg: (f) => `Hola Amore Atelier 👋\n\nSoy ${f.nombre || '[nombre]'}.\nFecha de la boda: ${f.fecha || '[por definir]'}${f.venue ? '\nVenue / zona: ' + f.venue : ''}\nServicio: ${f.servicio}\n\n${f.mensaje || 'Me gustaría cotizar mi papelería.'}`
  },
  en: {
    navInicio: 'Home', navNosotros: 'About', navServicios: 'Services', navPortafolio: 'Portfolio', navContacto: 'Contact',
    cotizar: 'Get a quote', heroCta1: 'Request a quote', heroCta2: 'View portfolio', verTodo: 'View all →',
    ctaWhatsapp: 'Message us on WhatsApp', floatingCta: "Let's talk about your big day", floatingSub: 'We reply shortly', floatingMsg: "Hi, let's talk about your big day. Send us your date and venue on WhatsApp. ♥", floatingWa: 'Chat on WhatsApp', floatingEmail: 'Send an email', floatingEmailSubj: 'Inquiry — Amore Atelier', floatingInquiryMsg: 'Hello, Amore Atelier. 🤍\n\nI would like to request information for my event.\n\nDate:\nVenue / Hotel:\nEvent type:\n\nThank you very much! Looking forward to hearing from you.', ebNosotros: 'About us', ebServicios: 'Services', ebPortafolio: 'Portfolio', ebContacto: 'Contact',
    waLabel: 'WhatsApp', fNombre: 'Name', fNombrePh: 'Your name', fFecha: 'Wedding date', fFechaPh: 'e.g. February 14, 2027',
    fVenue: 'Event venue or area (optional)', fVenuePh: 'e.g. Hotel, venue or city',
    fServicio: 'Service of interest', fMensaje: 'Message', fMensajePh: 'Tell us your idea…', fEnviar: 'Send via WhatsApp',
    svcCtaLink: 'Request a proposal →',
    svcBack: '← Back to services',
    svcOpenCatalog: 'View catalog →',
    svcSoon: 'We will be adding real photos for this segment soon. Message us on WhatsApp to request samples and a quote.',
    svcSoonCta: 'Request catalog on WhatsApp',
    svcWaMsg: (title) => `Hi Amore Atelier 👋 I would like to request a proposal for ${title}.`,
    lEstudio: 'Studio', lCobertura: 'Coverage', footNav: 'Navigation', footContacto: 'Contact', footEditar: 'Edit site',
    copyright: '© 2026 Amore Atelier · Made with love in Los Cabos',
    heroPh: 'Main photo — a welcome sign', galPh: 'Portfolio photo ',
    selectOpts: ['Welcome signs', 'Seating chart', 'Table stationery', 'Event signage', 'All of the above'],
    filters: { todos: 'All', letreros: 'Signs', seating: 'Seating', papeleria: 'Stationery', senaletica: 'Signage' },
    gtags: ['Welcome', 'Seating', 'Menu', 'Welcome', 'Signage', 'Place cards', 'Seating', 'Welcome', 'Program'],
    tags: [['Acrylic', 'Mirror', 'Calligraphic typography', 'Large format'], ['By table', 'Alphabetical', 'Printed', 'Display'], ['Menus', 'Programs', 'Place cards', 'Numbers'], ['Directional', 'Program', 'Bar', 'Details']],
    seoBrand: 'Amore Atelier',
    seoDesc: 'Hand-crafted wedding signage & stationery in Los Cabos: custom welcome signs, seating charts and menus, delivered and installed at your venue.',
    seoDescs: {
      inicio: 'Hand-crafted wedding signage & stationery in Los Cabos: custom welcome signs, seating charts and menus, delivered and installed at your venue.',
      nosotros: 'Meet Dariana and Aldo, founders of Amore Atelier in Los Cabos. Bespoke wedding signage and day-of stationery crafted for destination weddings.',
      servicios: 'Custom wedding signage and stationery in Los Cabos: acrylic and mirror welcome signs, seating charts, menus, place cards and on-site venue installation.',
      portafolio: 'Explore real hand-crafted welcome signs, seating charts, menus and event signage designed by Amore Atelier for Los Cabos weddings.',
      contacto: 'Request a quote on WhatsApp for custom welcome signs, seating charts and day-of wedding stationery in Los Cabos and La Paz.'
    },
    seoTitles: {
      inicio: 'Wedding Signage & Stationery Los Cabos',
      nosotros: 'About Us · Los Cabos Wedding Stationery',
      servicios: 'Welcome Signs, Seating Charts & Menus Cabo',
      portafolio: 'Los Cabos Wedding Portfolio',
      contacto: 'Get a Quote · Los Cabos Wedding Stationery',
      admin: 'Edit panel'
    },
    waPrefill: 'Hi Amore Atelier 👋 I would like a quote for my wedding stationery.',
    formMsg: (f) => `Hi Amore Atelier 👋\n\nI'm ${f.nombre || '[name]'}.\nWedding date: ${f.fecha || '[TBD]'}${f.venue ? '\nVenue / area: ' + f.venue : ''}\nService: ${f.servicio}\n\n${f.mensaje || "I'd like a quote for my stationery."}`
  }
};

window.AA_DEFAULTS = {
  es: {
    heroLoc: 'Los Cabos, B.C.S.', heroTitleA: 'El arte impreso', heroTitleB: "del 'Sí, acepto'",
    heroSub: 'Letreros de bienvenida, seating charts y papelería de mesa pintados y armados a mano en nuestro taller de Los Cabos — piezas hechas para bodas de destino que no se sienten genéricas.',
    manifesto: 'Del concepto a la creación. Exploramos formas, texturas y materiales para transformar ideas en piezas que se convierten en parte de recuerdos inolvidables.',
    servEyebrow: 'Lo que creamos', servTitle: 'Nuestros servicios', procEyebrow: 'Cómo trabajamos', procTitle: 'Un proceso sin prisas',
    closingEyebrow: 'Tu celebración', closingTitle: '¿Listos para diseñar las piezas de tu boda?',
    closingText: 'Cuéntanos tu fecha, tu venue y lo que imaginas. Respondemos personalmente.',
    closingWa: 'Solicitar propuesta por WhatsApp', closingContact: 'Ir a Contacto →',
    plannersEyebrow: 'Wedding planners', plannersTitle: 'Tu aliado logístico para cada boda',
    plannersText: 'Trabajamos codo a codo con planners: mockup de aprobación antes de producir, tiempos de producción claros, y entrega e instalación directo en el venue el día del evento. Sin sorpresas de última hora.',
    plannersCta: 'Coordinemos tu próxima boda',
    aboutHeading: 'Sobre nosotros',
    aboutBody1: 'Amore Atelier nació de una pasión por el diseño, el amor y, por supuesto, las bodas. Nos encanta dar vida a las ideas de cada pareja, transformándolas en piezas pensadas con intención y significado que realzan su día especial.',
    aboutBody2: 'Nuestro trabajo se centra en crear armonía, equilibrio estético, coherencia y personalidad, cuidando que cada detalle se sienta refinado y bellamente conectado.',
    aboutBody3: 'Para nosotros es esencial que cada pareja se sienta escuchada, acompañada y segura de que su visión será cuidadosamente traducida en el día de su boda, con atención y cariño.',
    aboutHeading2: 'El equipo detrás',
    aboutFoundersLead: 'Detrás de este proyecto están', aboutFoundersNames: 'Dariana & Aldo', aboutFoundersRest: ', quienes trabajan mano a mano para crear propuestas visuales donde cada detalle refleja profesionalismo, sensibilidad y cariño genuino.',
    svcPageTitle: 'GALERÍA DE SERVICIOS', svcPageIntro: 'Una colección de ideas hechas realidad.', svcCtaTitle: '¿Empezamos tu papelería?',
    portTitle: 'Bodas que hemos vestido',
    contactTitle: 'Hablemos de tu boda', contactIntro: 'Cuéntanos tu fecha y lo que imaginas. Respondemos personalmente, sin plantillas.',
    estudioVal: 'Los Cabos, B.C.S.', coberturaVal: 'Los Cabos y La Paz', formTitle: 'Solicita tu cotización',
    footerDesc: "El arte impreso del 'Sí, acepto'. Papelería y señalética de boda a medida, desde Los Cabos.",
    services: [
      { title: 'Letreros de bienvenida', short: 'La primera pieza que ven tus invitados al llegar.', long: 'Grandes formatos en acrílico, espejo, madera o papel, trabajados con tipografía caligráfica y acabados a medida en nuestro taller. El primer vistazo que anuncia el tono de tu celebración desde la entrada del venue.' },
      { title: 'Seating charts', short: 'Que cada invitado encuentre su lugar con estilo.', long: 'Planos de mesa claros y bellos: por mesa, alfabético o por familia, con instalación resuelta el día del evento para que no sea un pendiente tuyo.' },
      { title: 'Papelería de mesa', short: 'Menús, minutas y place cards coordinados.', long: 'Menús, minutas, place cards, números de mesa y libros de votos: tu day-of stationery coordinada en un mismo lenguaje visual, lista para tu venue.' },
      { title: 'Señalética del evento', short: 'Guía a tus invitados por cada momento.', long: 'Ceremonia, cóctel, cena y fiesta: señales, letreros direccionales y detalles instalados en sitio para que todo fluya sin una sola duda.' }
    ],
    steps: [
      { title: 'Conversamos', desc: 'Escuchamos tu historia, tu fecha y tu estética. Todo empieza con una charla sin compromiso.' },
      { title: 'Diseñamos', desc: 'Creamos propuestas a medida y ajustamos cada detalle contigo hasta que sea perfecto.' },
      { title: 'Imprimimos y entregamos', desc: 'Producción cuidada, materiales nobles y entrega puntual el día que más importa.' }
    ]
  },
  en: {
    heroLoc: 'Los Cabos, B.C.S.', heroTitleA: 'The printed art', heroTitleB: "of the 'I do'",
    heroSub: 'Hand-crafted welcome signs, seating charts and day-of stationery — bespoke pieces made in our Los Cabos studio for destination weddings that don’t feel off-the-shelf.',
    manifesto: 'From concept to creation. We explore shapes, textures, and materials to transform ideas into pieces that become part of unforgettable memories.',
    servEyebrow: 'What we create', servTitle: 'Our services', procEyebrow: 'How we work', procTitle: 'An unhurried process',
    closingEyebrow: 'Your celebration', closingTitle: 'Ready to design your wedding pieces?',
    closingText: 'Tell us your date, venue, and what you envision. We reply personally.',
    closingWa: 'Request a proposal on WhatsApp', closingContact: 'Go to Contact →',
    plannersEyebrow: 'Wedding Planners', plannersTitle: 'Your logistics partner for every wedding',
    plannersText: 'We work hand in hand with planners: an approval mockup before we print, clear production timelines, and on-site delivery and installation at your venue on the day. No last-minute surprises.',
    plannersCta: "Let's coordinate your next wedding",
    aboutHeading: 'About Us',
    aboutBody1: "Amore Atelier was born from a passion for design, love and, of course, weddings. We love bringing each couple's ideas to life, transforming them into thoughtfully designed pieces that enhance their special day with intention and meaning.",
    aboutBody2: 'Our work focuses on creating harmony, aesthetic balance, coherence and personality, ensuring every detail feels refined and beautifully connected.',
    aboutBody3: 'For us, it is essential that our couples feel heard, guided and confident that their vision will be carefully translated into their wedding day with attention and care.',
    aboutHeading2: 'About Us',
    aboutFoundersLead: 'Behind this project are', aboutFoundersNames: 'Dariana & Aldo', aboutFoundersRest: ', who work hand in hand to create visual proposals where every detail reflects professionalism, sensitivity and heartfelt care.',
    svcPageTitle: 'SERVICES GALLERY', svcPageIntro: 'A collection of ideas brought to life.', svcCtaTitle: 'Shall we begin your stationery?',
    portTitle: 'Weddings we have dressed',
    contactTitle: "Let's talk about your wedding", contactIntro: 'Tell us your date and what you imagine. We reply personally, no templates.',
    estudioVal: 'Los Cabos, B.C.S.', coberturaVal: 'Los Cabos and La Paz', formTitle: 'Request your quote',
    footerDesc: "The printed art of the 'I do'. Bespoke wedding stationery and signage, from Los Cabos.",
    services: [
      { title: 'Welcome signs', short: 'The first piece your guests see on arrival.', long: 'Large-format acrylic, mirror, wood or paper signs, crafted with calligraphic typography and custom finishes in our studio. Your custom welcome sign sets the tone the moment guests step into the venue.' },
      { title: 'Seating charts', short: 'So every guest finds their place in style.', long: 'Clear, beautiful seating charts: by table, alphabetical or by family — delivered and installed on-site so it’s one less thing on your day-of checklist.' },
      { title: 'Table stationery', short: 'Menus, place cards and details in harmony.', long: 'Menus, place cards, table numbers and vow books — your day-of stationery, coordinated in one visual language and ready for your destination wedding.' },
      { title: 'Event signage', short: 'Guide your guests through every moment.', long: 'Ceremony, cocktail hour, dinner and party: directional signs and details, installed on-site so every moment flows without a doubt.' }
    ],
    steps: [
      { title: 'We talk', desc: 'We listen to your story, your date and your aesthetic. It all starts with a no-obligation chat.' },
      { title: 'We design', desc: 'We create bespoke proposals and refine every detail with you until it is perfect.' },
      { title: 'We print & deliver', desc: 'Careful production, fine materials and punctual delivery on the day that matters most.' }
    ]
  }
};

/* Image slots & curated portfolio — centralized local config (no Firebase required). */
window.AA_IMAGE_SLOTS = {
  'aa-about1': { defaultSrc: 'assets/aa-about1.webp', fit: 'cover', pos: '50% 50%' },
  'aa-about2': { defaultSrc: 'assets/aa-about2.webp', fit: 'cover', pos: '50% 50%' },
  'aa-svc1': { defaultSrc: 'assets/aa-svc1.webp', fit: 'cover', pos: '50.0% 78.8%' },
  'aa-svc2': { defaultSrc: 'assets/aa-svc2.webp', fit: 'cover', pos: '50.0% 67.9%' },
  'aa-svc3': { defaultSrc: 'assets/aa-svc3.webp', fit: 'cover', pos: '50.0% 49.8%' },
  'aa-svc4': { defaultSrc: 'assets/aa-svc4.webp', fit: 'cover', pos: '50.0% 62.6%' }
};

window.AA_PORTFOLIO = [
  {
    id: 'p01',
    src: 'assets/portfolio/08-lisa-mike-letrero-arco.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 48%',
    es: { title: 'Letrero medio arco con agaves', event: 'Lisa & Mike', tag: 'Letreros', alt: 'Letrero de bienvenida medio arco blanco para Lisa y Mike entre vegetación de Los Cabos' },
    en: { title: 'Half-arch welcome sign among agaves', event: 'Lisa & Mike', tag: 'Welcome signs', alt: 'White half-arch wedding welcome sign for Lisa and Mike surrounded by desert flora in Los Cabos' }
  },
  {
    id: 'p02',
    src: 'assets/portfolio/10-ja-seating-take-a-shot.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart "Take a Shot & Take a Seat"', event: 'J | A', tag: 'Seating', alt: 'Seating chart arco blanco con caballitos de cerámica pintada estilo talavera azul' },
    en: { title: '"Take a Shot & Take a Seat" seating chart', event: 'J | A', tag: 'Seating', alt: 'White arched seating chart displaying blue ceramic shot glasses for each wedding guest' }
  },
  {
    id: 'p03',
    src: 'assets/portfolio/02-heloise-maxime-menu-organza.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú con lazo de organza', event: 'Heloise & Maxime', tag: 'Papelería', alt: 'Menú de boda blanco atado con lazo de organza y tarjeta de lugar en tono terracota' },
    en: { title: 'Menu with sheer organza ribbon', event: 'Heloise & Maxime', tag: 'Stationery', alt: 'White wedding menu tied with sheer organza ribbon alongside a terracotta place card' }
  },
  {
    id: 'p04',
    src: 'assets/portfolio/06-lisa-mike-unplugged-ceremony.webp',
    cat: 'senaletica',
    ratio: '4 / 3',
    pos: '50% 50%',
    es: { title: 'Señal "Unplugged Ceremony" en caballete', event: 'Lisa & Mike', tag: 'Señalética', alt: 'Letrero blanco sobre caballete de madera para ceremonia sin celulares en jardín' },
    en: { title: 'Easel "Unplugged Ceremony" sign', event: 'Lisa & Mike', tag: 'Signage', alt: 'White unplugged ceremony wedding sign on a wooden easel surrounded by desert greenery' }
  },
  {
    id: 'p05',
    src: 'assets/portfolio/01-heloise-maxime-letrero-lino.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 45%',
    es: { title: 'Letrero de bienvenida en lino', event: 'Heloise & Maxime · Los Cabos', tag: 'Letreros', alt: 'Letrero de bienvenida en tela de lino blanco colgado en estructura de madera' },
    en: { title: 'Linen welcome banner on wood frame', event: 'Heloise & Maxime · Los Cabos', tag: 'Welcome signs', alt: 'White linen wedding welcome banner hung on a wooden frame in Los Cabos' }
  },
  {
    id: 'p06',
    src: 'assets/portfolio/09-ja-talavera-etiqueta.webp',
    cat: 'seating',
    ratio: '1 / 1',
    pos: '50% 50%',
    es: { title: 'Detalle de talavera y etiqueta', event: 'J | A', tag: 'Seating', alt: 'Primer plano de caballito estilo talavera con etiqueta de invitado con tipografía caligráfica' },
    en: { title: 'Talavera cup & calligraphic escort tag', event: 'J | A', tag: 'Seating', alt: 'Close-up of blue patterned ceramic cup with calligraphic guest seating tag' }
  },
  {
    id: 'p07',
    src: 'assets/portfolio/07-lisa-mike-menu-floral.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú con marco floral', event: 'Lisa & Mike', tag: 'Papelería', alt: 'Menú de boda vertical con marco floral en tonos coral y dorado sobre mesa vestida' },
    en: { title: 'Floral-framed reception menu', event: 'Lisa & Mike', tag: 'Stationery', alt: 'Vertical wedding reception menu with coral and gold floral border on linen table' }
  },
  {
    id: 'p08',
    src: 'assets/portfolio/03-heloise-maxime-the-bar-lino.webp',
    cat: 'senaletica',
    ratio: '3 / 4',
    pos: '50% 45%',
    es: { title: 'Letrero "The Bar" en lino ilustrado', event: 'Heloise & Maxime', tag: 'Señalética', alt: 'Letrero colgante en lino para barra de cócteles con ilustraciones personalizadas' },
    en: { title: 'Illustrated linen "The Bar" banner', event: 'Heloise & Maxime', tag: 'Signage', alt: 'Hanging linen cocktail bar menu featuring custom pet illustrations' }
  },
  {
    id: 'p09',
    src: 'assets/portfolio/04-heloise-maxime-place-cards.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Place cards terracota en madera', event: 'Heloise & Maxime', tag: 'Seating', alt: 'Tarjetas de lugar en tono terracota sobre bases de madera junto a rosas blancas' },
    en: { title: 'Terracotta place cards on wood blocks', event: 'Heloise & Maxime', tag: 'Seating', alt: 'Terracotta guest place cards displayed on wooden blocks beneath white roses' }
  },
  {
    id: 'p10',
    src: 'assets/portfolio/11-mesa-gasa-salvia-menu.webp',
    cat: 'papeleria',
    ratio: '1 / 1',
    pos: '50% 50%',
    es: { title: 'Menú personalizado y servilleta salvia', event: 'Mesa de recepción', tag: 'Papelería', alt: 'Menú personalizado con nombre del invitado bajo servilleta de gasa verde salvia' },
    en: { title: 'Personalized menu & sage gauze napkin', event: 'Reception table', tag: 'Stationery', alt: 'Personalized guest menu tucked under a sage green cheesecloth napkin' }
  },
  {
    id: 'p11',
    src: 'assets/portfolio/05-lisa-mike-programas-ceremonia.webp',
    cat: 'senaletica',
    ratio: '4 / 3',
    pos: '50% 50%',
    es: { title: 'Programas de ceremonia en sillas', event: 'Lisa & Mike', tag: 'Señalética', alt: 'Sillas de madera para ceremonia con programas festoneados colocados en cada asiento' },
    en: { title: 'Ceremony fan programs on wooden chairs', event: 'Lisa & Mike', tag: 'Signage', alt: 'Wooden ceremony chairs styled with custom printed programs on each seat' }
  },
  {
    id: 'p12',
    src: 'assets/portfolio/12-eli-adolfo-abanicos.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Abanicos festoneados con base personalizada', event: 'Eli & Adolfo', tag: 'Papelería', alt: 'Abanico menú festoneado a rayas cálidas con nombre de invitado en base kraft' },
    en: { title: 'Scalloped striped fan menus', event: 'Eli & Adolfo', tag: 'Stationery', alt: 'Scalloped striped wedding fan menu with personalized guest name on kraft handle' }
  }
,
  {
    id: 'p13',
    src: 'assets/catalog/ws/ws-01-wel-come-10.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero en lino suspendido entre velas de noche', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en lino blanco colgado de un árbol entre velas por la noche' },
    en: { title: 'Linen welcome sign suspended among evening candles', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'White linen wedding welcome sign suspended from a tree surrounded by evening candles' }
  },
  {
    id: 'p14',
    src: 'assets/catalog/ws/ws-02-welcome-1.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero en lino blanco bajo árbol con velas', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en lino blanco con drapeado y velas bajo un árbol' },
    en: { title: 'White linen welcome sign under tree with candles', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'White linen wedding welcome sign with sheer draping and pillar candles under a tree' }
  },
  {
    id: 'p15',
    src: 'assets/catalog/ws/ws-03-welcome-2.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero textura piedra con drapeado marfil', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida rectangular con acabado tipo piedra y drapeado marfil con flores' },
    en: { title: 'Stone-textured welcome sign with ivory draping', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Rectangular stone-textured wedding welcome sign with ivory draping and white florals' }
  },
  {
    id: 'p16',
    src: 'assets/catalog/ws/ws-04-welcome-4.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero en lino con encaje en estructura dorada', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en lino blanco con borde de encaje sobre estructura metálica dorada' },
    en: { title: 'Lace-trimmed linen welcome sign on gold stand', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Lace-trimmed white linen wedding welcome sign hanging on a gold metal stand' }
  },
  {
    id: 'p17',
    src: 'assets/catalog/ws/ws-05-welcome-6.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero en lino sobre caballete de madera', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en lino blanco montado en caballete de madera' },
    en: { title: 'Linen welcome sign on wooden easel', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'White linen wedding welcome sign displayed on a wooden easel' }
  },
  {
    id: 'p18',
    src: 'assets/catalog/ws/ws-06-welcome-7.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero vertical marfil con óvalo en relieve', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida vertical en tono marfil con marco ovalado y flores' },
    en: { title: 'Tall ivory welcome sign with oval cutout', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Tall ivory wedding welcome sign featuring an oval frame and floral accents' }
  },
  {
    id: 'p19',
    src: 'assets/catalog/ws/ws-07-welcome-8.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero colgante marfil en estructura dorada', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida rectangular en tono marfil colgado en estructura dorada' },
    en: { title: 'Hanging ivory welcome sign on gold frame', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Hanging ivory wedding welcome sign suspended from a gold frame' }
  },
  {
    id: 'p20',
    src: 'assets/catalog/ws/ws-08-welcome-9.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero de espejo en arco para jardín', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en espejo con forma de arco instalado sobre jardín' },
    en: { title: 'Arched mirror welcome sign on lawn', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Arched mirror wedding welcome sign installed outdoors on a green lawn' }
  },
  {
    id: 'p21',
    src: 'assets/catalog/ws/ws-09-welcome-11.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero vertical minimalista con monograma', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida vertical en tono marfil con monograma tipográfico negro' },
    en: { title: 'Minimalist tall welcome sign with monogram', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Minimalist tall ivory wedding welcome sign featuring a black typographic monogram' }
  },
  {
    id: 'p22',
    src: 'assets/catalog/ws/ws-10-welcome-12.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero medio arco marfil con pedestal floral', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en medio arco marfil acompañado de pedestal con rosas blancas' },
    en: { title: 'Ivory half-arch welcome sign with floral plinth', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Ivory half-arch wedding welcome sign paired with a white floral plinth' }
  },
  {
    id: 'p23',
    src: 'assets/catalog/ws/ws-11-welcome-13.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero medio arco frente al mar con flores blancas', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en medio arco marfil frente al mar con arreglos florales blancos' },
    en: { title: 'Oceanfront half-arch welcome sign with white florals', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Oceanfront ivory half-arch wedding welcome sign with white floral arrangements' }
  },
  {
    id: 'p24',
    src: 'assets/catalog/ws/ws-12-welcome3.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero medio arco blanco con arreglo floral', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida blanco en medio arco con arreglo floral cálido en terraza' },
    en: { title: 'White half-arch welcome sign with floral arrangement', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'White half-arch wedding welcome sign with a warm floral arrangement on a terrace' }
  },
  {
    id: 'p25',
    src: 'assets/catalog/ws/ws-13-welcome5.webp',
    cat: 'letreros',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero en lino con encaje junto a mesa imperial', event: 'Amore Atelier', tag: 'Letreros', alt: 'Letrero de bienvenida en lino con encaje instalado junto a mesa imperial frente al mar' },
    en: { title: 'Lace-trimmed linen sign beside reception table', event: 'Amore Atelier', tag: 'Welcome signs', alt: 'Lace-trimmed linen welcome sign beside an oceanfront reception table' }
  },
  {
    id: 'p26',
    src: 'assets/catalog/sc/sc-01-seating-1.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart tríptico con fotografías enmarcadas', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart tríptico en tonos marfil y salvia con galería de fotografías de la pareja' },
    en: { title: 'Triptych seating chart with framed couple photos', event: 'Amore Atelier', tag: 'Seating', alt: 'Triptych seating chart in ivory and sage featuring framed couple photographs' }
  },
  {
    id: 'p27',
    src: 'assets/catalog/sc/sc-02-seating-2.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart doble arco en acrílico y beige', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart de doble arco en acrílico blanco y panel beige con flores' },
    en: { title: 'Double-arch seating chart in acrylic and beige', event: 'Amore Atelier', tag: 'Seating', alt: 'Double-arch wedding seating chart combining white acrylic and a warm beige panel' }
  },
  {
    id: 'p28',
    src: 'assets/catalog/sc/sc-03-seating-3.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart triple arco blanco', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart de tres arcos blancos escalonados sobre base blanca con flores' },
    en: { title: 'Triple-arch white seating chart', event: 'Amore Atelier', tag: 'Seating', alt: 'Triple-arch white wedding seating chart on a matching pedestal with florals' }
  },
  {
    id: 'p29',
    src: 'assets/catalog/sc/sc-04-seating-4.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart vertical \'Our Favorite People\'', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart vertical blanco con lista de mesas frente al mar' },
    en: { title: 'Tall \'Our Favorite People\' seating chart', event: 'Amore Atelier', tag: 'Seating', alt: 'Tall white wedding seating chart titled Our Favorite People overlooking the ocean' }
  },
  {
    id: 'p30',
    src: 'assets/catalog/sc/sc-05-seating-5.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart enmarcado con azulejos talavera', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart enmarcado en madera con borde talavera y azulejos personalizados' },
    en: { title: 'Framed seating chart with blue talavera tiles', event: 'Amore Atelier', tag: 'Seating', alt: 'Wood-framed seating chart with talavera motif and personalized ceramic tiles' }
  },
  {
    id: 'p31',
    src: 'assets/catalog/sc/sc-06-seating-6-1.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Detalle de azulejos talavera con lazo azul marino', event: 'Amore Atelier', tag: 'Seating', alt: 'Detalle de azulejos talavera pintados en azul y blanco con tarjetas de lugar y lazo azul marino' },
    en: { title: 'Detail of talavera tiles with navy ribbon', event: 'Amore Atelier', tag: 'Seating', alt: 'Close-up of blue and white talavera tiles with place cards tied in navy ribbon' }
  },
  {
    id: 'p32',
    src: 'assets/catalog/sc/sc-07-seating-7.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Díptico en doble arco rosa empolvado', event: 'Amore Atelier', tag: 'Seating', alt: 'Díptico de bienvenida y seating chart en doble arco rosa empolvado en jardín' },
    en: { title: 'Blush double-arch welcome and seating diptych', event: 'Amore Atelier', tag: 'Seating', alt: 'Blush double-arch wedding welcome and seating chart diptych on a garden lawn' }
  },
  {
    id: 'p33',
    src: 'assets/catalog/sc/sc-08-seating-8-1.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Tarjetas de mesa en portatarjetas de madera', event: 'Amore Atelier', tag: 'Seating', alt: 'Tarjetas individuales de asignación de mesa en portatarjetas de madera con rosas blancas' },
    en: { title: 'Escort cards on wooden holders', event: 'Amore Atelier', tag: 'Seating', alt: 'Individual wedding escort cards displayed on wooden holders beneath white roses' }
  },
  {
    id: 'p34',
    src: 'assets/catalog/sc/sc-09-seating-9.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart con sobres en degradado cálido', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart vertical con sobres de colores en degradado cálido para cada invitado' },
    en: { title: 'Warm gradient envelope seating chart', event: 'Amore Atelier', tag: 'Seating', alt: 'Tall wedding seating chart featuring color-gradient envelopes for each guest' }
  },
  {
    id: 'p35',
    src: 'assets/catalog/sc/sc-10-seating-10.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart en arco con ilustraciones de ciudades', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart en arco iluminado con velas e ilustraciones de destinos' },
    en: { title: 'Arched seating chart with illustrated destinations', event: 'Amore Atelier', tag: 'Seating', alt: 'Candlelit arched wedding seating chart featuring illustrated travel destinations' }
  },
  {
    id: 'p36',
    src: 'assets/catalog/sc/sc-11-seating-14.webp',
    cat: 'seating',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Seating chart negro con plumillas doradas y guitarra', event: 'Amore Atelier', tag: 'Seating', alt: 'Seating chart negro temático con plumillas doradas personalizadas y guitarra eléctrica' },
    en: { title: 'Black seating chart with gold guitar picks', event: 'Amore Atelier', tag: 'Seating', alt: 'Black themed wedding seating chart with custom gold guitar picks and electric guitar' }
  },
  {
    id: 'p37',
    src: 'assets/catalog/m/m-01-menu-1.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú con tarjeta circular y servilleta con borla', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú impreso en papel marfil con tarjeta de nombre circular y servilleta con borla' },
    en: { title: 'Menu with circular place card and tasseled napkin', event: 'Amore Atelier', tag: 'Stationery', alt: 'Ivory printed wedding menu with circular place card and tasseled linen napkin' }
  },
  {
    id: 'p38',
    src: 'assets/catalog/m/m-02-menu-2.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú tipográfico con clip metálico y tarjeta de lugar', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú blanco con tipografía caligráfica y tarjeta de nombre sujeta con clip metálico' },
    en: { title: 'Typographic menu with paperclip place card', event: 'Amore Atelier', tag: 'Stationery', alt: 'White wedding menu with calligraphic typography and clipped place card' }
  },
  {
    id: 'p39',
    src: 'assets/catalog/m/m-03-menu-3.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú vertical sobre servilleta azul con ojo turco', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú vertical sobre servilleta azul claro anudada con borla y amuleto de ojo turco' },
    en: { title: 'Vertical menu on pale blue napkin with evil-eye charm', event: 'Amore Atelier', tag: 'Stationery', alt: 'Vertical wedding menu beside a pale blue napkin with tassel and evil-eye charm' }
  },
  {
    id: 'p40',
    src: 'assets/catalog/m/m-04-menu-4.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú delgado con lazo de organza blanco', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú vertical delgado en papel marfil atado con lazo de organza blanco' },
    en: { title: 'Slim menu tied with sheer white organza ribbon', event: 'Amore Atelier', tag: 'Stationery', alt: 'Slim ivory wedding menu tied at the top with a sheer white organza ribbon' }
  },
  {
    id: 'p41',
    src: 'assets/catalog/m/m-05-men-5.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú sobre servilleta verde olivo con tarjeta QR', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú impreso acompañado de servilleta verde salvia texturizada y tarjeta QR' },
    en: { title: 'Menu on sage napkin with QR photo card', event: 'Amore Atelier', tag: 'Stationery', alt: 'Printed wedding menu paired with a textured sage napkin and QR photo card' }
  },
  {
    id: 'p42',
    src: 'assets/catalog/m/m-06-men-6.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú blanco con marco floral dorado', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú vertical blanco con borde floral dorado sobre mesa de boda con flores' },
    en: { title: 'White menu with gold floral border', event: 'Amore Atelier', tag: 'Stationery', alt: 'White wedding menu with gold floral border displayed on a floral reception table' }
  },
  {
    id: 'p43',
    src: 'assets/catalog/m/m-07-men-7.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Tarjeta de menú con monograma dorado en base acrílica', event: 'Amore Atelier', tag: 'Papelería', alt: 'Tarjeta de menú blanca con monograma dorado y marco floral sobre base' },
    en: { title: 'Gold-monogrammed menu card on stand', event: 'Amore Atelier', tag: 'Stationery', alt: 'White wedding menu card with gold monogram and floral border on a tabletop stand' }
  },
  {
    id: 'p44',
    src: 'assets/catalog/m/m-08-men-8.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú festoneado con detalle de madera grabada', event: 'Amore Atelier', tag: 'Papelería', alt: 'Menú de boda con borde festoneado y etiqueta circular de madera grabada con fecha' },
    en: { title: 'Scalloped-edge menu with engraved wood tag', event: 'Amore Atelier', tag: 'Stationery', alt: 'Scalloped-edge wedding menu accented with an engraved wooden date tag' }
  },
  {
    id: 'p45',
    src: 'assets/catalog/mb/mb-01-bar-1.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú de barra ilustrado en marco dorado', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Menú de barra con ilustraciones de cócteles en marco dorado junto a arreglo floral' },
    en: { title: 'Illustrated bar menu in gold frame', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'Illustrated wedding bar menu in a gold frame beside a floral arrangement' }
  },
  {
    id: 'p46',
    src: 'assets/catalog/mb/mb-02-bar-2.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú de barra troquelado con cócteles ilustrados', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Menú de barra blanco de pie con cócteles ilustrados en acuarela' },
    en: { title: 'Die-cut bar menu with illustrated cocktails', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'Freestanding white wedding bar menu with watercolor cocktail illustrations' }
  },
  {
    id: 'p47',
    src: 'assets/catalog/mb/mb-03-bar-3-jpeg.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú de barra medio arco con cócteles ilustrados', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Menú de barra en medio arco blanco con cócteles ilustrados y rosas' },
    en: { title: 'Half-arch bar menu with illustrated cocktails', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'White half-arch wedding bar menu with illustrated cocktails beside roses' }
  },
  {
    id: 'p48',
    src: 'assets/catalog/mb/mb-04-bar-4-m-1.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero de barra en lino ilustrado con mascotas', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Letrero colgante en lino blanco para barra con ilustraciones personalizadas de mascotas' },
    en: { title: 'Linen bar banner with custom pet illustrations', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'Hanging white linen wedding bar banner featuring custom pet illustrations' }
  },
  {
    id: 'p49',
    src: 'assets/catalog/mb/mb-05-bar-5.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú de barra medio arco con azulejo azul e ilustraciones', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Menú de barra en medio arco con cenefa de azulejo azul e ilustraciones de mascotas' },
    en: { title: 'Half-arch signature cocktail menu with blue tile motif', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'Half-arch signature cocktail menu with blue tile border and pet portraits' }
  },
  {
    id: 'p50',
    src: 'assets/catalog/mb/mb-06-bar-6.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Menú de barra medio arco \'Ruby Sunset & Cucumber Smash\'', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Menú de barra en medio arco blanco con ilustraciones de cócteles sobre barra de piedra' },
    en: { title: 'Half-arch bar menu with watercolor cocktail art', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'White half-arch wedding bar menu with watercolor cocktail illustrations' }
  },
  {
    id: 'p51',
    src: 'assets/catalog/mb/mb-07-bar-7.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Letrero \'The Bar\' en piedra travertino natural', event: 'Amore Atelier', tag: 'Menu Bar', alt: 'Letrero de barra tallado en piedra travertino natural con menú de cócteles y vinos' },
    en: { title: 'Natural travertine stone bar menu', event: 'Amore Atelier', tag: 'Bar Menu', alt: 'Custom wedding bar menu printed on natural travertine stone slab' }
  },
  {
    id: 'p52',
    src: 'assets/catalog/wf/wf-01-recuerdo-2.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Tarjeta de mesa \'Capture the Love\' con código QR', event: 'Amore Atelier', tag: 'Recuerdos', alt: 'Tarjeta impresa para mesa con código QR para compartir fotos de la boda' },
    en: { title: '\'Capture the Love\' QR photo-sharing table card', event: 'Amore Atelier', tag: 'Favors', alt: 'Printed wedding table card with QR code for guests to share event photos' }
  },
  {
    id: 'p53',
    src: 'assets/catalog/wf/wf-02-recuerdo-1.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Azulejo talavera con lazo azul marino y ojo turco', event: 'Amore Atelier', tag: 'Recuerdos', alt: 'Recuerdo de boda en azulejo talavera con tarjeta personalizada, lazo azul y ojo turco' },
    en: { title: 'Talavera tile favor with navy ribbon and evil-eye tassel', event: 'Amore Atelier', tag: 'Favors', alt: 'Talavera tile wedding favor with personalized name card, navy ribbon, and evil-eye tassel' }
  },
  {
    id: 'p54',
    src: 'assets/catalog/wf/wf-03-recuerdo-3-png.webp',
    cat: 'papeleria',
    ratio: '3 / 4',
    pos: '50% 50%',
    es: { title: 'Estación de libro de firmas con cámara instantánea', event: 'Amore Atelier', tag: 'Recuerdos', alt: 'Estación de libro de firmas de boda con letrero, cámara instantánea y libro de recuerdos' },
    en: { title: 'Guest book station with instant camera and signage', event: 'Amore Atelier', tag: 'Favors', alt: 'Wedding guest book station featuring custom signage, instant camera, and keepsake book' }
  }
];

window.AA_FEATURED = ['p01', 'p02', 'p03'];

window.AA_SERVICE_CATALOGS = [
  {
    id: 'ws',
    code: 'WS',
    cover: 'assets/services/ws.jpg?v=20261214',
    es: { title: 'Letreros de bienvenida', sub: 'Welcome Sign' },
    en: { title: 'Welcome Signs', sub: 'Letreros de bienvenida' },
    items: ['p01', 'p05', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 'p19', 'p20', 'p21', 'p22', 'p23', 'p24', 'p25']
  },
  {
    id: 'sc',
    code: 'SC',
    cover: 'assets/services/sc.jpg?v=20261214',
    es: { title: 'Asignación de asientos', sub: 'Seating Chart' },
    en: { title: 'Seating Charts', sub: 'Asignación de asientos' },
    items: ['p02', 'p06', 'p09', 'p26', 'p27', 'p28', 'p29', 'p30', 'p31', 'p32', 'p33', 'p34', 'p35', 'p36']
  },
  {
    id: 'm',
    code: 'M',
    cover: 'assets/services/m.jpg?v=20261214',
    es: { title: 'Menús', sub: 'Menus' },
    en: { title: 'Menus', sub: 'Menús' },
    items: ['p03', 'p07', 'p10', 'p12', 'p37', 'p38', 'p39', 'p40', 'p41', 'p42', 'p43', 'p44']
  },
  {
    id: 'mb',
    code: 'MB',
    cover: 'assets/services/mb.jpg?v=20261214',
    es: { title: 'Menu Bar', sub: 'Menú de barra' },
    en: { title: 'Menu Bar', sub: 'Bar Menus' },
    items: ['p08', 'p45', 'p46', 'p47', 'p48', 'p49', 'p50', 'p51']
  },
  {
    id: 'pc',
    code: 'PC',
    cover: 'assets/services/pc.jpg?v=20261214',
    es: { title: 'Tarjetas de nombres', sub: 'Place Cards' },
    en: { title: 'Place Cards', sub: 'Tarjetas de nombres' },
    items: ['p09', 'p06', 'p10']
  },
  {
    id: 'wf',
    code: 'WF',
    cover: 'assets/services/wf.jpg?v=20261214',
    es: { title: 'Recuerdos de boda', sub: 'Wedding Favors' },
    en: { title: 'Wedding Favors', sub: 'Recuerdos de boda' },
    items: ['p52', 'p53', 'p54']
  },
  {
    id: 'we',
    code: 'WE',
    cover: 'assets/services/we.jpg?v=20261214',
    es: { title: 'Esenciales de boda', sub: 'Wedding Essentials' },
    en: { title: 'Wedding Essentials', sub: 'Esenciales de boda' },
    items: ['p04', 'p08', 'p11']
  }
];
