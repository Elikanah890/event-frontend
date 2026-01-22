import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://0.0.0.0:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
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

// Auth API
export const authApi = {
  register: async (data: { name: string; email: string; password: string }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (data: { email: string; password: string }) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Events API
export const eventsApi = {
  create: async (data: CreateEventData) => {
    const response = await api.post('/events/events/', data);
    return response.data;
  },
  getAll: async () => {
    const response = await api.get('/events/events/');
    return response.data;
  },
  getById: async (eventId: string) => {
    const response = await api.get(`/events/events/${eventId}`);
    return response.data;
  },
  update: async (eventId: string, data: Partial<CreateEventData>) => {
    const response = await api.put(`/events/events/${eventId}`, data);
    return response.data;
  },
  delete: async (eventId: string) => {
    const response = await api.delete(`/events/events/${eventId}`);
    return response.data;
  },
};

// Guests API
export const guestsApi = {
  create: async (data: CreateGuestData) => {
    const response = await api.post('/guests/guests/', data);
    return response.data;
  },
  getByEvent: async (eventId: string) => {
    const response = await api.get(`/guests/guests/?event_id=${eventId}`);
    return response.data;
  },
  bulkUpload: async (eventId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/guests/guests/bulk/${eventId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  delete: async (guestId: string) => {
    const response = await api.delete(`/guests/guests/${guestId}`);
    return response.data;
  },
};

// Invitations API
export const invitationsApi = {
  create: async (guestId: string, eventId: string) => {
    const response = await api.post(`/invitations/invitations/${guestId}?event_id=${eventId}`);
    return response.data;
  },
  getByGuest: async (guestId: string) => {
    const response = await api.get(`/invitations/invitations/guest/${guestId}`);
    return response.data;
  },
  getByToken: async (token: string) => {
    const response = await api.get(`/invitations/invitations/${token}`);
    return response.data;
  },
};

// RSVP API
export const rsvpApi = {
  submit: async (invitationToken: string, status: 'YES' | 'NO') => {
    const response = await api.post(`/rsvp/rsvp/${invitationToken}?rsvp_status=${status}`);
    return response.data;
  },
  getByEvent: async (eventId: string) => {
    const response = await api.get(`/rsvp/rsvp/?event_id=${eventId}`);
    return response.data;
  },
};

// Attendance API
export const attendanceApi = {
  scan: async (invitationToken: string) => {
    const response = await api.post(`/attendance/attendance/scan/${invitationToken}`);
    return response.data;
  },
  getByEvent: async (eventId: string) => {
    const response = await api.get(`/attendance/attendance/?event_id=${eventId}`);
    return response.data;
  },
};

// Scan API (alternative endpoint)
export const scanApi = {
  scan: async (invitationToken: string) => {
    const response = await api.post(`/scan/scan/${invitationToken}`);
    return response.data;
  },
};

// Analytics API
export const analyticsApi = {
  getByEvent: async (eventId: string) => {
    const response = await api.get(`/analytics/analytics/${eventId}`);
    return response.data;
  },
};

// Types
export interface Admin {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Event {
  id: string;
  admin_id: string;
  name: string;
  description?: string;
  location: string;
  date: string;
  time: string;
  status: 'ACTIVE' | 'FINISHED';
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  name: string;
  description?: string;
  location: string;
  date: string;
  time: string;
}

export interface Guest {
  id: string;
  event_id: string;
  name: string;
  title?: string;
  guest_type: 'VIP' | 'NORMAL';
  contact?: string;
  email?: string;
  created_at: string;
}

export interface CreateGuestData {
  event_id: string;
  name: string;
  title?: string;
  guest_type: 'VIP' | 'NORMAL';
  contact?: string;
  email?: string;
}

export interface Invitation {
  id: string;
  guest_id: string;
  event_id: string;
  token: string;
  rsvp_status: 'PENDING' | 'YES' | 'NO';
  created_at: string;
  guest?: Guest;
  event?: Event;
}

export interface RSVP {
  id: string;
  invitation_id: string;
  status: 'YES' | 'NO';
  responded_at: string;
}

export interface Attendance {
  id: string;
  invitation_id: string;
  scanned_at: string;
  scan_result: 'SUCCESS' | 'ALREADY_SCANNED' | 'RSVP_NOT_YES' | 'INVALID';
}

export interface Analytics {
  event_id: string;
  total_guests: number;
  vip_guests: number;
  normal_guests: number;
  rsvp_yes: number;
  rsvp_no: number;
  rsvp_pending: number;
  attendance_count: number;
  attendance_rate: number;
}
