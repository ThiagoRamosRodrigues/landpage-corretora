import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { MetricRow } from '@/lib/types';

const SOURCE_LABEL: Record<string, string> = {
  google: 'Google (orgânico)',
  google_ads: 'Google (anúncio)',
  instagram: 'Instagram',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
  direto: 'Direto (digitou ou link sem origem)',
  outros: 'Outros sites',
};

const num = (n: number) => n.toLocaleString('pt-BR');
const date = (d: string) => d.split('-').reverse().join('/');

export function AdminMetricsPage() {
  const [days, setDays] = useState(30);
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin', 'metrics', days], queryFn: () => api.admin.metrics(days), staleTime: 0 });

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Resultados</h1>
          {data?.since && <p className="muted">Contando desde {date(data.since)}</p>}
        </div>
        <label className="select-inline">
          <span className="sr-only">Período</span>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={7}>Últimos 7 dias</option>
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
          </select>
        </label>
      </div>
      {isLoading && <p className="muted">Carregando…</p>}
      {isError && <p className="form-error">Não foi possível carregar os resultados. Atualize a página.</p>}
      {data && (
        <div className="metrics">
          <dl className="metrics__totals">
            <Total label="Visitas" value={data.total.visits} />
            <Total label="Páginas vistas" value={data.total.views} />
            <Total label="Cliques no WhatsApp" value={data.total.whatsapp} />
            <Total label="Cliques no e-mail e Instagram" value={data.total.others} />
          </dl>
          {data.total.views === 0 ? (
            <p className="notice">Nenhuma visita neste período. As suas não contam: este navegador é ignorado porque você entrou no admin por ele.</p>
          ) : (
            <>
              <Table title="De onde vieram" head="Origem" rows={data.sources.map((r) => ({ ...r, name: SOURCE_LABEL[r.source!] ?? r.source! }))} />
              <Table title="Páginas" head="Página" rows={data.pages.map((r) => ({ ...r, name: r.title! }))} />
              <Table title="Por dia" head="Dia" rows={data.daily.map((r) => ({ ...r, name: date(r.day!) }))} />
            </>
          )}
          <p className="muted small">
            Uma visita é uma aba aberta no site. O clique no WhatsApp mostra quem abriu a conversa, não quem enviou a mensagem.
          </p>
        </div>
      )}
    </>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{num(value)}</dd>
    </div>
  );
}

function Table({ title, head, rows }: { title: string; head: string; rows: (MetricRow & { name: string })[] }) {
  return (
    <section className="panel">
      <h2 className="panel__title">{title}</h2>
      <div className="metrics__scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">{head}</th>
              <th scope="col">Visitas</th>
              <th scope="col">Páginas vistas</th>
              <th scope="col">WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.path ?? r.name}>
                <th scope="row">{r.name}</th>
                <td>{num(r.visits)}</td>
                <td>{num(r.views)}</td>
                <td>{num(r.whatsapp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
