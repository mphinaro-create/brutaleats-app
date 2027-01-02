import { request } from './api';

// 26
export function signUp(data) {
  return request('/api/auth/sign-up', { method: 'POST', body: data });
}

// 27
export function signIn(data) {
  return request('/api/auth/sign-in', { method: 'POST', body: data });
}

// 28
export function getMe() {
  return request('/api/auth/me');
}
