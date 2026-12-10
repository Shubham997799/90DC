import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, CheckCircle2, Crown } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import IconMapper from '../components/IconMapper';
import { templateService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [launchingId, setLaunchingId] = useState(null);
  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    templateService.getAll().then(setTemplates).catch(() => addToast('Failed to load templates', 'error'));
  }, [addToast]);

  const handleLaunch = async (tpl) => {
    setLaunchingId(tpl.id);
    try {
      const ch = await templateService.launch(tpl.id, new Date().toISOString().slice(0, 10));
      addToast(`Launched "${tpl.title}" with ${tpl.tasks?.length || 0} daily tasks!`);
      navigate(`/app/challenges/${ch.id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not launch template', 'error');
    } finally {
      setLaunchingId(null);
    }
  };

  return (
    <AppLayout title="Challenge Templates">
      <div className="saas-card mb-4">
        <h5 className="fw-bold mb-1">Curated 90-Day Blueprints</h5>
        <p className="small text-muted mb-0">
          Launch a complete 90-day challenge with pre-built daily habits in one click.
        </p>
      </div>

      <div className="row g-3">
        {templates.map((tpl) => (
          <div key={tpl.id} className="col-12 col-md-6">
            <div className="saas-card h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center"
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 12,
                        background: `${tpl.categoryColor || '#6366f1'}20`,
                        color: tpl.categoryColor || '#6366f1',
                      }}
                    >
                      <IconMapper name={tpl.icon} size={22} />
                    </div>
                    <div>
                      <div className="small fw-semibold" style={{ color: tpl.categoryColor || 'var(--primary)' }}>
                        {tpl.categoryName} • {tpl.durationDays} Days • {tpl.difficulty || 'BEGINNER'}
                      </div>
                      <h6 className="fw-bold mb-0">{tpl.title}</h6>
                    </div>
                  </div>
                  <span className="badge rounded-pill text-bg-light border">+{tpl.xpReward || 250} XP</span>
                </div>

                <p className="small text-muted mb-2">{tpl.description}</p>
                {tpl.scheduleHint && (
                  <div className="small text-secondary mb-2">
                    <strong>Schedule:</strong> {tpl.scheduleHint} • <strong>Equipment:</strong> {tpl.equipmentNeeded || 'None'}
                  </div>
                )}

                <div className="d-flex flex-column gap-1 mb-3">
                  {(tpl.tasks || []).map((taskTitle, idx) => (
                    <div key={idx} className="small d-flex align-items-center gap-2">
                      <CheckCircle2 size={14} color="var(--success)" />
                      <span>{taskTitle}</span>
                    </div>
                  ))}
                </div>
                {tpl.safetyGuidance && (
                  <div className="small text-muted bg-light rounded-3 p-2 mb-3">
                    <strong>Safety:</strong> {tpl.safetyGuidance}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleLaunch(tpl)}
                disabled={launchingId === tpl.id}
                className="btn btn-primary w-100"
              >
                <Rocket size={16} />
                {launchingId === tpl.id ? 'Launching...' : 'Launch 90-Day Template'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
