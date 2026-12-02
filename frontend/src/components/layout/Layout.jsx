import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import CartDrawer from './CartDrawer.jsx';
import WishlistDrawer from './WishlistDrawer.jsx';
import ScrollToTop from '../common/ScrollToTop.jsx';
import FloatingWhatsApp from '../common/FloatingWhatsApp.jsx';

export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <FloatingWhatsApp />
    </>
  );
}
