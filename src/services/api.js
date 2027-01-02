// One function that all other services use: request(path, options).
// It:
//  - adds the base address from import.meta.env.VITE_API_URL
//  - sends and reads JSON
//  - does not read a body when the status is 204
//  - throws an Error with the API's "error" message when the status is 400 or more
import router from '@/router';
import { useAuthStore } from '@/stores/auth';
const BASE_URL = import.meta.env.VITE_API_URL;

export async function request(path, options = {}) {
  const { method = 'GET', body } = options;
  const auth = useAuthStore();
  const headers = {};
  const config = { method, headers };

  if (body !== undefined) {
    headers['content-type'] = 'application/json';
    config.body = JSON.stringify(body);
  }
  if (auth.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }

  const response = await fetch(BASE_URL + path, config);

  if (response.status === 204) {
    return null;
  }
  const result = await response.json();
  if (response.status === 401 && auth.token) {
    auth.signOut();
    const page = router.currentRoute.value;
    if (page.meta.requiresAuth) {
      router.push({ name: 'sign-in', query: { redirect: page.fullPath } });
    }
  }
  if (response.status >= 400) {
    throw new Error(result.error);
  }
  return result;
}
