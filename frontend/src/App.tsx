import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { PropertyPage } from './pages/PropertyPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminListPage } from './pages/admin/AdminListPage';
import { AdminEditorPage } from './pages/admin/AdminEditorPage';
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
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/imovel/:slug" element={<PropertyPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminListPage />} />
          <Route path="imovel/novo" element={<AdminEditorPage />} />
          <Route path="imovel/:id" element={<AdminEditorPage />} />
          <Route path="site" element={<AdminSitePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
