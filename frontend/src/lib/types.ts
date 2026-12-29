export type Stage = 'lancamento' | 'em_breve' | 'venda' | 'pronto' | 'aluguel';

export interface Photo {
  id: number;
  url: string;
  alt: string;
}

export interface Property {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  stage: Stage;
  kind: string;
  city: string;
  state: string;
  neighborhood: string;
  developer: string;
  price: number | null;
  bedrooms: string;
  suites: number | null;
  parking: number | null;
  area: string;
  features: string[];
  legal: string;
  published: boolean;
  featured: boolean;
  photos: Photo[];
  cover: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  broker_name: string;
  creci: string;
  headline: string;
  about: string;
  approach: string;
  email: string;
  google_verification: string;
  whatsapp: string;
  instagram: string;
  /** Link da página ou, sem link, só o nome dela no Facebook. */
  facebook: string;
  full_name: string;
  website: string;
  photo_url: string;
}

export interface PageLink {
  slug: string;
  nav: string;
  teaser: string;
  city: string;
  /** Bairros da região. Vazio = a cidade inteira. */
  zone: string[];
}

/** Página local (zona sul, zona norte, avaliação). O conteúdo vem de api/_crm/pages.py. */
export interface LocalPageData extends PageLink {
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: { h2: string; items: [string, string][] }[];
  faq: [string, string][];
}

export interface MetricRow {
  visits: number;
  views: number;
  whatsapp: number;
  others: number;
  source?: string;
  path?: string;
  title?: string;
  day?: string;
}

export interface Metrics {
  days: number;
  since: string | null;
  total: MetricRow;
  sources: MetricRow[];
  pages: MetricRow[];
  daily: MetricRow[];
}
