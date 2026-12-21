export const SITE_URL = 'https://blckofficial.com';
export const SITE_NAME = 'BLCK Official';
export const BRAND_NAME = 'BLCK';
export const LEGAL_ENTITY = 'U N D E R W H E R E Apparels Private Limited';
export const SUPPORT_EMAIL = 'Contact@blckofficial.com';
export const SUPPORT_PHONE = '+91-9899733351';
export const INSTAGRAM_URL = 'https://www.instagram.com/b.l.c.k_apparel';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/hero-editorial.webp`;
export const BRAND_LOGO_URL = `${SITE_URL}/assets/blck-monogram.png`;

export const DEFAULT_SEO = {
  title: 'BLCK™ | Premium Socks & Streetwear Essentials',
  description:
    'Discover premium crew socks, bamboo socks and exclusive limited-edition collections. Made for everyday expression.',
  robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
};

export function toAbsoluteUrl(pathOrUrl = '/') {
  if (!pathOrUrl) return SITE_URL;
  const trimmed = String(pathOrUrl).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${SITE_URL}${cleanPath === '/' ? '' : cleanPath}`;
}

export function buildCanonicalUrl(pathname = '/') {
  const clean = String(pathname || '/').split('?')[0].split('#')[0];
  if (!clean || clean === '/') return `${SITE_URL}/`;
  return `${SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    alternateName: ['BLCK Official', 'BLCK™', 'BLCK Socks'],
    legalName: LEGAL_ENTITY,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: BRAND_LOGO_URL,
    },
    image: DEFAULT_OG_IMAGE,
    email: SUPPORT_EMAIL,
    telephone: SUPPORT_PHONE,
    sameAs: [INSTAGRAM_URL],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Plot No. 81, Third Floor, Near Deepan Hospital, Kapashera',
      addressLocality: 'New Delhi',
      addressRegion: 'Delhi',
      postalCode: '110097',
      addressCountry: 'IN',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        telephone: SUPPORT_PHONE,
        email: SUPPORT_EMAIL,
        areaServed: 'IN',
        availableLanguage: ['en', 'hi'],
      },
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: BRAND_NAME,
    url: `${SITE_URL}/`,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    inLanguage: 'en-IN',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildSiteNavigationSchema() {
  const navItems = [
    { name: 'Shop All Socks', url: '/shop', description: 'Browse all premium BLCK socks, combo packs and limited drops.' },
    { name: 'Crew Socks Collection', url: '/collections/crew-socks', description: 'Premium combed cotton crew socks engineered for daily comfort.' },
    { name: 'Bamboo Collection', url: '/collections/bamboo', description: 'Ultra-soft, breathable organic bamboo socks made for everyday rotation.' },
    { name: 'Contact Us', url: '/contact', description: 'Reach BLCK customer support via email or WhatsApp.' },
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${SITE_URL}/#sitenavigation`,
    name: 'BLCK Official Key Sections',
    itemListElement: navItems.map((item, idx) => ({
      '@type': 'SiteNavigationElement',
      position: idx + 1,
      name: item.name,
      description: item.description,
      url: buildCanonicalUrl(item.url),
    })),
  };
}

export function buildBreadcrumbSchema(items = []) {
  if (!Array.isArray(items) || !items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.url),
    })),
  };
}

export function buildProductSchema({
  name,
  description,
  image,
  images,
  url,
  sku,
  price,
  stock,
  category,
}) {
  if (!name || price === undefined || price === null) return null;
  const imageList = (Array.isArray(images) && images.length ? images : [image])
    .filter(Boolean)
    .map((img) => toAbsoluteUrl(img));

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description:
      description ||
      `${name} by BLCK — premium streetwear socks designed for everyday comfort in India.`,
    image: imageList.length ? imageList : [DEFAULT_OG_IMAGE],
    sku: sku || undefined,
    category: category || 'Streetwear Socks',
    brand: {
      '@type': 'Brand',
      name: BRAND_NAME,
    },
    offers: {
      '@type': 'Offer',
      url: buildCanonicalUrl(url),
      priceCurrency: 'INR',
      price: Number(price) || 0,
      availability:
        Number(stock ?? 1) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@id': `${SITE_URL}/#organization`,
      },
      areaServed: {
        '@type': 'Country',
        name: 'India',
      },
    },
  };
}

