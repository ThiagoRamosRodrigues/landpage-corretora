import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useSeo } from '@/lib/seo';
import { ContactButton } from '@/components/ContactButton';
import { PropertyCard } from '@/components/PropertyCard';
import { SiteFooter, SiteHeader } from '@/components/SiteChrome';
import { NotFoundPage } from './NotFoundPage';

export function LocalPage() {
  const { slug = '' } = useParams();
  const { data: page, error } = useQuery({ queryKey: ['page', slug], queryFn: () => api.page(slug) });
  const { data: all } = useQuery({ queryKey: ['properties'], queryFn: api.properties });
  useSeo(page?.title, page?.description);

  if ((error as { status?: number } | null)?.status === 404) return <NotFoundPage />;
  if (!page) {
    return (
      <>
        <SiteHeader />
        <main className="wrap local">{error && <p className="notice">Não foi possível carregar a página. Atualize e tente de novo.</p>}</main>
      </>
    );
  }

  const mine = (all ?? []).filter((p) => p.city === 'Recife' && page.zone.includes(p.neighborhood));
  const shown = mine.length ? mine : (all ?? []).slice(0, 3);
  const contact = <ContactButton className="btn btn--sea" label="Chamar no WhatsApp" message={`Vim pela página "${page.h1}" e quero conversar.`} />;

  return (
    <>
      <SiteHeader />
      <main className="local">
        <section className="local__top">
          <div className="wrap">
            <nav className="crumbs" aria-label="Caminho">
              <Link to="/">Início</Link>
              <span aria-hidden="true">/</span>
              <span>{page.nav}</span>
            </nav>
            <h1 className="detail__title">{page.h1}</h1>
            <p className="hero__lead">{page.intro}</p>
            <div className="hero__actions">{contact}</div>
          </div>
        </section>
        <div className="wrap local__body">
          {page.sections.map((s) => (
            <section key={s.h2}>
              <h2 className="section-title">{s.h2}</h2>
              <div className="local__items">
                {s.items.map(([t, x]) => (
                  <div key={t}>
                    <h3>{t}</h3>
                    <p>{x}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
          <section>
            <h2 className="section-title">Perguntas frequentes</h2>
            <div className="local__faq">
              {page.faq.map(([q, a]) => (
                <div key={q}>
                  <h3>{q}</h3>
                  <p>{a}</p>
                </div>
              ))}
            </div>
          </section>
          {shown.length > 0 && (
            <section>
              <h2 className="section-title">{mine.length ? 'Imóveis nesta região' : 'Imóveis em destaque'}</h2>
              {!mine.length && page.zone.length > 0 && (
                <p className="local__note">Ainda não publiquei imóveis desta região aqui. Me diga o que procura e eu busco opções. Enquanto isso, veja outros endereços:</p>
              )}
              <div className="grid">
                {shown.map((p) => (
                  <PropertyCard key={p.id} p={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
