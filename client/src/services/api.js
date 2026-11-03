// API client service for CampusPulse College Club & Event Management System

const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('campuspulse_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('campuspulse_token', token);
  } else {
    localStorage.removeItem('campuspulse_token');
  }
}

export function getStoredUser() {
  const userStr = localStorage.getItem('campuspulse_user');
  try {
    return userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem('campuspulse_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('campuspulse_user');
  }
}

async function request(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.error || data.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    me: () => request('/auth/me'),
    switchDemo: (role, clubCode) => request('/auth/demo-switch', { method: 'POST', body: JSON.stringify({ role, clubCode }) }),
    getUsers: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/auth/users?${qs}`);
    }
  },

  // Clubs
  clubs: {
    getAll: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/clubs?${qs}`);
    },
    getById: (id) => request(`/clubs/${id}`),
    create: (clubData) => request('/clubs', { method: 'POST', body: JSON.stringify(clubData) }),
    update: (id, clubData) => request(`/clubs/${id}`, { method: 'PUT', body: JSON.stringify(clubData) }),
    delete: (id) => request(`/clubs/${id}`, { method: 'DELETE' }),
    getCredentials: () => request('/clubs/credentials'),
    updateCredentials: (id, creds) => request(`/clubs/${id}/credentials`, { method: 'PUT', body: JSON.stringify(creds) }),
  },

  // Members
  members: {
    getAll: (clubId, params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/clubs/${clubId}/members?${qs}`);
    },
    add: (clubId, memberData) => request(`/clubs/${clubId}/members`, { method: 'POST', body: JSON.stringify(memberData) }),
    update: (clubId, memberId, memberData) => request(`/clubs/${clubId}/members/${memberId}`, { method: 'PUT', body: JSON.stringify(memberData) }),
    remove: (clubId, memberId) => request(`/clubs/${clubId}/members/${memberId}`, { method: 'DELETE' }),
  },

  // Events
  events: {
    getAll: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/events?${qs}`);
    },
    getById: (id) => request(`/events/${id}`),
    create: (eventData) => request('/events', { method: 'POST', body: JSON.stringify(eventData) }),
    update: (id, eventData) => request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(eventData) }),
    delete: (id) => request(`/events/${id}`, { method: 'DELETE' }),
    getAttendees: (id, params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/events/${id}/attendees?${qs}`);
    },
    checkInAttendee: (eventId, regId, status) => request(`/events/${eventId}/attendees/${regId}/check-in`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    }),
  },

  // Event Registrations
  registrations: {
    register: (eventId, details = {}) => request(`/registrations/events/${eventId}/register`, { method: 'POST', body: JSON.stringify(details) }),
    getMy: () => request('/registrations/my'),
    cancel: (regId) => request(`/registrations/${regId}`, { method: 'DELETE' }),
  },

  // Announcements
  announcements: {
    getAll: (clubId) => request(`/clubs/${clubId}/announcements`),
    post: (clubId, data) => request(`/clubs/${clubId}/announcements`, { method: 'POST', body: JSON.stringify(data) }),
    delete: (clubId, id) => request(`/clubs/${clubId}/announcements/${id}`, { method: 'DELETE' }),
  },

  // Join Requests
  joinRequests: {
    submit: (clubId, data) => request(`/clubs/${clubId}/join-requests`, { method: 'POST', body: JSON.stringify(data) }),
    getAll: (clubId) => request(`/clubs/${clubId}/join-requests`),
    process: (clubId, requestId, status, role) => request(`/clubs/${clubId}/join-requests/${requestId}`, {
      method: 'PUT',
      body: JSON.stringify({ status, role })
    }),
  },

  // Stats
  stats: {
    getOverview: () => request('/stats/overview'),
    getClub: (clubId) => request(`/stats/club/${clubId}`),
  },

  // Database Reset / Seed
  system: {
    resetSeed: () => request('/reset-seed', { method: 'POST' }),
  },

  // Cross-device Network info
  network: {
    getInfo: () => request('/network-info'),
  }
};
