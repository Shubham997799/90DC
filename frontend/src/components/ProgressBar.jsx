import React from 'react';

export default function ProgressBar({ value = 0, height = 8, color = 'var(--primary)', showLabel = false }) {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div className="w-100">
      {showLabel && (
        <div className="d-flex justify-content-between small mb-1">
          <span style={{ color: 'var(--text-muted)' }}>Progress</span>
          <span className="fw-semibold">{clamped}%</span>
        </div>
      )}
      <div
        style={{
          height: `${height}px`,
          borderRadius: '999px',
          backgroundColor: 'var(--bg-surface-alt)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            borderRadius: '999px',
            background: color,
            transition: 'width 0.4s ease',
          }}
        />
      </div>
    </div>
  );
}
