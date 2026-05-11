'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Property, Screen } from '@/types';
import { SITE } from '@/data/site';
import { fmtBRLshort, normalize } from '@/lib/format';
import { useAppContext } from '@/context/AppContext';
import Icon from '../ui/Icon';

const links: [Screen | 'about' | 'neighborhoods' | 'contact', string][] = [
  ['home', 'Início'],
  ['search', 'Imóveis'],
  ['neighborhoods', 'Bairros'],
  ['about', 'Sobre'],
  ['contact', 'Contato'],
];

const ANCHOR_IDS = new Set(['about', 'neighborhoods', 'contact']);

const hrefFor = (id: string) => {
  if (id === 'search') return '/imoveis';
  if (id === 'home') return '/';
  return `/#${id}`;
};

export default function Nav() {
  const { screen, setScreen, openContact, openProp, properties } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const navOffset = () => -((document.querySelector('.nav') as HTMLElement | null)?.offsetHeight ?? 80) - 8;

  const scrollTo = (el: HTMLElement) => {
    const offset = navOffset();
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    } else {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset + offset, behavior: 'smooth' });
    }
  };

  const tryScroll = (id: string, retries: number) => {
    const el = document.getElementById(id);
    if (el) scrollTo(el);
    else if (retries > 0) requestAnimationFrame(() => tryScroll(id, retries - 1));
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    handleClick(id);
  };

  const handleClick = (id: string) => {
    setMobileOpen(false);
    if (id === 'contact') { openContact(); return; }

    if (ANCHOR_IDS.has(id)) {
      const el = document.getElementById(id);
      if (el) {
        tryScroll(id, 0);
      } else {
        setScreen('home');
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const retry = (n: number) => {
              const target = document.getElementById(id);
              if (target) {
                if (window.__lenis) window.__lenis.resize();
                requestAnimationFrame(() => {
                  const offset = navOffset();
                  if (window.__lenis) {
                    window.__lenis.scrollTo(target, { offset, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4), force: true });
                  } else {
                    window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset + offset, behavior: 'smooth' });
                  }
                });
              } else if (n > 0) {
                requestAnimationFrame(() => retry(n - 1));
              }
            };
            retry(30);
          })
        );
      }
      return;
    }

    if (id === 'home') {
      if (screen === 'home') {
        if (window.__lenis) {
          window.__lenis.scrollTo(0, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        setScreen('home');
        setTimeout(() => {
          if (window.__lenis) { window.__lenis.scrollTo(0, { immediate: true }); } else { window.scrollTo(0, 0); }
        }, 0);
      }
      return;
    }

    setScreen(id as Screen);
    setTimeout(() => {
      if (window.__lenis) {
        window.__lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }, 0);
  };

  const searchResults = useMemo(() => {
    const q = normalize(searchQuery.trim());
    if (!q) return [];
    return properties.filter(p =>
      normalize(p.title).includes(q) ||
      normalize(p.neighborhood).includes(q) ||
      normalize(p.type).includes(q) ||
      normalize(p.region).includes(q) ||
      normalize(p.summary).includes(q) ||
      normalize(p.address).includes(q) ||
      p.features.some(f => normalize(f).includes(q))
    ).slice(0, 6);
  }, [properties, searchQuery]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [searchOpen]);

  const handleSelectResult = (p: Property) => {
    setSearchOpen(false);
    setSearchQuery('');
    setMobileOpen(false);
    openProp(p);
  };

  return (
    <nav className="nav">
      <div className="nav-inner">
        <button
          className="brand"
          onClick={() => handleClick('home')}
          aria-label="Nayton Palma · ir para o início"
          style={{ background: 'none', border: 0, padding: 0, display: 'flex', alignItems: 'center' }}
        >
          <Image
            src="/logo-np.png"
            alt={SITE.name}
            width={176}
            height={64}
            priority
            style={{ height: 44, width: 'auto', display: 'block' }}
          />
        </button>
        <div className="nav-links">
          {links.map(([id, label]) => (
            <a
              key={id}
              href={hrefFor(id)}
              className={screen === id || (id === 'home' && screen === 'home') ? 'is-active' : ''}
              onClick={(e) => handleLink(e, id)}
            >
              {label}
            </a>
          ))}
        </div>
        <div className="nav-cta">
          {/* Desktop search */}
          <div className="nav-search" ref={searchRef}>
            {!searchOpen ? (
              <button className="nav-search-btn" onClick={() => setSearchOpen(true)} aria-label="Buscar imóvel">
                <Icon name="search" size={14} />
              </button>
            ) : (
              <>
                <input
                  ref={inputRef}
                  className="nav-search-input"
                  placeholder="Buscar imóvel..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); } }}
                />
                {searchResults.length > 0 && (
                  <div className="nav-search-results">
                    {searchResults.map(p => (
                      <button key={p.id} className="nav-search-result" onClick={() => handleSelectResult(p)}>
                        <img src={p.cover} alt={p.title} />
                        <div className="nav-search-result-info">
                          <div className="nav-search-result-title">{p.title}</div>
                          <div className="nav-search-result-meta">{p.neighborhood} · {p.type}</div>
                        </div>
                        <span className="nav-search-result-price">
                          {fmtBRLshort(p.transaction === 'aluguel' ? p.rent! : p.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {searchQuery.trim() && searchResults.length === 0 && (
                  <div className="nav-search-results nav-search-empty">
                    Nenhum imóvel encontrado.
                  </div>
                )}
              </>
            )}
          </div>

          <button className="btn btn-ghost btn-sm nav-cta-phone" onClick={openContact}>
            <Icon name="phone" size={14} /> {SITE.phoneDisplay}
          </button>
          <button className="btn btn-clay btn-sm nav-cta-search" onClick={() => setScreen('search')}>
            Buscar imóvel
          </button>
          <button
            className="nav-hamburger"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={18} />
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="nav-mobile">
          {/* Mobile search */}
          <div className="nav-mobile-search">
            <Icon name="search" size={13} />
            <input
              ref={mobileInputRef}
              placeholder="Buscar imóvel..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery.trim() && (
              <button className="nav-mobile-search-clear" onClick={() => setSearchQuery('')}>
                <Icon name="close" size={11} />
              </button>
            )}
          </div>
          {searchQuery.trim() && searchResults.length > 0 && (
            <div className="nav-mobile-search-results">
              {searchResults.map(p => (
                <button key={p.id} className="nav-search-result" onClick={() => handleSelectResult(p)}>
                  <img src={p.cover} alt={p.title} />
                  <div className="nav-search-result-info">
                    <div className="nav-search-result-title">{p.title}</div>
                    <div className="nav-search-result-meta">{p.neighborhood} · {p.type}</div>
                  </div>
                  <span className="nav-search-result-price">
                    {fmtBRLshort(p.transaction === 'aluguel' ? p.rent! : p.price)}
                  </span>
                </button>
              ))}
            </div>
          )}
          {searchQuery.trim() && searchResults.length === 0 && (
            <div className="nav-search-empty">Nenhum imóvel encontrado.</div>
          )}
          {links.map(([id, label]) => (
            <a
              key={id}
              href={hrefFor(id)}
              className={screen === id || (id === 'home' && screen === 'home') ? 'is-active' : ''}
              onClick={(e) => handleLink(e, id)}
            >
              {label}
            </a>
          ))}
          <div className="nav-mobile-ctas">
            <button className="btn btn-ghost btn-sm" onClick={() => { openContact(); setMobileOpen(false); }}>
              <Icon name="phone" size={14} /> {SITE.phoneDisplay}
            </button>
            <button className="btn btn-clay btn-sm" onClick={() => { setScreen('search'); setMobileOpen(false); }}>
              Buscar imóvel
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
