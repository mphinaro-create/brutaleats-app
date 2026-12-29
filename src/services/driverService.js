import { request } from './api';

// 21
export function getDrivers(filters = {}) {
  const params = new URLSearchParams();

  for (const key in filters) {
    if (filters[key]) {
      params.append(key, filters[key]);
    }
  }

  return request(`/api/drivers?${params}`);
}

// 22
export function createDriver(data) {
  return request('/api/drivers', { method: 'POST', body: data });
}

// 23
export function updateDriver(id, changes) {
  return request(`/api/drivers/${id}`, { method: 'PATCH', body: changes });
}

// 24
export function deleteDriver(id) {
  return request(`/api/drivers/${id}`, { method: 'DELETE' });
}
