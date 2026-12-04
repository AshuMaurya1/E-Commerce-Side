import { useEffect } from 'react';

const SITE_NAME = 'ShopSphere';
const DEFAULT_DESCRIPTION =
  'ShopSphere offers functional audio, minimalist lighting, heavyweight apparel, and weather-resistant carry essentials with verified checkout.';

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  noindex = false,
  ogType = 'website',
  ogImage,
  jsonLd,
} = {}) {
  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Everyday Essentials & Modern Commerce`;
    document.title = fullTitle;

    const origin = window.location.origin;
    const canonicalUrl = canonicalPath
      ? `${origin}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`
      : `${origin}${window.location.pathname}`;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    if (ogImage) {
      upsertMeta('property', 'og:image', ogImage);
    }

    const scriptId = 'shopsphere-page-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (jsonLdSerialized) {
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = jsonLdSerialized;
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, noindex, ogType, ogImage, jsonLdSerialized]);
}
