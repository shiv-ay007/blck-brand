import { useEffect } from 'react';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_SEO,
  SITE_NAME,
  buildCanonicalUrl,
  toAbsoluteUrl,
} from '../../utils/seoConfig.js';

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function SeoHead({
  title,
  description,
  canonicalPath,
  robots = DEFAULT_SEO.robots,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  schemas = [],
}) {
  const resolvedTitle = title || DEFAULT_SEO.title;
  const resolvedDescription = description || DEFAULT_SEO.description;
  const resolvedCanonical = buildCanonicalUrl(
    canonicalPath !== undefined ? canonicalPath : window.location.pathname
  );
  const resolvedImage = toAbsoluteUrl(ogImage || DEFAULT_OG_IMAGE);
  const validSchemas = (Array.isArray(schemas) ? schemas : [schemas]).filter(Boolean);
  const serializedSchemas = JSON.stringify(validSchemas);

  useEffect(() => {
    document.title = resolvedTitle;

    upsertMeta('meta[name="description"]', 'name', 'description', resolvedDescription);
    upsertMeta('meta[name="robots"]', 'name', 'robots', robots);

    upsertLink('canonical', resolvedCanonical);

    // Open Graph
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_NAME);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    upsertMeta(
      'meta[property="og:description"]',
      'property',
      'og:description',
      resolvedDescription
    );
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', resolvedCanonical);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', resolvedImage);
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', 'en_IN');

    // Twitter Card
    upsertMeta(
      'meta[name="twitter:card"]',
      'name',
      'twitter:card',
      'summary_large_image'
    );
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedTitle);
    upsertMeta(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      resolvedDescription
    );
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedImage);

    // Clean previous route JSON-LD scripts before inserting current schemas
    document.head
      .querySelectorAll('script[data-blck-seo-ld="true"]')
      .forEach((node) => node.remove());

    const createdScripts = validSchemas.map((schemaObj) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-blck-seo-ld', 'true');
      script.textContent = JSON.stringify(schemaObj);
      document.head.appendChild(script);
      return script;
    });

    return () => {
      createdScripts.forEach((node) => {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
    };
  }, [
    resolvedTitle,
    resolvedDescription,
    robots,
    resolvedCanonical,
    ogType,
    resolvedImage,
    serializedSchemas,
  ]);

  return null;
}
