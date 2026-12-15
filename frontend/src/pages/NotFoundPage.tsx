import { Link } from 'react-router-dom';
import { SiteFooter, SiteHeader } from '@/components/SiteChrome';

export function NotFoundPage() {
  return (
    <>
      <SiteHeader tone="white" />
      <main className="wrap notfound">
        <h1 className="section-title">Este imóvel não está mais no catálogo</h1>
        <p>Ele pode ter sido vendido ou retirado. Veja os que estão disponíveis agora.</p>
        <Link to="/#imoveis" className="btn btn--sea">
          Ver imóveis disponíveis
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
