/* Casa Aberta — variant A app */
const { useState, useEffect, useMemo, useRef, useCallback } = React;

/* ============================================================ */
/* DATA                                                          */
/* ============================================================ */

const PROPERTIES = [
  {
    id: 'p01',
    title: 'Casa térrea com piscina aquecida',
    neighborhood: 'Vila Nova',
    region: 'Salto · Centro-Sul',
    type: 'Casa',
    transaction: 'venda',
    price: 1280000, rent: null, condo: null,
    bedrooms: 3, suites: 1, bathrooms: 3, parking: 4,
    area: 240, land: 360,
    featured: true,
    summary: 'Térrea ampla em rua tranquila do bairro Vila Nova. Piscina aquecida, churrasqueira coberta e edícula nos fundos. Acabamentos generosos e muita luz natural.',
    features: ['Piscina aquecida', 'Churrasqueira coberta', 'Edícula', '4 vagas cobertas', 'Aquecedor solar', 'Ar-condicionado nos quartos', 'Portão eletrônico', 'Próximo ao parque'],
    cover: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1600&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80',
    ],
    coords: [-23.2055, -47.2890],
    address: 'Rua Vereador Antonio Cavalcante, 320 — Vila Nova, Salto/SP',
  },
  {
    id: 'p02',
    title: 'Apartamento alto com vista para o rio',
    neighborhood: 'Centro',
    region: 'Salto · Centro',
    type: 'Apartamento',
    transaction: 'venda',
    price: 685000, rent: null, condo: 720,
    bedrooms: 2, suites: 1, bathrooms: 2, parking: 2,
    area: 96, land: null,
    featured: true,
    summary: 'Apartamento no 9º andar com vista privilegiada para o Rio Tietê. Edifício com lazer completo, próximo ao centro histórico de Salto.',
    features: ['Vista para o rio', 'Lazer completo', 'Piscina coberta', 'Academia', 'Salão de festas', '2 vagas demarcadas', 'Pet friendly'],
    cover: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1600&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80',
      'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1200&q=80',
    ],
    coords: [-23.2003, -47.2935],
    address: 'Rua Sete de Setembro, 145 — Centro, Salto/SP',
  },
  {
    id: 'p03',
    title: 'Chácara em Itaim Guaçu',
    neighborhood: 'Itaim Guaçu',
    region: 'Salto · Rural',
    type: 'Chácara',
    transaction: 'venda',
    price: 980000, rent: null, condo: null,
    bedrooms: 4, suites: 2, bathrooms: 3, parking: 6,
    area: 320, land: 2100,
    featured: true,
    summary: 'Chácara com 2.100m² de terreno arborizado. Casa principal com 4 quartos, varanda extensa e piscina natural. Pomar e horta produtiva.',
    features: ['2.100 m² de terreno', 'Pomar com 30 árvores', 'Horta orgânica', 'Piscina natural', 'Casa de caseiros', 'Poço artesiano', 'Galpão grande'],
    cover: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1600&q=80',
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80',
    ],
    coords: [-23.1820, -47.2620],
    address: 'Estrada do Itaim Guaçu, km 4 — Itaim Guaçu, Salto/SP',
  },
  {
    id: 'p04',
    title: 'Sobrado em condomínio fechado',
    neighborhood: 'Recreio Estoril',
    region: 'Salto · Condomínio',
    type: 'Casa',
    transaction: 'venda',
    price: 1620000, rent: null, condo: 980,
    bedrooms: 4, suites: 2, bathrooms: 4, parking: 4,
    area: 295, land: 380,
    featured: true,
    summary: 'Sobrado de quatro suítes em condomínio fechado de alto padrão. Acabamento porcelanato, hidromassagem na suíte master, escritório e closet.',
    features: ['Condomínio fechado', 'Segurança 24h', '4 suítes', 'Hidromassagem', 'Closet', 'Escritório', 'Lazer no condomínio', 'Piscina privativa'],
    cover: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1600&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=80',
    ],
    coords: [-23.1850, -47.3050],
    address: 'Alameda das Palmeiras, 88 — Recreio Estoril, Salto/SP',
  },
  {
    id: 'p05',
    title: 'Loft moderno no centro histórico',
    neighborhood: 'Centro',
    region: 'Salto · Centro',
    type: 'Apartamento',
    transaction: 'aluguel',
    price: 510000, rent: 3200, condo: 480,
    bedrooms: 1, suites: 1, bathrooms: 1, parking: 1,
    area: 58, land: null,
    featured: false,
    summary: 'Loft com pé direito duplo em prédio histórico restaurado. Cozinha integrada, mezanino com escritório e janelas amplas viradas para a praça.',
    features: ['Pé direito duplo', 'Mezanino', 'Janelas históricas', 'Mobiliado', 'Próximo à Casa da Cultura', 'Sem garagem rotativa'],
    cover: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80',
    ],
    coords: [-23.1985, -47.2950],
    address: 'Rua XV de Novembro, 412 — Centro, Salto/SP',
  },
  {
    id: 'p06',
    title: 'Casa para alugar com quintal grande',
    neighborhood: 'Jardim Nair Maria',
    region: 'Salto · Norte',
    type: 'Casa',
    transaction: 'aluguel',
    price: 480000, rent: 2900, condo: null,
    bedrooms: 3, suites: 0, bathrooms: 2, parking: 2,
    area: 158, land: 250,
    featured: false,
    summary: 'Casa térrea para locação. Três dormitórios, quintal amplo com gramado, próxima a escolas e mercados.',
    features: ['Quintal amplo', 'Próxima a escolas', 'Pet friendly', '2 vagas', 'Aceita longa permanência'],
    cover: 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1600&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80',
    ],
    coords: [-23.1880, -47.2810],
    address: 'Rua Paulino dos Santos, 76 — Jardim Nair Maria, Salto/SP',
  },
  {
    id: 'p07',
    title: 'Sala comercial na Avenida Tiradentes',
    neighborhood: 'Centro',
    region: 'Salto · Comercial',
    type: 'Comercial',
    transaction: 'aluguel',
    price: 420000, rent: 2400, condo: 380,
    bedrooms: 0, suites: 0, bathrooms: 1, parking: 1,
    area: 42, land: null,
    featured: false,
    summary: 'Sala comercial mobiliada em prédio bem mantido na principal avenida. Ideal para escritórios profissionais e clínicas.',
    features: ['Recepção compartilhada', 'Mobiliada', 'Vaga rotativa', 'Ar-condicionado', 'Boa localização'],
    cover: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=80',
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&q=80',
    ],
    coords: [-23.2020, -47.2920],
    address: 'Avenida Tiradentes, 980 — Centro, Salto/SP',
  },
  {
    id: 'p08',
    title: 'Terreno plano em loteamento novo',
    neighborhood: 'Vila Anhanguera',
    region: 'Salto · Sul',
    type: 'Terreno',
    transaction: 'venda',
    price: 295000, rent: null, condo: null,
    bedrooms: 0, suites: 0, bathrooms: 0, parking: 0,
    area: 250, land: 250,
    featured: false,
    summary: 'Lote plano em loteamento aprovado, com toda infraestrutura. Pronto para construir, sem desnível.',
    features: ['250 m²', 'Plano', 'Infraestrutura completa', 'Documentação ok', 'Aceita financiamento'],
    cover: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1400&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80',
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80',
    ],
    coords: [-23.2200, -47.3100],
    address: 'Loteamento Vista do Vale, quadra 7 — Vila Anhanguera, Salto/SP',
  },
];

