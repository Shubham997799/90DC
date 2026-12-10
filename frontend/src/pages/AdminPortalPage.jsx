import React, { useEffect, useState, useCallback } from 'react';
import {
  Users, Target, Activity, Download, Ban, CheckCircle2, FileText,
  Award, Server, Send, Plus
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import AdminLayout from '../layouts/AdminLayout';
import StatCard from '../components/StatCard';
import { adminService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function AdminPortalPage({ initialSection = 'overview' }) {
  const [section, setSection] = useState(initialSection);
  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);
  const [days, setDays] = useState(30);
  const [overview, setOverview] = useState(null);
  const [usersData, setUsersData] = useState({ users: [], totalElements: 0 });
  const [q, setQ] = useState('');
  const [challenges, setChallenges] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [newTpl, setNewTpl] = useState({ title: '', description: '', durationDays: 30, difficulty: 'BEGINNER', scheduleHint: 'Daily 20 mins', equipmentNeeded: 'None', xpReward: 300 });
  const [badges, setBadges] = useState([]);
  const [newBadge, setNewBadge] = useState({ code: '', title: '', description: '', requirementType: 'TASKS_COMPLETED', requirementValue: 10, badgeColor: '#2563eb' });
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [reports, setReports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [configs, setConfigs] = useState([]);
  const [emailDiag, setEmailDiag] = useState(null);
  const { addToast } = useToast();

  const loadData = useCallback(async () => {
    try {
      const [ov, us, rep, bdg] = await Promise.all([
        adminService.getOverview(days),
        adminService.getUsers({ q, page: 0, size: 30 }),
        adminService.getReports(),
        adminService.getBadges(),
      ]);
      setOverview(ov);
      setUsersData(us);
      setReports(rep);
      setBadges(bdg);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load admin metrics', 'error');
    }
  }, [days, q, addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (section === 'challenges') {
      adminService.getChallenges().then(setChallenges).catch(() => {});
      adminService.getTemplates().then(setTemplates).catch(() => {});
    }
    if (section === 'audit' || section === 'security') adminService.getAuditLogs().then(setAuditLogs).catch(() => {});
    if (section === 'settings') adminService.getConfigs().then(setConfigs).catch(() => {});
    if (section === 'health') adminService.getEmailDiagnostics().then(setEmailDiag).catch(() => {});
  }, [section]);

  const handleSuspend = async (u) => {
    await adminService.toggleSuspend(u.id, !u.isSuspended);
    addToast(u.isSuspended ? 'User reactivated' : 'User suspended');
    loadData();
  };

  const handleCsvExport = async () => {
    const blob = await adminService.exportUsersCsv();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '90dc-users.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateBadge = async (e) => {
    e.preventDefault();
    try {
      await adminService.createBadge(newBadge);
      addToast('Achievement badge released!');
      setNewBadge({ code: '', title: '', description: '', requirementType: 'TASKS_COMPLETED', requirementValue: 10, badgeColor: '#2563eb' });
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create badge', 'error');
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    const res = await adminService.broadcastAnnouncement(announcement);
    addToast(`Announcement delivered to ${res.recipients} users!`);
    setAnnouncement({ title: '', message: '' });
  };

  const catEntries = Object.entries(overview?.categoryDistribution || {});
  const categoryChartData = {
    labels: catEntries.map(([k]) => k),
    datasets: [{
      data: catEntries.map(([, v]) => v),
      backgroundColor: ['#2563eb', '#7c3aed', '#059669', '#06b6d4', '#f59e0b', '#ec4899', '#64748b'],
      borderWidth: 0,
    }],
  };

  const eventChartData = {
    labels: (overview?.productEvents || []).map((e) => e.eventName),
    datasets: [{
      label: `Events (Last ${days}d)`,
      data: (overview?.productEvents || []).map((e) => e.count),
      backgroundColor: '#2563eb',
      borderRadius: 6,
    }],
  };

  return (
    <AdminLayout activeSection={section} onSelectSection={setSection}>
      {/* Global Time Window & CSV Bar */}
      <div className="bg-white border rounded-4 p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2 shadow-sm">
        <div className="small text-muted">
          Showing live database metrics for the last <strong>{days} days</strong>
        </div>
        <div className="d-flex align-items-center gap-2">
          <select className="form-select form-select-sm" style={{ width: 'auto' }} value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={1}>Today</option>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
          <button type="button" onClick={handleCsvExport} className="btn btn-sm btn-outline-primary">
            <Download size={15} /> Export Users CSV
          </button>
        </div>
      </div>

      {/* OVERVIEW / ENGAGEMENT / CHALLENGES / TASKS / FRIENDS */}
      {(section === 'overview' || section === 'engagement' || section === 'tasks' || section === 'social') && overview && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <StatCard title="Total Registrations" value={overview.totalRegistrations} subtitle={`+${overview.newRegistrationsInRange} in ${days}d`} icon={Users} color="#2563eb" bgSoft="#eff6ff" />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard title="DAU / WAU / MAU" value={`${overview.dau} / ${overview.wau} / ${overview.mau}`} subtitle={`Retention: ${overview.retentionRatePct}%`} icon={Activity} color="#059669" bgSoft="#ecfdf5" />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard title="Challenges (Active / Total)" value={`${overview.activeChallenges} / ${overview.totalChallengeEnrollments}`} subtitle={`Completed: ${overview.completedChallenges} • Paused: ${overview.abandonedOrPausedChallenges}`} icon={Target} color="#7c3aed" bgSoft="#f5f3ff" />
            </div>
            <div className="col-6 col-xl-3">
              <StatCard title="Tasks & Social" value={`${overview.totalCompletions} done`} subtitle={`${overview.totalTasks} tasks • ${overview.totalGroups} squads • ${overview.acceptedFriendships} friends`} icon={Award} color="#d97706" bgSoft="#fffbeb" />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-7">
              <div className="bg-white border rounded-4 p-4 shadow-sm h-100">
                <h6 className="fw-bold mb-3">Product Feature Event Analytics</h6>
                {(overview.productEvents || []).length === 0 ? (
                  <p className="small text-muted mb-0">No product events recorded in this window yet.</p>
                ) : (
                  <div className="chart-container"><Bar data={eventChartData} options={{ responsive: true, maintainAspectRatio: false }} /></div>
                )}
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div className="bg-white border rounded-4 p-4 shadow-sm h-100">
                <h6 className="fw-bold mb-3">Challenge Category Distribution</h6>
                {catEntries.length === 0 ? (
                  <p className="small text-muted mb-0">No challenges enrolled yet.</p>
                ) : (
                  <div className="chart-container"><Doughnut data={categoryChartData} options={{ responsive: true, maintainAspectRatio: false }} /></div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* USERS */}
      {section === 'users' && (
        <div className="bg-white border rounded-4 p-4 shadow-sm">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h6 className="fw-bold mb-0">Customer & Account Directory ({usersData.totalElements})</h6>
            <input className="form-control form-control-sm" style={{ maxWidth: 280 }} placeholder="Search name, email, @username..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Account</th>
                  <th>Role</th>
                  <th>XP / Level</th>
                  <th>Last Active</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {usersData.users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="fw-semibold small">{u.fullName}</div>
                      <div className="small text-muted">{u.email} • @{u.username}</div>
                    </td>
                    <td><span className="badge bg-secondary">{u.role}</span></td>
                    <td className="small">{u.xpPoints} XP • Lvl {u.levelNum}</td>
                    <td className="small text-muted">{u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleDateString() : '—'}</td>
                    <td><span className={`badge ${u.isSuspended ? 'bg-danger' : 'bg-success'}`}>{u.isSuspended ? 'Suspended' : 'Active'}</span></td>
                    <td>
                      <button type="button" onClick={() => handleSuspend(u)} className="btn btn-sm btn-outline-warning">
                        <Ban size={13} /> {u.isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CHALLENGES & SYSTEM TEMPLATES */}
      {section === 'challenges' && (
        <div className="d-flex flex-column gap-4">
          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <div className="bg-white border rounded-4 p-4 shadow-sm">
                <h6 className="fw-bold mb-3">Publish System Challenge Template</h6>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await adminService.createTemplate(newTpl);
                      addToast('System template published!');
                      setNewTpl({ title: '', description: '', durationDays: 30, difficulty: 'BEGINNER', scheduleHint: 'Daily 20 mins', equipmentNeeded: 'None', xpReward: 300 });
                      adminService.getTemplates().then(setTemplates);
                    } catch (err) {
                      addToast(err.response?.data?.message || 'Could not create template', 'danger');
                    }
                  }}
                  className="d-flex flex-column gap-2"
                >
                  <input className="form-control form-control-sm" placeholder="Template Title" value={newTpl.title} onChange={(e) => setNewTpl({ ...newTpl, title: e.target.value })} required />
                  <textarea className="form-control form-control-sm" rows={2} placeholder="Description" value={newTpl.description} onChange={(e) => setNewTpl({ ...newTpl, description: e.target.value })} required />
                  <div className="row g-2">
                    <div className="col-6">
                      <select className="form-select form-select-sm" value={newTpl.difficulty} onChange={(e) => setNewTpl({ ...newTpl, difficulty: e.target.value })}>
                        <option value="BEGINNER">Beginner</option>
                        <option value="INTERMEDIATE">Intermediate</option>
                        <option value="ADVANCED">Advanced</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <input type="number" className="form-control form-control-sm" placeholder="Duration (days)" value={newTpl.durationDays} onChange={(e) => setNewTpl({ ...newTpl, durationDays: Number(e.target.value) })} />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm mt-1"><Plus size={14} /> Create System Template</button>
                </form>
              </div>
            </div>
            <div className="col-12 col-lg-7">
              <div className="bg-white border rounded-4 p-4 shadow-sm">
                <h6 className="fw-bold mb-3">System Challenge Templates ({templates.length})</h6>
                <div className="d-flex flex-column gap-2" style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {templates.map((t) => (
                    <div key={t.id} className="p-2 border rounded-3 d-flex justify-content-between align-items-center small">
                      <div>
                        <div className="fw-bold">{t.title}</div>
                        <div className="text-muted">{t.categoryName} • {t.difficulty} • {t.durationDays}d</div>
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm ${t.isPublished ? 'btn-outline-secondary' : 'btn-success'}`}
                        onClick={() => adminService.toggleTemplatePublish(t.id, !t.isPublished).then(() => adminService.getTemplates().then(setTemplates))}
                      >
                        {t.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-4 p-4 shadow-sm">
            <h6 className="fw-bold mb-3">Platform Challenges ({challenges.length})</h6>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr className="small text-muted">
                    <th>Challenge</th>
                    <th>Category</th>
                    <th>Owner</th>
                    <th>Timeline</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {challenges.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold small">{c.name}</td>
                      <td className="small">{c.categoryName}</td>
                      <td className="small text-muted">{c.ownerEmail}</td>
                      <td className="small">{c.startDate} → {c.endDate}</td>
                      <td><span className="badge bg-primary">{c.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* BADGE MANAGEMENT */}
      {section === 'badges' && (
        <div className="row g-4">
          <div className="col-12 col-lg-5">
            <div className="bg-white border rounded-4 p-4 shadow-sm">
              <h6 className="fw-bold mb-3">Release New Achievement Badge</h6>
              <form onSubmit={handleCreateBadge} className="d-flex flex-column gap-2">
                <input className="form-control form-control-sm" placeholder="Code (e.g. EARLY_RISER)" value={newBadge.code} onChange={(e) => setNewBadge({ ...newBadge, code: e.target.value })} required />
                <input className="form-control form-control-sm" placeholder="Badge Title" value={newBadge.title} onChange={(e) => setNewBadge({ ...newBadge, title: e.target.value })} required />
                <textarea className="form-control form-control-sm" rows={2} placeholder="Unlock criteria description" value={newBadge.description} onChange={(e) => setNewBadge({ ...newBadge, description: e.target.value })} required />
                <div className="row g-2">
                  <div className="col-7">
                    <select className="form-select form-select-sm" value={newBadge.requirementType} onChange={(e) => setNewBadge({ ...newBadge, requirementType: e.target.value })}>
                      <option value="TASKS_COMPLETED">Tasks Completed</option>
                      <option value="STREAK_DAYS">Streak Days</option>
                      <option value="ACTIVE_DAYS">Active Days</option>
                      <option value="CHALLENGES_COMPLETED">Challenges Completed</option>
                    </select>
                  </div>
                  <div className="col-5">
                    <input type="number" min={1} className="form-control form-control-sm" value={newBadge.requirementValue} onChange={(e) => setNewBadge({ ...newBadge, requirementValue: Number(e.target.value) })} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm mt-2"><Plus size={15} /> Create & Publish Badge</button>
              </form>
            </div>
          </div>
          <div className="col-12 col-lg-7">
            <div className="bg-white border rounded-4 p-4 shadow-sm">
              <h6 className="fw-bold mb-3">Badge Catalog & Unlock Analytics ({badges.length})</h6>
              <div className="d-flex flex-column gap-2">
                {badges.map((b) => (
                  <div key={b.id} className="p-3 rounded-3 border d-flex justify-content-between align-items-center gap-2">
                    <div>
                      <div className="fw-bold small">{b.title} <span className="text-muted">({b.code})</span></div>
                      <div className="small text-muted">{b.description} • <strong>{b.unlockedCount}</strong> users earned</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminService.toggleBadgePublish(b.id, !b.isPublished).then(loadData)}
                      className={`btn btn-sm ${b.isPublished ? 'btn-outline-success' : 'btn-outline-secondary'}`}
                    >
                      {b.isPublished ? 'Published' : 'Unpublished'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS */}
      {section === 'announcements' && (
        <div className="bg-white border rounded-4 p-4 shadow-sm" style={{ maxWidth: 640 }}>
          <h6 className="fw-bold mb-3">Send Platform Milestone Announcement</h6>
          <form onSubmit={handleBroadcast} className="d-flex flex-column gap-3">
            <input className="form-control" placeholder="Announcement Title" value={announcement.title} onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })} required />
            <textarea className="form-control" rows={3} placeholder="Message to all customer accounts..." value={announcement.message} onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })} required />
            <button type="submit" className="btn btn-primary align-self-start"><Send size={15} /> Broadcast Notification</button>
          </form>
        </div>
      )}

      {/* SUPPORT & REPORTS */}
      {section === 'reports' && (
        <div className="bg-white border rounded-4 p-4 shadow-sm">
          <h6 className="fw-bold mb-3">Customer & Moderation Reports</h6>
          {reports.length === 0 ? (
            <p className="small text-muted mb-0">No moderation reports submitted.</p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {reports.map((r) => (
                <div key={r.id} className="p-3 rounded-3 border d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold small">{r.reason} <span className="badge bg-secondary ms-1">{r.status}</span></div>
                    <div className="small text-muted">{r.details}</div>
                  </div>
                  {r.status === 'OPEN' && (
                    <button type="button" onClick={() => adminService.resolveReport(r.id, 'Reviewed by admin').then(loadData)} className="btn btn-sm btn-success">
                      <CheckCircle2 size={14} /> Resolve
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SYSTEM HEALTH */}
      {section === 'health' && overview && (
        <div className="row g-3">
          <div className="col-6 col-md-3"><StatCard title="P50 Latency" value={`${overview.apiMetrics?.p50Ms ?? 0} ms`} icon={Server} color="#059669" bgSoft="#ecfdf5" /></div>
          <div className="col-6 col-md-3"><StatCard title="P95 Latency" value={`${overview.apiMetrics?.p95Ms ?? 0} ms`} icon={Server} color="#2563eb" bgSoft="#eff6ff" /></div>
          <div className="col-6 col-md-3"><StatCard title="P99 Latency" value={`${overview.apiMetrics?.p99Ms ?? 0} ms`} icon={Server} color="#7c3aed" bgSoft="#f5f3ff" /></div>
          <div className="col-6 col-md-3"><StatCard title="Error Rate" value={`${overview.apiMetrics?.errorRatePct ?? 0}%`} subtitle={`${overview.apiMetrics?.totalRequests ?? 0} requests`} icon={Activity} color="#dc2626" bgSoft="#fef2f2" /></div>
          <div className="col-12">
            <div className="bg-white border rounded-4 p-4 shadow-sm d-flex justify-content-between align-items-center">
              <div>
                <div className="fw-bold">Database & Redis Cache Status</div>
                <div className="small text-muted">MySQL/TiDB Pool: Connected • Redis: {overview.redisHealthy ? 'Connected (Lettuce)' : 'In-Memory Fallback Active'}</div>
              </div>
              <span className={`badge rounded-pill ${overview.redisHealthy ? 'bg-success' : 'bg-info'}`}>
                {overview.redisHealthy ? 'All Systems Healthy' : 'Fallback Active'}
              </span>
            </div>
          </div>
          {emailDiag && (
            <div className="col-12">
              <div className="bg-white border rounded-4 p-4 shadow-sm">
                <h6 className="fw-bold mb-3">Transactional Email Diagnostics (Masked Recipients)</h6>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {Object.entries(emailDiag.countsByStatus || {}).map(([st, cnt]) => (
                    <span key={st} className="badge rounded-pill text-bg-light border text-dark px-3 py-2">
                      {st}: <strong>{cnt}</strong>
                    </span>
                  ))}
                </div>
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0 small">
                    <thead>
                      <tr className="text-muted">
                        <th>Recipient</th>
                        <th>Type</th>
                        <th>Provider</th>
                        <th>Status</th>
                        <th>Provider Msg ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(emailDiag.recentLogs || []).slice(0, 10).map((l, i) => (
                        <tr key={l.eventId || i}>
                          <td>{l.recipientMasked}</td>
                          <td>{l.emailType}</td>
                          <td>{l.provider}</td>
                          <td><span className="badge bg-secondary">{l.status}</span></td>
                          <td className="text-muted">{l.providerMessageId || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AUDIT LOGS & SECURITY CENTER */}
      {(section === 'audit' || section === 'security') && (
        <div className="bg-white border rounded-4 p-4 shadow-sm">
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2"><FileText size={16} /> Immutable Admin Security & Audit Logs</h6>
          <div className="d-flex flex-column gap-2">
            {auditLogs.map((a) => (
              <div key={a.id} className="p-2 border-bottom small">
                <strong>{a.action}</strong> by {a.adminEmail} → {a.targetType} #{a.targetId} ({a.details})
                <span className="text-muted ms-2">{new Date(a.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {section === 'settings' && (
        <div className="bg-white border rounded-4 p-4 shadow-sm">
          <h6 className="fw-bold mb-3">Global Platform Configuration</h6>
          <div className="d-flex flex-column gap-3">
            {configs.map((cfg, idx) => (
              <div key={cfg.configKey} className="row g-2 align-items-center">
                <div className="col-12 col-md-4 small fw-bold">{cfg.configKey}</div>
                <div className="col-8 col-md-5">
                  <input
                    className="form-control form-control-sm"
                    value={cfg.configValue}
                    onChange={(e) => {
                      const next = [...configs];
                      next[idx] = { ...cfg, configValue: e.target.value };
                      setConfigs(next);
                    }}
                  />
                </div>
                <div className="col-4 col-md-3">
                  <button type="button" onClick={() => adminService.updateConfig(cfg.configKey, cfg.configValue).then(() => addToast('Config saved'))} className="btn btn-sm btn-primary w-100">Save</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
