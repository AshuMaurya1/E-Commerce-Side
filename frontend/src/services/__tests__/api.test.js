import { describe, expect, it } from 'vitest';
import { buildApiBaseUrl, resolveApiBaseUrl } from '../api';

describe('API base URL resolution', () => {
  it('appends /api/v1 once when VITE_API_URL is a bare origin', () => {
    expect(resolveApiBaseUrl('https://e-commerce-backend-b3qf.onrender.com')).toBe(
      'https://e-commerce-backend-b3qf.onrender.com/api/v1'
    );
    expect(resolveApiBaseUrl('https://e-commerce-backend-b3qf.onrender.com/')).toBe(
      'https://e-commerce-backend-b3qf.onrender.com/api/v1'
    );
  });

  it('does not duplicate /api/v1 when already present', () => {
    expect(resolveApiBaseUrl('https://e-commerce-backend-b3qf.onrender.com/api/v1')).toBe(
      'https://e-commerce-backend-b3qf.onrender.com/api/v1'
    );
    expect(resolveApiBaseUrl('https://e-commerce-backend-b3qf.onrender.com/api/v1/')).toBe(
      'https://e-commerce-backend-b3qf.onrender.com/api/v1'
    );
    expect(resolveApiBaseUrl('/api/v1')).toBe('/api/v1');
  });

  it('throws in production mode when VITE_API_URL is not configured', () => {
    expect(() =>
      buildApiBaseUrl({ viteApiUrl: '', viteApiBaseUrl: '', isProd: true })
    ).toThrow('VITE_API_URL is not configured');
  });

  it('uses VITE_API_URL in production and falls back to http://localhost:8080/api/v1 in development', () => {
    expect(
      buildApiBaseUrl({
        viteApiUrl: 'https://e-commerce-backend-b3qf.onrender.com',
        viteApiBaseUrl: '',
        isProd: true,
      })
    ).toBe('https://e-commerce-backend-b3qf.onrender.com/api/v1');

    expect(
      buildApiBaseUrl({ viteApiUrl: '', viteApiBaseUrl: '', isProd: false })
    ).toBe('http://localhost:8080/api/v1');
  });
});
