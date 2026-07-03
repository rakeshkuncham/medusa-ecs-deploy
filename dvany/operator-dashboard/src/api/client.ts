import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor — attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dvany_operator_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('dvany_operator_token');
      localStorage.removeItem('dvany_operator');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data: { email: string; password: string; full_name: string; phone?: string }) =>
    apiClient.post('/auth/register', { ...data, role: 'operator' }),

  login: (data: { email: string; password: string }) =>
    apiClient.post('/auth/login', data),

  me: () => apiClient.get('/auth/me'),
};

// ─── Channels API ────────────────────────────────────────────────────────────

export const channelsAPI = {
  list: () => apiClient.get('/channels'),
  get: (id: string) => apiClient.get(`/channels/${id}`),
  create: (data: { name: string; description?: string; genre?: string }) =>
    apiClient.post('/channels', data),
  update: (id: string, data: any) => apiClient.patch(`/channels/${id}`, data),
  delete: (id: string) => apiClient.delete("/channels/" + id),
  control: (id: string, action: 'start' | 'stop' | 'pause' | 'restart') =>
    apiClient.post(`/channels/${id}/control`, { action }),
};

// ─── Songs API ───────────────────────────────────────────────────────────────

export const songsAPI = {
  list: (channelId?: string) =>
    apiClient.get('/songs', { params: channelId ? { channel_id: channelId } : {} }),
  get: (id: string) => apiClient.get(`/songs/${id}`),
  upload: (channelId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('channel_id', channelId);
    return apiClient.post('/songs/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (id: string) => apiClient.delete(`/songs/${id}`),
};

// ─── Timeline API ────────────────────────────────────────────────────────────

export const timelineAPI = {
  build: (channelId: string) => apiClient.post(`/timeline/build/${channelId}`),
  get: (channelId: string) => apiClient.get(`/timeline/${channelId}`),
  current: (channelId: string) => apiClient.get(`/timeline/${channelId}/current`),
  health: (channelId: string) => apiClient.get(`/timeline/${channelId}/health`),
};

// ─── Ads API ─────────────────────────────────────────────────────────────────

export const adsAPI = {
  list: (channelId?: string) =>
    apiClient.get('/ads', { params: channelId ? { channel_id: channelId } : {} }),
  create: (data: { channel_id: string; title: string; advertiser?: string; duration_seconds?: number }) =>
    apiClient.post('/ads', data),
  upload: (channelId: string, title: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('channel_id', channelId);
    formData.append('title', title);
    return apiClient.post('/ads/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  delete: (id: string) => apiClient.delete(`/ads/${id}`),
};

// ─── Analytics API ───────────────────────────────────────────────────────────

export const analyticsAPI = {
  channel: (channelId: string) => apiClient.get(`/analytics/channel/${channelId}`),
  dashboard: () => apiClient.get('/analytics/dashboard'),
  listeners: (channelId: string) => apiClient.get(`/analytics/listeners/${channelId}`),
};

export default apiClient;