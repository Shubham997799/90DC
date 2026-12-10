import React, { useEffect, useState } from 'react';
import { Save, Sun, Moon } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { userService } from '../services/domainServices';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const [settings, setSettings] = useState({
    dailyReminderEnabled: true,
    dailyReminderTime: '08:00',
    incompleteTaskAlerts: true,
    milestoneAlerts: true,
    streakAlerts: true,
    achievementAlerts: true,
    minTasksForStreak: 1,
  });

  useEffect(() => {
    userService.getProfile().then((p) => {
      if (p.settings) setSettings(p.settings);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await userService.updateSettings(settings);
      addToast('Preferences saved!');
    } catch {
      addToast('Failed to save settings', 'error');
    }
  };

  const handleExport = async () => {
    const data = await userService.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '90dc-account-export.json';
    a.click();
    URL.revokeObjectURL(url);
    addToast('Account data exported!');
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Permanently delete your account and all challenge history? This cannot be undone.')) return;
    await userService.deleteAccount();
    localStorage.clear();
    window.location.href = '/';
  };

  return (
    <AppLayout title="Settings">
      <div className="row g-4" style={{ maxWidth: 820 }}>
        <div className="col-12">
          <div className="saas-card d-flex align-items-center justify-content-between">
            <div>
              <h6 className="fw-bold mb-1">Appearance Theme</h6>
              <div className="small text-muted">Switch between Light and Dark mode (saved to your profile)</div>
            </div>
            <button type="button" onClick={toggleTheme} className="btn btn-outline-primary">
              {theme === 'light' ? <><Moon size={16} /> Dark Mode</> : <><Sun size={16} /> Light Mode</>}
            </button>
          </div>
        </div>

        <div className="col-12">
          <div className="saas-card">
            <h5 className="fw-bold mb-3">Notifications & Streak Rules</h5>
            <form onSubmit={handleSave} className="d-flex flex-column gap-3">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="s1" checked={settings.dailyReminderEnabled} onChange={(e) => setSettings({ ...settings, dailyReminderEnabled: e.target.checked })} />
                <label className="form-check-label small fw-semibold" htmlFor="s1">Daily Task Reminders</label>
              </div>
              <div style={{ maxWidth: 220 }}>
                <label className="form-label small fw-semibold">Preferred Reminder Time</label>
                <input type="time" className="form-control" value={settings.dailyReminderTime} onChange={(e) => setSettings({ ...settings, dailyReminderTime: e.target.value })} />
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="s2" checked={settings.incompleteTaskAlerts} onChange={(e) => setSettings({ ...settings, incompleteTaskAlerts: e.target.checked })} />
                <label className="form-check-label small fw-semibold" htmlFor="s2">Incomplete Task Alerts</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="s3" checked={settings.milestoneAlerts} onChange={(e) => setSettings({ ...settings, milestoneAlerts: e.target.checked })} />
                <label className="form-check-label small fw-semibold" htmlFor="s3">Challenge Milestone Alerts</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="s4" checked={settings.streakAlerts} onChange={(e) => setSettings({ ...settings, streakAlerts: e.target.checked })} />
                <label className="form-check-label small fw-semibold" htmlFor="s4">Streak Notifications</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="s5" checked={settings.achievementAlerts} onChange={(e) => setSettings({ ...settings, achievementAlerts: e.target.checked })} />
                <label className="form-check-label small fw-semibold" htmlFor="s5">Achievement Unlocked Alerts</label>
              </div>
              <div style={{ maxWidth: 260 }}>
                <label className="form-label small fw-semibold">Minimum Completed Tasks for Streak</label>
                <input type="number" min={1} max={10} className="form-control" value={settings.minTasksForStreak} onChange={(e) => setSettings({ ...settings, minTasksForStreak: Number(e.target.value) })} />
              </div>
              <button type="submit" className="btn btn-primary align-self-start">
                <Save size={16} /> Save Settings
              </button>
            </form>
          </div>
        </div>

        <div className="col-12">
          <div className="saas-card d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h6 className="fw-bold mb-1">Privacy & Data Control</h6>
              <div className="small text-muted">Export your personal data as JSON or permanently delete your account.</div>
            </div>
            <div className="d-flex gap-2">
              <button type="button" onClick={handleExport} className="btn btn-outline-primary btn-sm">Export JSON</button>
              <button type="button" onClick={handleDeleteAccount} className="btn btn-outline-danger btn-sm">Delete Account</button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
