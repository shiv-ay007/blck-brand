import HeroSection from '../components/home/HeroSection.jsx';
import CollectionsSection from '../components/home/CollectionsSection.jsx';
import DropSection from '../components/home/DropSection.jsx';
import BrandStatsBar from '../components/home/BrandStatsBar.jsx';
import ProductCardsSection from '../components/common/ProductCardsSection.jsx';
import CommunitySection from '../components/home/CommunitySection.jsx';

export default function Home() {
  return (
    <>
      <HeroSection />
      <CollectionsSection />
      <DropSection />
      <BrandStatsBar />
      <ProductCardsSection title="Featured Signature Series" viewAllLink="/shop" />
      <CommunitySection />
    </>
  );
}
