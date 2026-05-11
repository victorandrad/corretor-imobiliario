import { ImageResponse } from 'next/og';
import { SITE } from '@/data/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0B0906',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0,
          padding: '0 80px',
        }}
      >
        {/* Monogram */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 36 }}>
          <div style={{ width: 60, height: 1, background: '#C8A23A', opacity: 0.5 }} />
          <div style={{ color: '#C8A23A', fontSize: 22, letterSpacing: '0.35em', fontFamily: 'serif' }}>
            N · P
          </div>
          <div style={{ width: 60, height: 1, background: '#C8A23A', opacity: 0.5 }} />
        </div>

        {/* Name */}
        <div
          style={{
            color: '#FAF8F5',
            fontSize: 88,
            fontFamily: 'serif',
            fontWeight: 400,
            letterSpacing: '-0.01em',
            lineHeight: 1,
            marginBottom: 20,
          }}
        >
          Nayton Palma
        </div>

        {/* Subtitle */}
        <div
          style={{
            color: '#C8A23A',
            fontSize: 28,
            fontFamily: 'sans-serif',
            fontWeight: 400,
            letterSpacing: '0.12em',
            marginBottom: 48,
          }}
        >
          CORRETOR DE IMÓVEIS · SALTO/SP
        </div>

        {/* Description */}
        <div
          style={{
            color: '#8A7F72',
            fontSize: 22,
            fontFamily: 'sans-serif',
            textAlign: 'center',
            lineHeight: 1.5,
            maxWidth: 780,
          }}
        >
          {SITE.description}
        </div>

        {/* CRECI */}
        <div
          style={{
            position: 'absolute',
            bottom: 40,
            color: '#4A4540',
            fontSize: 18,
            fontFamily: 'monospace',
            letterSpacing: '0.12em',
          }}
        >
          {SITE.creciLabel}
        </div>
      </div>
    ),
    { ...size },
  );
}
