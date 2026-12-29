import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type PropertyInput } from '@/lib/api';
import { STAGE_LABEL, safeImg } from '@/lib/format';
import { compressImage } from '@/lib/image';
import type { Property, Stage } from '@/lib/types';
import { ChevronLeft, ChevronRight, TrashIcon, UploadIcon } from '@/components/Icons';
import { useToast } from '@/components/Toast';

const UFS = ['PE', 'AL', 'PB', 'RN', 'BA', 'SE', 'CE'];
const KINDS = ['Apartamento', 'Studio', 'Casa', 'Casa em condomínio', 'Flat', 'Home resort', 'Terreno', 'Sala comercial', 'Loja'];

const EMPTY: PropertyInput = {
  title: '', summary: '', description: '', stage: 'venda', kind: 'Apartamento', city: '', state: 'PE',
  neighborhood: '', developer: '', price: null, bedrooms: '', suites: null, parking: null, area: '',
  features: [], legal: '', published: false, featured: false,
};

function toInput(p: Property): PropertyInput {
  const { id: _i, slug: _s, photos: _p, cover: _c, created_at: _ca, updated_at: _u, ...rest } = p;
  return rest;
}

export function AdminEditorPage() {
  const { id } = useParams();
  const pid = id ? Number(id) : null;
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const { data: prop, isLoading } = useQuery({ queryKey: ['admin', 'prop', pid], queryFn: () => api.admin.get(pid!), enabled: pid != null });

  const [form, setForm] = useState<PropertyInput>(EMPTY);
  const [featuresText, setFeaturesText] = useState('');
  const [priceText, setPriceText] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (prop) {
      setForm(toInput(prop));
      setFeaturesText(prop.features.join('\n'));
      setPriceText(prop.price != null ? String(Math.round(prop.price)) : '');
    }
  }, [prop]);

  const set = <K extends keyof PropertyInput>(k: K, v: PropertyInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const numOrNull = (v: string) => (v.trim() === '' ? null : Number(v));

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr('');
    const digits = priceText.replace(/\D/g, '');
    const payload: PropertyInput = {
      ...form,
      price: digits ? Number(digits) : null,
      features: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    try {
      const saved = pid ? await api.admin.update(pid, payload) : await api.admin.create(payload);
      qc.setQueryData(['admin', 'prop', saved.id], saved);
      qc.invalidateQueries({ queryKey: ['admin', 'list'] });
      qc.invalidateQueries({ queryKey: ['properties'] });
      qc.invalidateQueries({ queryKey: ['property'] });
      if (pid) {
        toast('Alterações salvas.');
      } else {
        toast('Imóvel criado. Agora adicione as fotos.');
        nav(`/admin/imovel/${saved.id}#fotos`, { replace: true });
      }
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  }

  if (pid && isLoading) return <p className="muted">Carregando…</p>;
  if (pid && !prop && !isLoading) return <p className="form-error">Imóvel não encontrado. <Link to="/admin">Voltar</Link></p>;

  return (
    <>
      <div className="admin-head">
        <div>
          <Link to="/admin" className="admin-back">
            <ChevronLeft width={16} height={16} /> Imóveis
          </Link>
          <h1>{pid ? form.title || 'Editar imóvel' : 'Novo imóvel'}</h1>
        </div>
        {prop?.published && (
          <a href={`/imovel/${prop.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
            Ver no site
          </a>
        )}
      </div>

      <div className="editor">
        <form className="editor__form" onSubmit={save}>
          <fieldset className="panel">
            <legend>Anúncio</legend>
            <label className="field">
              <span>Nome do imóvel</span>
              <input value={form.title} onChange={(e) => set('title', e.target.value)} required maxLength={160} placeholder="Ex.: Greensea Essence" />
            </label>
            <label className="field">
              <span>Frase de destaque</span>
              <input value={form.summary} onChange={(e) => set('summary', e.target.value)} maxLength={300} placeholder="Aparece em destaque no topo do anúncio" />
            </label>
            <label className="field">
              <span>Descrição</span>
              <textarea rows={6} value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={8000} placeholder="Deixe uma linha em branco para separar parágrafos" />
            </label>
            <label className="field">
              <span>Diferenciais</span>
              <textarea rows={5} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} placeholder={'Um por linha\nPiscina com prainha\nRooftop'} />
            </label>
            <label className="field">
              <span>Aviso legal</span>
              <textarea rows={3} value={form.legal} onChange={(e) => set('legal', e.target.value)} maxLength={2000} placeholder="Imagens ilustrativas, registro de incorporação…" />
            </label>
          </fieldset>

          <fieldset className="panel">
            <legend>Localização e situação</legend>
            <div className="cols-3">
              <label className="field">
                <span>Cidade</span>
                <input value={form.city} onChange={(e) => set('city', e.target.value)} required maxLength={80} placeholder="Tamandaré" />
              </label>
              <label className="field">
                <span>UF</span>
                <select value={form.state} onChange={(e) => set('state', e.target.value)}>
                  {(UFS.includes(form.state) ? UFS : [form.state, ...UFS]).map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Bairro ou praia</span>
                <input value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)} maxLength={120} placeholder="Carneiros" />
              </label>
            </div>
            <div className="cols-3">
              <label className="field">
                <span>Situação</span>
                <select value={form.stage} onChange={(e) => set('stage', e.target.value as Stage)}>
                  {(Object.keys(STAGE_LABEL) as Stage[]).map((s) => (
                    <option key={s} value={s}>
                      {STAGE_LABEL[s]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Tipo</span>
                <input list="kinds" value={form.kind} onChange={(e) => set('kind', e.target.value)} maxLength={30} />
                <datalist id="kinds">
                  {KINDS.map((k) => (
                    <option key={k} value={k} />
                  ))}
                </datalist>
              </label>
              <label className="field">
                <span>Construtora</span>
                <input value={form.developer} onChange={(e) => set('developer', e.target.value)} maxLength={120} />
              </label>
            </div>
          </fieldset>

          <fieldset className="panel">
            <legend>Valores e medidas</legend>
            <div className="cols-3">
              <label className="field">
                <span>Preço (R$)</span>
                <input inputMode="numeric" value={priceText} onChange={(e) => setPriceText(e.target.value)} placeholder="Vazio = sob consulta" />
              </label>
              <label className="field">
                <span>Quartos</span>
                <input value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} maxLength={20} placeholder="2 ou Studio a 2" />
              </label>
              <label className="field">
                <span>Área</span>
                <input value={form.area} onChange={(e) => set('area', e.target.value)} maxLength={40} placeholder="28 a 64 m²" />
              </label>
            </div>
            <div className="cols-3">
              <label className="field">
                <span>Suítes</span>
                <input type="number" min={0} max={999} value={form.suites ?? ''} onChange={(e) => set('suites', numOrNull(e.target.value))} />
              </label>
              <label className="field">
                <span>Vagas</span>
                <input type="number" min={0} max={999} value={form.parking ?? ''} onChange={(e) => set('parking', numOrNull(e.target.value))} />
              </label>
            </div>
          </fieldset>

          <fieldset className="panel panel--inline" aria-label="Publicação">
            <label className="check">
              <input type="checkbox" checked={form.published} onChange={(e) => set('published', e.target.checked)} />
              <span>
                <strong>Publicar no site</strong>
                <small>Desligado, o imóvel fica salvo como rascunho.</small>
              </span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />
              <span>
                <strong>Destaque</strong>
                <small>Aparece primeiro na lista e na foto grande do topo do site.</small>
              </span>
            </label>
          </fieldset>

          {err && (
            <p className="form-error" role="alert">
              {err}
            </p>
          )}
          <div className="editor__save">
            <button className="btn btn--sea" disabled={saving}>
              {saving ? 'Salvando…' : pid ? 'Salvar alterações' : 'Criar imóvel'}
            </button>
          </div>
        </form>

        <section id="fotos" className="panel editor__photos" aria-labelledby="photos-title">
          <h2 id="photos-title" className="panel__title">
            Fotos
          </h2>
          {prop ? (
            <PhotoManager prop={prop} />
          ) : (
            <p className="muted">Crie o imóvel primeiro. Depois de salvar, você adiciona as fotos aqui.</p>
          )}
        </section>
      </div>
    </>
  );
}

function PhotoManager({ prop }: { prop: Property }) {
  const qc = useQueryClient();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);

  const apply = (p: Property) => {
    qc.setQueryData(['admin', 'prop', p.id], p);
    qc.invalidateQueries({ queryKey: ['admin', 'list'] });
    qc.invalidateQueries({ queryKey: ['properties'] });
    qc.invalidateQueries({ queryKey: ['property'] });
  };

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    if (!list.length) return;
    setProgress({ done: 0, total: list.length });
    let failed = 0;
    for (const [i, f] of list.entries()) {
      try {
        const blob = await compressImage(f);
        apply(await api.admin.addPhoto(prop.id, blob));
      } catch (e) {
        failed++;
        toast(e instanceof Error ? e.message : `Falha ao enviar ${f.name}.`, 'error');
      }
      setProgress({ done: i + 1, total: list.length });
    }
    setProgress(null);
    if (input.current) input.current.value = '';
    const ok = list.length - failed;
    if (ok) toast(ok === 1 ? 'Foto adicionada.' : `${ok} fotos adicionadas.`);
  }

  async function move(i: number, d: number) {
    const ids = prop.photos.map((p) => p.id);
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setBusy(true);
    try {
      apply(await api.admin.reorderPhotos(prop.id, ids));
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function makeCover(i: number) {
    const ids = prop.photos.map((p) => p.id);
    const [x] = ids.splice(i, 1);
    ids.unshift(x);
    setBusy(true);
    try {
      apply(await api.admin.reorderPhotos(prop.id, ids));
      toast('Capa alterada.');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(photoId: number) {
    setBusy(true);
    try {
      apply(await api.admin.removePhoto(prop.id, photoId));
      toast('Foto excluída.');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div
        className={`drop ${drag ? 'is-drag' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!progress) upload(e.dataTransfer.files);
        }}
      >
        <UploadIcon width={26} height={26} />
        {progress ? (
          <p>
            Enviando {progress.done + 1 > progress.total ? progress.total : progress.done + 1} de {progress.total}…
          </p>
        ) : (
          <>
            <p>Arraste as fotos para cá ou</p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => input.current?.click()}>
              Escolher fotos
            </button>
            <small>JPG, PNG ou WEBP. As fotos são reduzidas antes do envio.</small>
          </>
        )}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />
      </div>

      {prop.photos.length > 0 ? (
        <ul className="photo-grid">
          {prop.photos.map((ph, i) => (
            <li key={ph.id} className="photo">
              <img src={safeImg(ph.url)} alt={`Foto ${i + 1}`} />
              {i === 0 ? (
                <span className="photo__cover">Capa</span>
              ) : (
                <button type="button" className="photo__make" onClick={() => makeCover(i)} disabled={busy}>
                  Usar como capa
                </button>
              )}
              <div className="photo__tools">
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Mover para a esquerda">
                  <ChevronLeft width={16} height={16} />
                </button>
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => move(i, 1)} disabled={busy || i === prop.photos.length - 1} aria-label="Mover para a direita">
                  <ChevronRight width={16} height={16} />
                </button>
                <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => remove(ph.id)} disabled={busy} aria-label="Excluir foto">
                  <TrashIcon width={16} height={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhuma foto ainda. A primeira foto vira a capa do anúncio.</p>
      )}
    </>
  );
}
