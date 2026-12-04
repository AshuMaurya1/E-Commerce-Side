import { api } from './api';

let categoriesCache = null;
let categoriesCacheAt = 0;
let categoriesInFlight = null;
const CATEGORIES_TTL_MS = 30_000;

export function invalidateCategoriesCache() {
  categoriesCache = null;
  categoriesCacheAt = 0;
}

export const catalogService = {
  async getCategories({ force = false } = {}) {
    const now = Date.now();
    if (!force && categoriesCache && now - categoriesCacheAt < CATEGORIES_TTL_MS) {
      return categoriesCache;
    }
    if (!force && categoriesInFlight) {
      return categoriesInFlight;
    }
    categoriesInFlight = api
      .get('/categories')
      .then((res) => {
        categoriesCache = res.data.data;
        categoriesCacheAt = Date.now();
        return categoriesCache;
      })
      .finally(() => {
        categoriesInFlight = null;
      });
    return categoriesInFlight;
  },

  async getProducts(params = {}, config = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const res = await api.get('/products', { ...config, params: cleanParams });
    return res.data.data;
  },

  async getProductDetail(slugOrId, config = {}) {
    const res = await api.get(`/products/${slugOrId}`, config);
    return res.data.data;
  },

  async getRelatedProducts(productId, config = {}) {
    const res = await api.get(`/products/${productId}/related`, config);
    return res.data.data;
  },

  async getProductReviews(productId, page = 0, size = 10, config = {}) {
    const res = await api.get(`/reviews/product/${productId}`, { ...config, params: { page, size } });
    return res.data.data;
  },

  async createReview(payload) {
    const res = await api.post('/reviews', payload);
    return res.data.data;
  },

  async deleteReview(reviewId) {
    await api.delete(`/reviews/${reviewId}`);
  },

  async subscribeNewsletter(email) {
    const res = await api.post('/newsletter/subscribe', { email });
    return res.data;
  },
};
