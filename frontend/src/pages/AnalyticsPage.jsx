import React, { useEffect, useState, useCallback } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import AppLayout from '../layouts/AppLayout';
import StatCard from '../components/StatCard';
import { analyticsService, challengeService } from '../services/domainServices';
import { CheckCircle2, Flame, Trophy, TrendingUp } from 'lucide-react';
import { useToast } from '../context/ToastContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

export default function AnalyticsPage() {
  const [range, setRange] = useState('30');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [challenges, setChallenges] = useState([]);
  const [report, setReport] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    challengeService.getAll('ALL').then(setChallenges).catch(() => {});
  }, []);

  const loadReport = useCallback(async () => {
    const today = new Date();
    let startDate;
    let endDate = today.toISOString().slice(0, 10);

    if (range === 'custom') {
      if (!customStart || !customEnd) return;
      startDate = customStart;
      endDate = customEnd;
    } else {
      const s = new Date();
      s.setDate(today.getDate() - (Number(range) - 1));
      startDate = s.toISOString().slice(0, 10);
    }

    try {
      const data = await analyticsService.getReport({
        startDate,
        endDate,
        challengeId: challengeId || undefined,
      });
      setReport(data);
    } catch {
      addToast('Failed to load analytics', 'error');
    }
  }, [range, customStart, customEnd, challengeId, addToast]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const commonOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

  const dailyData = {
    labels: (report?.dailyTrend || []).map((p) => p.label),
    datasets: [
      {
        label: 'Completed Tasks',
        data: (report?.dailyTrend || []).map((p) => p.completed),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.16)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const weeklyData = {
    labels: (report?.weeklyPerformance || []).map((p) => p.label),
    datasets: [
      { label: 'Completed', data: (report?.weeklyPerformance || []).map((p) => p.completed), backgroundColor: '#10b981', borderRadius: 6 },
      { label: 'Pending/Missed', data: (report?.weeklyPerformance || []).map((p) => p.pending), backgroundColor: 'rgba(239,68,68,0.45)', borderRadius: 6 },
    ],
  };

  const completedVsPendingData = {
    labels: ['Completed', 'Pending / Missed'],
    datasets: [
      {
        data: [report?.totalCompleted || 0, report?.totalPendingOrMissed || 0],
        backgroundColor: ['#10b981', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  const overallProgressData = {
    labels: ['Success Rate %', 'Remaining %'],
    datasets: [
      {
        data: [report?.overallSuccessRate || 0, Math.max(0, 100 - (report?.overallSuccessRate || 0))],
        backgroundColor: ['#6366f1', 'rgba(148,163,184,0.25)'],
        borderWidth: 0,
      },
    ],
  };

  const streakData = {
    labels: (report?.streakHistory || []).map((p) => p.label),
    datasets: [
      {
        label: 'Active Days / Week',
        data: (report?.streakHistory || []).map((p) => p.completed),
        backgroundColor: '#f59e0b',
        borderRadius: 6,
      },
    ],
  };

  const catData = {
    labels: (report?.categoryPerformance || []).map((c) => c.category),
    datasets: [
      {
        data: (report?.categoryPerformance || []).map((c) => c.completedCount),
        backgroundColor: (report?.categoryPerformance || []).map((c) => c.color || '#6366f1'),
        borderWidth: 0,
      },
    ],
  };

  return (
    <AppLayout title="Analytics & Reports">
      {/* Filters */}
      <div className="saas-card mb-4">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
          <div className="d-flex flex-wrap gap-2">
            {[
              { key: '7', label: 'Last 7 Days' },
              { key: '30', label: 'Last 30 Days' },
              { key: '90', label: 'Last 90 Days' },
              { key: 'custom', label: 'Custom Range' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRange(item.key)}
                className={`btn btn-sm ${range === item.key ? 'btn-primary' : 'btn-outline-secondary'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {range === 'custom' && (
              <>
                <input type="date" className="form-control form-control-sm" style={{ width: 'auto' }} value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
                <input type="date" className="form-control form-control-sm" style={{ width: 'auto' }} value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
              </>
            )}
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto', maxWidth: 240 }}
              value={challengeId}
              onChange={(e) => setChallengeId(e.target.value)}
            >
              <option value="">All Challenges</option>
              {challenges.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard title="Success Rate" value={`${report?.overallSuccessRate ?? 0}%`} icon={TrendingUp} color="#6366f1" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard title="Tasks Completed" value={report?.totalCompleted ?? 0} icon={CheckCircle2} color="#10b981" bgSoft="var(--success-soft)" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard title="Current Streak" value={`${report?.currentStreak ?? 0} days`} icon={Flame} color="#f59e0b" bgSoft="var(--warning-soft)" />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard title="Longest Streak" value={`${report?.longestStreak ?? 0} days`} icon={Trophy} color="#8b5cf6" />
        </div>
      </div>

      {/* Charts */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Daily Task Completion</h6>
            <div className="chart-container"><Line data={dailyData} options={commonOpts} /></div>
          </div>
        </div>
        <div className="col-12 col-lg-6">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Weekly Performance</h6>
            <div className="chart-container"><Bar data={weeklyData} options={commonOpts} /></div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-4">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Overall Success Rate</h6>
            <div className="chart-container"><Doughnut data={overallProgressData} options={commonOpts} /></div>
          </div>
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Completed vs Pending</h6>
            <div className="chart-container"><Doughnut data={completedVsPendingData} options={commonOpts} /></div>
          </div>
        </div>
        <div className="col-12 col-lg-4">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Category-wise Performance</h6>
            <div className="chart-container">
              {(report?.categoryPerformance || []).length === 0 ? (
                <div className="d-flex align-items-center justify-content-center h-100 small text-muted">No completed tasks in range</div>
              ) : (
                <Pie data={catData} options={commonOpts} />
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Streak History (Last 8 Weeks)</h6>
            <div className="chart-container"><Bar data={streakData} options={commonOpts} /></div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="saas-card">
            <h6 className="fw-bold mb-3">Daily Consistency Heatmap</h6>
            <div className="d-flex flex-wrap gap-1">
              {(report?.heatmapData || []).map((d, idx) => {
                const bg =
                  d.percentage >= 100 ? '#10b981' :
                  d.percentage >= 50 ? '#34d399' :
                  d.percentage > 0 ? '#f59e0b' : 'var(--bg-surface-alt)';
                return (
                  <div
                    key={idx}
                    title={`${d.label}: ${d.completed} completed (${d.percentage}%)`}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 5,
                      background: bg,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
