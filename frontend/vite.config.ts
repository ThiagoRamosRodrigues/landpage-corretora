import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// base '/' (e não './'): as páginas /imovel/<slug> e /admin/... são rotas
// do React, então os arquivos do build precisam de caminho absoluto.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Em desenvolvimento: API local (uvicorn api.index:app --port 8000)
  // ou remota com VITE_API_PROXY=https://landpage-corretora.vercel.app
  const target = env.VITE_API_PROXY || 'http://localhost:8000';
  return {
    plugins: [react()],
    base: '/',
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    build: { outDir: '../dist', emptyOutDir: true, assetsDir: 'static', target: 'es2020',
      cssCodeSplit: false,
      // Nome fixo: o HTML montado em api/_crm/routes/web.py aponta para estes dois arquivos.
      rollupOptions: { output: {
        entryFileNames: 'static/app.js',
        assetFileNames: (a) => (a.names?.some((n) => n.endsWith('.css')) ? 'static/app.css' : 'static/[name]-[hash][extname]'),
      } },
    },
    server: {
      port: 5173,
      proxy: { '/api': { target, changeOrigin: true, cookieDomainRewrite: '' } },
    },
  };
});
