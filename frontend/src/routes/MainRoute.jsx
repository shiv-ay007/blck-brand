import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { trackPageView } from '../utils/metaPixel.js';
import { captureUtmParams } from '../utils/utmTracking.js';
import Layout from '../components/layout/Layout.jsx';
import Home from '../pages/Home.jsx';
import Collections from '../pages/Collections.jsx';
import Shop from '../pages/Shop.jsx';
import Product from '../pages/Product.jsx';
import ComboPairDetail from '../pages/ComboPairDetail.jsx';
import BundleComboDetail from '../pages/BundleComboDetail.jsx';
import BlogDetail from '../pages/BlogDetail.jsx';
import Cart from '../pages/Cart.jsx';
import Checkout from '../pages/Checkout.jsx';
import OrderConfirmed from '../pages/OrderConfirmed.jsx';
import About from '../pages/About.jsx';
import Contact from '../pages/Contact.jsx';
import Policies from '../pages/Policies.jsx';
import Profile from '../pages/Profile.jsx';
import NotFound from '../pages/NotFound.jsx';
import SeoCollectionLanding from '../pages/SeoCollectionLanding.jsx';

function MetaPixelRouteTracker() {
  const { pathname, search } = useLocation();
  const hasMounted = useRef(false);

  useEffect(() => {
    captureUtmParams(search);
  }, [search]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    trackPageView();
  }, [pathname, search]);

  return null;
}

export default function MainRoute() {
  return (
    <>
      <MetaPixelRouteTracker />
      <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/crew-socks" element={<SeoCollectionLanding pageKey="crew-socks" />} />
        <Route path="/collections/bamboo" element={<SeoCollectionLanding pageKey="bamboo" />} />
        <Route path="/collections/socks-india" element={<SeoCollectionLanding pageKey="socks-india" />} />
        <Route path="/collections/socks-delhi" element={<SeoCollectionLanding pageKey="socks-delhi" />} />
        <Route path="/collections/comfortable-socks" element={<SeoCollectionLanding pageKey="comfortable-socks" />} />
        <Route path="/collections/men-socks" element={<SeoCollectionLanding pageKey="men-socks" />} />
        <Route path="/shop" element={<Shop />} />
        {/* <Route path="/product/:slug" element={<Product />} /> */}
        <Route path="/product/:id" element={<Product />} />
        <Route path="/combo-pair/:id" element={<ComboPairDetail />} />
        <Route path="/bundle-combo/:id" element={<BundleComboDetail />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmed" element={<OrderConfirmed />} />
        <Route path="/order-success" element={<OrderConfirmed />} />
        <Route path="/order-success/:orderNumber" element={<OrderConfirmed />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/policies" element={<Policies />} />
        <Route path="/policies/:slug" element={<Policies />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </>
  );
}
