import api from './api';

export const authService = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data.data),
  googleLogin: (idToken) => api.post('/auth/google', { idToken }).then((r) => r.data.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data.data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data).then((r) => r.data),
  resetPassword: (data) => api.post('/auth/reset-password', data).then((r) => r.data),
};

export const categoryService = {
  getAll: () => api.get('/categories').then((r) => r.data.data),
};

export const challengeService = {
  getAll: (status = 'ALL') => api.get('/challenges', { params: { status } }).then((r) => r.data.data),
  getOne: (id) => api.get(`/challenges/${id}`).then((r) => r.data.data),
  create: (data) => api.post('/challenges', data).then((r) => r.data.data),
  update: (id, data) => api.put(`/challenges/${id}`, data).then((r) => r.data.data),
  remove: (id) => api.delete(`/challenges/${id}`).then((r) => r.data),
  pause: (id) => api.patch(`/challenges/${id}/pause`).then((r) => r.data.data),
  resume: (id) => api.patch(`/challenges/${id}/resume`).then((r) => r.data.data),
  archive: (id) => api.patch(`/challenges/${id}/archive`).then((r) => r.data.data),
  complete: (id) => api.patch(`/challenges/${id}/complete`).then((r) => r.data.data),
};

export const taskService = {
  getTasks: (date, challengeId) =>
    api.get('/tasks', { params: { date: date || undefined, challengeId: challengeId || undefined } }).then((r) => r.data.data),
  getHistory: (challengeId, startDate, endDate) =>
    api.get('/tasks/history', { params: { challengeId, startDate, endDate } }).then((r) => r.data.data),
  create: (data) => api.post('/tasks', data).then((r) => r.data.data),
  update: (id, data) => api.put(`/tasks/${id}`, data).then((r) => r.data.data),
  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),
  complete: (id, date) => api.patch(`/tasks/${id}/complete`, null, { params: { date } }).then((r) => r.data.data),
  pending: (id, date) => api.patch(`/tasks/${id}/pending`, null, { params: { date } }).then((r) => r.data.data),
  skip: (id, date) => api.patch(`/tasks/${id}/skip`, null, { params: { date } }).then((r) => r.data.data),
};

export const calendarService = {
  getCalendar: (challengeId) => api.get(`/calendar/challenge/${challengeId}`).then((r) => r.data.data),
  getDayDetail: (challengeId, dayNumber) =>
    api.get(`/calendar/challenge/${challengeId}/day/${dayNumber}`).then((r) => r.data.data),
  updateDayDetail: (challengeId, dayNumber, data) =>
    api.put(`/calendar/challenge/${challengeId}/day/${dayNumber}`, data).then((r) => r.data.data),
};

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard').then((r) => r.data.data),
  getReport: (params) => api.get('/analytics/report', { params }).then((r) => r.data.data),
  getAchievements: () => api.get('/analytics/achievements').then((r) => r.data.data),
};

export const userService = {
  getProfile: () => api.get('/users/profile').then((r) => r.data.data),
  updateProfile: (data) => api.put('/users/profile', data).then((r) => r.data.data),
  changePassword: (data) => api.put('/users/change-password', data).then((r) => r.data),
  updateSettings: (data) => api.put('/users/settings', data).then((r) => r.data.data),
};

export const journalService = {
  getAll: () => api.get('/journals').then((r) => r.data.data),
  create: (data) => api.post('/journals', data).then((r) => r.data.data),
  remove: (id) => api.delete(`/journals/${id}`).then((r) => r.data),
};

export const notificationService = {
  getAll: () => api.get('/notifications').then((r) => r.data.data),
  getUnreadCount: () => api.get('/notifications/unread-count').then((r) => r.data.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export const activityService = {
  getAll: (params) => api.get('/activities', { params }).then((r) => r.data.data),
};
