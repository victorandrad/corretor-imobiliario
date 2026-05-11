'use client';

import { useEffect, useState } from 'react';
import { TYPES } from '@/data/constants';
import { fmtBRLshort } from '@/lib/format';
import { useAppContext } from '@/context/AppContext';
import Icon from '../ui/Icon';
import PropCard from '../property/PropCard';
import ContactFoot from './ContactFoot';

export default function Home() {
  const { content, properties, setScreen, openProp, openContact, setSearchSeed } = useAppContext();
  const [tx, setTx] = useState<'venda' | 'aluguel' | 'ambos'>('venda');
  const [type, setType] = useState('Todos');
  const [neigh, setNeigh] = useState('Todos');
  const [maxPrice, setMaxPrice] = useState(2000000);

  const { home, neighborhoods, testimonials, naytonPhoto } = content;
  const featured = properties.filter((p) => p.featured).slice(0, 6);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = document.querySelectorAll<HTMLElement>('[data-parallax]');
    let raf = 0;
    const apply = () => {
      raf = 0;
      const vh = window.innerHeight;
      els.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.15');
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
                <span className="hero-meta-rule" aria-hidden="true" />
                <span className="hero-meta-text">{home.heroEyebrowLeft}</span>
                <span className="hero-meta-dot" aria-hidden="true">·</span>
                <span className="hero-meta-text">{home.heroEyebrowRight}</span>
              </div>
              <h1>{home.heroTitleTop}<br />{home.heroTitleBottom} <em>{home.heroTitleEmphasis}</em>.</h1>
              <p className="hero-lede">{home.heroLead}</p>
              <div className="hero-actions">
                <button className="btn btn-clay" onClick={() => setScreen('search')}>{home.heroPrimaryCta}</button>
                <button className="btn btn-ghost" onClick={openContact}>
                  <Icon name="wapp" size={14} /> {home.heroSecondaryCta}
                </button>
              </div>
            </div>
            <aside className="hero-info">
              <div className="hero-info-head">
                <span className="hero-info-kicker">Como posso ajudar</span>
                <span className="hero-info-rule" aria-hidden="true" />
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
                <div><dt>Cobertura</dt><dd>Salto, Itu e Indaiatuba</dd></div>
                <div><dt>Atendimento</dt><dd>Pessoal, do contato à chave</dd></div>
                <div><dt>Resposta</dt><dd>Em até 2h, dias úteis</dd></div>
              </dl>
            </aside>
          </div>

          {/* Search bar */}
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
                {neighborhoods.map((n) => <option key={n.name}>{n.name}</option>)}
                <option>Vila Anhanguera</option>
                <option>Jardim Nair Maria</option>
              </select>
            </label>
            <label className="search-field">
              <span>Até {fmtBRLshort(maxPrice)}</span>
              <input
                type="range" min={150000} max={3000000} step={50000}
                value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)}
              />
            </label>
            <button className="search-go" onClick={goSearch}>
              <Icon name="search" size={16} /> Ver imóveis
            </button>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            {home.stats.map((stat) => (
              <div key={`${stat.value}-${stat.label}`}><div className="v">{stat.value}</div><div className="k">{stat.label}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div className="body">
              <span className="section-num">{home.featuredKicker}</span>
              <h2 className="section-title">{home.featuredTitle.split('\n').map((line, i) => <span key={line}>{i > 0 && <br />}{line}</span>)}</h2>
              <p className="section-sub">{home.featuredSubtitle}</p>
            </div>
            <div className="ctas">
              <button className="btn btn-ghost btn-sm" onClick={() => setScreen('search')}>
                Ver todos <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
          <div className="cards">
            {featured.map((p, i) => (
              <PropCard key={p.id} p={p} onOpen={openProp} num={i + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section alt" id="about">
        <div className="wrap about-grid">
          <div className="about-photo">
            { }
            <img src={naytonPhoto} alt="Nayton Palma" data-parallax="0.1" />
            <span className="about-photo-tag">{home.aboutPhotoTag}</span>
          </div>
          <div>
            <span className="section-num">{home.aboutKicker}</span>
            <h2 className="about-h">
              {home.aboutTitle.split('\n').map((line, i) => <span key={line}>{i > 0 && <br />}{line} </span>)}<em>{home.aboutTitleEmphasis}</em>.
            </h2>
            {home.aboutParagraphs.map((paragraph) => (
              <p className="about-body" key={paragraph}>{paragraph}</p>
            ))}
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
            {neighborhoods.map((n) => (
              <button
                key={n.name}
                className="bairro"
                onClick={() => { setSearchSeed({ neigh: n.name }); setScreen('search'); }}
              >
                <div className="bairro-img">
                  { }
                  <img src={n.img} alt={n.name} loading="lazy" />
                </div>
                <div>
                  <div className="bairro-name">{n.name}</div>
                  <div className="bairro-meta">{n.listings} imóveis · {n.note}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section alt">
        <div className="wrap">
          <div className="section-head">
            <div className="body">
              <span className="section-num">Pessoas</span>
              <h2 className="section-title">Quem já mora<br />em uma chave dessas.</h2>
            </div>
          </div>
          <div className="testis">
            {testimonials.map((t, i) => (
              <div className="testi" key={i}>
                <p className="testi-quote"><span className="testi-q">&ldquo;</span>{t.quote}<span className="testi-q">&rdquo;</span></p>
                <div className="testi-by">
                  <div className="testi-av">
                    { }
                    <img src={t.img} alt="" />
                  </div>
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

      <ContactFoot />
    </div>
  );
}
