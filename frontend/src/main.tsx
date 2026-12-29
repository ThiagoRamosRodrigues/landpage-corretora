import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/figtree';
import './styles/base.css';
import './styles/site.css';
import './styles/admin.css';
import { App } from './App';
import { ToastProvider } from './components/Toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: (n, err: unknown) => n < 1 && (err as { status?: number })?.status !== 404 && (err as { status?: number })?.status !== 401, refetchOnWindowFocus: false },
  },
});

// Dados que o servidor já mandou no HTML: a primeira tela sai pronta. updatedAt 0 = busca a versão nova em seguida.
const seed = document.getElementById('initial-data')?.textContent;
if (seed) {
  const d = JSON.parse(seed);
  const put = (key: unknown[], value: unknown) => value && queryClient.setQueryData(key, value, { updatedAt: 0 });
  put(['site'], d.site);
  put(['properties'], d.properties);
  put(['pages'], d.pages);
  if (d.property) put(['property', d.property.slug], d.property);
  if (d.page) put(['page', d.page.slug], d.page);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <App />
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
