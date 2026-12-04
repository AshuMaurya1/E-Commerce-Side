import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api';
import { catalogService, invalidateCategoriesCache } from '../catalogService';

vi.mock('../api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('catalogService.getCategories deduplication and caching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateCategoriesCache();
  });

  it('deduplicates concurrent getCategories calls and reuses cached response', async () => {
    api.get.mockResolvedValue({ data: { data: [{ id: 1, name: 'Audio', slug: 'audio' }] } });

    const [first, second] = await Promise.all([
      catalogService.getCategories(),
      catalogService.getCategories(),
    ]);

    expect(first).toEqual([{ id: 1, name: 'Audio', slug: 'audio' }]);
    expect(second).toEqual(first);
    expect(api.get).toHaveBeenCalledTimes(1);

    await catalogService.getCategories();
    expect(api.get).toHaveBeenCalledTimes(1);

    invalidateCategoriesCache();
    await catalogService.getCategories();
    expect(api.get).toHaveBeenCalledTimes(2);
  });
});
