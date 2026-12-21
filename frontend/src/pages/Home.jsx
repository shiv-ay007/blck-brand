import HeroSection from '../components/home/HeroSection.jsx';
import CollectionsSection from '../components/home/CollectionsSection.jsx';
import DropSection from '../components/home/DropSection.jsx';
import BrandStatsBar from '../components/home/BrandStatsBar.jsx';
import LookbookGallerySection from '../components/home/LookbookGallerySection.jsx';
import BrandPillarsSection from '../components/home/BrandPillarsSection.jsx';
import CustomerReviewsSection from '../components/home/CustomerReviewsSection.jsx';
import DailyBlogsSection from '../components/home/DailyBlogsSection.jsx';
import ProductCardsSection from '../components/common/ProductCardsSection.jsx';
import CommunitySection from '../components/home/CommunitySection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import {
  DEFAULT_SEO,
  buildOrganizationSchema,
  buildSiteNavigationSchema,
  buildWebSiteSchema,
} from '../utils/seoConfig.js';

export default function Home() {
  return (
    <>
      <SeoHead
        title={DEFAULT_SEO.title}
        description={DEFAULT_SEO.description}
        canonicalPath="/"
        schemas={[
          buildOrganizationSchema(),
          buildWebSiteSchema(),
          buildSiteNavigationSchema(),
        ]}
      />
      <h1 className="sr-only">
        BLCK™ — Premium &amp; Comfortable Streetwear Socks in India
      </h1>
      <HeroSection />
      <CollectionsSection />
      <DropSection />
      <ProductCardsSection title="All Products" viewAllLink="/shop" />
      <BrandStatsBar />
      <LookbookGallerySection />
      <BrandPillarsSection />
      <CustomerReviewsSection />
      <DailyBlogsSection />
      <CommunitySection />
    </>
  );
}
