import { request } from './api';

// 11
export function createOrder(data) {
  return request('/api/orders', { method: 'POST', body: data });
}
