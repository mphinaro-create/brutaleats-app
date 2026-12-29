import { request } from './api';

// 11
export function createOrder(data) {
  return request('/api/orders', { method: 'POST', body: data });
}
// 12
export function getOrders(filters = {}) {
  const params = new URLSearchParams();

  for (const key in filters) {
    if (filters[key]) {
      params.append(key, filters[key]);
    }
  }

  return request(`/api/orders?${params}`);
}
// 13
export function getOrder(id) {
  return request(`/api/orders/${id}`);
}

// 14
export function updateOrderStatus(id, status) {
  return request(`/api/orders/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
}

// 15
export function deleteOrder(id) {
  return request(`/api/orders/${id}`, { method: 'DELETE' });
}

// 25
export function assignDriver(id, driver) {
  return request(`/api/orders/${id}/driver`, {
    method: 'PATCH',
    body: { driver },
  });
}
