const API_URL = 'http://127.0.0.1:3000/api';

function getHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: getHeaders(),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Something went wrong' }));
    throw new Error(error.message || 'Request failed');
  }

  return res.json();
}

// Auth
export const authApi = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => request('/auth/profile'),
};

// Users
export const usersApi = {
  getMe: () => request('/users/me'),
  getMyStats: () => request('/users/me/stats'),
  updateProfile: (data) => request('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
  getUser: (id) => request(`/users/${id}`),
  getUserStats: (id) => request(`/users/${id}/stats`),
};

// Categories
export const categoriesApi = {
  getAll: () => request('/categories'),
  getById: (id) => request(`/categories/${id}`),
};

// Quizzes
export const quizzesApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.categoryId) query.append('categoryId', params.categoryId);
    if (params.difficulty) query.append('difficulty', params.difficulty);
    if (params.search) query.append('search', params.search);
    const qs = query.toString();
    return request(`/quizzes${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => request(`/quizzes/${id}`),
  getMyQuizzes: () => request('/quizzes/my'),
  create: (data) => request('/quizzes', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id) => request(`/quizzes/${id}`, { method: 'DELETE' }),
};

// Game
export const gameApi = {
  submit: (data) => request('/game/submit', { method: 'POST', body: JSON.stringify(data) }),
  getHistory: () => request('/game/history'),
  getRecent: () => request('/game/recent'),
};

// Leaderboard
export const leaderboardApi = {
  getGlobal: (limit) => request(`/leaderboard${limit ? `?limit=${limit}` : ''}`),
  getMyRank: () => request('/leaderboard/me'),
};

// Favorites
export const favoritesApi = {
  toggle: (quizId) => request(`/favorites/${quizId}`, { method: 'POST' }),
  getAll: () => request('/favorites'),
  check: (quizId) => request(`/favorites/${quizId}/check`),
};

// Reviews
export const reviewsApi = {
  create: (data) => request('/reviews', { method: 'POST', body: JSON.stringify(data) }),
  getQuizReviews: (quizId) => request(`/reviews/quiz/${quizId}`),
  getQuizRating: (quizId) => request(`/reviews/quiz/${quizId}/rating`),
};
