'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Property, Transaction } from '@/types';
import { TYPES, ROOMS } from '@/data/constants';
import { fmtBRLshort } from '@/lib/format';
import { useAppContext } from '@/context/AppContext';
import PropCard from './PropCard';
import ContactFoot from '../sections/ContactFoot';
import Icon from '../ui/Icon';

const SearchMap = dynamic(() => import('./SearchMap'), { ssr: false });

export default function Search() {
  const { openProp, properties, searchSeed: seed, setSearchSeed } = useAppContext();
  const clearSeed = () => setSearchSeed(null);
  const [tx, setTx] = useState<Transaction | 'ambos'>(seed?.tx ?? 'venda');
  const [types, setTypes] = useState<Set<string>>(new Set(seed?.type ? [seed.type] : []));
  const [neighs, setNeighs] = useState<Set<string>>(new Set(seed?.neigh ? [seed.neigh] : []));
  const [bedrooms, setBedrooms] = useState<Set<number | '5+'>>( new Set());
  const [parking, setParking] = useState(0);
  const [maxSale, setMaxSale] = useState<number | null>(null);
  const [maxRent, setMaxRent] = useState<number | null>(null);
  const [view, setView] = useState<'grid' | 'map'>('grid');
  const [sort, setSort] = useState('relevant');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => { if (seed) clearSeed(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const allBairros = useMemo(() => [...new Set(properties.map((p) => p.neighborhood))], [properties]);

  const saleMax = useMemo(() => {
    const vals = properties.filter(p => p.price > 0).map(p => p.price);
    if (!vals.length) return 3_000_000;
    return Math.ceil(Math.max(...vals) / 100_000) * 100_000;
  }, [properties]);

  const rentMax = useMemo(() => {
    const vals = properties.filter(p => (p.rent ?? 0) > 0).map(p => p.rent!);
    if (!vals.length) return 15_000;
    return Math.ceil(Math.max(...vals) / 1_000) * 1_000;
  }, [properties]);

  const toggle = <T,>(set: Set<T>, fn: (s: Set<T>) => void) => (v: T) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v); else n.add(v);
    fn(n);
  };

  const filtered = useMemo(() => {
    let list = tx === 'ambos' ? properties.slice() : properties.filter((p) => p.transaction === tx);
    if (types.size) list = list.filter((p) => types.has(p.type));
    if (neighs.size) list = list.filter((p) => neighs.has(p.neighborhood));
    if (bedrooms.size) {
      list = list.filter((p) => {
        if (bedrooms.has('5+')) return p.bedrooms >= 5 || bedrooms.has(p.bedrooms);
        return bedrooms.has(p.bedrooms);
      });
    }
    if (parking > 0) list = list.filter((p) => p.parking >= parking);
    if (tx === 'aluguel') { const cap = maxRent ?? rentMax; list = list.filter(p => (p.rent ?? 0) <= cap); }
    else if (tx === 'venda') { const cap = maxSale ?? saleMax; list = list.filter(p => p.price <= cap); }

    const valOf = (p: Property) => p.transaction === 'aluguel' ? (p.rent ?? 0) * 150 : p.price;
    if (sort === 'price-asc') list = [...list].sort((a, b) => valOf(a) - valOf(b));
    if (sort === 'price-desc') list = [...list].sort((a, b) => valOf(b) - valOf(a));
    if (sort === 'area-desc') list = [...list].sort((a, b) => b.area - a.area);
    return list;
  }, [tx, types, neighs, bedrooms, parking, maxSale, maxRent, saleMax, rentMax, properties, sort]);

  const priceMin = tx === 'aluguel' ? 1_000   : 100_000;
  const priceMax = tx === 'aluguel' ? rentMax : saleMax;
  const priceVal = tx === 'aluguel' ? (maxRent ?? rentMax) : (maxSale ?? saleMax);
  const atMax    = priceVal >= priceMax;

  return (
    <div>
      <div className="search-head">
        <div className="wrap">
          <span className="eyebrow">Busca avançada</span>
          <h1>Imóveis em Salto<br />e região</h1>
          <div className="meta-row">
            <span>{filtered.length} resultados</span>
            <span>·</span>
            <span>{tx === 'venda' ? 'Para comprar' : tx === 'aluguel' ? 'Para alugar' : 'Comprar e alugar'}</span>
            {neighs.size > 0 && <><span>·</span><span>{[...neighs].join(', ')}</span></>}
          </div>
        </div>
      </div>

      <div className="wrap search-layout">
        <aside className={`filters${filtersOpen ? ' is-open' : ''}`}>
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
              {TYPES.map((t) => (
                <button key={t} className={'chip ' + (types.has(t) ? 'is-on' : '')} onClick={() => toggle(types, setTypes)(t)}>{t}</button>
              ))}
            </div>
          </div>
          {tx !== 'ambos' && (
            <div className="filter-group">
              <h4>{tx === 'aluguel' ? 'Aluguel até' : 'Preço até'}</h4>
              <div className="range">
                <span style={{ color: '#2A211A', fontFamily: 'var(--serif)', fontSize: 18 }}>
                  {atMax ? 'Qualquer' : tx === 'aluguel' ? fmtBRLshort(priceVal) + '/mês' : fmtBRLshort(priceVal)}
                </span>
              </div>
              <input
                type="range"
                min={priceMin}
                max={priceMax}
                step={tx === 'aluguel' ? 500 : 50_000}
                value={priceVal}
                onChange={e => tx === 'aluguel' ? setMaxRent(+e.target.value) : setMaxSale(+e.target.value)}
              />
            </div>
          )}
          <div className="filter-group">
            <h4>Quartos</h4>
            <div className="chip-row">
              {ROOMS.map((r) => (
                <button key={r} className={'chip ' + (bedrooms.has(r as number | '5+') ? 'is-on' : '')} onClick={() => toggle(bedrooms, setBedrooms)(r as number | '5+')}>{r}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h4>Vagas (mínimo)</h4>
            <div className="chip-row">
              {[0, 1, 2, 3, 4].map((p) => (
                <button key={p} className={'chip ' + (parking === p ? 'is-on' : '')} onClick={() => setParking(p)}>{p === 0 ? 'Qualquer' : p + '+'}</button>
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
            setTypes(new Set()); setNeighs(new Set()); setBedrooms(new Set()); setParking(0);
            setMaxSale(null); setMaxRent(null);
          }}>Limpar filtros</button>
        </aside>

        <div>
          <div className="search-filter-toggle">
            <button className={`chip${filtersOpen ? ' is-open' : ''}`} onClick={() => setFiltersOpen((o) => !o)}>
              <Icon name="sliders" size={13} />
              {filtersOpen ? 'Ocultar filtros' : 'Filtros'}
              {(types.size + neighs.size + bedrooms.size + (parking > 0 ? 1 : 0)) > 0 && (
                <span className="filter-badge">{types.size + neighs.size + bedrooms.size + (parking > 0 ? 1 : 0)}</span>
              )}
              <span className="filter-chevron"><Icon name="chevron" size={10} /></span>
            </button>
          </div>
          <div className="results-bar">
            <span className="count">{filtered.length} imóveis</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{ background: 'transparent', border: '1px solid var(--line)', borderRadius: 999, padding: '6px 12px', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-2)' }}
            >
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
              ? <div className="results-empty">Nenhum imóvel para esses filtros.<br />Tenta soltar um pouco?</div>
              : <div className="results-grid">
                  {filtered.map((p) => <PropCard key={p.id} p={p} onOpen={openProp} dense />)}
                </div>
          )}

          {view === 'map' && <SearchMap properties={filtered} onOpen={openProp} />}
        </div>
      </div>

      <ContactFoot />
    </div>
  );
}
