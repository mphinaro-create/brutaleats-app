// TODO: one function for each request of this resource (endpoints 6-10).
import { request } from './api';

// 6
export function getMenuItems(filters = {}) {
  const params = new URLSearchParams();

  for (const key in filters) {
    if (filters[key] !== '') {
      params.append(key, filters[key]);
    }
  }

  return request(`/api/menu-items?${params}`);
}

// 7
export function getMenuItem(id) {
  return request(`/api/menu-items/${id}`);
}

// 8
export function createMenuItem(data) {
  return request('/api/menu-items', { method: 'POST', body: data });
}

// 9
export function updateMenuItem(id, changes) {
  return request(`/api/menu-items/${id}`, { method: 'PATCH', body: changes });
}

// 10
export function deleteMenuItem(id) {
  return request(`/api/menu-items/${id}`, { method: 'DELETE' });
}
