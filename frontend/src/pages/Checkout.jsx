import CheckoutFormSection from '../components/checkout/CheckoutFormSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';

export default function Checkout() {
  return (
    <>
      <SeoHead
        title="Secure Checkout | BLCK Official"
        description="Complete your BLCK socks order securely online with pan-India delivery."
        canonicalPath="/checkout"
        robots="noindex, nofollow"
      />
      <CheckoutFormSection />
    </>
  );
}
