'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function Intro() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('np_intro_seen')) return;
    if (window.location.pathname.startsWith('/imoveis/')) return;
    sessionStorage.setItem('np_intro_seen', '1');
    document.body.classList.add('intro-locked');
    setVisible(true);
    const t1 = setTimeout(() => setLeaving(true), 5500);
    const t2 = setTimeout(() => {
      setVisible(false);
      document.body.classList.remove('intro-locked');
    }, 6500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!visible) return null;

  return (
    <div id="intro" aria-hidden="true" className={leaving ? 'is-leaving' : ''}>
      <div className="intro-bg" aria-hidden="true" />
      <div className="intro-grain" aria-hidden="true" />
      <div className="intro-stage">
        <div className="intro-marker">
          <span className="intro-marker-dot" />
          <span className="intro-marker-text">EST · MMXIII</span>
          <span className="intro-marker-dot" />
        </div>
        <div className="intro-logo-wrap">
          <span className="intro-glow" aria-hidden="true" />
          { }
          <Image src="/logo-np.png" alt="" width={176} height={64} className="intro-logo" priority />
        </div>
        <div className="intro-rule-row">
          <span className="intro-rule" />
          <span className="intro-monogram">N · P</span>
          <span className="intro-rule" />
        </div>
        <div className="intro-name">Nayton Palma</div>
        <div className="intro-tagline"><em>Corretagem residencial</em> em Salto e região</div>
        <div className="intro-foot">
          <span>CRECI 219.483-F</span>
          <span className="intro-foot-sep">·</span>
          <span>Salto · São Paulo</span>
        </div>
      </div>
    </div>
  );
}
