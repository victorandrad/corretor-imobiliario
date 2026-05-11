import type { Metadata } from 'next';
import { normalizeContent } from '@/data/content';
import { SITE } from '@/data/site';
import App from '@/components/App';

const BACKEND  = process.env.BACKEND_URL || 'http://localhost:4000';
const SITE_URL = process.env.SITE_URL    || 'https://naytonpalma.com.br';

async function getProperties() {
  try {
    const res = await fetch(`${BACKEND}/api/content`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return normalizeContent(await res.json()).properties;
  } catch {
    return [];
  }
}

const title       = `Imóveis em ${SITE.city} e região · ${SITE.name}`;
const description = `Casas, apartamentos e terrenos à venda e para alugar em ${SITE.city} e região. Portfólio com curadoria do corretor Nayton Palma — ${SITE.creciLabel}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/imoveis' },
  openGraph: { title, description, url: '/imoveis', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default async function Page() {
  const properties = await getProperties();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Imóveis em ${SITE.city} e região`,
    description,
    url: `${SITE_URL}/imoveis`,
    hasPart: properties.map(p => ({
      '@type': 'RealEstateListing',
      name: p.title,
      url: `${SITE_URL}/imoveis/${p.id}`,
      ...(p.summary ? { description: p.summary } : {}),
      ...(p.cover   ? { image: p.cover }          : {}),
      offers: {
        '@type': 'Offer',
        price: p.transaction === 'venda' ? p.price : (p.rent ?? 0),
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock',
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <App />
    </>
  );
}
