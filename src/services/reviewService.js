import { request } from './api';

// 16
export function getReviews(restaurantId, filters = {}) {
  const params = new URLSearchParams();

  for (const key in filters) {
    if (filters[key]) {
      params.append(key, filters[key]);
    }
  }

  return request(`/api/restaurants/${restaurantId}/reviews?${params}`);
}

// 17
export function createReview(restaurantId, data) {
  return request(`/api/restaurants/${restaurantId}/reviews`, {
    method: 'POST',
    body: data,
  });
}

// 18
export function getReview(id) {
  return request(`/api/reviews/${id}`);
}

// 19
export function updateReview(id, changes) {
  return request(`/api/reviews/${id}`, { method: 'PATCH', body: changes });
}

// 20
export function deleteReview(id) {
  return request(`/api/reviews/${id}`, { method: 'DELETE' });
}
