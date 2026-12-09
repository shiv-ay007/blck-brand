import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../store/authSlice.js';
import AdminLayout from '../Layoute/AdminLayout.jsx';
import Login from '../Pages/Login.jsx';
import Dashboard from '../Pages/Dashboard.jsx';
import Orders from '../Pages/Orders.jsx';
import Banners from '../Pages/Banners.jsx';
import Gallery from '../Pages/Gallery.jsx';
import Blogs from '../Pages/Blogs.jsx';
import BlogDetail from '../Pages/BlogDetail.jsx';
import Categories from '../Pages/Categories.jsx';
import Products from '../Pages/Products.jsx';
import ProductDetail from '../Pages/ProductDetail.jsx';
import ComboPairs from '../Pages/ComboPairs.jsx';
import ComboPairDetail from '../Pages/ComboPairDetail.jsx';
import BundleCombos from '../Pages/BundleCombos.jsx';
import BundleComboDetail from '../Pages/BundleComboDetail.jsx';
import Customers from '../Pages/Customers.jsx';
import Payments from '../Pages/Payments.jsx';
import Enquiries from '../Pages/Enquiries.jsx';
import Settings from '../Pages/Settings.jsx';
import Discounts from '../Pages/Discounts.jsx';
import Shipping from '../Pages/Shipping.jsx';
import Returns from '../Pages/Returns.jsx';
import Reports from '../Pages/Reports.jsx';

function ProtectedRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export default function MainRoutes() {
  return (
    <Routes>
      {/* Public Login Page */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Protected Admin Console with AdminLayout (Sidebar + Header + Outlet + Footer) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="orders" element={<Orders />} />
        <Route path="banners" element={<Banners />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="blogs" element={<Blogs />} />
        <Route path="blogs/:id" element={<BlogDetail />} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="combo-pairs" element={<ComboPairs />} />
        <Route path="combo-pairs/:id" element={<ComboPairDetail />} />
        <Route path="bundle-combos" element={<BundleCombos />} />
        <Route path="bundle-combos/:id" element={<BundleComboDetail />} />
        <Route path="customers" element={<Customers />} />
        <Route path="payments" element={<Payments />} />
        <Route path="discounts" element={<Discounts />} />
        <Route path="shipping" element={<Shipping />} />
        <Route path="returns" element={<Returns />} />
        <Route path="reports" element={<Reports />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Fallback to Dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
