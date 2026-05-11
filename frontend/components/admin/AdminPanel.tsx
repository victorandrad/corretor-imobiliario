'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const LocationPicker = dynamic(() => import('./LocationPicker'), { ssr: false });
import type { HomeContent, ManagedContent, Neighborhood, Property, Testimonial, Transaction } from '@/types';
import { DEFAULT_CONTENT, normalizeContent } from '@/data/content';
import { TYPES } from '@/data/constants';

type Tab = 'site' | 'properties' | 'neighborhoods' | 'testimonials';
type ToastType = 'ok' | 'err' | 'warn';
interface Toast { id: number; type: ToastType; msg: string; }

const emptyProperty = (id: string): Property => ({
  id, title: 'Novo imóvel', neighborhood: 'Centro', region: 'Salto · SP',
  type: 'Casa', transaction: 'venda', price: 0, rent: null, condo: null,
  bedrooms: 0, suites: 0, bathrooms: 0, parking: 0, area: 0, land: null,
  featured: false, summary: '', features: [], cover: '', gallery: [],
  coords: [-23.2003, -47.2935], address: '', mapLabel: '',
});

const toNullableNumber = (v: string) => v === '' ? null : Number(v);
const genId = () => `im-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

// ── Field components ──────────────────────────────────────────────────────────

function Field({ label, value, onChange, wide }: { label: string; value: string; onChange: (v: string) => void; wide?: boolean }) {
  return (
    <label className={`admin-field${wide ? ' admin-field-wide' : ''}`}>
      <span>{label}</span>
      <input value={value} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      <input type="number" value={value ?? ''} onChange={e => onChange(toNullableNumber(e.target.value))} />
    </label>
  );
}

function CurrencyField({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  const fmt = (n: number) => n.toLocaleString('pt-BR');
  const [text, setText] = useState(() => value != null ? fmt(value) : '');
  const lastNum = useRef(value);
  if (value !== lastNum.current) {
    lastNum.current = value;
    setText(value != null ? fmt(value) : '');
  }
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '');
    const num = digits === '' ? null : Number(digits);
    lastNum.current = num;
    setText(num != null ? fmt(num) : '');
    onChange(num);
  };
  return (
    <label className="admin-field">
      <span>{label}</span>
      <div className="admin-currency-wrap">
        <span className="admin-currency-symbol">R$</span>
        <input value={text} onChange={handleChange} placeholder="0" inputMode="numeric" />
      </div>
    </label>
  );
}

function AreaField({ label, value, onChange, rows = 4, wide }: { label: string; value: string; onChange: (v: string) => void; rows?: number; wide?: boolean }) {
  return (
    <label className={`admin-field${wide ? ' admin-field-wide' : ''}`}>
      <span>{label}</span>
      <textarea value={value} rows={rows} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

// Textarea para listas separadas por linha — atualiza o parent a cada tecla mas mantém raw local
// para que linhas vazias intermediárias (Enter) não sumam enquanto o usuário digita.
function LinesField({ label, value, onChange, rows = 6, wide }: { label: string; value: string[]; onChange: (v: string[]) => void; rows?: number; wide?: boolean }) {
  const joined = value.join('\n');
  const [raw, setRaw] = useState(joined);
  const lastJoined = useRef(joined);
  // Sincroniza de fora (ex: troca de imóvel) — ignora re-renders causados pelo próprio onChange
  if (joined !== lastJoined.current) {
    lastJoined.current = joined;
    setRaw(joined);
  }
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newRaw = e.target.value;
    setRaw(newRaw);
    const lines = newRaw.split('\n').map(s => s.trim()).filter(Boolean);
    lastJoined.current = lines.join('\n'); // evita que o parent sobrescreva raw
    onChange(lines);
  };
  return (
    <label className={`admin-field${wide ? ' admin-field-wide' : ''}`}>
      <span>{label}</span>
      <textarea value={raw} rows={rows} onChange={handleChange} />
    </label>
  );
}

async function uploadFile(file: File): Promise<string | null> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: form });
  const data = await res.json();
  return res.ok ? (data.url as string) : null;
}

function ImageField({ label, value, onChange, wide, onError }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  wide?: boolean;
  onError?: (msg: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      if (url) onChange(url);
      else onError?.('Erro ao enviar imagem. Tente novamente.');
    } catch {
      onError?.('Erro de conexão ao enviar imagem.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className={`admin-field${wide ? ' admin-field-wide' : ''}`}>
      <span>{label}</span>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
      {value
        ? (
          <div className="admin-image-uploaded">
            <img src={value} alt="" className="admin-image-preview" />
            <button type="button" className="admin-btn ghost admin-upload-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <span className="admin-spinner admin-spinner-ink" /> : '↑ Trocar'}
            </button>
          </div>
        ) : (
          <button type="button" className="admin-image-pick" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <><span className="admin-spinner admin-spinner-ink" /><span>Enviando…</span></> : <><span className="admin-image-pick-icon">+</span><span>Selecionar imagem</span></>}
          </button>
        )}
    </div>
  );
}

function GalleryField({ value, onChange, onError }: {
  value: string[];
  onChange: (v: string[]) => void;
  onError?: (msg: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);

  const handleFiles = async (files: FileList) => {
    const list = Array.from(files);
    setPending(list.length);

    const urls = await Promise.all(
      list.map(async file => {
        try {
          const url = await uploadFile(file);
          if (!url) onError?.(`"${file.name}" não pôde ser enviado.`);
          return url;
        } catch {
          onError?.(`Erro de conexão ao enviar "${file.name}".`);
          return null;
        } finally {
          setPending(p => p - 1);
        }
      })
    );

    const added = urls.filter((u): u is string => u !== null);
    if (added.length) onChange([...value, ...added]);
    if (fileRef.current) fileRef.current.value = '';
  };

  const remove = (i: number) => onChange(value.filter((_, j) => j !== i));

  return (
    <div className="admin-field admin-field-wide">
      <span>Galeria</span>
      <div className="admin-gallery-grid">
        {value.map((url, i) => (
          <div key={i} className="admin-gallery-item">
            <img src={url} alt="" />
            <button type="button" className="admin-gallery-remove" onClick={() => remove(i)} title="Remover">×</button>
          </div>
        ))}
        <button
          type="button"
          className="admin-gallery-add"
          onClick={() => fileRef.current?.click()}
          disabled={pending > 0}
        >
          {pending > 0
            ? <><span className="admin-spinner admin-spinner-ink" /><span>{pending}</span></>
            : <><span className="admin-gallery-add-icon">+</span><span>Foto</span></>}
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={e => e.target.files?.length && handleFiles(e.target.files)}
      />
    </div>
  );
}

function SectionHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="admin-section-head">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

// ── Panel ─────────────────────────────────────────────────────────────────────

export default function AdminPanel() {
  const router = useRouter();
  const [content, setContent] = useState<ManagedContent>(DEFAULT_CONTENT);
  const [draft, setDraft] = useState<ManagedContent>(DEFAULT_CONTENT);
  const [saved, setSaved] = useState<ManagedContent>(DEFAULT_CONTENT);
  const [tab, setTab] = useState<Tab>('site');
  const [selectedId, setSelectedId] = useState('');
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const isDirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);

  const toast = (type: ToastType, msg: string) => {
    const id = ++toastId.current;
    setToasts(prev => [...prev, { id, type, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  };

  const dismissToast = (id: number) => setToasts(prev => prev.filter(t => t.id !== id));

  useEffect(() => {
    fetch('/api/content')
      .then(r => r.json())
      .then((data: ManagedContent) => {
        const c = normalizeContent(data);
        setContent(c); setDraft(c); setSaved(c);
        setSelectedId(c.properties[0]?.id ?? '');
      })
      .catch(() => toast('warn', 'Não foi possível carregar o conteúdo do servidor.'));
  }, []);

  useEffect(() => {
    setSelectedId(id => content.properties.some(p => p.id === id) ? id : content.properties[0]?.id ?? '');
  }, [content]);

  const selectedProp = useMemo(
    () => draft.properties.find(p => p.id === selectedId) ?? draft.properties[0],
    [draft.properties, selectedId]
  );

  const updateDraft = (next: ManagedContent) => setDraft(next);
  const updateHome = <K extends keyof HomeContent>(key: K, value: HomeContent[K]) =>
    updateDraft({ ...draft, home: { ...draft.home, [key]: value } });
  const updateProp = (prop: Property, currentId = prop.id) =>
    updateDraft({ ...draft, properties: draft.properties.map(p => p.id === currentId ? prop : p) });

  const addProp = () => {
    const prop = emptyProperty(genId());
    updateDraft({ ...draft, properties: [...draft.properties, prop] });
    setSelectedId(prop.id);
  };

  const duplicateProp = () => {
    if (!selectedProp) return;
    const prop = { ...selectedProp, id: genId(), title: `${selectedProp.title} (cópia)` };
    updateDraft({ ...draft, properties: [...draft.properties, prop] });
    setSelectedId(prop.id);
  };

  const removeProp = () => {
    if (!selectedProp || draft.properties.length <= 1) return;
    if (!confirm(`Excluir "${selectedProp.title}"?`)) return;
    const next = draft.properties.filter(p => p.id !== selectedProp.id);
    updateDraft({ ...draft, properties: next });
    setSelectedId(next[0]?.id ?? '');
  };

  const updateNeigh = (i: number, n: Neighborhood) =>
    updateDraft({ ...draft, neighborhoods: draft.neighborhoods.map((item, idx) => idx === i ? n : item) });

  const updateTesti = (i: number, t: Testimonial) =>
    updateDraft({ ...draft, testimonials: draft.testimonials.map((item, idx) => idx === i ? t : item) });

  const save = async () => {
    setSaving(true);
    const payload: typeof draft = {
      ...draft,
      neighborhoods: draft.neighborhoods.map(n => ({
        ...n,
        listings: draft.properties.filter(p => p.neighborhood === n.name).length,
      })),
    };
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) { toast('err', 'Sessão expirada.'); router.refresh(); }
        else toast('err', data.error ?? 'Erro ao salvar.');
      } else {
        setSaved(draft); setContent(draft);
        toast('ok', 'Conteúdo salvo com sucesso.');
      }
    } catch {
      toast('err', 'Erro de conexão. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.refresh();
  };

  const restoreDefaults = () => {
    if (!confirm('Restaurar o conteúdo original? Alterações não salvas serão perdidas.')) return;
    setDraft(DEFAULT_CONTENT);
    setSelectedId(DEFAULT_CONTENT.properties[0]?.id ?? '');
    toast('warn', 'Conteúdo restaurado. Clique em Salvar para publicar.');
  };

  const uploadErr = (msg: string) => toast('err', msg);

  const tabs: [Tab, string][] = [
    ['site', 'Site'],
    ['properties', 'Imóveis'],
    ['neighborhoods', 'Bairros'],
    ['testimonials', 'Depoimentos'],
  ];

  return (
    <main className="admin-page">
      <div className="admin-toasts">
        {toasts.map(t => (
          <div key={t.id} className={`admin-toast admin-toast-${t.type}`}>
            <span>{t.msg}</span>
            <button onClick={() => dismissToast(t.id)}>✕</button>
          </div>
        ))}
      </div>

      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <img src="/logo-np.png" alt="NP" className="admin-topbar-logo" />
          <div>
            <span className="admin-eyebrow">Painel de conteúdo</span>
            <div className="admin-topbar-status">
              {isDirty
                ? <span className="admin-dirty">● Alterações não salvas</span>
                : <span className="admin-clean">✓ Sincronizado</span>}
            </div>
          </div>
        </div>
        <div className="admin-actions">
          <Link className="admin-btn ghost" href="/" target="_blank">Ver site ↗</Link>
          <button className="admin-btn ghost" onClick={restoreDefaults}>Restaurar padrão</button>
          <button className="admin-btn ghost danger-btn-outline" onClick={logout}>Sair</button>
          <button className="admin-btn" onClick={save} disabled={saving || !isDirty}>
            {saving ? <span className="admin-spinner" /> : null}
            {saving ? 'Salvando…' : 'Salvar alterações'}
          </button>
        </div>
      </header>

      <div className="admin-shell">
        <aside className="admin-sidebar">
          {tabs.map(([id, label]) => (
            <button key={id} className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>{label}</button>
          ))}
        </aside>

        <section className="admin-panel">

          {/* ── SITE ── */}
          {tab === 'site' && (
            <div className="admin-section">
              <SectionHead title="Hero" />
              <div className="admin-grid">
                <Field label="Meta esquerda" value={draft.home.heroEyebrowLeft} onChange={v => updateHome('heroEyebrowLeft', v)} />
                <Field label="Meta direita" value={draft.home.heroEyebrowRight} onChange={v => updateHome('heroEyebrowRight', v)} />
                <Field label="Título linha 1" value={draft.home.heroTitleTop} onChange={v => updateHome('heroTitleTop', v)} />
                <Field label="Título linha 2" value={draft.home.heroTitleBottom} onChange={v => updateHome('heroTitleBottom', v)} />
                <Field label="Ênfase do título" value={draft.home.heroTitleEmphasis} onChange={v => updateHome('heroTitleEmphasis', v)} />
                <Field label="CTA principal" value={draft.home.heroPrimaryCta} onChange={v => updateHome('heroPrimaryCta', v)} />
                <Field label="CTA secundário" value={draft.home.heroSecondaryCta} onChange={v => updateHome('heroSecondaryCta', v)} />
                <ImageField label="Foto do Nayton" value={draft.naytonPhoto} onChange={v => updateDraft({ ...draft, naytonPhoto: v })} onError={uploadErr} wide />
                <AreaField label="Texto do hero" value={draft.home.heroLead} onChange={v => updateHome('heroLead', v)} wide />
              </div>

              <SectionHead title="Seção em destaque" />
              <div className="admin-grid">
                <Field label="Chamada" value={draft.home.featuredKicker} onChange={v => updateHome('featuredKicker', v)} />
                <AreaField label="Título" rows={2} value={draft.home.featuredTitle} onChange={v => updateHome('featuredTitle', v)} />
                <AreaField label="Subtítulo" value={draft.home.featuredSubtitle} onChange={v => updateHome('featuredSubtitle', v)} wide />
              </div>

              <SectionHead title="Sobre" />
              <div className="admin-grid">
                <Field label="Chamada" value={draft.home.aboutKicker} onChange={v => updateHome('aboutKicker', v)} />
                <Field label="Título" value={draft.home.aboutTitle} onChange={v => updateHome('aboutTitle', v)} />
                <Field label="Ênfase" value={draft.home.aboutTitleEmphasis} onChange={v => updateHome('aboutTitleEmphasis', v)} />
                <Field label="Legenda da foto" value={draft.home.aboutPhotoTag} onChange={v => updateHome('aboutPhotoTag', v)} />
                <LinesField label="Parágrafos (um por linha)" value={draft.home.aboutParagraphs} onChange={v => updateHome('aboutParagraphs', v)} rows={6} wide />
              </div>

              <SectionHead title="Números do hero" />
              <div className="admin-repeat-grid">
                {draft.home.stats.map((stat, i) => (
                  <div className="admin-mini-card" key={i}>
                    <Field label="Valor" value={stat.value} onChange={v => updateHome('stats', draft.home.stats.map((s, j) => j === i ? { ...s, value: v } : s))} />
                    <Field label="Legenda" value={stat.label} onChange={v => updateHome('stats', draft.home.stats.map((s, j) => j === i ? { ...s, label: v } : s))} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PROPERTIES ── */}
          {tab === 'properties' && (
            <div className="admin-section">
              <div className="admin-row-head">
                <h2>Imóveis <span className="admin-count">{draft.properties.length}</span></h2>
                <div className="admin-actions">
                  <button className="admin-btn ghost" onClick={addProp}>+ Adicionar</button>
                  <button className="admin-btn ghost" onClick={duplicateProp} disabled={!selectedProp}>Duplicar</button>
                  <button className="admin-btn danger-btn" onClick={removeProp} disabled={!selectedProp || draft.properties.length <= 1}>Excluir</button>
                </div>
              </div>

              {selectedProp && (
                <div className="admin-props-layout">
                  <div className="admin-prop-list">
                    {draft.properties.map(p => (
                      <button
                        key={p.id}
                        className={`admin-prop-item${p.id === selectedProp.id ? ' is-on' : ''}`}
                        onClick={() => setSelectedId(p.id)}
                      >
                        {p.cover
                          ? <img src={p.cover} alt="" className="admin-prop-thumb" />
                          : <div className="admin-prop-thumb admin-prop-thumb-empty" />}
                        <div className="admin-prop-item-info">
                          <div className="admin-prop-item-title">{p.title}</div>
                          <div className="admin-prop-item-meta">
                            <span className={`admin-badge ${p.transaction}`}>{p.transaction === 'venda' ? 'Venda' : 'Aluguel'}</span>
                            {p.featured && <span className="admin-badge featured">Destaque</span>}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="admin-prop-form">
                    <SectionHead title="Identificação" />
                    <div className="admin-grid">
                      <label className="admin-field">
                        <span>Código</span>
                        <input value={selectedProp.id} readOnly className="admin-readonly" />
                      </label>
                      <Field label="Título" value={selectedProp.title} onChange={v => updateProp({ ...selectedProp, title: v })} wide />
                      <label className="admin-field">
                        <span>Bairro</span>
                        <select value={selectedProp.neighborhood} onChange={e => updateProp({ ...selectedProp, neighborhood: e.target.value })}>
                          {draft.neighborhoods.map(n => <option key={n.name}>{n.name}</option>)}
                          {!draft.neighborhoods.some(n => n.name === selectedProp.neighborhood) && (
                            <option value={selectedProp.neighborhood}>{selectedProp.neighborhood}</option>
                          )}
                        </select>
                      </label>
                      <Field label="Região" value={selectedProp.region} onChange={v => updateProp({ ...selectedProp, region: v })} />
                      <label className="admin-field">
                        <span>Tipo</span>
                        <select value={selectedProp.type} onChange={e => updateProp({ ...selectedProp, type: e.target.value })}>
                          {TYPES.map(t => <option key={t}>{t}</option>)}
                        </select>
                      </label>
                      <label className="admin-field">
                        <span>Operação</span>
                        <select value={selectedProp.transaction} onChange={e => updateProp({ ...selectedProp, transaction: e.target.value as Transaction })}>
                          <option value="venda">Venda</option>
                          <option value="aluguel">Aluguel</option>
                        </select>
                      </label>
                      <label className="admin-check">
                        <input type="checkbox" checked={selectedProp.featured} onChange={e => updateProp({ ...selectedProp, featured: e.target.checked })} />
                        Destacar na home
                      </label>
                    </div>

                    <SectionHead title="Preços" />
                    <div className="admin-grid">
                      <CurrencyField label="Preço de venda" value={selectedProp.price || null} onChange={v => updateProp({ ...selectedProp, price: v ?? 0 })} />
                      <CurrencyField label="Aluguel / mês" value={selectedProp.rent} onChange={v => updateProp({ ...selectedProp, rent: v })} />
                      <CurrencyField label="Condomínio / mês" value={selectedProp.condo} onChange={v => updateProp({ ...selectedProp, condo: v })} />
                    </div>

                    <SectionHead title="Detalhes" />
                    <div className="admin-grid">
                      <NumField label="Dormitórios" value={selectedProp.bedrooms} onChange={v => updateProp({ ...selectedProp, bedrooms: v ?? 0 })} />
                      <NumField label="Suítes" value={selectedProp.suites} onChange={v => updateProp({ ...selectedProp, suites: v ?? 0 })} />
                      <NumField label="Banheiros" value={selectedProp.bathrooms} onChange={v => updateProp({ ...selectedProp, bathrooms: v ?? 0 })} />
                      <NumField label="Vagas" value={selectedProp.parking} onChange={v => updateProp({ ...selectedProp, parking: v ?? 0 })} />
                      <NumField label="Área útil (m²)" value={selectedProp.area} onChange={v => updateProp({ ...selectedProp, area: v ?? 0 })} />
                      <NumField label="Terreno (m²)" value={selectedProp.land} onChange={v => updateProp({ ...selectedProp, land: v })} />
                    </div>

                    <SectionHead title="Mídia" />
                    <div className="admin-grid">
                      <ImageField label="Imagem principal" value={selectedProp.cover} onChange={v => updateProp({ ...selectedProp, cover: v })} onError={uploadErr} wide />
                      <GalleryField value={selectedProp.gallery} onChange={v => updateProp({ ...selectedProp, gallery: v })} onError={uploadErr} />
                    </div>

                    <SectionHead title="Localização" />
                    <div className="admin-grid">
                      <Field label="Endereço" value={selectedProp.address} onChange={v => updateProp({ ...selectedProp, address: v })} wide />
                      <Field label="Label no mapa" value={selectedProp.mapLabel ?? ''} onChange={v => updateProp({ ...selectedProp, mapLabel: v })} wide />
                      <LocationPicker
                        coords={selectedProp.coords}
                        onChange={(newCoords, newAddress) => {
                          setDraft(prev => ({
                            ...prev,
                            properties: prev.properties.map(p =>
                              p.id === selectedId
                                ? { ...p, coords: newCoords, ...(newAddress !== undefined ? { address: newAddress } : {}) }
                                : p
                            ),
                          }));
                        }}
                      />
                    </div>

                    <SectionHead title="Texto" />
                    <div className="admin-grid">
                      <AreaField label="Resumo" value={selectedProp.summary} onChange={v => updateProp({ ...selectedProp, summary: v })} rows={4} wide />
                      <LinesField label="Características — uma por linha" value={selectedProp.features} onChange={v => updateProp({ ...selectedProp, features: v })} rows={6} wide />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── NEIGHBORHOODS ── */}
          {tab === 'neighborhoods' && (
            <div className="admin-section">
              <div className="admin-row-head">
                <h2>Bairros</h2>
                <button className="admin-btn ghost" onClick={() => updateDraft({ ...draft, neighborhoods: [...draft.neighborhoods, { name: 'Novo bairro', listings: 0, img: '', note: '' }] })}>+ Adicionar</button>
              </div>
              <div className="admin-repeat-grid">
                {draft.neighborhoods.map((n, i) => (
                  <div className="admin-mini-card" key={i}>
                    <Field label="Nome" value={n.name} onChange={v => updateNeigh(i, { ...n, name: v })} />
                    <ImageField label="Imagem" value={n.img} onChange={v => updateNeigh(i, { ...n, img: v })} onError={uploadErr} />
                    <Field label="Nota" value={n.note} onChange={v => updateNeigh(i, { ...n, note: v })} />
                    <button className="admin-link-danger" onClick={() => updateDraft({ ...draft, neighborhoods: draft.neighborhoods.filter((_, j) => j !== i) })}>Remover</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── TESTIMONIALS ── */}
          {tab === 'testimonials' && (
            <div className="admin-section">
              <div className="admin-row-head">
                <h2>Depoimentos</h2>
                <button className="admin-btn ghost" onClick={() => updateDraft({ ...draft, testimonials: [...draft.testimonials, { quote: '', name: 'Novo cliente', role: '', img: '' }] })}>+ Adicionar</button>
              </div>
              <div className="admin-repeat-grid">
                {draft.testimonials.map((t, i) => (
                  <div className="admin-mini-card" key={i}>
                    <Field label="Nome" value={t.name} onChange={v => updateTesti(i, { ...t, name: v })} />
                    <Field label="Descrição" value={t.role} onChange={v => updateTesti(i, { ...t, role: v })} />
                    <ImageField label="Foto" value={t.img} onChange={v => updateTesti(i, { ...t, img: v })} onError={uploadErr} />
                    <AreaField label="Depoimento" value={t.quote} onChange={v => updateTesti(i, { ...t, quote: v })} rows={4} />
                    <button className="admin-link-danger" onClick={() => updateDraft({ ...draft, testimonials: draft.testimonials.filter((_, j) => j !== i) })}>Remover</button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </section>
      </div>
    </main>
  );
}