export function buildArticleSchema({
  title,
  description,
  image,
  url,
  author,
  datePublished,
  category,
}) {
  if (!title) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: description || title,
    image: image ? [toAbsoluteUrl(image)] : [DEFAULT_OG_IMAGE],
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': buildCanonicalUrl(url),
    },
    author: {
      '@type': 'Person',
      name: author || 'BLCK Editorial',
    },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    datePublished: datePublished || undefined,
    articleSection: category || 'Streetwear Journal',
    inLanguage: 'en-IN',
  };
}

export function buildFaqSchema(faqs = []) {
  if (!Array.isArray(faqs) || !faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export const SEO_LANDING_PAGES = {
  'crew-socks': {
    slug: 'crew-socks',
    path: '/collections/crew-socks',
    title: 'Premium Crew Socks | BLCK™',
    description:
      'Discover BLCK Premium Crew Socks in India. Breathable combed cotton, seamless toe closure, and streetwear jacquard designs crafted for everyday expression.',
    eyebrow: 'CREW SOCKS COLLECTION / STREETWEAR ROTATION',
    h1: 'Crew Socks Collection.',
    subtitle:
      'High-density jacquard knits, breathable combed cotton, and stay-up arch support tailored for everyday streetwear comfort across India.',
    editorialHeading: 'Premium Crew Socks Engineered for Daily Rotation',
    editorialParagraphs: [
      'BLCK Crew Socks are built with combed cotton blends, breathable arch support, and seamless toe closures to handle long daily commutes and all-day sneaker wear comfortably.',
      'From clean tonal everyday styles to expressive jacquard artwork, every pair is processed within 1–3 business days and shipped pan-India.',
    ],
    highlights: [
      { label: 'Combed Cotton Blend', detail: 'Soft everyday comfort with breathable arch support' },
      { label: 'Seamless Toe Closure', detail: 'Smooth toe construction engineered to minimize friction' },
      { label: 'Pan-India Shipping', detail: 'Metro cities 3–5 business days, nationwide 5–8 business days' },
    ],
    internalLinks: [
      { label: 'Shop All Socks', to: '/shop' },
      { label: 'Bamboo Collection', to: '/collections/bamboo' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Comfortable Socks', to: '/collections/comfortable-socks' },
    ],
    faqs: [
      {
        question: 'What makes BLCK Crew Socks comfortable for daily wear?',
        answer:
          'BLCK Crew Socks feature a soft combed cotton blend, breathable arch support, and a seamless toe closure designed for steady, all-day comfort inside sneakers and everyday footwear.',
      },
      {
        question: 'What size do BLCK Crew Socks come in?',
        answer:
          'Our crew socks are offered in versatile everyday sizing listed on each product page, including Free Size (UK 6–11) across our signature collections.',
      },
      {
        question: 'Does BLCK deliver Crew Socks across India?',
        answer:
          'Yes. Orders are processed within 1–3 business days and delivered in an estimated 3–5 business days for Metro cities and 5–8 business days for other locations across India.',
      },
    ],
  },
  bamboo: {
    slug: 'bamboo',
    path: '/collections/bamboo',
    title: 'Bamboo Socks Collection | BLCK™',
    description:
      'Shop BLCK Bamboo Socks Collection in India. Ultra-soft organic bamboo fiber socks designed for breathable all-day freshness and everyday expression.',
    eyebrow: 'ORGANIC BAMBOO SERIES / BREATHABLE COMFORT',
    h1: 'Bamboo Socks Collection.',
    subtitle:
      'Ultra-soft organic bamboo fiber socks engineered for breathable airflow, smooth feel, and clean everyday styling across India.',
    editorialHeading: 'Why Choose BLCK Organic Bamboo Socks',
    editorialParagraphs: [
      'Crafted with organic bamboo fibers and seamless everyday finishing, the BLCK Bamboo Collection delivers lightweight softness and breathable comfort suited for Indian weather.',
      'Available in single pairs and full collector bundles, every order ships nationwide across India and Delhi NCR.',
    ],
    highlights: [
      { label: 'Organic Bamboo Fiber', detail: 'Naturally smooth texture built for all-day breathability' },
      { label: 'Seamless Everyday Finish', detail: 'Arch support and clean crew silhouette' },
      { label: 'Single Pairs & Bundles', detail: 'Shop individual colors or curated multi-pair packs' },
    ],
    internalLinks: [
      { label: 'Shop All Socks', to: '/shop' },
      { label: 'Crew Socks Collection', to: '/collections/crew-socks' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Shipping Policy', to: '/policies/shipping' },
    ],
    faqs: [
      {
        question: 'Why are bamboo socks ideal for everyday wear in India?',
        answer:
          'Organic bamboo fibers offer a soft, breathable feel that helps keep feet comfortable across warm climates and long daily schedules.',
      },
      {
        question: 'Can I buy BLCK Bamboo Socks as a combo or bundle?',
        answer:
          'Yes, you can shop individual Bamboo pairs as well as 3-pair combos and full Bamboo Bundle Packs directly on blckofficial.com.',
      },
      {
        question: 'How long does delivery take across India?',
        answer:
          'Orders dispatch within 1–3 business days after payment confirmation, arriving in approximately 3–5 business days in Metro cities and 5–8 business days in other regions.',
      },
    ],
  },
  'socks-india': {
    slug: 'socks-india',
    path: '/collections/socks-india',
    title: 'Best Premium & Comfortable Socks in India | BLCK Official',
    description:
      'Buy the best premium and comfortable socks online in India from BLCK. Explore streetwear socks, everyday essentials, and Green Monster 310 with pan-India delivery.',
    eyebrow: 'BLCK INDIA / PAN-INDIA COLLECTION',
    h1: 'Premium & Comfortable Socks in India.',
    subtitle:
      'Designed by BLCK for everyday comfort, bold streetwear silhouettes, and reliable delivery across Metro cities and towns across India.',
    editorialHeading: 'Why BLCK Stands Apart as a Socks Brand in India',
    editorialParagraphs: [
      'BLCK builds everyday streetwear socks in India with combed cotton blends, breathable arch support, and seamless toe closure engineered for long daily hours. From understated studio solids to statement jacquard knits, every pair balances all-day wearability with distinct visual character.',
      'Whether you are looking to buy premium socks online in India or explore our signature Green Monster 310 drop, every order is processed within 1–3 business days and dispatched across India — reaching Metro cities in 3–5 business days and other locations in 5–8 business days.',
    ],
    highlights: [
      { label: 'Pan-India Shipping', detail: 'Metro cities 3–5 days, nationwide 5–8 business days' },
      { label: 'Verified Comfort Construction', detail: 'Combed cotton blend, breathable arch support & seamless toe closure' },
      { label: 'Easy Returns Window', detail: '7-day return/exchange support for unused pairs & defective orders' },
    ],
    internalLinks: [
      { label: 'Shop All BLCK Socks', to: '/shop' },
      { label: 'Socks in Delhi', to: '/collections/socks-delhi' },
      { label: 'Comfortable Socks', to: '/collections/comfortable-socks' },
      { label: 'Men’s Streetwear Socks', to: '/collections/men-socks' },
      { label: 'About BLCK India', to: '/about' },
    ],
    faqs: [
      {
        question: 'Where can I buy comfortable socks in India?',
        answer:
          'You can buy comfortable, combed cotton streetwear socks directly online at BLCK Official (blckofficial.com). We ship nationwide across India from our New Delhi registered operations.',
      },
      {
        question: 'Does BLCK deliver socks across India?',
        answer:
          'Yes. BLCK processes orders within 1–3 business days after payment confirmation and delivers across India in an estimated 3–5 business days for Metro cities and 5–8 business days for other locations.',
      },
      {
        question: 'How can I buy BLCK Green Monster 310 socks?',
        answer:
          'You can browse and order BLCK Green Monster 310 socks directly from our Shop and Collections catalog online on blckofficial.com using prepaid checkout with pan-India shipping.',
      },
    ],
  },
  'socks-delhi': {
    slug: 'socks-delhi',
    path: '/collections/socks-delhi',
    title: 'Best Premium & Comfortable Socks in Delhi | BLCK Official',
    description:
      'Shop the best premium and comfortable streetwear socks in Delhi at BLCK. Stylish men’s and everyday socks designed in India with fast Metro dispatch.',
    eyebrow: 'DELHI NCR EDITION / METRO DISPATCH',
    h1: 'Premium & Streetwear Socks in Delhi.',
    subtitle:
      'Headquartered in New Delhi, BLCK crafts breathable everyday streetwear socks built for long commutes, studio sessions, and daily movement across Delhi NCR.',
    editorialHeading: 'Streetwear & Comfortable Socks Designed for Delhi',
    editorialParagraphs: [
      'Operating from New Delhi (Kapashera, Delhi – 110097), BLCK creates premium socks tailored for Delhi’s daily pace. Our combed cotton blend, breathable arch support, and seamless toe closure keep feet comfortable from morning transit through evening plans.',
      'Shopping for stylish socks for men in Delhi or comfortable daily wear crew socks is seamless online — orders are processed within 1–3 business days with fast 3–5 business day Metro city delivery timelines.',
    ],
    highlights: [
      { label: 'New Delhi Operations', detail: 'Registered in New Delhi with direct support via WhatsApp & Email' },
      { label: 'Metro Delivery Speed', detail: 'Estimated 3–5 business days across Metro cities' },
      { label: 'Signature Knit Craft', detail: 'High-density jacquard knit and breathable combed cotton blend' },
    ],
    internalLinks: [
      { label: 'Shop All Collections', to: '/shop' },
      { label: 'Best Socks in India', to: '/collections/socks-india' },
      { label: 'Men’s Socks Collection', to: '/collections/men-socks' },
      { label: 'Contact BLCK Delhi', to: '/contact' },
    ],
    faqs: [
      {
        question: 'Where can I buy premium socks in Delhi?',
        answer:
          'You can order BLCK premium streetwear socks directly online at blckofficial.com. BLCK is operated by U N D E R W H E R E Apparels Private Limited in New Delhi and offers 3–5 business day Metro city delivery.',
      },
      {
        question: 'Where can I shop for stylish streetwear socks?',
        answer:
          'BLCK offers curated streetwear sock drops including Art of Socks, Color Theory, Bamboo Collections, and Green Monster 310 online at blckofficial.com.',
      },
      {
        question: 'Does BLCK offer support for orders in Delhi and India?',
        answer:
          'Yes. Customer care is available Monday to Saturday, 9am to 6pm IST via email at Contact@blckofficial.com and WhatsApp at +91 9899733351.',
      },
    ],
  },
  'comfortable-socks': {
    slug: 'comfortable-socks',
    path: '/collections/comfortable-socks',
    title: 'Best Comfortable Socks for Daily Wear in India | BLCK Official',
    description:
      'Discover soft, breathable and comfortable socks for everyday wear in India. Shop BLCK combed cotton crew socks with seamless toe closure and arch support.',
    eyebrow: 'ALL-DAY COMFORT / EVERYDAY ESSENTIALS',
    h1: 'Soft & Comfortable Socks for Everyday Wear.',
    subtitle:
      'Built around combed cotton blends, breathable arch support, and seamless toe closures so every step stays cushioned from dawn to night.',
    editorialHeading: 'What Makes BLCK Comfortable Socks Built for Daily Wear',
    editorialParagraphs: [
      'Great everyday socks start with balanced construction: soft combed cotton yarn against the skin, gentle breathable arch support that prevents bunching inside sneakers or boots, and a seamless toe closure that avoids toe-box irritation.',
      'From minimal Color Theory crew socks to soft Bamboo and expressive Art of Socks pairs, BLCK pairs are designed as everyday wear essentials you can rely on across work, travel, and weekend movement across India.',
    ],
    highlights: [
      { label: 'Seamless Toe Closure', detail: 'Smooth toe finish engineered for all-day sneaker comfort' },
      { label: 'Breathable Arch Support', detail: 'Targeted midfoot support for steady daily movement' },
      { label: 'Combed Cotton & Bamboo Drops', detail: 'Soft-touch everyday yarns curated in India' },
    ],
    internalLinks: [
      { label: 'Browse All Socks', to: '/shop' },
      { label: 'Best Socks in India', to: '/collections/socks-india' },
      { label: 'Men’s Streetwear Socks', to: '/collections/men-socks' },
      { label: 'Shipping Policy', to: '/policies/shipping' },
    ],
    faqs: [
      {
        question: 'What makes comfortable socks suitable for everyday wear?',
        answer:
          'Everyday comfortable socks rely on soft combed cotton blends, breathable arch support that keeps the sock in place, and seamless toe closures that reduce friction inside shoes during extended wear.',
      },
      {
        question: 'Where can I buy comfortable socks in India?',
        answer:
          'You can shop BLCK’s full lineup of everyday comfortable socks online at blckofficial.com with prepaid checkout and delivery across Metro and non-Metro locations in India.',
      },
      {
        question: 'How can I buy BLCK Green Monster 310 socks?',
        answer:
          'Select Green Monster 310 from the BLCK Shop or Collections page, add your preferred quantity or combo pack to your bag, and complete checkout online.',
      },
    ],
  },
  'men-socks': {
    slug: 'men-socks',
    path: '/collections/men-socks',
    title: 'Stylish & Comfortable Men’s Streetwear Socks in India | BLCK',
    description:
      'Explore stylish and comfortable socks for men in India and Delhi. Shop BLCK streetwear crew socks, combo packs, and Green Monster 310 drops online.',
    eyebrow: 'MEN’S STREETWEAR & DAILY ROTATION',
    h1: 'Stylish & Comfortable Socks for Men in India.',
    subtitle:
      'High-density jacquard knits, clean streetwear proportions, and reliable Free Size fits crafted for everyday sneaker rotation in Delhi and across India.',
    editorialHeading: 'Upgrading Men’s Everyday Socks in India & Delhi',
    editorialParagraphs: [
      'Men’s everyday socks no longer have to choose between understated comfort and streetwear edge. BLCK’s collection pairs breathable combed cotton comfort with bold jacquard patterns, clean color-theory palettes, and versatile crew silhouettes.',
      'Shop individual pairs, 3-pair combos, or full category bundle combos online with transparent INR pricing and nationwide delivery across India and Delhi.',
    ],
    highlights: [
      { label: 'High-Density Jacquard Knit', detail: 'Crisp pattern definition crafted in India' },
      { label: 'Free Size & Versatile Fit', detail: 'Everyday crew rotation compatible with sneakers and boots' },
      { label: 'Combo & Bundle Value', detail: 'Available in single pairs, 3-pair combos, and collector bundles' },
    ],
    internalLinks: [
      { label: 'Explore Full Catalog', to: '/shop' },
      { label: 'Premium Socks in Delhi', to: '/collections/socks-delhi' },
      { label: 'Comfortable Socks India', to: '/collections/comfortable-socks' },
      { label: 'Return & Exchange Policy', to: '/policies/returns' },
    ],
    faqs: [
      {
        question: 'Which are the best socks for men in India?',
        answer:
          'The best socks for men balance breathable combed cotton construction, arch support, seamless toe comfort, and versatile crew styling — all core features of BLCK’s Art of Socks, Color Theory, Bamboo, and Green Monster 310 collections.',
      },
      {
        question: 'Where can I shop for stylish streetwear socks?',
        answer:
          'You can shop BLCK stylish streetwear socks online at blckofficial.com, featuring limited graphic knits, tonal colorways, and value combo packs delivered across India.',
      },
      {
        question: 'Does BLCK deliver socks across India?',
        answer:
          'Yes. Orders ship across India with estimated 3–5 business days delivery in Metro cities (including Delhi NCR) and 5–8 business days in other regions.',
      },
    ],
  },
};
