import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { normalizeContent } from '@/data/content';
import { SITE } from '@/data/site';
import { fmtBRL } from '@/lib/format';
import type { ManagedContent, Property } from '@/types';
import App from '@/components/App';

const BACKEND  = process.env.BACKEND_URL  || 'http://localhost:4000';
const SITE_URL = process.env.SITE_URL     || 'https://naytonpalma.com.br';

async function getContent(): Promise<ManagedContent | null> {
  try {
    const res = await fetch(`${BACKEND}/api/content`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return normalizeContent(await res.json());
  } catch {
    return null;
  }
}

function propDescription(p: Property): string {
  if (p.summary) return p.summary;
  const tx = p.transaction === 'venda' ? 'à venda' : 'para alugar';
  const price = p.transaction === 'venda' ? fmtBRL(p.price) : `${fmtBRL(p.rent ?? 0)}/mês`;
  const specs = [
    p.bedrooms  > 0 ? `${p.bedrooms} quarto${p.bedrooms  > 1 ? 's' : ''}` : null,
    p.bathrooms > 0 ? `${p.bathrooms} banheiro${p.bathrooms > 1 ? 's' : ''}` : null,
    `${p.area} m²`,
  ].filter(Boolean).join(', ');
  return `${p.type} ${tx} em ${p.neighborhood}, ${SITE.city}/${SITE.state}. ${specs}. ${price}.`;
}

export async function generateStaticParams() {
  const content = await getContent();
  return (content?.properties ?? []).map(p => ({ id: p.id }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const content = await getContent();
  const prop = content?.properties.find(p => p.id === id);
  if (!prop) return { title: 'Imóvel não encontrado' };

  const tx    = prop.transaction === 'venda' ? 'à venda' : 'para alugar';
  const title = `${prop.title} ${tx} em ${prop.neighborhood} · ${SITE.name}`;
  const desc  = propDescription(prop);
  const cover = prop.cover || undefined;

  return {
    title,
    description: desc,
    alternates: { canonical: `/imoveis/${prop.id}` },
    openGraph: {
      title,
      description: desc,
      url: `/imoveis/${prop.id}`,
      type: 'website',
      ...(cover ? { images: [{ url: cover, alt: prop.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: desc,
      ...(cover ? { images: [cover] } : {}),
    },
  };
}

export default async function PropPage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id }  = await params;
  const content = await getContent();
  const prop    = content?.properties.find(p => p.id === id);
  if (!prop) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: prop.title,
    description: propDescription(prop),
    url: `${SITE_URL}/imoveis/${prop.id}`,
    ...(prop.cover ? { image: prop.cover } : {}),
    offers: {
      '@type': 'Offer',
      price: prop.transaction === 'venda' ? prop.price : prop.rent,
      priceCurrency: 'BRL',
      availability: 'https://schema.org/InStock',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: prop.address,
      addressLocality: SITE.city,
      addressRegion: SITE.state,
      addressCountry: 'BR',
    },
    ...(prop.coords ? { geo: { '@type': 'GeoCoordinates', latitude: prop.coords[0], longitude: prop.coords[1] } } : {}),
    floorSize: { '@type': 'QuantitativeValue', value: prop.area, unitCode: 'MTK' },
    numberOfRooms: prop.bedrooms,
    numberOfBathroomsTotal: prop.bathrooms,
    seller: {
      '@type': 'RealEstateAgent',
      name: SITE.name,
      telephone: SITE.phoneHref,
      url: SITE_URL,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <App />
    </>
  );
}
