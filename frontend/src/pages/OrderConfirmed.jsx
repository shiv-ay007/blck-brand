import ConfirmationSection from '../components/checkout/ConfirmationSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';

export default function OrderConfirmed() {
  return (
    <>
      <SeoHead
        title="Order Confirmed | BLCK Official"
        description="Your BLCK Official order has been confirmed."
        canonicalPath="/order-confirmed"
        robots="noindex, nofollow"
      />
      <ConfirmationSection />
    </>
  );
}
