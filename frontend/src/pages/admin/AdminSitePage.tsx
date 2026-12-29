import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { phoneLabel, safeImg } from '@/lib/format';
import { compressImage } from '@/lib/image';
import type { SiteSettings } from '@/lib/types';
import { AccessPanel } from './AccessPanel';
import { useToast } from '@/components/Toast';

const EMPTY: SiteSettings = { broker_name: '', creci: '', headline: '', about: '', approach: '', email: '', google_verification: '', whatsapp: '', instagram: '', facebook: '', full_name: '', website: '', photo_url: '' };

export function AdminSitePage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data } = useQuery({ queryKey: ['admin', 'site'], queryFn: api.admin.site });
  const [form, setForm] = useState<SiteSettings>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (data) setForm({ ...data, whatsapp: data.whatsapp ? phoneLabel(data.whatsapp) : '' });
  }, [data]);

  const set = (k: keyof SiteSettings, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const apply = (s: SiteSettings) => {
    qc.setQueryData(['admin', 'site'], s);
    qc.invalidateQueries({ queryKey: ['site'] });
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      apply(await api.admin.saveSite(form));
      toast('Dados do site salvos.');
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(file: File) {
    try {
      apply(await api.admin.sitePhoto(await compressImage(file, 1200)));
      toast('Foto atualizada.');
    } catch (ex) {
      toast(ex instanceof Error ? ex.message : 'Não foi possível enviar a foto.', 'error');
    }
  }

  return (
    <>
      <div className="admin-head">
        <h1>Dados do site</h1>
      </div>
      <div className="editor">
        <form className="editor__form" onSubmit={save}>
          <fieldset className="panel">
            <legend>Contato</legend>
            <p className="muted small">Sem WhatsApp, os botões de contato do site abrem o e-mail.</p>
            <label className="field">
              <span>WhatsApp</span>
              <input inputMode="tel" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="(81) 99999-9999" />
            </label>
            <label className="field">
              <span>E-mail</span>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} maxLength={190} />
            </label>
            <label className="field">
              <span>Instagram</span>
              <input value={form.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="@usuario" />
            </label>
            <label className="field">
              <span>Facebook</span>
              <input value={form.facebook} onChange={(e) => set('facebook', e.target.value)} maxLength={255} placeholder="https://facebook.com/suapagina" />
            </label>
            <label className="field">
              <span>Site</span>
              <input value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="www.seusite.com.br" />
            </label>
          </fieldset>
          <fieldset className="panel">
            <legend>Apresentação</legend>
            <div className="cols-2">
              <label className="field">
                <span>Nome</span>
                <input value={form.broker_name} onChange={(e) => set('broker_name', e.target.value)} maxLength={120} />
              </label>
              <label className="field">
                <span>CRECI</span>
                <input value={form.creci} onChange={(e) => set('creci', e.target.value)} maxLength={40} placeholder="00000-PE" />
              </label>
            </div>
            <label className="field">
              <span>Nome completo (abaixo da foto)</span>
              <input value={form.full_name} onChange={(e) => set('full_name', e.target.value)} maxLength={160} />
            </label>
            <label className="field">
              <span>Título do topo do site</span>
              <input value={form.headline} onChange={(e) => set('headline', e.target.value)} maxLength={200} />
            </label>
            <label className="field">
              <span>Sobre você</span>
              <textarea rows={5} value={form.about} onChange={(e) => set('about', e.target.value)} maxLength={2000} />
            </label>
            <label className="field">
              <span>Minha maneira de trabalhar</span>
              <textarea rows={5} value={form.approach} onChange={(e) => set('approach', e.target.value)} maxLength={2000} />
            </label>
          </fieldset>
          <fieldset className="panel">
            <legend>Google</legend>
            <label className="field">
              <span>Código do Search Console</span>
              <input value={form.google_verification} onChange={(e) => set('google_verification', e.target.value)} placeholder="Cole aqui a tag HTML de verificação" />
            </label>
          </fieldset>
          {err && (
            <p className="form-error" role="alert">
              {err}
            </p>
          )}
          <div className="editor__save">
            <button className="btn btn--sea" disabled={saving}>
              {saving ? 'Salvando…' : 'Salvar dados'}
            </button>
          </div>
        </form>

        <div className="editor__side">
          <section className="panel">
            <h2 className="panel__title">Sua foto</h2>
            <div className="avatar-edit">
              {safeImg(form.photo_url) ? <img src={safeImg(form.photo_url)} alt="" /> : <span>Sem foto</span>}
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}>
              Trocar foto
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
          </section>
          <PasswordPanel />
          <AccessPanel />
        </div>
      </div>
    </>
  );
}

function PasswordPanel() {
  const toast = useToast();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await api.changePassword(cur, next);
      setCur('');
      setNext('');
      toast('Senha alterada.');
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Não foi possível alterar a senha.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="panel" onSubmit={submit}>
      <h2 className="panel__title">Alterar senha</h2>
      <label className="field">
        <span>Senha atual</span>
        <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required />
      </label>
      <label className="field">
        <span>Nova senha</span>
        <input type="password" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required />
      </label>
      {err && <p className="form-error">{err}</p>}
      <button className="btn btn--ghost btn--sm" disabled={busy}>
        {busy ? 'Alterando…' : 'Alterar senha'}
      </button>
    </form>
  );
}
