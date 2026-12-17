import AboutStorySection from '../components/about/AboutStorySection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { buildBreadcrumbSchema, buildOrganizationSchema } from '../utils/seoConfig.js';

export default function About() {
  return (
    <>
      <SeoHead
        title="About BLCK | Premium Streetwear Socks Brand in India & Delhi"
        description="Learn about BLCK (BLCK Official), an independent Indian streetwear socks brand crafting combed cotton everyday essentials and signature drops from New Delhi across India."
        canonicalPath="/about"
        ogImage="/assets/about-hero-banner.jpg"
        schemas={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'About Us', url: '/about' },
          ]),
        ]}
      />
      <AboutStorySection />
    </>
  );
}
