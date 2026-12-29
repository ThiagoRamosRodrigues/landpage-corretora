import { Link } from 'react-router-dom';
import type { Property } from '@/lib/types';
import { STAGE_LABEL, place, priceLabel, safeImg, specs, thumb } from '@/lib/format';

export function PropertyCard({ p }: { p: Property }) {
  const sp = specs(p);
  return (
    <article className="pcard">
      <Link to={`/imovel/${p.slug}`} className="pcard__link">
        <div className="pcard__media">
          {safeImg(p.cover) ? (
            <img src={thumb(p.cover)} alt={`${p.title}, ${place(p)}`} loading="lazy" />
          ) : (
            <div className="pcard__placeholder" aria-hidden="true" />
          )}
          <span className={`stage stage--${p.stage}`}>{STAGE_LABEL[p.stage]}</span>
          {p.photos.length > 1 && <span className="pcard__count">{p.photos.length} fotos</span>}
        </div>
        <div className="pcard__body">
          <p className="pcard__place">{place(p)}</p>
          <h3 className="pcard__title">{p.title}</h3>
          {sp.length > 0 && <p className="pcard__specs">{sp.join(', ')}</p>}
          <p className="pcard__price">{priceLabel(p)}</p>
        </div>
      </Link>
    </article>
  );
}
