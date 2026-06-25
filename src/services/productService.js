import api from './api';

export const productService = {
  getAll: (page = 0, size = 20) =>
    api.get(`/products?page=${page}&size=${size}`),

  getById: (id) => api.get(`/products/${id}`),

  getByCategory: (categoryId, page = 0, size = 20) =>
    api.get(`/products/category/${categoryId}?page=${page}&size=${size}`),

  search: (name, page = 0, size = 20) =>
    api.get(`/products/search?name=${encodeURIComponent(name)}&page=${page}&size=${size}`),

  create: (data) => api.post('/products', data),

  update: (id, data) => api.put(`/products/${id}`, data),

  remove: (id) => api.delete(`/products/${id}`),
};

export const categoryService = {
  getAll: () => api.get('/categories'),
  create: (name) => api.post('/categories', { name }),
};