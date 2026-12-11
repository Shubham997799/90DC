import api from './api';

export const authService = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data.data),
  adminLogin: (data) => api.post('/auth/admin/login', data).then((r) => r.data.data),
  logout: () =>
    api.post('/auth/logout', { refreshToken: localStorage.getItem('nd_refresh_token') }).catch(() => {}),
  googleLogin: (idToken) => api.post('/auth/google', { idToken }).then((r) => r.data.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data.data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data).then((r) => r.data),
  resetPassword: (data) => api.post('/auth/reset-password', data).then((r) => r.data),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }).then((r) => r.data.data),
  getVerificationStatus: (email) => api.get('/auth/verification-status', { params: { email } }).then((r) => r.data.data),
  resendVerification: (email) => api.post('/auth/resend-verification', { email }).then((r) => r.data),
};

export const eventService = {
  track: (eventName, metadata = null) =>
    api.post('/events', { eventName, source: 'WEB', metadata }).catch(() => {}),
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
  completeOnboarding: () => api.post('/users/onboarding-complete').then((r) => r.data),
  exportData: () => api.get('/users/export').then((r) => r.data.data),
  deleteAccount: () => api.delete('/users/account').then((r) => r.data),
};

export const templateService = {
  getAll: () => api.get('/templates').then((r) => r.data.data),
  launch: (id, startDate) => api.post(`/templates/${id}/launch`, { startDate }).then((r) => r.data.data),
};

export const socialService = {
  searchUsers: (q) => api.get('/social/users/search', { params: { q } }).then((r) => r.data.data),
  getFriends: () => api.get('/social/friends').then((r) => r.data.data),
  sendFriendRequest: (username) => api.post('/social/friends/request', { username }).then((r) => r.data.data),
  updateFriendship: (id, action) => api.patch(`/social/friends/${id}/${action}`).then((r) => r.data),
  getGroups: () => api.get('/social/groups').then((r) => r.data.data),
  getMyGroupChallenges: () => api.get('/social/group-challenges').then((r) => r.data.data),
  createGroup: (data) => api.post('/social/groups', data).then((r) => r.data.data),
  joinGroup: (inviteCode) => api.post('/social/groups/join', { inviteCode }).then((r) => r.data.data),
  getGroupDetails: (id) => api.get(`/social/groups/${id}`).then((r) => r.data.data),
  createGroupChallenge: (groupId, data) => api.post(`/social/groups/${groupId}/challenges`, data).then((r) => r.data.data),
  checkInGroupChallenge: (gcId, data) => api.post(`/social/group-challenges/${gcId}/checkin`, data).then((r) => r.data.data),
  postGroupMessage: (groupId, content) => api.post(`/social/groups/${groupId}/messages`, { content }).then((r) => r.data),
  report: (data) => api.post('/social/report', data).then((r) => r.data),
  inviteByEmail: (groupId, email) => api.post(`/social/groups/${groupId}/invite-email`, { email }).then((r) => r.data.data),
  getGroupInvitations: (groupId) => api.get(`/social/groups/${groupId}/invitations`).then((r) => r.data.data),
  resendInvitation: (id) => api.post(`/social/invitations/${id}/resend`).then((r) => r.data),
  previewInvitation: (token) => api.get('/social/invitations/preview', { params: { token } }).then((r) => r.data.data),
  acceptInvitation: (token) => api.post('/social/invitations/accept', { token }).then((r) => r.data.data),
};

export const adminService = {
  getOverview: (days = 30) => api.get('/admin/overview', { params: { days } }).then((r) => r.data.data),
  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data.data),
  toggleSuspend: (id, suspend) => api.patch(`/admin/users/${id}/suspend`, { suspend }).then((r) => r.data),
  updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data),
  getChallenges: () => api.get('/admin/challenges').then((r) => r.data.data),
  getReports: () => api.get('/admin/reports').then((r) => r.data.data),
  resolveReport: (id, note) => api.patch(`/admin/reports/${id}/resolve`, { note }).then((r) => r.data),
  getAuditLogs: () => api.get('/admin/audit-logs').then((r) => r.data.data),
  getConfigs: () => api.get('/admin/configs').then((r) => r.data.data),
  updateConfig: (key, value) => api.put('/admin/configs', { key, value }).then((r) => r.data.data),
  getBadges: () => api.get('/admin/badges').then((r) => r.data.data),
  createBadge: (data) => api.post('/admin/badges', data).then((r) => r.data.data),
  toggleBadgePublish: (id, publish) => api.patch(`/admin/badges/${id}/publish`, { publish }).then((r) => r.data),
  getTemplates: () => api.get('/admin/templates').then((r) => r.data.data),
  createTemplate: (data) => api.post('/admin/templates', data).then((r) => r.data.data),
  toggleTemplatePublish: (id, publish) => api.patch(`/admin/templates/${id}/publish`, { publish }).then((r) => r.data),
  broadcastAnnouncement: (data) => api.post('/admin/announcements', data).then((r) => r.data.data),
  getEmailDiagnostics: () => api.get('/admin/email-diagnostics').then((r) => r.data.data),
  exportUsersCsv: () => api.get('/admin/export/users.csv', { responseType: 'blob' }).then((r) => r.data),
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

export const wellnessService = {
  getActivities: () => api.get('/wellness/activities').then((r) => r.data.data),
  logActivity: (data) => api.post('/wellness/activities', data).then((r) => r.data.data),
  getHydration: () => api.get('/wellness/hydration').then((r) => r.data.data),
  addHydration: (addMl) => api.post('/wellness/hydration', { addMl }).then((r) => r.data.data),
  getNutrition: (dietaryType) =>
    api.get('/wellness/nutrition', { params: dietaryType ? { dietaryType } : undefined }).then((r) => r.data.data),
  logMeal: (data) => api.post('/wellness/meals', data).then((r) => r.data.data),
  getPreferences: () => api.get('/wellness/preferences').then((r) => r.data.data),
  savePreferences: (data) => api.put('/wellness/preferences', data).then((r) => r.data.data),
};
