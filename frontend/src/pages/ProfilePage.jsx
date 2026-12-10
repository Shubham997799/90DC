import React, { useEffect, useState } from 'react';
import { Flame, Trophy, CheckCircle2, Target, Save, Lock } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import StatCard from '../components/StatCard';
import IconMapper from '../components/IconMapper';
import { userService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ fullName: '', bio: '' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const { updateUser } = useAuth();
  const { addToast } = useToast();

  useEffect(() => {
    userService.getProfile().then((data) => {
      setProfile(data);
      setForm({ fullName: data.fullName || '', bio: data.bio || '' });
    });
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const updated = await userService.updateProfile(form);
      setProfile(updated);
      updateUser({ fullName: updated.fullName, bio: updated.bio });
      addToast('Profile updated!');
    } catch {
      addToast('Failed to update profile', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await userService.changePassword(pwd);
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
      addToast('Password changed successfully!');
    } catch (err) {
      addToast(err.response?.data?.message || 'Password change failed', 'error');
    }
  };

  if (!profile) {
    return <AppLayout title="Profile"><div className="text-center py-5"><div className="spinner-border text-primary" /></div></AppLayout>;
  }

  const initials = (profile.fullName || 'U').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <AppLayout title="Profile & Achievements">
      {/* Header Card */}
      <div className="saas-card mb-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
            style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #ec4899)', fontSize: '1.5rem' }}
          >
            {initials}
          </div>
          <div className="flex-grow-1">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <h4 className="fw-bold mb-0">{profile.fullName}</h4>
              {profile.username && <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary">@{profile.username}</span>}
              <span className="badge rounded-pill bg-warning text-dark">Level {profile.levelNum || 1} • {profile.xpPoints || 0} XP</span>
            </div>
            <div className="small" style={{ color: 'var(--text-muted)' }}>
              {profile.email} • Member since {new Date(profile.createdAt).toLocaleDateString()}
            </div>
            {profile.bio && <p className="small mb-0 mt-2">{profile.bio}</p>}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-outline-primary btn-sm align-self-start"
          >
            Print / Share Certificate
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <StatCard title="Active Challenges" value={profile.activeChallenges} icon={Target} color="#6366f1" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Completed Challenges" value={profile.completedChallenges} icon={Trophy} color="#10b981" bgSoft="var(--success-soft)" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Tasks Completed" value={profile.totalCompletedTasks} icon={CheckCircle2} color="#3b82f6" />
        </div>
        <div className="col-6 col-md-3">
          <StatCard title="Current / Best Streak" value={`${profile.currentStreak} / ${profile.longestStreak}`} icon={Flame} color="#f59e0b" bgSoft="var(--warning-soft)" />
        </div>
      </div>

      {/* Achievements */}
      <div className="saas-card mb-4">
        <h5 className="fw-bold mb-3">Achievement Badges</h5>
        <div className="row g-3">
          {(profile.achievements || []).map((a) => (
            <div key={a.id} className="col-6 col-md-4 col-lg-3">
              <div
                className="p-3 rounded-4 h-100 text-center d-flex flex-column align-items-center justify-content-center"
                style={{
                  background: a.unlocked ? `${a.badgeColor}15` : 'var(--bg-surface-alt)',
                  border: a.unlocked ? `1px solid ${a.badgeColor}50` : '1px solid var(--border-color)',
                  opacity: a.unlocked ? 1 : 0.55,
                }}
              >
                <IconMapper name={a.icon} size={30} color={a.unlocked ? a.badgeColor : 'var(--text-muted)'} />
                <div className="fw-bold small mt-2">{a.title}</div>
                <div className="mt-1" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{a.description}</div>
                <span className={`badge rounded-pill mt-2 ${a.unlocked ? 'bg-success' : 'bg-secondary'}`}>
                  {a.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Profile & Change Password */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="saas-card h-100">
            <h5 className="fw-bold mb-3">Edit Profile</h5>
            <form onSubmit={handleProfileSave} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Full Name</label>
                <input type="text" className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
              </div>
              <div>
                <label className="form-label small fw-semibold">Bio / Personal Motto</label>
                <textarea className="form-control" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary align-self-start">
                <Save size={16} /> Save Profile
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="saas-card h-100">
            <h5 className="fw-bold mb-3">Change Password</h5>
            <form onSubmit={handlePasswordChange} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Current Password</label>
                <input type="password" className="form-control" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} required />
              </div>
              <div>
                <label className="form-label small fw-semibold">New Password</label>
                <input type="password" className="form-control" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} required minLength={6} />
              </div>
              <div>
                <label className="form-label small fw-semibold">Confirm New Password</label>
                <input type="password" className="form-control" value={pwd.confirmPassword} onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-outline-primary align-self-start">
                <Lock size={16} /> Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
