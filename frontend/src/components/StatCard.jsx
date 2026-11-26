import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'var(--primary)', bgSoft = 'var(--primary-soft)' }) {
  return (
    <div className="saas-card h-100 d-flex flex-column justify-content-between">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div>
          <div className="small fw-medium mb-1" style={{ color: 'var(--text-muted)' }}>{title}</div>
          <div className="fs-4 fw-bold" style={{ letterSpacing: '-0.02em' }}>{value}</div>
        </div>
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              backgroundColor: bgSoft,
              color,
            }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>
      {subtitle && (
        <div className="small mt-2" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}
