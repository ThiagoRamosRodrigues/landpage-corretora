import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { track } from './lib/track';
import { HomePage } from './pages/HomePage';
import { PropertyPage } from './pages/PropertyPage';
import { LocalPage } from './pages/LocalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminListPage } from './pages/admin/AdminListPage';
import { AdminEditorPage } from './pages/admin/AdminEditorPage';
import { AdminMetricsPage } from './pages/admin/AdminMetricsPage';
import { SetPasswordPage } from './pages/admin/SetPasswordPage';
import { AdminSitePage } from './pages/admin/AdminSitePage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  useEffect(() => {
    if (!pathname.startsWith('/admin')) track('view');
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/imovel/:slug" element={<PropertyPage />} />
        {/* zona sul, zona norte, avaliação: slug desconhecido mostra "não encontrada" */}
        <Route path="/:slug" element={<LocalPage />} />
        <Route path="/admin/senha" element={<SetPasswordPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminListPage />} />
          <Route path="imovel/novo" element={<AdminEditorPage />} />
          <Route path="imovel/:id" element={<AdminEditorPage />} />
          <Route path="resultados" element={<AdminMetricsPage />} />
          <Route path="site" element={<AdminSitePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
