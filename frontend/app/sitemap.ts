import type { MetadataRoute } from 'next';
import { normalizeContent } from '@/data/content';

const BACKEND = process.env.BACKEND_URL || 'http://localhost:4000';
const BASE    = process.env.SITE_URL    || 'https://naytonpalma.com.br';

async function getProperties() {
  try {
    const res = await fetch(`${BACKEND}/api/content`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    return normalizeContent(await res.json()).properties;
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getProperties();

  return [
    {
      url: BASE,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1,
    },
    {
      url: `${BASE}/imoveis`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    },
    ...properties.map(p => ({
      url: `${BASE}/imoveis/${p.id}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
