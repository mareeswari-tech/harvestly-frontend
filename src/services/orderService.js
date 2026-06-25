import api from './api';

export const orderService = {
  placeOrder: () => api.post('/orders'),
  getMyOrders: (page = 0, size = 10) => api.get(`/orders?page=${page}&size=${size}`),
  getOrderById: (id) => api.get(`/orders/${id}`),
};
