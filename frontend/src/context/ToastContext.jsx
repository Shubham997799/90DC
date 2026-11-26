import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          top: '16px',
          right: '16px',
          zIndex: 2000,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          maxWidth: '340px',
          width: 'calc(100% - 32px)',
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="saas-card d-flex align-items-center justify-content-between gap-2 py-2 px-3"
            style={{
              borderLeft: `4px solid ${
                t.type === 'error' ? 'var(--danger)' : t.type === 'info' ? 'var(--secondary)' : 'var(--success)'
              }`,
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div className="d-flex align-items-center gap-2 small fw-medium">
              {t.type === 'error' ? (
                <AlertCircle size={18} color="var(--danger)" />
              ) : t.type === 'info' ? (
                <Info size={18} color="var(--secondary)" />
              ) : (
                <CheckCircle2 size={18} color="var(--success)" />
              )}
              <span>{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="btn btn-link p-0 text-muted"
              style={{ minHeight: 'auto' }}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
