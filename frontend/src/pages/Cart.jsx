import CartDetailsSection from '../components/cart/CartDetailsSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';

export default function Cart() {
  return (
    <>
      <SeoHead
        title="Shopping Bag | BLCK Official"
        description="Review items in your BLCK shopping bag before checkout."
        canonicalPath="/cart"
        robots="noindex, nofollow"
      />
      <CartDetailsSection />
    </>
  );
}
