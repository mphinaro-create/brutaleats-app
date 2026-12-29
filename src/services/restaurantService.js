// TODO: one function for each request of this resource (endpoints 1-5).
import { request } from './api';

// 1
export function getRestaurants(filters = {}) {
  const params = new URLSearchParams();

  for (const key in filters) {
    if (filters[key]) {
      params.append(key, filters[key]);
    }
  }

  return request(`/api/restaurants?${params}`);
}

// 2
export function getRestaurant(id) {
  return request(`/api/restaurants/${id}`);
}

// 3
export function createRestaurant(data) {
  return request('/api/restaurants', { method: 'POST', body: data });
}

// 4
export function replaceRestaurant(id, data) {
  return request(`/api/restaurants/${id}`, { method: 'PUT', body: data });
}

// 5
export function deleteRestaurant(id) {
  return request(`/api/restaurants/${id}`, { method: 'DELETE' });
}
