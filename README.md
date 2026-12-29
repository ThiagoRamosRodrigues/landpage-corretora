# landpage-corretora

Catálogo de imóveis da corretora Maria Tereza, com landing pública e área de admin.
O stack é o mesmo do tbd-saas: React + Vite + TypeScript no front, FastAPI (Python) numa função da Vercel, Postgres no Neon e fotos no Vercel Blob.

## O que tem

- **Landing (`/`)**: hero com o imóvel em destaque, galeria com filtro por praia e por situação, seção "Quem vai te atender" e contato (WhatsApp, Instagram e site).
- **Página do imóvel (`/imovel/<slug>`)**: mosaico de fotos com galeria em tela cheia (setas, teclado e deslizar no celular), descrição, diferenciais, ficha técnica, botão de WhatsApp com mensagem pronta e compartilhamento.
- **Admin (`/admin`)**: login com e-mail e senha. Permite criar, editar, publicar ou despublicar e excluir imóveis; enviar várias fotos de uma vez (o navegador reduz cada foto antes do envio), reordenar, escolher a capa e excluir fotos; editar os dados do site (WhatsApp, Instagram, site, CRECI, texto "sobre" e foto); e trocar a senha.

## Estrutura

```
api/index.py              entrada da função na Vercel
api/_crm/                 FastAPI: rotas, sessão, Blob, migrações SQL
api/_crm/migrations/      001 = tabelas, 002 = 4 imóveis do folheto D. Albuquerque
frontend/                 React + Vite (build vai para ../dist)
frontend/public/seed/     capas iniciais (recortes do folheto, para trocar)
vercel.json               build, rewrites da SPA e da /api
```

## SEO

- `/`, `/imovel/<slug>` e as páginas locais saem prontas em HTML da função Python (`api/_crm/routes/web.py`), com título, descrição, canonical, prévia de link e dados estruturados. `/admin` continua sendo só React (`app.html`).
- O texto das páginas locais fica em `api/_crm/pages.py`. Página nova entra sozinha no menu, no rodapé e no `/sitemap.xml`.
- Domínio oficial: `mariaterezacorretora.com` (variável `SITE_URL` na Vercel). O `www` e o endereço `.vercel.app` redirecionam para ele.
- O código do Search Console é colado no admin, em **Dados do site**.

As migrações rodam sozinhas na primeira requisição à API. Se o banco não tiver nenhum usuário, o admin é criado a partir de `ADMIN_EMAIL` e `ADMIN_PASSWORD`.

## Deploy (GitHub > Vercel)

1. Crie o repositório privado `landpage-corretora` no GitHub e envie esta pasta:
   ```
   git init && git add . && git commit -m "Catálogo da corretora"
   git branch -M main
   git remote add origin https://github.com/ThiagoRamosRodrigues/landpage-corretora.git
   git push -u origin main
   ```
2. Na Vercel, no time **DEV - TBD**, crie um projeto: Add New > Project > importe o repositório. As configurações já vêm do `vercel.json`.
3. Em Storage, conecte um banco **Neon** (ele cria `DATABASE_URL`) e um **Blob Store** (ele cria `BLOB_READ_WRITE_TOKEN`).
4. Em Settings > Environment Variables, adicione `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `ADMIN_NAME`.
5. Faça o redeploy. Abra `/admin`, entre e troque a senha em **Dados do site**.

## Desenvolvimento local

```
pip install -r requirements.txt uvicorn
cd api && DATABASE_URL=... COOKIE_SECURE=0 ADMIN_EMAIL=... ADMIN_PASSWORD=... uvicorn index:app --port 8000
cd frontend && npm install && npm run dev        # http://localhost:5173
```

Para usar a API de produção a partir do dev local, crie `frontend/.env.local` com `VITE_API_PROXY=https://<projeto>.vercel.app`.
