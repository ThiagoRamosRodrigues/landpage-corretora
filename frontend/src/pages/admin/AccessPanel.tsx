import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type AccessUser, type User } from '@/lib/api';
import { useToast } from '@/components/Toast';
import { ConfirmDialog } from './ConfirmDialog';

export function AccessPanel() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: users } = useQuery({ queryKey: ['admin', 'users'], queryFn: api.admin.users });
  const me = qc.getQueryData<User>(['me']);
  const [link, setLink] = useState<{ id: number; url: string } | null>(null);
  const [toRemove, setToRemove] = useState<AccessUser | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (ex) {
      toast(ex instanceof Error ? ex.message : 'Não foi possível concluir.', 'error');
    } finally {
      setBusy(false);
    }
  }
  const save = (list: AccessUser[]) => qc.setQueryData(['admin', 'users'], list);

  const createLink = (u: AccessUser) =>
    run(async () => {
      const { url } = await api.admin.passwordLink(u.id);
      setLink({ id: u.id, url });
    });
  const copy = (url: string) =>
    navigator.clipboard.writeText(url).then(
      () => toast('Link copiado.'),
      () => toast('Não deu para copiar. Selecione o link e copie.', 'error'),
    );
  const add = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      save(await api.admin.addUser(name, email));
      setName('');
      setEmail('');
      toast('Acesso criado. Agora gere o link de senha.');
    });
  };

  return (
    <section className="panel">
      <h2 className="panel__title">Quem tem acesso</h2>
      <ul className="access">
        {users?.map((u) => (
          <li key={u.id}>
            <strong>{u.name}</strong>
            <span className="muted small">
              {u.email}
              {!u.ready && ' (ainda sem senha)'}
            </span>
            {u.id === me?.id ? (
              <span className="muted small">Você</span>
            ) : (
              <span className="access__actions">
                <button type="button" className="link-btn" disabled={busy} onClick={() => createLink(u)}>
                  Gerar link de senha
                </button>
                <button type="button" className="link-btn" disabled={busy} onClick={() => setToRemove(u)}>
                  Remover
                </button>
              </span>
            )}
            {link?.id === u.id && (
              <div className="access__link">
                <input readOnly value={link.url} aria-label={`Link de senha de ${u.name}`} onFocus={(e) => e.target.select()} />
                <button type="button" className="btn btn--sea btn--sm" onClick={() => copy(link.url)}>
                  Copiar link
                </button>
                <p className="muted small">Mande só para {u.name}. Vale 3 dias e funciona uma vez.</p>
              </div>
            )}
          </li>
        ))}
      </ul>
      <form className="access__add" onSubmit={add}>
        <label className="field">
          <span>Nome</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
        </label>
        <label className="field">
          <span>E-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={190} required />
        </label>
        <button className="btn btn--ghost btn--sm" disabled={busy}>
          Criar acesso
        </button>
      </form>
      {toRemove && (
        <ConfirmDialog
          title={`Remover o acesso de ${toRemove.name}?`}
          body="A pessoa sai do admin na hora e não consegue mais entrar. Os imóveis continuam no site."
          confirmLabel="Remover acesso"
          busy={busy}
          onConfirm={() =>
            run(async () => {
              save(await api.admin.removeUser(toRemove.id));
              setToRemove(null);
              toast('Acesso removido.');
            })
          }
          onCancel={() => setToRemove(null)}
        />
      )}
    </section>
  );
}
