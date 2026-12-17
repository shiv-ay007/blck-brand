import { useParams } from 'react-router-dom';
import PoliciesContentSection from '../components/policies/PoliciesContentSection.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { findPolicyBySlug } from '../data/policiesData.js';
import { buildBreadcrumbSchema } from '../utils/seoConfig.js';

export default function Policies() {
  const { slug } = useParams();
  const selected = findPolicyBySlug(slug);
  const canonicalPath = selected ? `/policies/${selected.slug}` : '/policies';
  const title = selected
    ? `${selected.title} | BLCK Official India`
    : 'Shipping, Return, Privacy & Terms Policies | BLCK Official';
  const description = selected
    ? `${selected.intro} View official ${selected.title} terms for BLCK socks orders across Delhi and India.`
    : 'Read BLCK Official Shipping Policy, Return Policy, Privacy Policy, and Terms & Conditions for orders placed across India.';

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Policies', url: '/policies' },
    ...(selected ? [{ name: selected.title, url: canonicalPath }] : []),
  ];

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        canonicalPath={canonicalPath}
        schemas={[buildBreadcrumbSchema(breadcrumbs)]}
      />
      <PoliciesContentSection />
    </>
  );
}
