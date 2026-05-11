'use client';

import { type FormEvent, useState } from 'react';
import { SITE, whatsappUrl } from '@/data/site';
import Icon from '../ui/Icon';

export default function ContactFoot() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('Tenho interesse em conhecer melhor seu portfólio.');
  const [topic, setTopic] = useState('Quero comprar');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = [
      `Olá, Nayton! ${topic}.`,
      name.trim() ? `Nome: ${name.trim()}` : null,
      phone.trim() ? `Telefone: ${phone.trim()}` : null,
      msg.trim() ? `Mensagem: ${msg.trim()}` : null,
    ].filter(Boolean).join('\n');

    setSent(true);
    window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div>
          <span className="section-num">Conversar</span>
          <h2>Vamos tomar<br />um <em>café</em>?</h2>
        </div>
        <div className="contact-grid">
          <form className="contact-form" onSubmit={handleSubmit}>
            <label>
              <span className="lab">Nome</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como te chamo?" autoComplete="name" />
            </label>
            <label>
              <span className="lab">Telefone / WhatsApp</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(11) 9 0000-0000" autoComplete="tel" inputMode="tel" />
            </label>
            <label>
              <span className="lab">Sobre o que</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} style={{ color: '#FBF6EC' }}>
                <option style={{ color: '#2A211A' }}>Quero comprar</option>
                <option style={{ color: '#2A211A' }}>Quero alugar</option>
                <option style={{ color: '#2A211A' }}>Quero anunciar meu imóvel</option>
                <option style={{ color: '#2A211A' }}>Avaliação de imóvel</option>
              </select>
            </label>
            <label>
              <span className="lab">Mensagem</span>
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} />
            </label>
            <button className="btn-wapp" type="submit">
              <Icon name="wapp" size={16} /> {sent ? 'Abrindo WhatsApp...' : 'Enviar mensagem'}
            </button>
          </form>
          <div className="contact-side">
            <div className="contact-card">
              <span className="lab">WhatsApp direto</span>
              <div className="v">{SITE.phoneDisplay}</div>
              <div className="meta">{SITE.officeHours}</div>
            </div>
            <div className="contact-card">
              <span className="lab">Escritório</span>
              <div className="v" style={{ fontSize: 22 }}>{SITE.addressLine}</div>
              <div className="meta">{SITE.district} · {SITE.city} · {SITE.state} · {SITE.postalCode}</div>
            </div>
            <div className="contact-card">
              <span className="lab">E-mail</span>
              <div className="v" style={{ fontSize: 22 }}>{SITE.email}</div>
              <div className="meta">Resposta no mesmo dia útil</div>
            </div>
          </div>
        </div>
        <div className="foot">
          <span>© 2026 {SITE.name} · {SITE.creciLabel}</span>
          <span>{SITE.studioCredit}</span>
        </div>
      </div>
    </section>
  );
}
