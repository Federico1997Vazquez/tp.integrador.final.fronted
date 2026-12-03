import { apiRequest, setStoredToken } from './api.js';

export async function login(credentials) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  });
  if (data?.token) {
    setStoredToken(data.token);
  }
  return data;
}

export async function register(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export async function verifyEmail(token) {
  return apiRequest(`/auth/verify-email?token=${encodeURIComponent(token)}`);
}

export async function getMe() {
  return apiRequest('/auth/me');
}

export function logout() {
  setStoredToken(null);
}