export type Stage = 'lancamento' | 'em_breve' | 'venda' | 'pronto' | 'aluguel';

export interface Photo {
  id: number;
  url: string;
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
  whatsapp: string;
  instagram: string;
  website: string;
  photo_url: string;
}
