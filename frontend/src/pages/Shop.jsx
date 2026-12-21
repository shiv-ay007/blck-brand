import ShopCatalogSection from '../components/shop/ShopCatalogSection.jsx';
import DropSection from '../components/home/DropSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { buildBreadcrumbSchema } from '../utils/seoConfig.js';

export default function Shop() {
  return (
    <>
      <SeoHead
        title="Shop All Socks | BLCK™"
        description="Shop all BLCK premium crew socks, bamboo socks, 3-pair combos and limited-edition collections online across India and Delhi."
        canonicalPath="/shop"
        ogImage="/assets/shop-hero-banner.jpg"
        schemas={[
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop All Socks', url: '/shop' },
          ]),
        ]}
      />
      <ShopCatalogSection />
      <DropSection />
    </>
  );
}
