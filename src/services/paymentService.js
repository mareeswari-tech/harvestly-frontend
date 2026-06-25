import api from './api';

export const paymentService = {
  createPayment: (orderId) => api.post(`/payments/create/${orderId}`),
  simulateCheckout: (gatewayOrderId) => api.post(`/payments/simulate-checkout/${gatewayOrderId}`),
  verifyPayment: (razorpayOrderId, razorpayPaymentId, razorpaySignature) =>
    api.post('/payments/verify', { razorpayOrderId, razorpayPaymentId, razorpaySignature }),
};
