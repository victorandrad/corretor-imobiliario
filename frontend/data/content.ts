import { NEIGHBORHOODS, NAYTON_PHOTO, PROPERTIES, TESTIMONIALS } from './properties';
import type { ManagedContent } from '@/types';

export const CONTENT_STORAGE_KEY = 'nayton-palma-content-v1';

export const DEFAULT_CONTENT: ManagedContent = {
  naytonPhoto: NAYTON_PHOTO,
  properties: PROPERTIES,
  neighborhoods: NEIGHBORHOODS,
  testimonials: TESTIMONIALS,
  home: {
    heroEyebrowLeft: 'CRECI 219.483-F',
    heroEyebrowRight: 'Salto · São Paulo',
    heroTitleTop: 'A casa certa,',
    heroTitleBottom: 'no bairro',
    heroTitleEmphasis: 'certo',
    heroLead:
      'Assessoria pessoal em compra, venda e locação de imóveis em Salto e região. Curadoria criteriosa, conhecimento de bairro a bairro e um atendimento que começa com uma conversa — sem pressa.',
    heroPrimaryCta: 'Ver portfólio',
    heroSecondaryCta: 'Falar com o Nayton',
    featuredKicker: 'Seleção',
    featuredTitle: 'Imóveis selecionados\nesta semana.',
    featuredSubtitle:
      'Curadoria pessoal, atualizada toda segunda. Cada endereço aqui foi visitado e aprovado por mim antes de ser anunciado.',
    aboutKicker: 'Atendimento',
    aboutTitle: 'Conectando pessoas\na',
    aboutTitleEmphasis: 'imóveis certos',
    aboutPhotoTag: 'Nayton, no escritório · Centro',
    aboutParagraphs: [
      'Sou Nayton Palma, corretor de imóveis em Salto há mais de doze anos. Trabalho de forma pessoal e independente: do primeiro contato à entrega das chaves, quem te acompanha sou eu — sem intermediários e sem equipe terceirizada.',
      'Conheço cada bairro da cidade, do Centro a Itaim Guaçu — casas, apartamentos, condomínios fechados e chácaras. Atendo poucos clientes por vez para dar atenção de verdade a cada um, com calma, transparência e sem pressão.',
    ],
    stats: [
      { value: '86', label: 'Imóveis ativos' },
      { value: '12', label: 'Anos em Salto' },
      { value: '320+', label: 'Famílias atendidas' },
      { value: '4,9★', label: 'Avaliação Google' },
    ],
  },
};

export function normalizeContent(value: ManagedContent): ManagedContent {
  return {
    ...DEFAULT_CONTENT,
    ...value,
    home: {
      ...DEFAULT_CONTENT.home,
      ...value.home,
      aboutParagraphs: value.home?.aboutParagraphs?.length
        ? value.home.aboutParagraphs
        : DEFAULT_CONTENT.home.aboutParagraphs,
      stats: value.home?.stats?.length ? value.home.stats : DEFAULT_CONTENT.home.stats,
    },
    properties: Array.isArray(value.properties) ? value.properties : DEFAULT_CONTENT.properties,
    neighborhoods: Array.isArray(value.neighborhoods) ? value.neighborhoods : DEFAULT_CONTENT.neighborhoods,
    testimonials: Array.isArray(value.testimonials) ? value.testimonials : DEFAULT_CONTENT.testimonials,
    naytonPhoto: value.naytonPhoto || DEFAULT_CONTENT.naytonPhoto,
  };
}
