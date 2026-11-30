import HeroSection from '../components/home/HeroSection.jsx';
import CollectionsSection from '../components/home/CollectionsSection.jsx';
import DropSection from '../components/home/DropSection.jsx';
import BrandStatsBar from '../components/home/BrandStatsBar.jsx';
import LookbookGallerySection from '../components/home/LookbookGallerySection.jsx';
import BrandPillarsSection from '../components/home/BrandPillarsSection.jsx';
import CustomerReviewsSection from '../components/home/CustomerReviewsSection.jsx';
import InstagramFeedSection from '../components/home/InstagramFeedSection.jsx';
import DailyBlogsSection from '../components/home/DailyBlogsSection.jsx';
import ProductCardsSection from '../components/common/ProductCardsSection.jsx';
import CommunitySection from '../components/home/CommunitySection.jsx';

export default function Home() {
  return (
    <>
      <HeroSection />
      <CollectionsSection />
      <DropSection />
      <ProductCardsSection title="All Products" viewAllLink="/shop" />
      <BrandStatsBar />
      <LookbookGallerySection />
      <BrandPillarsSection />
      <CustomerReviewsSection />
      <InstagramFeedSection />
      <DailyBlogsSection />
      <CommunitySection />
    </>
  );
}
