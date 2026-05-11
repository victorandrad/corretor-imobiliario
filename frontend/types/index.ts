export type Transaction = 'venda' | 'aluguel';
export type Screen = 'home' | 'search' | 'details';

export interface Property {
  id: string;
  title: string;
  neighborhood: string;
  region: string;
  type: string;
  transaction: Transaction;
  price: number;
  rent: number | null;
  condo: number | null;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  area: number;
  land: number | null;
  featured: boolean;
  summary: string;
  features: string[];
  cover: string;
  gallery: string[];
  coords: [number, number];
  address: string;
  mapLabel?: string;
}

export interface Neighborhood {
  name: string;
  listings: number;
  img: string;
  note: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  img: string;
}

export interface SiteStat {
  value: string;
  label: string;
}

export interface HomeContent {
  heroEyebrowLeft: string;
  heroEyebrowRight: string;
  heroTitleTop: string;
  heroTitleBottom: string;
  heroTitleEmphasis: string;
  heroLead: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  featuredKicker: string;
  featuredTitle: string;
  featuredSubtitle: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutTitleEmphasis: string;
  aboutPhotoTag: string;
  aboutParagraphs: string[];
  stats: SiteStat[];
}

export interface ManagedContent {
  home: HomeContent;
  properties: Property[];
  neighborhoods: Neighborhood[];
  testimonials: Testimonial[];
  naytonPhoto: string;
}

export interface SearchSeed {
  tx?: Transaction | 'ambos';
  type?: string | null;
  neigh?: string | null;
  maxPrice?: number;
}

declare global {
  interface Window {
    __lenis?: import('lenis').default;
    __npOpenProp?: (id: string) => void;
  }
}
