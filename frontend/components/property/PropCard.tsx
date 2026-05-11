'use client';

import type { Property } from '@/types';
import { fmtBRLshort } from '@/lib/format';

interface Props {
  p: Property;
  onOpen: (p: Property) => void;
  dense?: boolean;
  num?: number;
}

export default function PropCard({ p, onOpen, dense = false, num }: Props) {
  const isRent = p.transaction === 'aluguel';
  return (
    <button className="card fade-in" onClick={() => onOpen(p)}>
      <div className="card-img">
        { }
        <img src={p.cover} alt={p.title} loading="lazy" />
        {num != null && <span className="card-num">{String(num).padStart(2, '0')}</span>}
        <span className="card-tx">{isRent ? 'Para alugar' : 'À venda'}</span>
      </div>
      <div className="card-body">
        <div className="card-loc-line">
          <span className="card-loc">{p.neighborhood}</span>
          <span className="card-loc-sep" />
          <span className="card-region">{p.type}</span>
        </div>
        <h3 className="card-title" style={dense ? { fontSize: 22 } : undefined}>{p.title}</h3>
        <div className="card-foot">
          <span className="card-specs-mini">
            {p.bedrooms > 0 && `${p.bedrooms} dorm`}
            {p.bedrooms > 0 && (p.bathrooms > 0 || p.parking > 0 || p.area) && ' · '}
            {p.bathrooms > 0 && `${p.bathrooms} banh`}
            {p.bathrooms > 0 && (p.parking > 0 || p.area) && ' · '}
            {p.parking > 0 && `${p.parking} ${p.parking > 1 ? 'vagas' : 'vaga'}`}
            {p.parking > 0 && p.area && ' · '}
            {p.area && `${p.area} m²`}
          </span>
          <span className="card-price">
            {isRent ? fmtBRLshort(p.rent!) : fmtBRLshort(p.price)}
            <small>{isRent ? '/mês' : ''}</small>
          </span>
        </div>
      </div>
    </button>
  );
}
