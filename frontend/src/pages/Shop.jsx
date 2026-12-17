import ShopCatalogSection from '../components/shop/ShopCatalogSection.jsx';
import DropSection from '../components/home/DropSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { buildBreadcrumbSchema } from '../utils/seoConfig.js';

export default function Shop() {
  return (
    <>
      <SeoHead
        title="Shop Premium & Comfortable Streetwear Socks in India | BLCK"
        description="Shop BLCK's full catalog of premium streetwear socks, everyday comfortable crew socks, 3-pair combos, bundle packs and Green Monster 310 online across India and Delhi."
        canonicalPath="/shop"
        ogImage="/assets/shop-hero-banner.jpg"
        schemas={[
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop Socks', url: '/shop' },
          ]),
        ]}
      />
      <ShopCatalogSection />
      <DropSection />
    </>
  );
}
