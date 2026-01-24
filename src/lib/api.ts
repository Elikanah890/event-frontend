import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('admin_data');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// -------------------- Auth API --------------------
export const authApi = {
  register: async (data: { name: string; email: string; password: string }) => (await api.post('/auth/register', data)).data,
  login: async (data: { email: string; password: string }) => (await api.post('/auth/login', data)).data,
  getMe: async () => (await api.get('/auth/me')).data,
};

// -------------------- Events API --------------------
export const eventsApi = {
  create: async (data: CreateEventData) => (await api.post('/events/events/', data)).data,
  getById: async (eventId: string) => (await api.get(`/events/events/${eventId}`)).data,
  update: async (eventId: string, data: Partial<CreateEventData>) => (await api.put(`/events/events/${eventId}`, data)).data,
  delete: async (eventId: string) => (await api.delete(`/events/events/${eventId}`)).data,
  // For production: use GET /events/events/ (requires backend support)
  getAll: async () => (await api.get('/events/events/')).data,
};

// -------------------- Guests API --------------------
export const guestsApi = {
  create: async (data: CreateGuestData) => (await api.post('/guests/guests/', data)).data,
  getByEvent: async (eventId: string) => (await api.get(`/guests/guests/?event_id=${eventId}`)).data,
  bulkUpload: async (eventId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return (await api.post(`/guests/guests/bulk/${eventId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
  },
  delete: async (guestId: string) => (await api.delete(`/guests/guests/${guestId}`)).data,
};

// -------------------- Invitations API --------------------
export const invitationsApi = {
  create: async (guestId: string, eventId: string) => (await api.post(`/invitations/invitations/${guestId}?event_id=${eventId}`)).data,
  getByGuest: async (guestId: string) => (await api.get(`/invitations/invitations/guest/${guestId}`)).data,
  getByToken: async (token: string) => (await api.get(`/invitations/invitations/${token}`)).data,
};

// -------------------- RSVP API --------------------
export const rsvpApi = {
  submit: async (invitationToken: string, status: 'YES' | 'NO') => (await api.post(`/rsvp/rsvp/${invitationToken}?rsvp_status=${status}`)).data,
  getByEvent: async (eventId: string) => (await api.get(`/rsvp/rsvp/?event_id=${eventId}`)).data,
};

// -------------------- Attendance API --------------------
export const attendanceApi = {
  scan: async (invitationToken: string) => (await api.post(`/attendance/attendance/scan/${invitationToken}`)).data,
  getByEvent: async (eventId: string) => (await api.get(`/attendance/attendance/?event_id=${eventId}`)).data,
};

// -------------------- Analytics API --------------------
export const analyticsApi = {
  getByEvent: async (eventId: string) => (await api.get(`/analytics/analytics/${eventId}`)).data,
};

// -------------------- Types --------------------
export interface Admin { id: string; name: string; email: string; created_at: string; }

export interface Event {
  id: string;
  admin_id: string;
  name: string;
  description?: string;
  location: string;
  start_time: string;
  end_time: string;
  status: 'ACTIVE' | 'FINISHED';
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  name: string;
  location: string;
  description?: string;
  start_time: string;
  end_time: string;
  admin_id: number;
}

export interface Guest { id: string; event_id: string; name: string; title?: string; guest_type: 'VIP' | 'NORMAL'; contact?: string; email?: string; created_at: string; }

export interface CreateGuestData { event_id: string; name: string; title?: string; guest_type: 'VIP' | 'NORMAL'; contact?: string; email?: string; }

export interface Invitation {}
export interface RSVP {}
export interface Attendance {}
export interface Analytics {}
