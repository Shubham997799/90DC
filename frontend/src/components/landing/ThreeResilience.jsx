import React from 'react';
import { Flame } from 'lucide-react';

export function isWebGLAvailable() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGL2RenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export class ThreeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || <Static90DCLogoFallback height={this.props.height} />;
    }
    return this.props.children;
  }
}

export function Static90DCLogoFallback({ height = 220 }) {
  return (
    <div
      className="w-100 d-flex flex-column align-items-center justify-content-center rounded-4 border p-4"
      style={{
        height,
        background: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 50%, #ecfeff 100%)',
      }}
    >
      <div
        className="d-flex align-items-center justify-content-center rounded-4 shadow-sm mb-2"
        style={{
          width: 64,
          height: 64,
          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
          color: '#ffffff',
        }}
      >
        <Flame size={34} />
      </div>
      <div className="fw-extrabold fs-2 lh-1" style={{ letterSpacing: '-0.04em', color: '#1e1b4b' }}>
        90<span style={{ color: '#2563eb' }}>DC</span>
      </div>
      <div className="small text-muted mt-1">90 Days • Challenge Your Limits</div>
    </div>
  );
}
