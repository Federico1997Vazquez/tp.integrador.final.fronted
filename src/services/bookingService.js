import { apiRequest } from './api.js';

export async function getAvailability({ courtId, date }) {
  const params = new URLSearchParams({
    court_id: courtId,
    date,
  });
  return apiRequest(`/bookings/availability?${params.toString()}`);
}

export async function getBookings() {
  return apiRequest('/bookings');
}

export async function getBookingById(id) {
  return apiRequest(`/bookings/${id}`);
}

export async function createBooking(payload) {
  return apiRequest('/bookings', {
    method: 'POST',
    body: payload,
  });
}

export async function cancelBooking(id) {
  return apiRequest(`/bookings/${id}/cancel`, {
    method: 'PATCH',
  });
}