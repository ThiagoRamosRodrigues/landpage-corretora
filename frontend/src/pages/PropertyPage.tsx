import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { STAGE_LABEL, inArea, instagramUrl, place, priceLabel, safeImg, seoTitle, specs, thumb } from '@/lib/format';
import { useSeo } from '@/lib/seo';
import { ContactButton } from '@/components/ContactButton';
import { Lightbox } from '@/components/Lightbox';
import { PropertyCard } from '@/components/PropertyCard';
import { SiteFooter, SiteHeader, usePages, useSite } from '@/components/SiteChrome';
import { GridIcon, InstagramIcon, PinIcon, ShareIcon, WaveCheck } from '@/components/Icons';
import { useToast } from '@/components/Toast';
import { OutLink } from '@/components/OutLink';
import { NotFoundPage } from './NotFoundPage';

export function PropertyPage() {
  const { slug = '' } = useParams();
  const toast = useToast();
  const { data: site } = useSite();
  const { data: pages } = usePages();
  const { data: p, isLoading, error } = useQuery({ queryKey: ['property', slug], queryFn: () => api.property(slug) });
  const { data: all } = useQuery({ queryKey: ['properties'], queryFn: api.properties });
  const [open, setOpen] = useState<number | null>(null);

  useSeo(p && seoTitle(p), p?.summary);

  if ((error as { status?: number } | null)?.status === 404) return <NotFoundPage />;

  if (isLoading || !p) {
    return (
      <>
        <SiteHeader tone="white" />
        <main className="wrap detail">
          {error ? <p className="notice">Não foi possível carregar este imóvel. Atualize a página.</p> : <div className="mosaic mosaic--skeleton" />}
        </main>
      </>
    );
  }

  const sp = specs(p);
  const message = `Tenho interesse no ${p.title} (${p.city}/${p.state}). Link: ${window.location.href}`;
  const ig = instagramUrl(site);
  const others = (all ?? []).filter((x) => x.id !== p.id).slice(0, 3);
  const shown = p.photos.slice(0, 5);
  const facts: [string, string][] = (
    [
      ['Tipo', p.kind],
      ['Situação', STAGE_LABEL[p.stage]],
      ['Quartos', p.bedrooms],
      ['Suítes', p.suites != null ? String(p.suites) : ''],
      ['Área', p.area],
      ['Vagas', p.parking != null ? String(p.parking) : ''],
      ['Construtora', p.developer],
    ] as [string, string][]
  ).filter(([, v]) => v);

  async function share() {
    const data = { title: p!.title, text: `${p!.title} em ${p!.city}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        toast('Link copiado.');
      }
    } catch {
      /* compartilhamento cancelado */
    }
  }

  return (
    <>
      <SiteHeader tone="white" />
      <main className="detail">
        <div className="wrap">
          <nav className="crumbs" aria-label="Caminho">
            <Link to="/#imoveis">Imóveis</Link>
            <span aria-hidden="true">/</span>
            <span>{p.city}</span>
          </nav>
          <header className="detail__head">
            <div>
              <span className={`stage stage--${p.stage} stage--inline`}>{STAGE_LABEL[p.stage]}</span>
              <h1 className="detail__title">{p.title}</h1>
              <p className="detail__place">
                <PinIcon /> {place(p)}
              </p>
            </div>
            <button className="btn btn--ghost btn--sm" onClick={share}>
              <ShareIcon /> Compartilhar
            </button>
          </header>

          {shown.length > 0 ? (
            <div className={`mosaic mosaic--${Math.min(shown.length, 5)}`}>
              {shown.map((ph, i) => (
                <button key={ph.id} className="mosaic__item" onClick={() => setOpen(i)} aria-label={`Abrir foto ${i + 1}`}>
                  <img src={i === 0 ? safeImg(ph.url) : thumb(ph.url)} alt={ph.alt || `${p.title}, foto ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} />
                </button>
              ))}
              {p.photos.length > 1 && (
                <button className="btn btn--white btn--sm mosaic__all" onClick={() => setOpen(0)}>
                  <GridIcon /> Ver as {p.photos.length} fotos
                </button>
              )}
            </div>
          ) : (
            <div className="mosaic mosaic--empty">Fotos em breve</div>
          )}

          <div className="detail__body">
            <article className="detail__main">
              {p.summary && <p className="detail__summary">{p.summary}</p>}
              {sp.length > 0 && (
                <ul className="spec-row">
                  {sp.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              )}
              {p.description && (
                <div className="detail__desc">
                  {p.description.split(/\n{2,}/).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}
              {p.features.length > 0 && (
                <section>
                  <h2 className="detail__h2">O que o imóvel oferece</h2>
                  <ul className="features">
                    {p.features.map((f) => (
                      <li key={f}>
                        <WaveCheck /> {f}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {facts.length > 0 && (
                <section>
                  <h2 className="detail__h2">Ficha</h2>
                  <dl className="facts">
                    {facts.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              {(pages ?? [])
                .filter((g) => inArea(g, p))
                .map((g) => (
                  <p key={g.slug} className="guide-link">
                    <Link to={`/${g.slug}`}>{g.nav}: como é a região</Link>
                  </p>
                ))}
              {p.legal && <p className="legal">{p.legal}</p>}
            </article>

            <aside className="detail__aside">
              <div className="contact-card">
                <p className="contact-card__price">{priceLabel(p)}</p>
                <p className="contact-card__note">Tabela, plantas e condições de pagamento direto comigo.</p>
                <ContactButton className="btn btn--sea btn--block" label="Quero saber mais" message={message} />
                <OutLink href={ig} className="btn btn--ghost btn--block" pendingText="O Instagram será adicionado em breve.">
                  <InstagramIcon /> Ver no Instagram
                </OutLink>
                <p className="contact-card__who">
                  Atendimento com {site?.broker_name ?? 'Maria Tereza'}
                  {site?.creci ? `, CRECI ${site.creci}` : ''}
                </p>
              </div>
            </aside>
          </div>
        </div>

        {others.length > 0 && (
          <section className="more wrap" aria-labelledby="more-title">
            <h2 id="more-title" className="section-title">
              Outros imóveis
            </h2>
            <div className="grid">
              {others.map((x) => (
                <PropertyCard key={x.id} p={x} />
              ))}
            </div>
          </section>
        )}

        <ContactButton className="sticky-cta btn btn--sea" label="Quero saber mais" message={message} />
      </main>
      <SiteFooter />
      {open !== null && <Lightbox photos={p.photos} index={open} title={p.title} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
