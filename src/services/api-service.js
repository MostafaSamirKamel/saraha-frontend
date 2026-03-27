const API_URL = process.env.NEXT_PUBLIC_API_URL || 'saraha-backend-production.up.railway.app/api' || 'http://localhost:3006/api';

const handleResponse = async (res) => {
  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login?expired=true';
    }
  }

  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return res.json();
  }
  
  // If not JSON, return an error object instead of crashing
  const text = await res.text();
  if (!res.ok) {
    throw new Error(text || `Request failed with status ${res.status}`);
  }
  return text;
};

const api = {
  get: (endpoint, token) => fetch(`${API_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    },
  }).then(handleResponse),

  post: (endpoint, body, token) => fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    },
    body: JSON.stringify(body),
  }).then(handleResponse),

  patch: (endpoint, body, token) => fetch(`${API_URL}${endpoint}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    },
    body: JSON.stringify(body),
  }).then(handleResponse),

  delete: (endpoint, token) => fetch(`${API_URL}${endpoint}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    },
  }).then(handleResponse),

  put: (endpoint, body, token) => fetch(`${API_URL}${endpoint}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    },
    body: JSON.stringify(body),
  }).then(handleResponse),

  upload: (endpoint, formData, token) => fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
    },
    body: formData,
  }).then(handleResponse),

  getInbox: (token) => fetch(`${API_URL}/messages/inbox`, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(handleResponse),

  getSentMessages: (token) => fetch(`${API_URL}/messages/sent`, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(handleResponse),

  getConversationHistory: (conversationId, token) => fetch(`${API_URL}/messages/conversation/${conversationId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(handleResponse),

  getConversations: (token) => {
    console.log('API: getConversations called with token:', token?.substring(0, 10) + '...');
    return fetch(`${API_URL}/conversations`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(handleResponse);
  },

  replyToMessage: (messageId, body, token) => fetch(`${API_URL}/conversations/reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ messageId, body })
  }).then(handleResponse),

  getUserProfile: (username) => fetch(`${API_URL}/auth/${username}`).then(handleResponse),

  uploadProfileImage: (formData, token) => fetch(`${API_URL}/auth/profile/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  }).then(handleResponse),
  
  markMessageAsRead: (id, token) => fetch(`${API_URL}/messages/${id}/read`, {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(handleResponse),

  searchUsers: (query, token) => fetch(`${API_URL}/auth/search?q=${query}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  }).then(handleResponse),

  startConversation: (otherUserId, token) => fetch(`${API_URL}/conversations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ otherUserId }),
  }).then(handleResponse),
};

export default api;
