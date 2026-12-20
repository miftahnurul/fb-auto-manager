const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const res = await fetch(url, config);
    const json = await res.json();
    if (!res.ok || json.success === false) {
      throw new Error(json.error || `HTTP error ${res.status}`);
    }
    return json;
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, err.message);
    throw err;
  }
}

export const api = {
  // Stats
  getStats: () => request('/settings/stats'),

  // Posts
  getPosts: (status = 'all') => request(`/posts?status=${encodeURIComponent(status)}`),
  getPost: (id) => request(`/posts/${id}`),
  createPost: (data) => request('/posts', { method: 'POST', body: JSON.stringify(data) }),
  updatePost: (id, data) => request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  publishNow: (id) => request(`/posts/${id}/publish-now`, { method: 'POST' }),
  getNextScheduleTime: () => request('/posts/schedule/next'),
  autoScheduleDrafts: () => request('/posts/schedule/auto-drafts', { method: 'POST' }),

  // Content Bank
  getContentBank: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/content-bank${query ? `?${query}` : ''}`);
  },
  createContentBank: (data) => request('/content-bank', { method: 'POST', body: JSON.stringify(data) }),
  updateContentBank: (id, data) => request(`/content-bank/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteContentBank: (id) => request(`/content-bank/${id}`, { method: 'DELETE' }),

  // AI Content Generator & Quote Cards
  generateContent: (data = {}) => request('/content/generate', { method: 'POST', body: JSON.stringify(data) }),
  getDailySlots: (tomorrow = false) => request(`/content/daily-10-slots${tomorrow ? '?tomorrow=true' : ''}`),
  generateQuoteCard: (data = {}) => request('/content/generate-quote-card', { method: 'POST', body: JSON.stringify(data) }),
  generateDaily10: (data = {}) => request('/content/generate-daily-10', { method: 'POST', body: JSON.stringify(data) }),
  saveCardCanvas: (data = {}) => request('/content/save-card-canvas', { method: 'POST', body: JSON.stringify(data) }),
  uploadAvatar: (data = {}) => request('/settings/avatar', { method: 'POST', body: JSON.stringify(data) }),

  // Reply Settings
  getReplySettings: () => request('/reply-settings'),
  updateReplySettings: (data) => request('/reply-settings', { method: 'PUT', body: JSON.stringify(data) }),
  triggerAutoReply: () => request('/reply-settings/trigger-reply', { method: 'POST' }),
  simulateReply: (data) => request('/reply-settings/simulate-reply', { method: 'POST', body: JSON.stringify(data) }),

  // Replied Users
  getRepliedUsers: () => request('/replied-users'),
  checkRepliedUser: (senderId) => request(`/replied-users/check/${encodeURIComponent(senderId)}`),
  addRepliedUser: (data) => request('/replied-users', { method: 'POST', body: JSON.stringify(data) }),
  deleteRepliedUser: (id) => request(`/replied-users/${id}`, { method: 'DELETE' }),
  clearRepliedUsers: () => request('/replied-users', { method: 'DELETE' }),

  // Logs
  getLogs: (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return request(`/logs${query ? `?${query}` : ''}`);
  },
  createLog: (data) => request('/logs', { method: 'POST', body: JSON.stringify(data) }),
  clearLogs: () => request('/logs', { method: 'DELETE' }),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (data) => request('/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Bot Controller
  getBotStatus: () => request('/bot/status'),
  startBot: () => request('/bot/start', { method: 'POST' }),
  stopBot: () => request('/bot/stop', { method: 'POST' }),

};

export default api;
