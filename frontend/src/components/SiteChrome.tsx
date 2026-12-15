import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { instagramUrl, phoneLabel, whatsappUrl } from '@/lib/format';
import { GlobeIcon, InstagramIcon, WhatsAppIcon } from './Icons';
import { OutLink } from './OutLink';

export function useSite() {
  return useQuery({ queryKey: ['site'], queryFn: api.site, staleTime: 5 * 60_000 });
}

export function SiteHeader({ tone = 'sky' }: { tone?: 'sky' | 'white' }) {
  const { data: site } = useSite();
  const wa = whatsappUrl(site, `Olá, ${site?.broker_name ?? 'Maria Tereza'}! Vim pelo seu site e quero saber mais sobre os imóveis.`);
  return (
    <header className={`site-header site-header--${tone}`}>
      <div className="wrap site-header__row">
        <Link to="/" className="wordmark" aria-label="Página inicial">
          <span className="wordmark__name">{site?.broker_name ?? 'Maria Tereza'}</span>
          <span className="wordmark__role">Corretora de imóveis{site?.creci ? `, CRECI ${site.creci}` : ''}</span>
        </Link>
        <nav className="site-nav" aria-label="Seções">
          <Link to="/#imoveis">Imóveis</Link>
          <Link to="/#sobre">Sobre</Link>
          <Link to="/#contato">Contato</Link>
        </nav>
        <OutLink className="btn btn--sea btn--sm" href={wa} pendingText="O WhatsApp será adicionado em breve.">
          <WhatsAppIcon /> <span className="hide-sm">Conversar</span>
        </OutLink>
      </div>
    </header>
  );
}

export function ContactLinks({ variant = 'row' }: { variant?: 'row' | 'stack' }) {
  const { data: site } = useSite();
  const wa = whatsappUrl(site, `Olá, ${site?.broker_name ?? 'Maria Tereza'}! Vim pelo seu site.`);
  const ig = instagramUrl(site);
  const web = site?.website || null;
  return (
    <ul className={`contact-links contact-links--${variant}`}>
      <li>
        <OutLink href={wa} pendingText="O WhatsApp será adicionado em breve.">
          <WhatsAppIcon /> <span>{site?.whatsapp ? phoneLabel(site.whatsapp) : 'WhatsApp'}</span>
        </OutLink>
      </li>
      <li>
        <OutLink href={ig} pendingText="O Instagram será adicionado em breve.">
          <InstagramIcon /> <span>{site?.instagram ? `@${site.instagram}` : 'Instagram'}</span>
        </OutLink>
      </li>
      <li>
        <OutLink href={web} pendingText="O site será adicionado em breve.">
          <GlobeIcon /> <span>{web ? web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : 'Site'}</span>
        </OutLink>
      </li>
    </ul>
  );
}

export function SiteFooter() {
  const { data: site } = useSite();
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__row">
        <div>
          <strong>{site?.broker_name ?? 'Maria Tereza'}</strong>
          <p>Corretora de imóveis{site?.creci ? `, CRECI ${site.creci}` : ''}</p>
        </div>
        <ContactLinks />
        <p className="site-footer__fine">
          Imagens e informações fornecidas pelas construtoras, sujeitas a alteração. <Link to="/admin">Área da corretora</Link>
        </p>
      </div>
    </footer>
  );
}

/** Linha de onda usada como borda entre o céu e a areia. */
export function Shoreline({ className = '' }: { className?: string }) {
  return (
    <svg className={`shoreline ${className}`} viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 38c120 0 180-26 330-26s210 40 360 40 220-34 380-34 250 30 370 30v32H0z" fill="currentColor" />
    </svg>
  );
}
