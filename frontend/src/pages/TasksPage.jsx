import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, X, History } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import TaskCard from '../components/TaskCard';
import { challengeService, taskService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

const DAYS_OF_WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export default function TasksPage() {
  const [searchParams] = useSearchParams();
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(searchParams.get('challengeId') || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [tasks, setTasks] = useState([]);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('daily');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({
    challengeId: '',
    title: '',
    description: '',
    category: '',
    priority: 'MEDIUM',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '09:00',
    reminderTime: '',
    isRecurring: true,
    recurrenceType: 'DAILY',
    recurrenceDays: 'MON,WED,FRI',
  });
  const { addToast } = useToast();

  useEffect(() => {
    challengeService.getAll('ALL').then((list) => {
      setChallenges(list);
      if (list.length > 0 && !form.challengeId) {
        setForm((f) => ({ ...f, challengeId: list[0].id }));
      }
    });
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      if (tab === 'daily') {
        const res = await taskService.getTasks(selectedDate, selectedChallenge || undefined);
        setTasks(res);
      } else {
        const res = await taskService.getHistory(selectedChallenge || undefined);
        setHistory(res);
      }
    } catch {
      addToast('Failed to load tasks', 'error');
    }
  }, [tab, selectedDate, selectedChallenge, addToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleToggle = async (task) => {
    try {
      if (task.status === 'COMPLETED') {
        await taskService.pending(task.id, selectedDate);
        addToast('Marked as pending', 'info');
      } else {
        await taskService.complete(task.id, selectedDate);
        addToast('Task completed!');
      }
      loadTasks();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update task', 'error');
    }
  };

  const handleSkip = async (task) => {
    try {
      await taskService.skip(task.id, selectedDate);
      addToast('Task skipped for this date', 'info');
      loadTasks();
    } catch {
      addToast('Failed to skip task', 'error');
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await taskService.remove(task.id);
      addToast('Task deleted');
      loadTasks();
    } catch {
      addToast('Failed to delete task', 'error');
    }
  };

  const openCreate = () => {
    setEditingTask(null);
    setForm({
      challengeId: selectedChallenge || (challenges[0]?.id || ''),
      title: '',
      description: '',
      category: '',
      priority: 'MEDIUM',
      scheduledDate: selectedDate,
      scheduledTime: '09:00',
      reminderTime: '',
      isRecurring: true,
      recurrenceType: 'DAILY',
      recurrenceDays: 'MON,WED,FRI',
    });
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      challengeId: task.challengeId,
      title: task.title,
      description: task.description || '',
      category: task.category || '',
      priority: task.priority || 'MEDIUM',
      scheduledDate: task.scheduledDate || selectedDate,
      scheduledTime: task.scheduledTime || '',
      reminderTime: task.reminderTime || '',
      isRecurring: !!task.isRecurring,
      recurrenceType: task.recurrenceType || 'DAILY',
      recurrenceDays: task.recurrenceDays || 'MON,WED,FRI',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await taskService.update(editingTask.id, form);
        addToast('Task updated');
      } else {
        await taskService.create(form);
        addToast('Task added!');
      }
      setShowModal(false);
      loadTasks();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save task', 'error');
    }
  };

  const toggleDay = (d) => {
    const current = (form.recurrenceDays || '').split(',').filter(Boolean);
    const next = current.includes(d) ? current.filter((x) => x !== d) : [...current, d];
    setForm({ ...form, recurrenceDays: next.join(',') });
  };

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <AppLayout title="Daily Tasks">
      <div className="saas-card mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button type="button" onClick={() => setTab('daily')} className={`btn btn-sm ${tab === 'daily' ? 'btn-primary' : 'btn-outline-secondary'}`}>
              Daily View
            </button>
            <button type="button" onClick={() => setTab('history')} className={`btn btn-sm ${tab === 'history' ? 'btn-primary' : 'btn-outline-secondary'}`}>
              <History size={15} /> Completion History
            </button>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {tab === 'daily' && (
              <input
                type="date"
                className="form-control form-control-sm"
                style={{ width: 'auto' }}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            )}
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto', maxWidth: 220 }}
              value={selectedChallenge}
              onChange={(e) => setSelectedChallenge(e.target.value)}
            >
              <option value="">All Challenges</option>
              {challenges.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button type="button" onClick={openCreate} className="btn btn-primary btn-sm" disabled={challenges.length === 0}>
              <Plus size={16} /> Add Task
            </button>
          </div>
        </div>
      </div>

      {tab === 'daily' ? (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">
              Tasks for {selectedDate} ({completedCount}/{tasks.length} completed)
            </h6>
          </div>
          {tasks.length === 0 ? (
            <div className="saas-card text-center py-5">
              <p className="small mb-3" style={{ color: 'var(--text-muted)' }}>
                No tasks scheduled for {selectedDate}.
              </p>
              {challenges.length > 0 && (
                <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
                  <Plus size={16} /> Create Task
                </button>
              )}
            </div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {tasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onSkip={handleSkip}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="saas-card">
          <h6 className="fw-bold mb-3">Historical Task Completion Records</h6>
          {history.length === 0 ? (
            <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>No task completion records in the last 30 days.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0" style={{ color: 'var(--text-primary)' }}>
                <thead>
                  <tr className="small" style={{ color: 'var(--text-muted)' }}>
                    <th>Date</th>
                    <th>Task</th>
                    <th>Challenge</th>
                    <th>Status</th>
                    <th>Completed At</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => (
                    <tr key={`${h.id}-${h.scheduledDate}-${i}`}>
                      <td className="small">{h.scheduledDate}</td>
                      <td className="fw-semibold small">{h.title}</td>
                      <td className="small" style={{ color: 'var(--text-muted)' }}>{h.challengeName}</td>
                      <td>
                        <span className={`badge rounded-pill ${h.status === 'COMPLETED' ? 'bg-success' : 'bg-secondary'}`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="small" style={{ color: 'var(--text-muted)' }}>
                        {h.completedAt ? new Date(h.completedAt).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Task Modal */}
      {showModal && (
        <div className="modal d-block" style={{ background: 'rgba(15,23,42,0.6)' }}>
          <div className="modal-dialog modal-dialog-centered modal-fullscreen-sm-down">
            <div className="modal-content rounded-4 p-2">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">{editingTask ? 'Edit Task' : 'New Daily Task'}</h5>
                <button type="button" className="btn btn-link text-muted p-1" onClick={() => setShowModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave}>
                <div className="modal-body d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Challenge</label>
                    <select
                      className="form-select"
                      value={form.challengeId}
                      onChange={(e) => setForm({ ...form, challengeId: Number(e.target.value) })}
                      disabled={!!editingTask}
                      required
                    >
                      {challenges.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Task Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Code for 2 hours"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Description</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Priority</label>
                      <select
                        className="form-select"
                        value={form.priority}
                        onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Scheduled Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={form.scheduledTime}
                        onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="recurringSwitch"
                      checked={form.isRecurring}
                      onChange={(e) => setForm({ ...form, isRecurring: e.target.checked })}
                    />
                    <label className="form-check-label small fw-semibold" htmlFor="recurringSwitch">
                      Recurring Task
                    </label>
                  </div>

                  {form.isRecurring ? (
                    <div>
                      <label className="form-label small fw-semibold">Recurrence</label>
                      <select
                        className="form-select mb-2"
                        value={form.recurrenceType}
                        onChange={(e) => setForm({ ...form, recurrenceType: e.target.value })}
                      >
                        <option value="DAILY">Daily</option>
                        <option value="WEEKLY">Weekly (Select Days)</option>
                      </select>
                      {form.recurrenceType === 'WEEKLY' && (
                        <div className="d-flex flex-wrap gap-1">
                          {DAYS_OF_WEEK.map((d) => {
                            const active = (form.recurrenceDays || '').includes(d);
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={() => toggleDay(d)}
                                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline-secondary'}`}
                              >
                                {d}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="form-label small fw-semibold">Specific Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.scheduledDate}
                        onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                      />
                    </div>
                  )}
                </div>
                <div className="modal-footer border-0">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Task</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
