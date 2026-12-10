import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute, { AdminRoute, GuestOnlyRoute } from './routes/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage'));
const InviteAcceptPage = lazy(() => import('./pages/InviteAcceptPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'));
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'));
const ChallengeFormPage = lazy(() => import('./pages/ChallengeFormPage'));
const ChallengeDetailsPage = lazy(() => import('./pages/ChallengeDetailsPage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const SocialPage = lazy(() => import('./pages/SocialPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const ActivityPage = lazy(() => import('./pages/ActivityPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const FitnessWellnessPage = lazy(() => import('./pages/FitnessWellnessPage'));
const NutritionPage = lazy(() => import('./pages/NutritionPage'));
const ActivityTrackerPage = lazy(() => import('./pages/ActivityTrackerPage'));
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage'));

function PageLoader() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ background: 'var(--bg-app)' }}>
      <div className="spinner-border text-primary" role="status" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public & Auth Experience */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<GuestOnlyRoute><LoginPage /></GuestOnlyRoute>} />
                <Route path="/register" element={<GuestOnlyRoute><RegisterPage /></GuestOnlyRoute>} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/invite" element={<InviteAcceptPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Customer Application (/app/*) */}
                <Route path="/app/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/app/challenges" element={<ProtectedRoute><ChallengesPage /></ProtectedRoute>} />
                <Route path="/app/templates" element={<ProtectedRoute><TemplatesPage /></ProtectedRoute>} />
                <Route path="/app/challenges/new" element={<ProtectedRoute><ChallengeFormPage /></ProtectedRoute>} />
                <Route path="/app/challenges/:id/edit" element={<ProtectedRoute><ChallengeFormPage /></ProtectedRoute>} />
                <Route path="/app/challenges/:id" element={<ProtectedRoute><ChallengeDetailsPage /></ProtectedRoute>} />
                <Route path="/app/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
                <Route path="/app/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
                <Route path="/app/social" element={<ProtectedRoute><SocialPage /></ProtectedRoute>} />
                <Route path="/app/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
                <Route path="/app/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/app/journal" element={<ProtectedRoute><JournalPage /></ProtectedRoute>} />
                <Route path="/app/activity" element={<ProtectedRoute><ActivityPage /></ProtectedRoute>} />
                <Route path="/app/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
                <Route path="/app/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                <Route path="/app/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
                <Route path="/app/fitness" element={<ProtectedRoute><FitnessWellnessPage /></ProtectedRoute>} />
                <Route path="/app/nutrition" element={<ProtectedRoute><NutritionPage /></ProtectedRoute>} />
                <Route path="/app/tracker" element={<ProtectedRoute><ActivityTrackerPage /></ProtectedRoute>} />
                <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />

                {/* Legacy Customer Route Redirects */}
                <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
                <Route path="/challenges" element={<Navigate to="/app/challenges" replace />} />
                <Route path="/templates" element={<Navigate to="/app/templates" replace />} />
                <Route path="/tasks" element={<Navigate to="/app/tasks" replace />} />
                <Route path="/calendar" element={<Navigate to="/app/calendar" replace />} />
                <Route path="/social" element={<Navigate to="/app/social" replace />} />
                <Route path="/analytics" element={<Navigate to="/app/analytics" replace />} />
                <Route path="/profile" element={<Navigate to="/app/profile" replace />} />
                <Route path="/journal" element={<Navigate to="/app/journal" replace />} />
                <Route path="/activity" element={<Navigate to="/app/activity" replace />} />
                <Route path="/notifications" element={<Navigate to="/app/notifications" replace />} />
                <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

                {/* Unified Admin & Customer Login Redirect */}
                <Route path="/admin/login" element={<Navigate to="/login" replace />} />
                <Route path="/admin/dashboard" element={<AdminRoute><AdminPortalPage initialSection="overview" /></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><AdminPortalPage initialSection="users" /></AdminRoute>} />
                <Route path="/admin/analytics" element={<AdminRoute><AdminPortalPage initialSection="engagement" /></AdminRoute>} />
                <Route path="/admin/challenges" element={<AdminRoute><AdminPortalPage initialSection="challenges" /></AdminRoute>} />
                <Route path="/admin/engagement" element={<AdminRoute><AdminPortalPage initialSection="engagement" /></AdminRoute>} />
                <Route path="/admin/achievements" element={<AdminRoute><AdminPortalPage initialSection="badges" /></AdminRoute>} />
                <Route path="/admin/badges" element={<AdminRoute><AdminPortalPage initialSection="badges" /></AdminRoute>} />
                <Route path="/admin/system-health" element={<AdminRoute><AdminPortalPage initialSection="health" /></AdminRoute>} />
                <Route path="/admin/audit-logs" element={<AdminRoute><AdminPortalPage initialSection="audit" /></AdminRoute>} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
