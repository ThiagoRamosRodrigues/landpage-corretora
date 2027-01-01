import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { greeting, instagramUrl, phoneLabel, whatsappUrl } from '@/lib/format';
import { ContactButton } from './ContactButton';
import { FacebookIcon, GlobeIcon, InstagramIcon, MailIcon, WhatsAppIcon } from './Icons';
import { OutLink } from './OutLink';

export function useSite() {
  return useQuery({ queryKey: ['site'], queryFn: api.site, staleTime: 5 * 60_000 });
}

export function SiteHeader({ tone = 'sky' }: { tone?: 'sky' | 'white' }) {
  const { data: site } = useSite();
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
        <ContactButton className="btn btn--sea btn--sm" label="Conversar" message="Quero saber mais sobre os imóveis." hideLabelOnPhone />
      </div>
    </header>
  );
}

export function ContactLinks({ variant = 'row' }: { variant?: 'row' | 'stack' }) {
  const { data: site } = useSite();
  const wa = whatsappUrl(site, `${greeting(site)} Quero conversar sobre imóveis.`);
  const ig = instagramUrl(site);
  const web = site?.website || null;
  return (
    <ul className={`contact-links contact-links--${variant}`}>
      <li>
        <OutLink href={wa} pendingText="O WhatsApp será adicionado em breve.">
          <WhatsAppIcon /> <span>{site?.whatsapp ? phoneLabel(site.whatsapp) : 'WhatsApp'}</span>
        </OutLink>
      </li>
      {site?.email && (
        <li>
          <OutLink href={`mailto:${site.email}`}>
            <MailIcon /> <span>{site.email}</span>
          </OutLink>
        </li>
      )}
      <li>
        <OutLink href={ig} pendingText="O Instagram será adicionado em breve.">
          <InstagramIcon /> <span>{site?.instagram ? `@${site.instagram}` : 'Instagram'}</span>
        </OutLink>
      </li>
      {site?.facebook && (
        <li>
          <OutLink href={/^https?:/.test(site.facebook) ? site.facebook : null} pendingText={`No Facebook, procure por "${site.facebook}".`}>
            <FacebookIcon /> <span>{/^https?:/.test(site.facebook) ? 'Facebook' : site.facebook}</span>
          </OutLink>
        </li>
      )}
      {web && (
        <li>
          <OutLink href={web}>
            <GlobeIcon /> <span>{web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
          </OutLink>
        </li>
      )}
    </ul>
  );
}

export function usePages() {
  return useQuery({ queryKey: ['pages'], queryFn: api.pages, staleTime: Infinity });
}

const DEV_WHATSAPP = `https://wa.me/5581991203914?text=${encodeURIComponent('Olá, Thiago! Vi seu contato no site mariaterezacorretora.com.')}`;

export function SiteFooter() {
  const { data: site } = useSite();
  const { data: pages } = usePages();
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__row">
        <div>
          <strong>{site?.broker_name ?? 'Maria Tereza'}</strong>
          <p>Corretora de imóveis{site?.creci ? `, CRECI ${site.creci}` : ''}</p>
        </div>
        <ContactLinks />
        {pages && (
          <ul className="footer-pages">
            {pages.map((p) => (
              <li key={p.slug}>
                <Link to={`/${p.slug}`}>{p.nav}</Link>
              </li>
            ))}
          </ul>
        )}
        <p className="site-footer__fine">
          Imagens e informações fornecidas pelas construtoras, sujeitas a alteração. <Link to="/admin">Área da corretora</Link>
        </p>
        {/* <a> comum, e não OutLink: este clique não pode contar como contato da corretora nos Resultados. */}
        <p className="site-footer__dev">
          Desenvolvedor deste website:{' '}
          <a href={DEV_WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label="Falar com Thiago Rodrigues Ramos, desenvolvedor deste website, no WhatsApp">
            <WhatsAppIcon width={16} height={16} /> Thiago Rodrigues Ramos, (81) 99120-3914
          </a>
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
