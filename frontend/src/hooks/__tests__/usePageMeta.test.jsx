import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePageMeta } from '../usePageMeta';

function MetaHarness(props) {
  usePageMeta(props);
  return <div>Meta Test</div>;
}

describe('usePageMeta', () => {
  it('sets public SEO metadata, canonical, and JSON-LD', () => {
    render(
      <MetaHarness
        title="Studio Headphones"
        description="Wireless ANC headphones"
        canonicalPath="/products/studio-headphones"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'Product', name: 'Studio Headphones' }}
      />
    );

    expect(document.title).toBe('Studio Headphones | ShopSphere');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'Wireless ANC headphones'
    );
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'index, follow'
    );
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toContain(
      '/products/studio-headphones'
    );
    expect(document.getElementById('shopsphere-page-jsonld')?.textContent).toContain('Studio Headphones');
  });

  it('sets noindex, nofollow on private/admin routes and removes stale JSON-LD', () => {
    render(<MetaHarness title="Admin Console" noindex />);

    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow'
    );
    expect(document.getElementById('shopsphere-page-jsonld')).toBeNull();
  });
});
