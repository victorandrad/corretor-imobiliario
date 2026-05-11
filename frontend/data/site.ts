export const SITE = {
  name: 'Nayton Palma',
  title: 'Nayton Palma · Corretor de Imóveis · Salto/SP',
  description:
    'Compra, venda e locação de imóveis em Salto/SP e região, com curadoria pessoal e atendimento direto do corretor.',
  creci: '219.483-F',
  creciLabel: 'CRECI 219.483-F',
  city: 'Salto',
  state: 'SP',
  region: 'Salto e região',
  phoneDisplay: '(11) 9 8765-4321',
  phoneHref: '+5511987654321',
  whatsappNumber: '5511987654321',
  email: 'nayton@palmaimoveis.com.br',
  addressLine: 'Rua XV de Novembro, 412',
  district: 'Centro',
  postalCode: '13320-000',
  lat: -23.2003,
  lng: -47.2935,
  officeHours: 'Segunda a sábado · 8h às 20h',
  studioCredit: 'Site por Casa Aberta · v2.0',
} as const;

export const whatsappUrl = (message: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;

export function buildJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE.name,
    url: siteUrl,
    description: SITE.description,
    telephone: SITE.phoneHref,
    email: SITE.email,
    image: `${siteUrl}/og.png`,
    logo: `${siteUrl}/logo-np.png`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${SITE.addressLine}, ${SITE.district}`,
      addressLocality: SITE.city,
      addressRegion: SITE.state,
      postalCode: SITE.postalCode,
      addressCountry: 'BR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE.lat,
      longitude: SITE.lng,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:00',
        closes: '20:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Salto' },
      { '@type': 'City', name: 'Itu' },
      { '@type': 'City', name: 'Indaiatuba' },
      { '@type': 'City', name: 'Sorocaba' },
    ],
    sameAs: [
      `https://wa.me/${SITE.whatsappNumber}`,
    ],
    knowsAbout: ['Compra de imóveis', 'Venda de imóveis', 'Locação de imóveis', 'Imóveis residenciais'],
  };
}

// Mantido para compatibilidade — usar buildJsonLd quando a URL do site estiver disponível
export const SITE_JSON_LD = buildJsonLd('https://naytonpalma.com.br');
