import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ignoreThisBrowser } from '@/lib/track';
import { api, ApiError, SESSION_EXPIRED_EVENT } from '@/lib/api';

export function AdminLayout() {
  const qc = useQueryClient();
  const { data: user, isLoading, error } = useQuery({ queryKey: ['me'], queryFn: api.me, retry: false, staleTime: Infinity });

  useEffect(() => {
    document.title = 'Admin · Catálogo de imóveis';
    const onExpired = () => qc.setQueryData(['me'], null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [qc]);

  useEffect(() => {
    if (user) ignoreThisBrowser();
  }, [user]);

  if (isLoading) return <div className="admin-loading">Carregando…</div>;
  if (!user || (error as ApiError | null)?.status === 401) return <LoginScreen />;

  async function logout() {
    await api.logout().catch(() => {});
    qc.setQueryData(['me'], null);
    qc.removeQueries({ queryKey: ['admin'] });
  }

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="admin-wrap admin-bar__row">
          <Link to="/admin" className="admin-bar__brand">
            Catálogo
          </Link>
          <nav className="admin-tabs">
            <NavLink to="/admin" end>
              Imóveis
            </NavLink>
            <NavLink to="/admin/resultados">Resultados</NavLink>
            <NavLink to="/admin/site">Dados do site</NavLink>
          </nav>
          <div className="admin-bar__end">
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-link">
              Ver site
            </a>
            <button className="admin-link" onClick={logout}>
              Sair
            </button>
          </div>
        </div>
      </header>
      <main className="admin-wrap admin-main">
        <Outlet />
      </main>
    </div>
  );
}

function LoginScreen() {
  const qc = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const u = await api.login(email, password);
      qc.setQueryData(['me'], u);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Não foi possível entrar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={submit}>
        <h1>Área da corretora</h1>
        <p>Entre para cadastrar e editar os imóveis do site.</p>
        <label className="field">
          <span>E-mail</span>
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label className="field">
          <span>Senha</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {err && (
          <p className="form-error" role="alert">
            {err}
          </p>
        )}
        <button className="btn btn--sea btn--block" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
        <Link to="/" className="login__back">
          Voltar para o site
        </Link>
      </form>
    </div>
  );
}
