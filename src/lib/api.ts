import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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
  register: async (data: { name: string; email: string; password: string }) =>
    (await api.post('/auth/register', data)).data,
  login: async (data: { email: string; password: string }) => (await api.post('/auth/login', data)).data,
  getMe: async () => (await api.get('/auth/me')).data,
};

// -------------------- Events API --------------------
export const eventsApi = {
  create: async (data: CreateEventData) => (await api.post('/events/events/', data)).data,
  getById: async (eventId: number) => (await api.get(`/events/events/${eventId}`)).data,
  update: async (eventId: number, data: Partial<CreateEventData>) => (await api.put(`/events/events/${eventId}`, data)).data,
  delete: async (eventId: number) => (await api.delete(`/events/events/${eventId}`)).data,
  getAll: async () => (await api.get('/events/events/')).data,
};

// -------------------- Guests API --------------------
export const guestsApi = {
  create: async (data: CreateGuestData) => (await api.post('/guests/guests/', data)).data,
  getByEvent: async (eventId: number) => (await api.get(`/guests/guests/?event_id=${eventId}`)).data,
  bulkUpload: async (eventId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return (await api.post(`/guests/guests/bulk/${eventId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })).data;
  },
  delete: async (guestId: number) => (await api.delete(`/guests/guests/${guestId}`)).data,
};

// -------------------- Invitations API --------------------
export const invitationsApi = {
  create: async (guestId: number, eventId: number) =>
    (await api.post(`/invitations/invitations/${guestId}?event_id=${eventId}`)).data,
  getByGuest: async (guestId: number) => (await api.get(`/invitations/invitations/guest/${guestId}`)).data,
  getByToken: async (token: string) => (await api.get(`/invitations/invitations/${token}`)).data,
};

// -------------------- RSVP API --------------------
export const rsvpApi = {
  submit: async (invitationToken: string, status: 'YES' | 'NO') =>
    (await api.post(`/rsvp/rsvp/${invitationToken}?rsvp_status=${status}`)).data,
  getByEvent: async (eventId: number) => (await api.get(`/rsvp/rsvp/?event_id=${eventId}`)).data,
};

// -------------------- Attendance API --------------------
export const attendanceApi = {
  scan: async (invitationToken: string) => (await api.post(`/attendance/attendance/scan/${invitationToken}`)).data,
  getByEvent: async (eventId: number) => (await api.get(`/attendance/attendance/?event_id=${eventId}`)).data,
};

// -------------------- Analytics API --------------------
export const analyticsApi = {
  getByEvent: async (eventId: number) => (await api.get(`/analytics/analytics/${eventId}`)).data,
};

// -------------------- Types --------------------
export interface Admin {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Event {
  id: number;
  admin_id: number;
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

export interface Invitation {
  id: number;
  event_id: number;
  guest_id: number;
  rsvp_status: 'PENDING' | 'YES' | 'NO';
  invitation_token: string;
  qr_hash: string;
  sent_at: string | null;
  created_at: string;
}

export interface Guest {
  id: number;
  event_id: number;
  full_name: string;
  title?: string;
  guest_type: 'VIP' | 'NORMAL';
  email?: string;
  phone?: string;
  organization?: string;
  notes?: string;
  created_at: string;
  invitation?: Invitation;
}

export interface CreateGuestData {
  event_id: number;
  full_name: string;
  title?: string;
  guest_type: 'VIP' | 'NORMAL';
  email?: string;
  phone?: string;
  organization?: string;
  notes?: string;
}

export interface RSVP {}
export interface Attendance {}
export interface Analytics {}