const NEIGHBORHOODS = [
  { name: 'Centro',          listings: 18, img: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=900&q=80', note: 'Vida urbana e história' },
  { name: 'Vila Nova',       listings: 12, img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&q=80', note: 'Famílias e bairro tranquilo' },
  { name: 'Recreio Estoril', listings: 9,  img: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&q=80', note: 'Condomínios fechados' },
  { name: 'Itaim Guaçu',     listings: 7,  img: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=900&q=80', note: 'Chácaras e natureza' },
];

const TESTIMONIALS = [
  { quote: 'O Nayton andou comigo por meses até encontrarmos a casa certa. Em nenhum momento empurrou nada — me ajudou a entender o que eu queria de verdade.',
    name: 'Mariana Costa', role: 'Comprou em Vila Nova',
    img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80' },
  { quote: 'Vendemos nosso apartamento em três semanas. As fotos ficaram impecáveis e o anúncio foi pensado tijolo por tijolo. Trabalho honesto.',
    name: 'Rafael e Júlia',  role: 'Venderam no Centro',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80' },
  { quote: 'Estávamos vindo de outra cidade e ele nos mostrou Salto pelos olhos de quem mora aqui. Confiança que se nota desde a primeira ligação.',
    name: 'Família Andrade',  role: 'Mudou de Sorocaba',
    img: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&q=80' },
];

const NAYTON_PHOTO = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=900&q=80';

/* ============================================================ */
/* HELPERS                                                       */
/* ============================================================ */

const fmtBRL = (n) => 'R$ ' + n.toLocaleString('pt-BR');
const fmtBRLshort = (n) => {
  if (n >= 1_000_000) return 'R$ ' + (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 2).replace('.',',') + ' mi';
  if (n >= 1_000) return 'R$ ' + Math.round(n/1000) + ' mil';
  return fmtBRL(n);
};

const TYPES = ['Casa','Apartamento','Chácara','Comercial','Terreno'];
const ROOMS = [1,2,3,4,'5+'];

/* ============================================================ */
/* SHARED COMPONENTS                                             */
/* ============================================================ */

function Icon({ name, size = 16 }) {
  const map = {
    bed: 'fa-solid fa-bed',
    bath: 'fa-solid fa-bath',
    car: 'fa-solid fa-car',
    area: 'fa-solid fa-vector-square',
    heart: 'fa-regular fa-heart',
    heartf: 'fa-solid fa-heart',
    share: 'fa-solid fa-arrow-up-from-bracket',
    arrow: 'fa-solid fa-arrow-right',
    external: 'fa-solid fa-up-right-from-square',
    route: 'fa-solid fa-diamond-turn-right',
    search: 'fa-solid fa-magnifying-glass',
    pin: 'fa-solid fa-location-dot',
    wapp: 'fa-brands fa-whatsapp',
    phone: 'fa-solid fa-phone',
    mail: 'fa-regular fa-envelope',
    close: 'fa-solid fa-xmark',
    grid: 'fa-solid fa-table-cells-large',
    map: 'fa-solid fa-map',
    sliders: 'fa-solid fa-sliders',
  };
  const cls = map[name];
  if (!cls) return null;
  return <i className={cls} style={{ fontSize: size, lineHeight: 1, display: 'inline-block', width: size, textAlign: 'center' }} aria-hidden="true" />;
}

function Nav({ screen, setScreen, openContact }) {
  const links = [
    ['home', 'Início'],
    ['search', 'Imóveis'],
    ['neighborhoods', 'Bairros'],
    ['about', 'Sobre'],
    ['contact', 'Contato'],
  ];
  return (
    <nav className="nav">
      <div className="nav-inner">
        <button className="brand" onClick={() => setScreen('home')} aria-label="Nayton Palma · ir para o início" style={{ background: 'none', border: 0, padding: 0, display: 'flex', alignItems: 'center' }}>
          <img src="logo-np.png" alt="Nayton Palma" style={{ height: 44, width: 'auto', display: 'block' }} />
        </button>
        <div className="nav-links">
          {links.map(([id, label]) => {
            const isActive = screen === id || (id === 'home' && screen === 'home');
            return (
              <button key={id} className={isActive ? 'is-active' : ''} onClick={() => {
                if (id === 'about' || id === 'neighborhoods' || id === 'contact') {
                  const doScroll = (el) => {
                    if (window.__lenis) {
                      window.__lenis.scrollTo(el, { offset: -80, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
                    } else {
                      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
                    }
                  };
                  const tryScroll = (retries) => {
                    const el = document.getElementById(id);
                    if (el) doScroll(el);
                    else if (retries > 0) requestAnimationFrame(() => tryScroll(retries - 1));
                  };
                  const elNow = document.getElementById(id);
                  if (elNow) {
                    tryScroll(0);
                  } else {
                    setScreen('home');
                    const tryWithResize = (retries) => {
                      const el = document.getElementById(id);
                      if (el) {
                        if (window.__lenis) {
                          window.__lenis.resize();
                          requestAnimationFrame(() => {
                            window.__lenis.scrollTo(el, { offset: -80, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), force: true });
                          });
                        } else {
                          window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
                        }
                      } else if (retries > 0) {
                        requestAnimationFrame(() => tryWithResize(retries - 1));
                      }
                    };
                    requestAnimationFrame(() => requestAnimationFrame(() => tryWithResize(30)));
                  }
                } else if (id === 'home') {
                  if (screen === 'home') {
                    if (window.__lenis) {
                      window.__lenis.scrollTo(0, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
                    } else {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  } else {
                    setScreen('home');
                    setTimeout(() => {
                      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
                      else window.scrollTo(0, 0);
                    }, 0);
                  }
                } else {
                  setScreen(id);
                  setTimeout(() => {
                    if (window.__lenis) {
                      window.__lenis.scrollTo(0, { immediate: true });
                    } else {
                      window.scrollTo(0, 0);
                    }
                  }, 0);
                }
              }}>{label}</button>
            );
          })}
        </div>
        <div className="nav-cta">
          <button className="btn btn-ghost btn-sm" onClick={openContact}>
            <Icon name="phone" size={14} /> (11) 9 8765-4321
          </button>
          <button className="btn btn-clay btn-sm" onClick={() => setScreen('search')}>
            Buscar imóvel
          </button>
        </div>
      </div>
    </nav>
  );
}

function PropCard({ p, onOpen, dense = false, num }) {
  const isRent = p.transaction === 'aluguel';
  return (
    <button className="card fade-in" onClick={() => onOpen(p)}>
      <div className="card-img">
        <img src={p.cover} alt={p.title} loading="lazy" />
        {num != null && <span className="card-num">{String(num).padStart(2,'0')}</span>}
        <span className="card-tx">{isRent ? 'Para alugar' : 'À venda'}</span>
      </div>
      <div className="card-body">
        <div className="card-loc-line">
          <span className="card-loc">{p.neighborhood}</span>
          <span className="card-loc-sep"></span>
          <span className="card-region">{p.type}</span>
        </div>
        <h3 className="card-title" style={dense ? { fontSize: 22 } : null}>{p.title}</h3>
        <div className="card-foot">
          <span className="card-specs-mini">
            {p.bedrooms > 0 && `${p.bedrooms} dorm`}
            {p.bedrooms > 0 && (p.bathrooms > 0 || p.parking > 0 || p.area) && ' · '}
            {p.bathrooms > 0 && `${p.bathrooms} banh`}
            {p.bathrooms > 0 && (p.parking > 0 || p.area) && ' · '}
            {p.parking > 0 && `${p.parking} ${p.parking>1?'vagas':'vaga'}`}
            {p.parking > 0 && p.area && ' · '}
            {p.area && `${p.area} m²`}
          </span>
          <span className="card-price">
            {isRent ? fmtBRLshort(p.rent) : fmtBRLshort(p.price)}
            <small>{isRent ? '/mês' : ''}</small>
          </span>
        </div>
      </div>
    </button>
  );
}

/* ============================================================ */
/* HOME SCREEN                                                   */
/* ============================================================ */

function Home({ setScreen, openProp, openContact, setSearchSeed }) {
  const [tx, setTx] = useState('venda');
  const [type, setType] = useState('Todos');
  const [neigh, setNeigh] = useState('Todos');
  const [maxPrice, setMaxPrice] = useState(2000000);

  const featured = PROPERTIES.filter((p) => p.featured).slice(0, 6);

  // Subtle scroll-driven parallax on hero / about / bairro images
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = document.querySelectorAll('[data-parallax]');
    let raf = 0;
    const apply = () => {
      raf = 0;
      const vh = window.innerHeight;
      els.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.15;
        const r = el.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const offset = (center - vh / 2) * -speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const goSearch = () => {
    setSearchSeed({ tx, type: type === 'Todos' ? null : type, neigh: neigh === 'Todos' ? null : neigh, maxPrice });
    setScreen('search');
  };

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-meta">
                <span className="hero-meta-rule" aria-hidden="true"></span>
                <span className="hero-meta-text">CRECI 219.483-F</span>
                <span className="hero-meta-dot" aria-hidden="true">·</span>
                <span className="hero-meta-text">Salto · São Paulo</span>
              </div>
              <h1>
                A casa certa,<br/>no bairro <em>certo</em>.
              </h1>
              <p className="hero-lede">
                Assessoria pessoal em compra, venda e locação de imóveis em Salto e região.
                Curadoria criteriosa, conhecimento de bairro a bairro e um atendimento
                que começa com uma conversa — sem pressa.
              </p>
              <div className="hero-actions">
                <button className="btn btn-clay" onClick={() => setScreen('search')}>
                  Ver portfólio
                </button>
                <button className="btn btn-ghost" onClick={openContact}>
                  <Icon name="wapp" size={14} /> Falar com o Nayton
                </button>
              </div>
            </div>
            <aside className="hero-info">
              <div className="hero-info-head">
                <span className="hero-info-kicker">Como posso ajudar</span>
                <span className="hero-info-rule" aria-hidden="true"></span>
              </div>
              <ul className="hero-services" aria-label="Serviços">
                <li>
                  <span className="hs-num">01</span>
                  <div className="hs-text">
                    <strong>Comprar</strong>
                    <span>Curadoria pessoal de casas e apartamentos</span>
                  </div>
                </li>
                <li>
                  <span className="hs-num">02</span>
                  <div className="hs-text">
                    <strong>Vender</strong>
                    <span>Avaliação criteriosa e divulgação cuidadosa</span>
                  </div>
                </li>
                <li>
                  <span className="hs-num">03</span>
                  <div className="hs-text">
                    <strong>Alugar</strong>
                    <span>Locação residencial com contrato seguro</span>
                  </div>
                </li>
                <li>
                  <span className="hs-num">04</span>
                  <div className="hs-text">
                    <strong>Avaliar</strong>
                    <span>Laudo técnico para venda, partilha ou seguro</span>
                  </div>
                </li>
              </ul>
              <dl className="hero-trust">
                <div>
                  <dt>Cobertura</dt>
                  <dd>Salto, Itu e Indaiatuba</dd>
                </div>
                <div>
                  <dt>Atendimento</dt>
                  <dd>Pessoal, do contato à chave</dd>
                </div>
                <div>
                  <dt>Resposta</dt>
                  <dd>Em até 2h, dias úteis</dd>
                </div>
              </dl>
            </aside>
          </div>

          {/* Search */}
          <div className="search">
            <div className="search-toggle" role="tablist">
              <button className={tx === 'venda' ? 'is-on' : ''} onClick={() => setTx('venda')}>Comprar</button>
              <button className={tx === 'aluguel' ? 'is-on' : ''} onClick={() => setTx('aluguel')}>Alugar</button>
              <button className={tx === 'ambos' ? 'is-on' : ''} onClick={() => setTx('ambos')}>Ambos</button>
            </div>
            <label className="search-field">
              <span>Tipo</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>Todos</option>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="search-field">
              <span>Bairro</span>
              <select value={neigh} onChange={(e) => setNeigh(e.target.value)}>
                <option>Todos</option>
                {NEIGHBORHOODS.map((n) => <option key={n.name}>{n.name}</option>)}
                <option>Vila Anhanguera</option>
                <option>Jardim Nair Maria</option>
              </select>
            </label>
            <label className="search-field">
              <span>Até {fmtBRLshort(maxPrice)}</span>
              <input type="range" min={150000} max={3000000} step={50000} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} />
            </label>
            <button className="search-go" onClick={goSearch}>
              <Icon name="search" size={16} /> Ver imóveis
            </button>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            <div><div className="v">86</div><div className="k">Imóveis ativos</div></div>
            <div><div className="v">12</div><div className="k">Anos em Salto</div></div>
            <div><div className="v">320+</div><div className="k">Famílias atendidas</div></div>
            <div><div className="v">4,9★</div><div className="k">Avaliação Google</div></div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div className="body">
              <span className="section-num">Seleção</span>
              <h2 className="section-title">Imóveis selecionados<br/>esta semana.</h2>
              <p className="section-sub">Curadoria pessoal, atualizada toda segunda. Cada endereço aqui foi visitado e aprovado por mim antes de ser anunciado.</p>
            </div>
            <div className="ctas">
              <button className="btn btn-ghost btn-sm" onClick={() => setScreen('search')}>
                Ver todos <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
          <div className="cards">
            {featured.map((p, i) => (
              <PropCard key={p.id} p={p} onOpen={openProp} num={i+1} />
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section alt" id="about">
        <div className="wrap about-grid">
          <div className="about-photo">
            <img src={NAYTON_PHOTO} alt="Nayton Palma" data-parallax="0.1" />
            <span className="about-photo-tag">Nayton, no escritório · Centro</span>
          </div>
          <div>
            <span className="section-num">Atendimento</span>
            <h2 className="about-h">
              Conectando pessoas<br/>a <em>imóveis certos</em>.
            </h2>
            <p className="about-body">
              Sou Nayton Palma, corretor de imóveis em Salto há mais de doze anos.
              Trabalho de forma pessoal e independente: do primeiro contato à entrega
              das chaves, quem te acompanha sou eu — sem intermediários e sem
              equipe terceirizada.
            </p>
            <p className="about-body">
              Conheço cada bairro da cidade, do Centro a Itaim Guaçu — casas,
              apartamentos, condomínios fechados e chácaras. Atendo poucos clientes
              por vez para dar atenção de verdade a cada um, com calma,
              transparência e sem pressão.
            </p>
            <dl className="about-list">
              <div><dt>CRECI</dt><dd>219.483-F · SP</dd></div>
              <div><dt>Atende</dt><dd>Salto, Itu, Indaiatuba, Sorocaba</dd></div>
              <div><dt>Fala</dt><dd>Português, inglês básico</dd></div>
              <div><dt>Especialidade</dt><dd>Residencial e chácaras</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* BAIRROS */}
      <section className="section" id="neighborhoods">
        <div className="wrap">
          <div className="section-head">
            <div className="body">
              <span className="section-num">Bairros</span>
              <h2 className="section-title">Salto, rua por rua.</h2>
              <p className="section-sub">Cada bairro tem um ritmo diferente. Veja onde sua próxima casa pode estar.</p>
            </div>
          </div>
          <div className="bairros">
            {NEIGHBORHOODS.map((n) => (
              <button key={n.name} className="bairro" onClick={() => { setSearchSeed({ neigh: n.name }); setScreen('search'); }}>
                <div className="bairro-img"><img src={n.img} alt={n.name} loading="lazy" /></div>
                <div>
                  <div className="bairro-name">{n.name}</div>
                  <div className="bairro-meta">{n.listings} imóveis · {n.note}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIS */}
      <section className="section alt">
        <div className="wrap">
          <div className="section-head">
            <div className="body">
              <span className="section-num">Pessoas</span>
              <h2 className="section-title">Quem já mora<br/>em uma chave dessas.</h2>
            </div>
          </div>
          <div className="testis">
            {TESTIMONIALS.map((t, i) => (
              <div className="testi" key={i}>
                <p className="testi-quote"><span className="testi-q">“</span>{t.quote}<span className="testi-q">”</span></p>
                <div className="testi-by">
                  <div className="testi-av"><img src={t.img} alt="" /></div>
                  <div>
                    <div className="testi-name">{t.name}</div>
                    <div className="testi-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT / FOOTER */}
      <ContactFoot />
    </div>
  );
}

function ContactFoot() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('Tenho interesse em conhecer melhor seu portfólio.');
  const [topic, setTopic] = useState('Quero comprar');
  const [sent, setSent] = useState(false);
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div>
          <span className="section-num">Conversar</span>
          <h2>Vamos tomar<br/>um <em>café</em>?</h2>
        </div>
        <div className="contact-grid">
          <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <label>
              <span className="lab">Nome</span>
              <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Como te chamo?" />
            </label>
            <label>
              <span className="lab">Telefone / WhatsApp</span>
              <input value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="(11) 9 0000-0000" />
            </label>
            <label>
              <span className="lab">Sobre o que</span>
              <select value={topic} onChange={(e)=>setTopic(e.target.value)} style={{ color: '#FBF6EC' }}>
                <option style={{color:'#2A211A'}}>Quero comprar</option>
                <option style={{color:'#2A211A'}}>Quero alugar</option>
                <option style={{color:'#2A211A'}}>Quero anunciar meu imóvel</option>
                <option style={{color:'#2A211A'}}>Avaliação de imóvel</option>
              </select>
            </label>
            <label>
              <span className="lab">Mensagem</span>
              <textarea value={msg} onChange={(e)=>setMsg(e.target.value)} />
            </label>
            <button className="btn-wapp" type="submit">
              <Icon name="wapp" size={16} /> {sent ? 'Recebido — eu te ligo' : 'Enviar mensagem'}
            </button>
          </form>
          <div className="contact-side">
            <div className="contact-card">
              <span className="lab">WhatsApp direto</span>
              <div className="v">(11) 9 8765-4321</div>
              <div className="meta">Segunda a sábado · 8h às 20h</div>
            </div>
            <div className="contact-card">
              <span className="lab">Escritório</span>
              <div className="v" style={{ fontSize: 22 }}>Rua XV de Novembro, 412</div>
              <div className="meta">Centro · Salto · SP · 13320-000</div>
            </div>
            <div className="contact-card">
              <span className="lab">E-mail</span>
              <div className="v" style={{ fontSize: 22 }}>nayton@palmaimoveis.com.br</div>
              <div className="meta">Resposta no mesmo dia útil</div>
            </div>
          </div>
        </div>
        <div className="foot">
          <span>© 2026 Nayton Palma · CRECI 219.483-F</span>
          <span>Site por Casa Aberta · v1.0</span>
        </div>
      </div>
    </section>
  );
}

window.AHome = Home;
window.APropCard = PropCard;
window.AIcon = Icon;
window.ANav = Nav;
window.APROPERTIES = PROPERTIES;
window.ANEIGHBORHOODS = NEIGHBORHOODS;
window.AfmtBRL = fmtBRL;
window.AfmtBRLshort = fmtBRLshort;
window.ATYPES = TYPES;
window.AROOMS = ROOMS;
