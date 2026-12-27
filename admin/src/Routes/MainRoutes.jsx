import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Loader2 } from 'lucide-react';
import {
  logoutSuccess,
  selectToken,
  setAuthUser,
} from '../store/authSlice.js';
import { useGetMeQuery } from '../store/api/authApi.js';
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
import WhatsAppRecovery from '../Pages/WhatsAppRecovery.jsx';

function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const { data: meRes, isLoading, isError, error } = useGetMeQuery(undefined, {
    skip: !token,
  });

  useEffect(() => {
    if (meRes?.data) {
      dispatch(setAuthUser(meRes.data));
    }
  }, [meRes, dispatch]);

  useEffect(() => {
    if (isError && error?.status === 401) {
      dispatch(logoutSuccess());
    }
  }, [isError, error, dispatch]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#040d12] flex flex-col items-center justify-center gap-3 text-white font-mono text-xs uppercase tracking-widest">
        <Loader2 size={24} className="animate-spin text-[#028f99]" />
        <span>Verifying Admin Session...</span>
      </div>
    );
  }

  if (isError && error?.status === 401) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const { isLoading, isSuccess, isError, error } = useGetMeQuery(undefined, {
    skip: !token,
  });

  useEffect(() => {
    if (isError && error?.status === 401) {
      dispatch(logoutSuccess());
    }
  }, [isError, error, dispatch]);

  if (token && isLoading) {
    return (
      <div className="min-h-screen bg-[#040d12] flex flex-col items-center justify-center gap-3 text-white font-mono text-xs uppercase tracking-widest">
        <Loader2 size={24} className="animate-spin text-[#028f99]" />
        <span>Checking Session...</span>
      </div>
    );
  }

  if (token && (isSuccess || (isError && error?.status !== 401))) {
    return <Navigate to="/" replace />;
  }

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
        <Route path="whatsapp-recovery" element={<WhatsAppRecovery />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Fallback to Dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
