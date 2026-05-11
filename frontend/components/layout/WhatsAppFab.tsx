'use client';

import { useEffect, useState } from 'react';
import { whatsappUrl } from '@/data/site';

const DEFAULT_MSG = 'Olá, Nayton! Vi seu site e gostaria de conversar sobre imóveis.';

export default function WhatsAppFab() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const introSeen = sessionStorage.getItem('np_intro_seen');
    const introActive = !introSeen && !window.location.pathname.startsWith('/imoveis/');
    if (!introActive) { setVisible(true); return; }
    const t = setTimeout(() => setVisible(true), 6500);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <a
      className="np-wapp-fab"
      href={whatsappUrl(DEFAULT_MSG)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
    >
      <span className="np-wapp-fab-pulse" aria-hidden="true" />
      <i className="fa-brands fa-whatsapp" aria-hidden="true" />
      <span className="np-wapp-fab-tip">Fale no WhatsApp</span>
    </a>
  );
}
