import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './commons/Layout';
import RoutePath from './constants/RoutePath';
import CategoryDetailPage from './pages/category/CategoryDetailPage';
import CategoryEditPage from './pages/category/CategoryEditPage';
import CategoryFormPage from './pages/category/CategoryFormPage';
import CategoryPage from './pages/category/CategoryPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import UserDetailPage from './pages/UserDetailPage';
import UserPage from './pages/UserPage';

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path={RoutePath.LOGIN} element={<LoginPage />} />
        <Route element={<Layout />}>
          <Route path={RoutePath.CATEGORY} element={<CategoryPage />} />
          <Route path={RoutePath.CATEGORY_NEW} element={<CategoryFormPage />} />
          <Route path="/category/:id" element={<CategoryDetailPage />} />
          <Route path="/category/:id/edit" element={<CategoryEditPage />} />
          <Route path={RoutePath.USER} element={<UserPage />} />
          <Route path="/user/:id" element={<UserDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
