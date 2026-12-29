import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

/** Aberta pelo link gerado em Dados do site > Quem tem acesso. O código vem depois do "#". */
export function SetPasswordPage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [token] = useState(() => window.location.hash.slice(1));
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== again) return setErr('As duas senhas estão diferentes.');
    setBusy(true);
    setErr('');
    try {
      qc.setQueryData(['me'], await api.useLink(token, password));
      nav('/admin', { replace: true });
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Não foi possível salvar a senha.');
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={submit}>
        <h1>Crie sua senha</h1>
        <p>Use pelo menos 8 caracteres. Depois você entra com o seu e-mail e esta senha.</p>
        <label className="field">
          <span>Senha</span>
          <input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
        </label>
        <label className="field">
          <span>Repita a senha</span>
          <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required />
        </label>
        {err && (
          <p className="form-error" role="alert">
            {err}
          </p>
        )}
        <button className="btn btn--sea btn--block" disabled={busy}>
          {busy ? 'Salvando…' : 'Salvar e entrar'}
        </button>
      </form>
    </div>
  );
}
