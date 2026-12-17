import ContactInfoSection from '../components/contact/ContactInfoSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { buildBreadcrumbSchema, buildOrganizationSchema } from '../utils/seoConfig.js';

export default function Contact() {
  return (
    <>
      <SeoHead
        title="Contact BLCK Official | Customer Support & Collaborations India"
        description="Reach BLCK Official support Monday to Saturday (9am–6pm IST) via Contact@blckofficial.com or WhatsApp +91 9899733351 for orders, sizing, and wholesale inquiries in India."
        canonicalPath="/contact"
        ogImage="/assets/contact-hero-banner.jpg"
        schemas={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Contact Us', url: '/contact' },
          ]),
        ]}
      />
      <ContactInfoSection />
    </>
  );
}
