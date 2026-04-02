import axios from 'axios';
const BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const api = axios.create({ baseURL: BASE });
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sc_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
api.interceptors.response.use(r => r, err => {
  const msg = err.response?.data?.message || err.response?.data?.error || 'Something went wrong.';
  return Promise.reject(new Error(msg));
});
const resourceService = {
  getAll: (params = {}) => { const q = new URLSearchParams(); Object.entries(params).forEach(([k,v]) => { if (v !== undefined && v !== null && v !== '') q.append(k, v); }); return api.get(`/resources?${q}`).then(r => r.data); },
  getById:      id         => api.get(`/resources/${id}`).then(r => r.data),
  getStats:     ()         => api.get('/resources/stats').then(r => r.data),
  getSummaries: ()         => api.get('/resources/summaries').then(r => r.data),
  create:       data       => api.post('/resources', data).then(r => r.data),
  update:       (id, data) => api.put(`/resources/${id}`, data).then(r => r.data),
  updateStatus: (id, status, reason) => api.patch(`/resources/${id}/status`, { status, reason }).then(r => r.data),
  delete:       id         => api.delete(`/resources/${id}`).then(r => r.data),
};
export default resourceService;
