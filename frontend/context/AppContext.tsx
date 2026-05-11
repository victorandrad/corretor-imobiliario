'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ManagedContent, Property, Screen, SearchSeed } from '@/types';
import { CONTENT_STORAGE_KEY, DEFAULT_CONTENT, normalizeContent } from '@/data/content';

interface AppCtx {
  ready: boolean;
  screen: Screen;
  activeProp: Property | null;
  searchSeed: SearchSeed | null;
  content: ManagedContent;
  properties: Property[];
  setScreen: (s: Screen, prop?: Property) => void;
  openProp: (p: Property) => void;
  openContact: () => void;
  setSearchSeed: (seed: SearchSeed | null) => void;
  updateContent: (next: ManagedContent) => void;
  resetContent: () => void;
}

const AppContext = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [screen, _setScreen] = useState<Screen>('home');
  const [activeProp, setActiveProp] = useState<Property | null>(null);
  const [searchSeed, setSearchSeed] = useState<SearchSeed | null>(null);
  const [content, setContent] = useState<ManagedContent>(DEFAULT_CONTENT);
  const properties = useMemo(() => content.properties, [content.properties]);

  useEffect(() => {
    // Load from localStorage immediately (fast)
    try {
      const saved = localStorage.getItem(CONTENT_STORAGE_KEY);
      if (saved) setContent(normalizeContent(JSON.parse(saved)));
    } catch { /* ignore */ }
    // Then sync from server (authoritative)
    fetch('/api/content')
      .then(r => r.ok ? r.json() : null)
      .then((data: ManagedContent | null) => {
        if (data) {
          const c = normalizeContent(data);
          setContent(c);
          localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(c));
        }
      })
      .catch(() => { /* keep local data */ });
  }, []);

  useEffect(() => {
    const restore = () => {
      const path = window.location.pathname;
      if (path === '/imoveis') {
        _setScreen('search');
      } else if (path.startsWith('/imoveis/')) {
        const id = path.slice(9);
        const prop = properties.find(p => p.id === id);
        if (prop) { _setScreen('details'); setActiveProp(prop); }
        else _setScreen('details'); // aguarda propriedades carregarem; Details retorna null sem prop
      } else {
        _setScreen('home');
      }
    };
    restore();
    setReady(true);
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [properties]);

  useEffect(() => {
    let raf: number;
    import('lenis').then(({ default: Lenis }) => {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        lerp: 0.085,
      });
      function animate(time: number) { lenis.raf(time); raf = requestAnimationFrame(animate); }
      raf = requestAnimationFrame(animate);
      window.__lenis = lenis;
    });
    return () => {
      cancelAnimationFrame(raf);
      window.__lenis?.destroy();
      window.__lenis = undefined;
    };
  }, []);

  const setScreen = (s: Screen, prop?: Property) => {
    _setScreen(s);
    if (prop) setActiveProp(prop);
    window.scrollTo({ top: 0, behavior: 'instant' });
    const path = s === 'search' ? '/imoveis' : s === 'details' && prop ? `/imoveis/${prop.id}` : '/';
    history.pushState(null, '', path);
  };

  const openProp = (p: Property) => setScreen('details', p);

  const updateContent = (next: ManagedContent) => {
    const normalized = normalizeContent(next);
    setContent(normalized);
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(normalized));
    if (activeProp) {
      const updatedActive = normalized.properties.find((p) => p.id === activeProp.id);
      setActiveProp(updatedActive ?? null);
      if (!updatedActive && screen === 'details') setScreen('home');
    }
  };

  const resetContent = () => {
    localStorage.removeItem(CONTENT_STORAGE_KEY);
    setContent(DEFAULT_CONTENT);
    if (screen === 'details' && activeProp) {
      const defaultActive = DEFAULT_CONTENT.properties.find((p) => p.id === activeProp.id);
      setActiveProp(defaultActive ?? null);
      if (!defaultActive) setScreen('home');
    }
  };

  const openContact = () => {
    const doScroll = () => {
      const el = document.getElementById('contact');
      if (!el) return false;
      if (window.__lenis) {
        window.__lenis.resize();
        requestAnimationFrame(() =>
          window.__lenis?.scrollTo(el, { offset: -80, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4), force: true })
        );
      } else {
        window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
      }
      return true;
    };
    if (doScroll()) return;
    setScreen('home');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const retry = (n: number) => {
          if (doScroll()) return;
          if (n > 0) requestAnimationFrame(() => retry(n - 1));
        };
        retry(30);
      })
    );
  };

  return (
    <AppContext.Provider value={{ ready, screen, activeProp, searchSeed, content, properties, setScreen, openProp, openContact, setSearchSeed, updateContent, resetContent }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
