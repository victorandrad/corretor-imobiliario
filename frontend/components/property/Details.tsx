'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { SITE, whatsappUrl } from '@/data/site';
import { fmtBRL } from '@/lib/format';
import { useAppContext } from '@/context/AppContext';
import Icon from '../ui/Icon';
import PropCard from './PropCard';

const DetailMap = dynamic(() => import('./DetailMap'), { ssr: false });

export default function Details() {
  const { activeProp: prop, content, properties, setScreen, openProp } = useAppContext();
  const [idx, setIdx] = useState(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const galleryLength = prop?.gallery.length ?? 0;
  const go = (d: number) => {
    if (galleryLength === 0) return;
    setIdx((i) => (i + d + galleryLength) % galleryLength);
  };

  useEffect(() => { setIdx(0); }, [prop?.id]);

  useEffect(() => {
    if (!prop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prop]); // eslint-disable-line react-hooks/exhaustive-deps

  const onThumbMouseDown = (e: React.MouseEvent) => {
    const el = thumbsRef.current; if (!el) return;
    drag.current = { active: true, startX: e.pageX - el.offsetLeft, scrollLeft: el.scrollLeft, moved: false };
    el.style.cursor = 'grabbing';
  };
  const onThumbMouseMove = (e: React.MouseEvent) => {
    if (!drag.current.active) return;
    const el = thumbsRef.current; if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const delta = x - drag.current.startX;
    if (Math.abs(delta) > 4) drag.current.moved = true;
    el.scrollLeft = drag.current.scrollLeft - delta;
  };
  const onThumbMouseUp = () => {
    drag.current.active = false;
    if (thumbsRef.current) thumbsRef.current.style.cursor = '';
  };

  if (!prop) return null;

  const isRent = prop.transaction === 'aluguel';
  const similar = properties.filter((p) => p.id !== prop.id && p.transaction === prop.transaction).slice(0, 3);
  const mapsQuery = prop.coords ? prop.coords.join(',') : encodeURIComponent(prop.address);
  const propMessage = `Olá, Nayton! Tenho interesse no imóvel ${prop.title}. Código ${prop.id.toUpperCase()}-NP.`;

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
            <button
              className="icon-btn"
              aria-label="Compartilhar"
              onClick={() => {
                try {
                  if (navigator.share) {
                    navigator.share({ title: prop.title, url: location.href }).catch(() => {});
                  } else {
                    void navigator.clipboard?.writeText(location.href);
                  }
                } catch { /* silent */ }
              }}
            >
              <Icon name="share" size={16} />
            </button>
            <a
              className="btn btn-clay btn-sm"
              href={whatsappUrl(propMessage)}
              target="_blank" rel="noreferrer"
            >
              <Icon name="wapp" size={14} /> WhatsApp
            </a>
          </div>
        </div>

        {/* Carousel */}
        <div className="carousel">
          <div className="carousel-main">
            { }
            <img src={prop.gallery[idx]} alt="" key={idx} />
            <button className="carousel-nav prev" onClick={() => go(-1)} aria-label="Anterior"><Icon name="arrow" size={18} /></button>
            <button className="carousel-nav next" onClick={() => go(1)} aria-label="Próxima"><Icon name="arrow" size={18} /></button>
            <span className="carousel-counter">{idx + 1} / {prop.gallery.length}</span>
          </div>
          <div
            className="carousel-thumbs"
            ref={thumbsRef}
            onMouseDown={onThumbMouseDown}
            onMouseMove={onThumbMouseMove}
            onMouseUp={onThumbMouseUp}
            onMouseLeave={onThumbMouseUp}
          >
            {prop.gallery.map((u, i) => (
              <button
                key={i}
                className={i === idx ? 'is-on' : ''}
                onClick={() => { if (!drag.current.moved) setIdx(i); }}
                aria-label={`Foto ${i + 1}`}
              >
                <img src={u} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <div className="detail-body">
          <div>
            <div className="specs">
              {prop.bedrooms > 0 && (
                <div>
                  <div className="v">{prop.bedrooms}</div>
                  <div className="k">Dormitórios{prop.suites > 0 ? <small>{prop.suites} {prop.suites > 1 ? 'suítes' : 'suíte'}</small> : null}</div>
                </div>
              )}
              {prop.bathrooms > 0 && <div><div className="v">{prop.bathrooms}</div><div className="k">Banheiros</div></div>}
              {prop.parking > 0 && <div><div className="v">{prop.parking}</div><div className="k">Vagas</div></div>}
              <div><div className="v">{prop.area}</div><div className="k">m² úteis</div></div>
            </div>

            <h3>Sobre o imóvel</h3>
            <p>{prop.summary}</p>
            <p>
              Salto vive um bom momento: cidade arborizada, próxima a Itu e Indaiatuba,
              com infraestrutura completa e um centro histórico cuidado. Esse imóvel se
              encaixa bem em quem busca tranquilidade sem abrir mão da praticidade.
            </p>

            <h3>Características</h3>
            <ul className="feats">
              {prop.features.map((f) => <li key={f}>{f}</li>)}
            </ul>

            <h3>Localização</h3>
            <div style={{ fontSize: 14, color: 'var(--ink-2)', marginTop: 4, marginBottom: 10 }}>
              {prop.address || prop.neighborhood + ' · Salto/SP'}
            </div>
            <DetailMap prop={prop} />
            <div className="map-actions">
              <a className="btn btn-ghost btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`} target="_blank" rel="noreferrer">
                <Icon name="external" size={12} /> Abrir no Google Maps
              </a>
              <a className="btn btn-ghost btn-sm" href={`https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`} target="_blank" rel="noreferrer">
                <Icon name="route" size={12} /> Como chegar
              </a>
            </div>
          </div>

          <aside className="aside">
            <span className="card-loc">{isRent ? 'Aluguel mensal' : 'Valor de venda'}</span>
            <div className="price">
              {isRent ? fmtBRL(prop.rent!) : fmtBRL(prop.price)}
              <small>{isRent ? '/mês' : ''}</small>
            </div>
            {prop.condo && (
              <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>+ Condomínio {fmtBRL(prop.condo)}/mês</div>
            )}
            <hr />
            <div className="who">
              <div className="who-av">
                { }
                <img src={content.naytonPhoto.replace('w=900', 'w=400')} alt="Nayton" />
              </div>
              <div>
                <div className="who-name">{SITE.name}</div>
                <div className="who-role">Corretor responsável · {SITE.creciLabel}</div>
              </div>
            </div>
            <a
              className="btn btn-clay"
              href={whatsappUrl(propMessage)}
              target="_blank" rel="noreferrer"
            >
              <Icon name="wapp" size={14} /> Conversar agora no WhatsApp
            </a>
            <a className="btn btn-ghost" href={`tel:${SITE.phoneHref}`}>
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
            <PropCard key={p.id} p={p} onOpen={openProp} />
          ))}
        </div>
      </div>
    </div>
  );
}
