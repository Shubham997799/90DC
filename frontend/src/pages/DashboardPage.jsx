import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Target, Calendar, CheckCircle2, Flame, ListChecks, Clock,
  Plus, ArrowRight, Trophy, Sparkles, Footprints, Droplets, Dumbbell, Utensils
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import AppLayout from '../layouts/AppLayout';
import StatCard from '../components/StatCard';
import TaskCard from '../components/TaskCard';
import ChallengeCard from '../components/ChallengeCard';
import IconMapper from '../components/IconMapper';
import { analyticsService, socialService, taskService, wellnessService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export default function DashboardPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [groups, setGroups] = useState([]);
  const [groupChallenges, setGroupChallenges] = useState([]);
  const [wellness, setWellness] = useState({ activity: null, hydration: null });
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [res, gr, gc, act, hyd] = await Promise.all([
        analyticsService.getDashboard(),
        socialService.getGroups().catch(() => []),
        socialService.getMyGroupChallenges().catch(() => []),
        wellnessService.getActivities().catch(() => null),
        wellnessService.getHydration().catch(() => null),
      ]);
      setData(res);
      setGroups(gr);
      setGroupChallenges(gc || []);
      setWellness({ activity: act, hydration: hyd });
    } catch {
      addToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleTask = async (task) => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      if (task.status === 'COMPLETED') {
        await taskService.pending(task.id, today);
        addToast('Task marked as pending', 'info');
      } else {
        await taskService.complete(task.id, today);
        addToast('Task completed! Keep going!');
      }
      loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update task', 'error');
    }
  };

  if (loading) {
    return (
      <AppLayout title="Dashboard">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      </AppLayout>
    );
  }

  const dailyChartData = {
    labels: (data?.dailyChart || []).map((p) => p.label),
    datasets: [
      {
        label: 'Completed Tasks',
        data: (data?.dailyChart || []).map((p) => p.completed),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.16)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const weeklyChartData = {
    labels: (data?.weeklyChart || []).map((p) => p.label),
    datasets: [
      {
        label: 'Completed',
        data: (data?.weeklyChart || []).map((p) => p.completed),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
      {
        label: 'Pending / Missed',
        data: (data?.weeklyChart || []).map((p) => p.pending),
        backgroundColor: 'rgba(148, 163, 184, 0.35)',
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: true, position: 'bottom' } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
  };

  return (
    <AppLayout title="Dashboard">
      {/* Motivational Hero Banner */}
      <div className="gradient-banner mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-2" style={{ background: 'rgba(255,255,255,0.18)', fontSize: '0.8rem' }}>
              <Sparkles size={14} /> 90-Day Journey
            </div>
            <h3 className="fw-bold mb-1">Welcome back, {user?.fullName?.split(' ')[0]}!</h3>
            <p className="mb-0 opacity-90">{data?.motivationalMessage}</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/app/tasks" className="btn btn-light text-primary fw-semibold">
              <Plus size={16} /> Add Task
            </Link>
            <Link to="/app/challenges/new" className="btn btn-outline-light fw-semibold">
              New Challenge
            </Link>
          </div>
        </div>
      </div>

      {/* Wellness, Activity & Nutrition Quick Strip */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <Link to="/app/tracker" className="text-decoration-none text-reset">
            <div className="saas-card p-3 h-100 d-flex align-items-center justify-content-between">
              <div>
                <div className="small text-muted d-flex align-items-center gap-1"><Footprints size={14} className="text-primary" /> Daily Steps (Manual)</div>
                <div className="fw-bold fs-5">
                  {(wellness.activity?.today?.steps ?? 0).toLocaleString()} <span className="small fw-normal text-muted">/ {(wellness.activity?.stepGoal ?? 8000).toLocaleString()}</span>
                </div>
              </div>
              <ArrowRight size={16} className="text-muted" />
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/app/nutrition" className="text-decoration-none text-reset">
            <div className="saas-card p-3 h-100 d-flex align-items-center justify-content-between">
              <div>
                <div className="small text-muted d-flex align-items-center gap-1"><Droplets size={14} className="text-info" /> Hydration & Meals</div>
                <div className="fw-bold fs-5">
                  {wellness.hydration?.todayWaterMl ?? 0} ml <span className="small fw-normal text-muted">/ {wellness.hydration?.targetMl ?? 2500} ml</span>
                </div>
              </div>
              <Utensils size={16} className="text-success" />
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/app/fitness" className="text-decoration-none text-reset">
            <div className="saas-card p-3 h-100 d-flex align-items-center justify-content-between">
              <div>
                <div className="small text-muted d-flex align-items-center gap-1"><Dumbbell size={14} className="text-warning" /> Fitness & Yoga Library</div>
                <div className="fw-bold fs-6">Browse Beginner–Advanced Plans</div>
              </div>
              <ArrowRight size={16} className="text-muted" />
            </div>
          </Link>
        </div>
      </div>

      {/* Top 6 Statistics Cards (2-column grid on mobile) */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            title="Active Challenges"
            value={data?.activeChallenges ?? 0}
            icon={Target}
            color="#6366f1"
            bgSoft="rgba(99,102,241,0.12)"
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            title="Current Day"
            value={`Day ${data?.currentDay ?? 0}/${data?.totalDurationDays ?? 90}`}
            icon={Calendar}
            color="#3b82f6"
            bgSoft="rgba(59,130,246,0.12)"
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            title="Completion Rate"
            value={`${data?.overallCompletionPercentage ?? 0}%`}
            icon={CheckCircle2}
            color="#10b981"
            bgSoft="rgba(16,185,129,0.12)"
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            title="Current Streak"
            value={`${data?.currentStreak ?? 0} days`}
            subtitle={`Best: ${data?.longestStreak ?? 0} days`}
            icon={Flame}
            color="#f59e0b"
            bgSoft="rgba(245,158,11,0.12)"
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            title="Tasks Completed"
            value={data?.totalCompletedTasks ?? 0}
            icon={ListChecks}
            color="#8b5cf6"
            bgSoft="rgba(139,92,246,0.12)"
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            title="Pending Today"
            value={data?.pendingTasksToday ?? 0}
            icon={Clock}
            color="#ef4444"
            bgSoft="rgba(239,68,68,0.12)"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="row g-4 mb-4">
        {/* Today's Tasks */}
        <div className="col-12 col-lg-7">
          <div className="saas-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h5 className="fw-bold mb-0">Today's Tasks</h5>
                <div className="small" style={{ color: 'var(--text-muted)' }}>Tap checkbox for instant completion</div>
              </div>
              <Link to="/app/tasks" className="btn btn-sm btn-outline-primary">
                Manage <ArrowRight size={14} />
              </Link>
            </div>

            {(!data?.todaysTasks || data.todaysTasks.length === 0) ? (
              <div className="text-center py-4">
                <p className="small mb-3" style={{ color: 'var(--text-muted)' }}>No tasks scheduled for today yet.</p>
                <Link to="/app/tasks" className="btn btn-sm btn-primary">Add Your First Task</Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {data.todaysTasks.map((t) => (
                  <TaskCard key={t.id} task={t} onToggle={handleToggleTask} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Milestones & Achievements */}
        <div className="col-12 col-lg-5 d-flex flex-column gap-4">
          <div className="saas-card">
            <h5 className="fw-bold mb-3">Upcoming Milestones</h5>
            {(!data?.upcomingMilestones || data.upcomingMilestones.length === 0) ? (
              <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>Create an active challenge to track milestones.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {data.upcomingMilestones.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-3 d-flex align-items-center justify-content-between" style={{ background: 'var(--bg-surface-alt)' }}>
                    <div>
                      <div className="fw-semibold small">{m.title}</div>
                      <div className="small text-truncate" style={{ color: 'var(--text-muted)', maxWidth: 220 }}>{m.challengeName}</div>
                    </div>
                    <span className="badge rounded-pill" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                      {m.daysRemaining}d left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="saas-card">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Achievement Badges</h5>
              <Link to="/app/profile" className="small text-decoration-none" style={{ color: 'var(--primary)' }}>View all</Link>
            </div>
            <div className="row g-2">
              {(data?.achievements || []).slice(0, 6).map((a) => (
                <div key={a.id} className="col-4">
                  <div
                    className="p-2 rounded-3 text-center h-100 d-flex flex-column align-items-center justify-content-center"
                    style={{
                      background: a.unlocked ? `${a.badgeColor}18` : 'var(--bg-surface-alt)',
                      opacity: a.unlocked ? 1 : 0.45,
                      border: a.unlocked ? `1px solid ${a.badgeColor}40` : '1px solid transparent',
                    }}
                    title={a.description}
                  >
                    <IconMapper name={a.icon} size={22} color={a.unlocked ? a.badgeColor : 'var(--text-muted)'} />
                    <div className="fw-semibold mt-1" style={{ fontSize: '0.7rem' }}>{a.title}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="saas-card">
            <h5 className="fw-bold mb-3">Daily Completion (Last 7 Days)</h5>
            <div className="chart-container">
              <Line data={dailyChartData} options={chartOptions} />
            </div>
          </div>
        </div>
        <div className="col-12 col-lg-6">
          <div className="saas-card">
            <h5 className="fw-bold mb-3">Weekly Performance</h5>
            <div className="chart-container">
              <Bar data={weeklyChartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Active Challenges & Recent Activity */}
      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h5 className="fw-bold mb-0">Active Challenges</h5>
            <Link to="/app/challenges" className="small text-decoration-none fw-semibold" style={{ color: 'var(--primary)' }}>
              All Challenges
            </Link>
          </div>
          <div className="row g-3 mb-4">
            {(data?.challenges || []).map((ch) => (
              <div key={ch.id} className="col-12 col-md-6">
                <ChallengeCard challenge={ch} />
              </div>
            ))}
          </div>

          <div className="saas-card">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Friends & Squads</h5>
              <Link to="/app/social" className="small text-decoration-none fw-semibold" style={{ color: 'var(--primary)' }}>
                Open Squads
              </Link>
            </div>
            {groups.length === 0 ? (
              <div className="small" style={{ color: 'var(--text-muted)' }}>
                Join or create a private challenge squad to track streaks alongside friends.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {groups.slice(0, 3).map((g) => {
                  const squadChallenges = groupChallenges.filter((gc) => gc.groupId === g.id);
                  return (
                    <Link key={g.id} to={`/app/social?groupId=${g.id}`} className="p-2 rounded-3 text-decoration-none d-flex justify-content-between align-items-center" style={{ background: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                      <div className="min-w-0">
                        <div className="fw-semibold small text-truncate">{g.name}</div>
                        {squadChallenges.length > 0 && (
                          <div className="text-truncate" style={{ fontSize: '0.73rem', color: 'var(--primary)' }}>
                            {squadChallenges[0].name}
                            {squadChallenges.length > 1 ? ` +${squadChallenges.length - 1} more` : ''}
                          </div>
                        )}
                      </div>
                      <span className="badge rounded-pill bg-primary">{g.memberCount}/{g.maxParticipants}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="saas-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold mb-0">Recent Activity</h5>
              <Link to="/app/activity" className="small text-decoration-none" style={{ color: 'var(--primary)' }}>History</Link>
            </div>
            <div className="d-flex flex-column gap-3">
              {(data?.recentActivity || []).slice(0, 6).map((act) => (
                <div key={act.id} className="d-flex align-items-start gap-2">
                  <div className="p-2 rounded-3" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                    <Trophy size={14} />
                  </div>
                  <div className="min-w-0">
                    <div className="small fw-semibold text-truncate">{act.title}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                      {new Date(act.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
