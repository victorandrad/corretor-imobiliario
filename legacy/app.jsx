/* Casa Aberta — Search + Details + App shell */
const { useState: useStateS, useEffect: useEffectS, useMemo: useMemoS, useRef: useRefS } = React;

/* ============================================================ */
/* SEARCH SCREEN                                                 */
/* ============================================================ */

function Search({ openProp, seed, clearSeed }) {
  const [tx, setTx] = useStateS(seed?.tx || 'venda');
  const [types, setTypes] = useStateS(new Set(seed?.type ? [seed.type] : []));
  const [neighs, setNeighs] = useStateS(new Set(seed?.neigh ? [seed.neigh] : []));
  const [bedrooms, setBedrooms] = useStateS(new Set());
  const [parking, setParking] = useStateS(0);
  const [maxPrice, setMaxPrice] = useStateS(seed?.maxPrice || 3000000);
  const [view, setView] = useStateS('grid');
  const [sort, setSort] = useStateS('relevant');

  const mapElRef = useRefS(null);
  const mapRef = useRefS(null);
  const markersRef = useRefS([]);

  useEffectS(() => { if (seed) clearSeed(); }, []);

  useEffectS(() => {
    window.__npOpenProp = (id) => {
      const p = APROPERTIES.find(x => x.id === id);
      if (p) openProp(p);
    };
    return () => { delete window.__npOpenProp; };
  }, [openProp]);

  // Initialise Leaflet map (Search "Mapa" view)
  useEffectS(() => {
    if (view !== 'map' || !mapElRef.current || !window.L) return;
    if (!mapRef.current) {
      mapRef.current = window.L.map(mapElRef.current, {
        center: [-23.2003, -47.2935],
        zoom: 13,
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: false,
      });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(mapRef.current);
    }
    // clear & rebuild markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    // Shift+scroll to zoom (page scroll otherwise)
    if (!mapElRef.current.__npWheelBound) {
      mapElRef.current.__npWheelBound = true;
      mapElRef.current.addEventListener('wheel', (e) => {
        if (e.shiftKey && mapRef.current) {
          e.preventDefault();
          e.stopPropagation();
          const dz = e.deltaY > 0 ? -0.5 : 0.5;
          mapRef.current.setZoom(mapRef.current.getZoom() + dz);
        }
      }, { passive: false, capture: true });
    }
    const pts = [];
    filtered.forEach((p) => {
      if (!p.coords) return;
      const price = p.transaction === 'aluguel' ? AfmtBRLshort(p.rent) + '/mês' : AfmtBRLshort(p.price);
      const icon = window.L.divIcon({
        className: 'np-pin',
        html: `<div class="np-pin-dot">${price}</div><div class="np-pin-stem"></div>`,
        iconSize: [90, 36],
        iconAnchor: [45, 36],
      });
      const m = window.L.marker(p.coords, { icon }).addTo(mapRef.current);
      const gmaps = `https://www.google.com/maps/search/?api=1&query=${p.coords[0]},${p.coords[1]}`;
      const dir = `https://www.google.com/maps/dir/?api=1&destination=${p.coords[0]},${p.coords[1]}`;
      m.bindPopup(`<div class="np-popup">
        <img src="${p.cover}" alt="" class="np-popup-img"/>
        <div class="np-popup-loc">${p.type} · ${p.neighborhood}</div>
        <div class="np-popup-title">${p.title}</div>
        <div class="np-popup-price">${price}</div>
        <div class="np-popup-meta">${p.bedrooms > 0 ? p.bedrooms+' dorm · ' : ''}${p.area} m²</div>
        <div class="np-popup-actions">
          <button class="np-pop-btn primary" onclick="window.__npOpenProp('${p.id}')">Ver detalhes</button>
          <a class="np-pop-btn" href="${gmaps}" target="_blank" rel="noreferrer"><i class="fa-solid fa-up-right-from-square"></i> Google Maps</a>
          <a class="np-pop-btn" href="${dir}" target="_blank" rel="noreferrer"><i class="fa-solid fa-diamond-turn-right"></i> Como chegar</a>
        </div>
      </div>`, { className: 'np-popup-wrap', maxWidth: 280 });
      markersRef.current.push(m);
      pts.push(p.coords);
    });
    if (pts.length > 0) {
      mapRef.current.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
    }
    setTimeout(() => mapRef.current && mapRef.current.invalidateSize(), 80);
  }, [view, filtered]);

  useEffectS(() => () => {
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
  }, []);

  const allBairros = useMemoS(() => {
    const s = new Set();
    APROPERTIES.forEach(p => s.add(p.neighborhood));
    return [...s];
  }, []);

  const toggle = (set, fn) => (v) => {
    const n = new Set(set);
    n.has(v) ? n.delete(v) : n.add(v);
    fn(n);
  };

  const filtered = useMemoS(() => {
    let list = tx === 'ambos' ? APROPERTIES.slice() : APROPERTIES.filter((p) => p.transaction === tx);
    if (types.size) list = list.filter((p) => types.has(p.type));
    if (neighs.size) list = list.filter((p) => neighs.has(p.neighborhood));
    if (bedrooms.size) {
      list = list.filter((p) => {
        if (bedrooms.has('5+')) return p.bedrooms >= 5 || bedrooms.has(p.bedrooms);
        return bedrooms.has(p.bedrooms);
      });
    }
    if (parking > 0) list = list.filter((p) => p.parking >= parking);
    if (tx === 'aluguel') list = list.filter((p) => (p.rent || 0) <= maxPrice/100);
    else if (tx === 'venda') list = list.filter((p) => p.price <= maxPrice);

    const valOf = (p) => p.transaction === 'aluguel' ? (p.rent || 0) * 150 : (p.price || 0);
    if (sort === 'price-asc') list = [...list].sort((a,b) => valOf(a) - valOf(b));
    if (sort === 'price-desc') list = [...list].sort((a,b) => valOf(b) - valOf(a));
    if (sort === 'area-desc') list = [...list].sort((a,b) => b.area - a.area);
    return list;
  }, [tx, types, neighs, bedrooms, parking, maxPrice, sort]);

  const priceMin = tx === 'aluguel' ? 1500 : 200000;
  const priceMax = tx === 'aluguel' ? 12000 : 3000000;
  const priceVal = tx === 'aluguel' ? Math.min(maxPrice/100, priceMax) : Math.min(maxPrice, priceMax);

  return (
    <div>
      <div className="search-head">
        <div className="wrap">
          <span className="eyebrow">Busca avançada</span>
          <h1>Imóveis em Salto<br/>e região</h1>
          <div className="meta-row">
            <span>{filtered.length} resultados</span>
            <span>·</span>
            <span>{tx === 'venda' ? 'Para comprar' : tx === 'aluguel' ? 'Para alugar' : 'Comprar e alugar'}</span>
            {neighs.size > 0 && <><span>·</span><span>{[...neighs].join(', ')}</span></>}
          </div>
        </div>
      </div>

      <div className="wrap search-layout">
        {/* FILTERS */}
        <aside className="filters">
          <div className="filter-group">
            <h4>Operação</h4>
            <div className="search-toggle" style={{ background: 'transparent' }}>
              <button className={tx === 'venda' ? 'is-on' : ''} onClick={() => setTx('venda')}>Comprar</button>
              <button className={tx === 'aluguel' ? 'is-on' : ''} onClick={() => setTx('aluguel')}>Alugar</button>
              <button className={tx === 'ambos' ? 'is-on' : ''} onClick={() => setTx('ambos')}>Ambos</button>
            </div>
          </div>
          <div className="filter-group">
            <h4>Tipo</h4>
            <div className="chip-row">
              {ATYPES.map((t) => (
                <button key={t} className={'chip ' + (types.has(t) ? 'is-on' : '')} onClick={() => toggle(types, setTypes)(t)}>{t}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h4>{tx === 'aluguel' ? 'Aluguel até' : tx === 'ambos' ? 'Preço (venda) até' : 'Preço até'}</h4>
            <div className="range">
              <span style={{ color: '#2A211A', fontFamily: 'var(--serif)', fontSize: 18 }}>
                {tx === 'aluguel' ? AfmtBRLshort(priceVal) + '/mês' : AfmtBRLshort(priceVal)}
              </span>
            </div>
            <input type="range" min={priceMin} max={priceMax} step={tx==='aluguel'?100:50000} value={priceVal} onChange={(e) => setMaxPrice(tx==='aluguel' ? +e.target.value*100 : +e.target.value)} />
          </div>
          <div className="filter-group">
            <h4>Quartos</h4>
            <div className="chip-row">
              {AROOMS.map((r) => (
                <button key={r} className={'chip ' + (bedrooms.has(r) ? 'is-on' : '')} onClick={() => toggle(bedrooms, setBedrooms)(r)}>{r}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h4>Vagas (mínimo)</h4>
            <div className="chip-row">
              {[0,1,2,3,4].map((p) => (
                <button key={p} className={'chip ' + (parking === p ? 'is-on' : '')} onClick={() => setParking(p)}>{p === 0 ? 'Qualquer' : p+'+'}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h4>Bairro</h4>
            <div className="chip-row">
              {allBairros.map((n) => (
                <button key={n} className={'chip ' + (neighs.has(n) ? 'is-on' : '')} onClick={() => toggle(neighs, setNeighs)(n)}>{n}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => {
            setTypes(new Set()); setNeighs(new Set()); setBedrooms(new Set()); setParking(0); setMaxPrice(3000000);
          }}>Limpar filtros</button>
        </aside>

        {/* RESULTS */}
        <div>
          <div className="results-bar">
            <span className="count">{filtered.length} imóveis</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} style={{
              background: 'transparent', border: '1px solid var(--line)', borderRadius: 999,
              padding: '6px 12px', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'var(--ink-2)'
            }}>
              <option value="relevant">Mais relevantes</option>
              <option value="price-asc">Preço · menor → maior</option>
              <option value="price-desc">Preço · maior → menor</option>
              <option value="area-desc">Área · maior</option>
            </select>
            <div className="view-toggle">
              <button className={view === 'grid' ? 'is-on' : ''} onClick={() => setView('grid')}>Grade</button>
              <button className={view === 'map' ? 'is-on' : ''} onClick={() => setView('map')}>Mapa</button>
            </div>
          </div>

          {view === 'grid' && (
            filtered.length === 0
              ? <div className="results-empty">Nenhum imóvel para esses filtros.<br/>Tenta soltar um pouco?</div>
              : <div className="results-grid">
                  {filtered.map((p) => (
                    <APropCard key={p.id} p={p} onOpen={openProp} dense />
                  ))}
                </div>
          )}

          {view === 'map' && (
            <div className="map leaflet-host" ref={mapElRef}></div>
          )}
        </div>
      </div>

      <ContactFoot />
    </div>
  );
}

/* ============================================================ */
/* DETAILS SCREEN                                                */
/* ============================================================ */

function Details({ prop, setScreen }) {
  const [idx, setIdx] = useStateS(0);
  const isRent = prop.transaction === 'aluguel';
  const detailMapRef = useRefS(null);
  const detailMapInst = useRefS(null);
  const go = (d) => setIdx(i => (i + d + prop.gallery.length) % prop.gallery.length);

  useEffectS(() => { setIdx(0); }, [prop.id]);

  // Detail map
  useEffectS(() => {
    if (!detailMapRef.current || !window.L || !prop.coords) return;
    if (detailMapInst.current) {
      detailMapInst.current.remove();
      detailMapInst.current = null;
    }
    const map = window.L.map(detailMapRef.current, {
      center: prop.coords,
      zoom: 15,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: false,
    });
    detailMapInst.current = map;
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);
    detailMapRef.current.addEventListener('wheel', (e) => {
      if (e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        const dz = e.deltaY > 0 ? -0.5 : 0.5;
        map.setZoom(map.getZoom() + dz);
      }
    }, { passive: false, capture: true });
    const icon = window.L.divIcon({
      className: 'np-pin',
      html: `<div class="np-pin-dot is-on">${prop.neighborhood}</div><div class="np-pin-stem"></div>`,
      iconSize: [110, 36],
      iconAnchor: [55, 36],
    });
    window.L.marker(prop.coords, { icon }).addTo(map);
    setTimeout(() => map.invalidateSize(), 80);
    return () => { map.remove(); detailMapInst.current = null; };
  }, [prop.id]);
  useEffectS(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prop]);

  const similar = APROPERTIES.filter(p => p.id !== prop.id && p.transaction === prop.transaction).slice(0,3);

  return (
    <div className="detail fade-in">
      <div className="wrap">
        <div className="crumbs">
          <button onClick={() => setScreen('home')}>Início</button>
          <span>/</span>
          <button onClick={() => setScreen('search')}>Imóveis</button>
          <span>/</span>
          <span style={{ color: 'var(--ink)' }}>{prop.neighborhood}</span>
        </div>

        <div className="detail-head">
          <div>
            <span className="loc"><Icon name="pin" size={12} /> {prop.neighborhood} · {prop.region}</span>
            <h1>{prop.title}</h1>
          </div>
          <div className="detail-actions">
            <button className="icon-btn" aria-label="Compartilhar" onClick={() => { try { navigator.share?.({ title: prop.title, url: location.href }) || navigator.clipboard?.writeText(location.href); } catch(e){} }}><Icon name="share" size={16} /></button>
            <a className="btn btn-clay btn-sm" href={`https://wa.me/5511987654321?text=${encodeURIComponent('Olá, Nayton! Tenho interesse no imóvel '+prop.title+'.')}`} target="_blank" rel="noreferrer">
              <Icon name="wapp" size={14} /> WhatsApp
            </a>
          </div>
        </div>

        {/* Carousel */}
        <div className="carousel">
          <div className="carousel-main">
            <img src={prop.gallery[idx]} alt="" key={idx} />
            <button className="carousel-nav prev" onClick={() => go(-1)} aria-label="Anterior"><Icon name="arrow" size={18}/></button>
            <button className="carousel-nav next" onClick={() => go(1)} aria-label="Próxima"><Icon name="arrow" size={18}/></button>
            <span className="carousel-counter">{idx+1} / {prop.gallery.length}</span>
          </div>
          <div className="carousel-thumbs">
            {prop.gallery.map((u, i) => (
              <button key={i} className={i === idx ? 'is-on' : ''} onClick={() => setIdx(i)} aria-label={`Foto ${i+1}`}>
                <img src={u} alt="" loading="lazy"/>
              </button>
            ))}
          </div>
        </div>

        <div className="detail-body">
          <div>
            <div className="specs">
              {prop.bedrooms > 0 && <div><div className="v">{prop.bedrooms}</div><div className="k">Dormitórios{prop.suites > 0 ? <small>{prop.suites} {prop.suites>1?'suítes':'suíte'}</small> : null}</div></div>}
              {prop.bathrooms > 0 && <div><div className="v">{prop.bathrooms}</div><div className="k">Banheiros</div></div>}
              {prop.parking > 0 && <div><div className="v">{prop.parking}</div><div className="k">Vagas</div></div>}
              <div><div className="v">{prop.area}</div><div className="k">m² úteis</div></div>
            </div>

            <h3>Sobre o imóvel</h3>
            <p>{prop.summary}</p>
            <p>
              Salto vive um bom momento: cidade arborizada, próxima a Itu e
              Indaiatuba, com infraestrutura completa e um centro histórico cuidado.
              Esse imóvel se encaixa bem em quem busca tranquilidade sem abrir mão da praticidade.
            </p>

            <h3>Características</h3>
            <ul className="feats">
              {prop.features.map((f) => <li key={f}>{f}</li>)}
            </ul>

            <h3>Localização</h3>
            <div style={{ fontSize: 14, color: 'var(--ink-2)', marginTop: 4, marginBottom: 10 }}>{prop.address || prop.neighborhood + ' · Salto/SP'}</div>
            <div className="map leaflet-host" ref={detailMapRef} style={{ aspectRatio: '2.2', marginTop: 8 }}></div>
            <div className="map-actions">
              <a className="btn btn-ghost btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${prop.coords ? prop.coords.join(',') : encodeURIComponent(prop.address || (prop.neighborhood + ', Salto SP'))}`} target="_blank" rel="noreferrer">
                <Icon name="external" size={12} /> Abrir no Google Maps
              </a>
              <a className="btn btn-ghost btn-sm" href={`https://www.google.com/maps/dir/?api=1&destination=${prop.coords ? prop.coords.join(',') : encodeURIComponent(prop.address || (prop.neighborhood + ', Salto SP'))}`} target="_blank" rel="noreferrer">
                <Icon name="route" size={12} /> Como chegar
              </a>
            </div>
          </div>

          {/* aside */}
          <aside className="aside">
            <span className="card-loc">{isRent ? 'Aluguel mensal' : 'Valor de venda'}</span>
            <div className="price">
              {isRent ? AfmtBRL(prop.rent) : AfmtBRL(prop.price)}
              <small>{isRent ? '/mês' : ''}</small>
            </div>
            {prop.condo && (
              <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>+ Condomínio {AfmtBRL(prop.condo)}/mês</div>
            )}
            <hr />
            <div className="who">
              <div className="who-av"><img src={NAYTON_PHOTO_A} alt="Nayton" /></div>
              <div>
                <div className="who-name">Nayton Palma</div>
                <div className="who-role">Corretor responsável · CRECI 219.483-F</div>
              </div>
            </div>
            <a className="btn btn-clay" href={`https://wa.me/5511987654321?text=${encodeURIComponent('Olá, Nayton! Tenho interesse no imóvel '+prop.title+'.')}`} target="_blank" rel="noreferrer">
              <Icon name="wapp" size={14} /> Conversar agora no WhatsApp
            </a>
            <a className="btn btn-ghost" href="tel:+5511987654321">
              <Icon name="phone" size={14} /> Agendar visita
            </a>
            <hr />
            <div style={{ fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.5 }}>
              Cód. <strong style={{ color: 'var(--ink)' }}>{prop.id.toUpperCase()}-NP</strong> · Atualizado hoje · Visitação com agendamento.
            </div>
          </aside>
        </div>

        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 32, marginTop: 64 }}>Talvez também te interesse</h3>
        <div className="cards" style={{ marginTop: 24 }}>
          {similar.map((p) => (
            <APropCard key={p.id} p={p} onOpen={(np) => { setScreen('details', np); }} />
          ))}
        </div>
      </div>


    </div>
  );
}

const NAYTON_PHOTO_A = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80';
const Icon = AIcon;

/* ============================================================ */
/* APP SHELL                                                     */
/* ============================================================ */

function App() {
  const [screen, _setScreen] = useStateS('home');
  const [activeProp, setActiveProp] = useStateS(null);
  const [searchSeed, setSearchSeed] = useStateS(null);

  const setScreen = (s, prop = null) => {
    _setScreen(s);
    if (prop) setActiveProp(prop);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openProp = (p) => setScreen('details', p);

  return (
    <div>
      <ANav screen={screen} setScreen={setScreen} openContact={() => {
        const doScroll = () => {
          const el = document.getElementById('contact');
          if (!el) return false;
          if (window.__lenis) {
            window.__lenis.resize();
            requestAnimationFrame(() => {
              window.__lenis.scrollTo(el, { offset: -80, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), force: true });
            });
          } else {
            window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
          }
          return true;
        };
        if (doScroll()) return;
        setScreen('home');
        const retry = (n) => {
          if (doScroll()) return;
          if (n > 0) requestAnimationFrame(() => retry(n - 1));
        };
        requestAnimationFrame(() => requestAnimationFrame(() => retry(30)));
      }} />
      {screen === 'home' && <AHome setScreen={setScreen} openProp={openProp} setSearchSeed={setSearchSeed} />}
      {screen === 'search' && <Search openProp={openProp} seed={searchSeed} clearSeed={() => setSearchSeed(null)} />}
      {screen === 'details' && activeProp && <Details prop={activeProp} setScreen={setScreen} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
