import type { PageLink, Property, SiteSettings, Stage } from './types';

export const STAGE_LABEL: Record<Stage, string> = {
  lancamento: 'Lançamento',
  em_breve: 'Em breve',
  venda: 'À venda',
  pronto: 'Pronto para morar',
  aluguel: 'Para alugar',
};

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function priceLabel(p: Pick<Property, 'price' | 'stage'>): string {
  if (p.price == null) return 'Valor sob consulta';
  const v = brl.format(p.price);
  return p.stage === 'aluguel' ? `${v}/mês` : `A partir de ${v}`;
}

export function place(p: Pick<Property, 'city' | 'state' | 'neighborhood'>): string {
  const city = `${p.city}, ${p.state}`;
  return p.neighborhood ? `${p.neighborhood}, ${city}` : city;
}

/** Linha curta com os números do imóvel, só com o que foi preenchido. */
export function specs(p: Property): string[] {
  const out: string[] = [];
  if (p.bedrooms) out.push(/^\d+$/.test(p.bedrooms) ? `${p.bedrooms} quartos` : p.bedrooms);
  if (p.suites) out.push(p.suites === 1 ? '1 suíte' : `${p.suites} suítes`);
  if (p.area) out.push(p.area);
  if (p.parking) out.push(p.parking === 1 ? '1 vaga' : `${p.parking} vagas`);
  return out;
}

export function whatsappUrl(site: SiteSettings | undefined, text: string): string | null {
  if (!site?.whatsapp) return null;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function mailUrl(site: SiteSettings | undefined, text: string): string | null {
  if (!site?.email) return null;
  return `mailto:${site.email}?subject=${encodeURIComponent('Contato pelo site')}&body=${encodeURIComponent(text)}`;
}

export function instagramUrl(site: SiteSettings | undefined): string | null {
  return site?.instagram ? `https://instagram.com/${site.instagram}` : null;
}

export function phoneLabel(digits: string): string {
  const d = digits.replace(/^55/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return digits;
}

/** Só aceita imagem por http(s) ou caminho do próprio site. */
export function safeImg(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return /^https?:\/\//i.test(url) || url.startsWith('/') ? url : undefined;
}

/** Título da página do imóvel. Igual ao de property_page() em api/_crm/routes/web.py. */
export function seoTitle(p: Property): string {
  const rooms = /^\d+$/.test(p.bedrooms) && p.bedrooms !== '1' ? ` de ${p.bedrooms} quartos` : '';
  return `${p.title}: ${p.kind.toLowerCase()}${rooms} em ${p.city}${p.neighborhood ? ` (${p.neighborhood})` : ''}`;
}

/** O imóvel pertence à região da página? Igual a in_area() em api/_crm/pages.py. */
export function inArea(page: PageLink, p: Property): boolean {
  return !!page.city && p.city === page.city && (!page.zone.length || page.zone.includes(p.neighborhood));
}

/** Versão leve (800 px) das fotos de /seed. Igual a thumb() em web.py; fotos do admin ficam como estão. */
export function thumb(url: string | null | undefined): string | undefined {
  return safeImg(url)?.replace(/^\/seed\/([^/]+)\.jpg$/, '/seed/p/$1.webp');
}

/** Início de toda mensagem pronta: avisa que o cliente veio pelo site. */
export function greeting(site: SiteSettings | undefined): string {
  return `Olá, ${site?.broker_name ?? 'Maria Tereza'}! Encontrei você pelo seu site, mariaterezacorretora.com.`;
}
