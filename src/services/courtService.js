import { apiRequest } from './api.js';

export async function getCourts() {
  return apiRequest('/courts');
}

export async function getCourtById(id) {
  return apiRequest(`/courts/${id}`);
}

export async function createCourt(payload) {
  return apiRequest('/courts', {
    method: 'POST',
    body: payload,
  });
}

export async function toggleCourtStatus(id) {
  return apiRequest(`/courts/${id}/status`, {
    method: 'PATCH',
  });
}