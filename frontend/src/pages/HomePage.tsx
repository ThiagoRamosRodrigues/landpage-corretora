import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { STAGE_LABEL, place, safeImg, thumb } from '@/lib/format';
import type { Stage } from '@/lib/types';
import { PropertyCard } from '@/components/PropertyCard';
import { ContactLinks, Shoreline, SiteFooter, SiteHeader, usePages, useSite } from '@/components/SiteChrome';
import { ContactButton } from '@/components/ContactButton';
import { Paragraphs } from '@/components/Paragraphs';
import { useSeo } from '@/lib/seo';

export function HomePage() {
  const { data: site } = useSite();
  const { data: pages } = usePages();
  const { data: list, isLoading, isError, refetch } = useQuery({ queryKey: ['properties'], queryFn: api.properties });
  const [city, setCity] = useState<string>('');
  const [stage, setStage] = useState<Stage | ''>('');

  const cities = useMemo(() => Array.from(new Set((list ?? []).map((p) => p.city))).sort((a, b) => a.localeCompare(b, 'pt-BR')), [list]);
  const stages = useMemo(() => Array.from(new Set((list ?? []).map((p) => p.stage))), [list]);
  const filtered = (list ?? []).filter((p) => (!city || p.city === city) && (!stage || p.stage === stage));
  const hero = (list ?? []).find((p) => p.featured && p.cover) ?? (list ?? []).find((p) => p.cover);
  const name = site?.broker_name ?? 'Maria Tereza';
  useSeo(`Corretora de imóveis em Recife | ${name}`);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <h1 className="hero__title">{site?.headline || 'Imóveis em Recife, da zona sul à zona norte'}</h1>
              <p className="hero__lead">
                Sou corretora de imóveis em Recife. Ajudo você a comprar, alugar ou avaliar um imóvel, do primeiro contato à escritura.
              </p>
              <div className="hero__actions">
                <a href="#imoveis" className="btn btn--sea">
                  Ver imóveis
                </a>
                <ContactButton className="btn btn--ghost" label="Chamar no WhatsApp" message="Vim pelo seu site e quero ajuda para encontrar um imóvel." />
              </div>
            </div>
            {hero && (
              <Link to={`/imovel/${hero.slug}`} className="hero__feature">
                <img src={thumb(hero.cover)} alt={`${hero.title}, ${place(hero)}`} fetchPriority="high" />
                <span className="hero__caption">
                  <strong>{hero.title}</strong>
                  <span>
                    {STAGE_LABEL[hero.stage]} em {place(hero)}
                  </span>
                </span>
              </Link>
            )}
          </div>
          <Shoreline className="hero__shore" />
        </section>

        <section id="imoveis" className="catalog wrap" aria-labelledby="catalog-title">
          <div className="catalog__head">
            <h2 id="catalog-title" className="section-title">
              Imóveis disponíveis
            </h2>
            {(cities.length > 1 || stages.length > 1) && (
              <div className="filters" role="group" aria-label="Filtrar imóveis">
                {cities.length > 1 && (
                  <div className="chips">
                    <button className={`chip ${city === '' ? 'is-on' : ''}`} onClick={() => setCity('')} aria-pressed={city === ''}>
                      Todas as cidades
                    </button>
                    {cities.map((c) => (
                      <button key={c} className={`chip ${city === c ? 'is-on' : ''}`} onClick={() => setCity(c)} aria-pressed={city === c}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                {stages.length > 1 && (
                  <label className="select-inline">
                    <span className="sr-only">Situação</span>
                    <select value={stage} onChange={(e) => setStage(e.target.value as Stage | '')}>
                      <option value="">Qualquer situação</option>
                      {stages.map((s) => (
                        <option key={s} value={s}>
                          {STAGE_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
          </div>

          {isLoading && (
            <div className="grid">
              {[0, 1, 2].map((i) => (
                <div key={i} className="pcard pcard--skeleton" aria-hidden="true">
                  <div className="pcard__media" />
                  <div className="pcard__body">
                    <span />
                    <span />
                  </div>
                </div>
              ))}
            </div>
          )}
          {isError && (
            <p className="notice">
              Não foi possível carregar os imóveis agora. <button className="link-btn" onClick={() => refetch()}>Tentar de novo</button>
            </p>
          )}
          {list && filtered.length === 0 && (
            <p className="notice">
              {list.length === 0 ? 'Os imóveis estão sendo cadastrados. Me mande uma mensagem para saber das opções.' : 'Nenhum imóvel com esses filtros.'}
            </p>
          )}
          {filtered.length > 0 && (
            <div className="grid">
              {filtered.map((p) => (
                <PropertyCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </section>

        {pages && (
          <section className="areas wrap" aria-labelledby="areas-title">
            <h2 id="areas-title" className="section-title">
              Onde e como eu atendo
            </h2>
            <ul className="areas__list">
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link to={`/${p.slug}`}>
                    <strong>{p.nav}</strong>
                    <span>{p.teaser}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="sobre" className="about wrap">
          <div className="about__photo">
            {safeImg(site?.photo_url) ? (
              <img src={thumb(site?.photo_url)} alt={`${name}, corretora de imóveis em Recife`} loading="lazy" />
            ) : (
              <div className="about__monogram" aria-hidden="true">
                {(site?.broker_name ?? 'Maria Tereza')
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')}
              </div>
            )}
          </div>
          <div className="about__text">
            <h2 className="section-title">Quem vai te atender</h2>
            <p className="about__name">
              {site?.broker_name ?? 'Maria Tereza'}
              {site?.creci && <span>CRECI {site.creci}</span>}
            </p>
            {site?.about && <Paragraphs className="about__bio" text={site.about} />}
            {site?.approach && (
              <>
                <h3 className="about__h3">Minha maneira de trabalhar</h3>
                <Paragraphs className="about__bio" text={site.approach} />
              </>
            )}
          </div>
        </section>

        <section id="contato" className="contact">
          <Shoreline className="contact__shore" />
          <div className="wrap contact__inner">
            <h2 className="contact__title">Encontrou um imóvel ou quer uma indicação?</h2>
            <p>Me mande uma mensagem com o bairro ou a praia, o tamanho e a faixa de valor que você procura.</p>
            <ContactButton className="btn btn--white" label="Mandar mensagem" message="Vim pelo seu site e quero ajuda para encontrar um imóvel." />
            <ContactLinks />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
