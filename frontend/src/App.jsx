import { Provider } from 'react-redux';
import { store } from './store/store.js';
import MainRoute from './routes/MainRoute.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { Toaster } from 'react-hot-toast';

// Keep all route declarations in src/routes/MainRoute.jsx.
export default function App() {
  return (
    <Provider store={store}>
      <CartProvider>
        <WishlistProvider>
          <Toaster
            position="top-right"
            containerStyle={{ top: 88, right: 20, zIndex: 130 }}
            toastOptions={{
              duration: 2600,
              style: {
                background: '#041a20',
                color: '#fff',
                fontSize: '13px',
                borderRadius: '14px',
                border: '1px solid #0f4a54',
                boxShadow: '0 14px 36px rgba(4, 26, 32, 0.35)',
              },
            }}
          />
          <MainRoute />
        </WishlistProvider>
      </CartProvider>
    </Provider>
  );
}
