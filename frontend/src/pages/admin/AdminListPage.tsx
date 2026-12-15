import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { STAGE_LABEL, place, safeImg } from '@/lib/format';
import type { Property } from '@/lib/types';
import { PlusIcon, TrashIcon } from '@/components/Icons';
import { useToast } from '@/components/Toast';
import { ConfirmDialog } from './ConfirmDialog';

export function AdminListPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin', 'list'], queryFn: api.admin.list });
  const [toDelete, setToDelete] = useState<Property | null>(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin'] });
    qc.invalidateQueries({ queryKey: ['properties'] });
  };

  const publish = useMutation({
    mutationFn: ({ id, published }: { id: number; published: boolean }) => api.admin.setPublished(id, published),
    onSuccess: (p) => {
      toast(p.published ? 'Publicado no site.' : 'Retirado do site.');
      refresh();
    },
    onError: (e: Error) => toast(e.message, 'error'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.admin.remove(id),
    onSuccess: () => {
      toast('Imóvel excluído.');
      setToDelete(null);
      refresh();
    },
    onError: (e: Error) => toast(e.message, 'error'),
  });

  const total = data?.length ?? 0;
  const live = data?.filter((p) => p.published).length ?? 0;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Imóveis</h1>
          {data && (
            <p className="muted">
              {total === 0 ? 'Nenhum imóvel cadastrado' : `${live} de ${total} publicados no site`}
            </p>
          )}
        </div>
        <Link to="/admin/imovel/novo" className="btn btn--sea">
          <PlusIcon /> Novo imóvel
        </Link>
      </div>

      {isLoading && <p className="muted">Carregando…</p>}
      {isError && <p className="form-error">Não foi possível carregar os imóveis. Atualize a página.</p>}
      {data && data.length === 0 && (
        <div className="empty">
          <p>Cadastre o primeiro imóvel para ele aparecer no site.</p>
          <Link to="/admin/imovel/novo" className="btn btn--sea">
            Cadastrar imóvel
          </Link>
        </div>
      )}

      {data && data.length > 0 && (
        <ul className="rows">
          {data.map((p) => (
            <li key={p.id} className="row">
              <Link to={`/admin/imovel/${p.id}`} className="row__main">
                <span className="row__thumb">{safeImg(p.cover) ? <img src={safeImg(p.cover)} alt="" /> : <span>Sem foto</span>}</span>
                <span className="row__text">
                  <strong>{p.title}</strong>
                  <span>
                    {place(p)}, {STAGE_LABEL[p.stage].toLowerCase()}, {p.photos.length} {p.photos.length === 1 ? 'foto' : 'fotos'}
                    {p.featured ? ', destaque' : ''}
                  </span>
                </span>
              </Link>
              <label className="switch" title={p.published ? 'Publicado no site' : 'Rascunho, não aparece no site'}>
                <input
                  type="checkbox"
                  checked={p.published}
                  onChange={(e) => publish.mutate({ id: p.id, published: e.target.checked })}
                  disabled={publish.isPending}
                />
                <span className="switch__track" aria-hidden="true" />
                <span className="switch__label">{p.published ? 'No site' : 'Rascunho'}</span>
              </label>
              <div className="row__actions">
                {p.published && (
                  <a href={`/imovel/${p.slug}`} target="_blank" rel="noopener noreferrer" className="admin-link">
                    Ver
                  </a>
                )}
                <Link to={`/admin/imovel/${p.id}`} className="admin-link">
                  Editar
                </Link>
                <button className="icon-btn" onClick={() => setToDelete(p)} aria-label={`Excluir ${p.title}`}>
                  <TrashIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {toDelete && (
        <ConfirmDialog
          title={`Excluir ${toDelete.title}?`}
          body="O imóvel e todas as fotos saem do site e do admin. Não dá para desfazer. Se quiser só tirar do ar, desligue a publicação."
          confirmLabel="Excluir imóvel"
          busy={remove.isPending}
          onConfirm={() => remove.mutate(toDelete.id)}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
