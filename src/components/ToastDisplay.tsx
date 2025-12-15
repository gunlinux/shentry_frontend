import React, { useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';

interface ToastDisplayProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const ToastDisplay: React.FC<ToastDisplayProps> = ({ position = 'top-right' }) => {
  const { toasts, removeToast } = useToast();

  // Position styles
  const positionStyles: Record<string, React.CSSProperties> = {
    'top-right': {
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 9999,
    },
    'top-left': {
      position: 'fixed',
      top: '20px',
      left: '20px',
      zIndex: 9999,
    },
    'bottom-right': {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 9999,
    },
    'bottom-left': {
      position: 'fixed',
      bottom: '20px',
      left: '20px',
      zIndex: 9999,
    },
  };

  const getToastColor = (type: string) => {
    switch (type) {
      case 'success':
        return '#28a745'; // Green for success
      case 'error':
        return '#dc3545'; // Red for error
      case 'warning':
        return '#ffc107'; // Yellow for warning
      case 'info':
        return '#17a2b8'; // Blue for info
      default:
        return '#6c757d'; // Gray for others
    }
  };

  // Auto-remove toasts after their duration
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    toasts.forEach((toast) => {
      const timer = setTimeout(() => {
        removeToast(toast.id);
      }, toast.duration || 3000);

      timers.push(timer);
    });

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [toasts, removeToast]);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div style={positionStyles[position]}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            backgroundColor: '#fff',
            borderLeft: `4px solid ${getToastColor(toast.type)}`,
            borderRadius: '4px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            marginBottom: '10px',
            padding: '16px',
            maxWidth: '400px',
            wordWrap: 'break-word',
            transform: 'translateX(0)',
            transition: 'transform 0.3s ease, opacity 0.3s ease',
            opacity: 1,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              {toast.title && (
                <div
                  style={{
                    fontWeight: 'bold',
                    color: getToastColor(toast.type),
                    fontSize: '1em',
                    marginBottom: '4px',
                  }}
                >
                  {toast.title}
                </div>
              )}
              <div style={{ color: '#495057' }}>{toast.message}</div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.2em',
                cursor: 'pointer',
                color: '#6c757d',
                marginLeft: '10px',
                padding: '0',
              }}
            >
              &times;
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ToastDisplay;