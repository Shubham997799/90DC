import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import TaskCard from '../components/TaskCard';
import ProgressBar from '../components/ProgressBar';
import { calendarService, challengeService, taskService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function CalendarPage() {
  const [searchParams] = useSearchParams();
  const [challenges, setChallenges] = useState([]);
  const [challengeId, setChallengeId] = useState(searchParams.get('challengeId') || '');
  const [days, setDays] = useState([]);
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [dayDetail, setDayDetail] = useState(null);
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState('');
  const [isRestDay, setIsRestDay] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    challengeService.getAll('ALL').then((list) => {
      setChallenges(list);
      if (!challengeId && list.length > 0) {
        setChallengeId(String(list[0].id));
        setSelectedDayNum(Math.max(1, list[0].currentDay || 1));
      }
    });
  }, []);

  const loadCalendar = useCallback(async () => {
    if (!challengeId) return;
    try {
      const cal = await calendarService.getCalendar(challengeId);
      setDays(cal);
    } catch {
      addToast('Failed to load calendar', 'error');
    }
  }, [challengeId, addToast]);

  const loadDayDetail = useCallback(async () => {
    if (!challengeId || !selectedDayNum) return;
    try {
      const detail = await calendarService.getDayDetail(challengeId, selectedDayNum);
      setDayDetail(detail);
      setNotes(detail.notes || '');
      setMood(detail.mood || '');
      setIsRestDay(!!detail.isRestDay);
    } catch {
      // ignore
    }
  }, [challengeId, selectedDayNum]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  useEffect(() => {
    loadDayDetail();
  }, [loadDayDetail]);

  const handleToggleTask = async (task) => {
    if (!dayDetail) return;
    try {
      if (task.status === 'COMPLETED') {
        await taskService.pending(task.id, dayDetail.calendarDate);
      } else {
        await taskService.complete(task.id, dayDetail.calendarDate);
        addToast('Task completed!');
      }
      loadCalendar();
      loadDayDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating task', 'error');
    }
  };

  const handleSaveDayNotes = async (e) => {
    e.preventDefault();
    try {
      await calendarService.updateDayDetail(challengeId, selectedDayNum, { notes, mood, isRestDay });
      addToast('Day details saved');
      loadCalendar();
      loadDayDetail();
    } catch {
      addToast('Failed to save day details', 'error');
    }
  };

  return (
    <AppLayout title="90-Day Calendar">
      <div className="saas-card mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2">
            <label className="small fw-semibold mb-0">Challenge:</label>
            <select
              className="form-select form-select-sm"
              style={{ maxWidth: 300 }}
              value={challengeId}
              onChange={(e) => {
                setChallengeId(e.target.value);
                setSelectedDayNum(1);
              }}
            >
              {challenges.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="d-flex flex-wrap gap-3 small">
            <span className="d-inline-flex align-items-center gap-1"><span className="rounded-circle d-inline-block" style={{ width: 12, height: 12, background: '#10b981' }} /> All Done</span>
            <span className="d-inline-flex align-items-center gap-1"><span className="rounded-circle d-inline-block" style={{ width: 12, height: 12, background: '#f59e0b' }} /> Partial</span>
            <span className="d-inline-flex align-items-center gap-1"><span className="rounded-circle d-inline-block" style={{ width: 12, height: 12, background: '#ef4444' }} /> Missed</span>
            <span className="d-inline-flex align-items-center gap-1"><span className="rounded-circle d-inline-block" style={{ width: 12, height: 12, background: '#3b82f6' }} /> Rest Day</span>
            <span className="d-inline-flex align-items-center gap-1"><span className="rounded-circle d-inline-block" style={{ width: 12, height: 12, background: '#94a3b8' }} /> Upcoming</span>
          </div>
        </div>
      </div>

      {challenges.length === 0 ? (
        <div className="saas-card text-center py-5">
          <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>Create a challenge first to view your 90-day calendar.</p>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <div className="saas-card">
              <h6 className="fw-bold mb-3">Interactive 90-Day Grid</h6>
              <div className="calendar-90-grid">
                {days.map((d) => (
                  <div
                    key={d.dayNumber}
                    onClick={() => setSelectedDayNum(d.dayNumber)}
                    className={`calendar-day-cell day-${d.status} ${selectedDayNum === d.dayNumber ? 'selected' : ''}`}
                    title={`Day ${d.dayNumber} (${d.calendarDate}) - ${d.completionPercentage}%`}
                  >
                    <span>D{d.dayNumber}</span>
                    <span style={{ fontSize: '0.62rem', opacity: 0.8 }}>
                      {d.isRestDay ? 'REST' : `${d.completedCount}/${d.totalCount}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            {dayDetail && (
              <div className="saas-card">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={selectedDayNum <= 1}
                    onClick={() => setSelectedDayNum((n) => Math.max(1, n - 1))}
                  >
                    <ChevronLeft size={16} /> Prev
                  </button>
                  <div className="text-center">
                    <h5 className="fw-bold mb-0">Day {dayDetail.dayNumber}</h5>
                    <div className="small" style={{ color: 'var(--text-muted)' }}>{dayDetail.calendarDate}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={selectedDayNum >= days.length}
                    onClick={() => setSelectedDayNum((n) => Math.min(days.length, n + 1))}
                  >
                    Next <ChevronRight size={16} />
                  </button>
                </div>

                <div className="mb-3">
                  <ProgressBar value={dayDetail.completionPercentage} showLabel color="var(--success)" />
                </div>

                <h6 className="fw-bold small mb-2">Tasks ({dayDetail.tasks.length})</h6>
                <div className="d-flex flex-column gap-2 mb-4">
                  {dayDetail.tasks.length === 0 ? (
                    <div className="small" style={{ color: 'var(--text-muted)' }}>No tasks scheduled for this day.</div>
                  ) : (
                    dayDetail.tasks.map((t) => (
                      <TaskCard key={t.id} task={t} onToggle={handleToggleTask} showChallengeName={false} />
                    ))
                  )}
                </div>

                <form onSubmit={handleSaveDayNotes} className="d-flex flex-column gap-2 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="restDaySwitch"
                      checked={isRestDay}
                      onChange={(e) => setIsRestDay(e.target.checked)}
                    />
                    <label className="form-check-label small fw-semibold" htmlFor="restDaySwitch">
                      Mark as Scheduled Rest Day (preserves streak)
                    </label>
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Mood</label>
                    <select className="form-select form-select-sm" value={mood} onChange={(e) => setMood(e.target.value)}>
                      <option value="">Select mood...</option>
                      <option value="Energized">Energized</option>
                      <option value="Motivated">Motivated</option>
                      <option value="Focused">Focused</option>
                      <option value="Tired">Tired</option>
                      <option value="Grateful">Grateful</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Daily Notes</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      placeholder="Reflections for this day..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm mt-1">
                    <Save size={15} /> Save Day Notes
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
