import React from 'react';
import { useError } from '../contexts/ErrorContext';

interface ErrorDisplayProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ position = 'top-right' }) => {
  const { errors, removeError } = useError();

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

  const getErrorColor = (type: string) => {
    switch (type) {
      case 'api':
        return '#dc3545'; // Red for API errors
      case 'network':
        return '#fd7e14'; // Orange for network errors
      case 'auth':
        return '#6f42c1'; // Purple for auth errors
      case 'validation':
        return '#ffc107'; // Yellow for validation errors
      default:
        return '#6c757d'; // Gray for unknown errors
    }
  };

  if (errors.length === 0) {
    return null;
  }

  return (
    <div style={positionStyles[position]}>
      {errors.map((error) => (
        <div
          key={error.id}
          style={{
            backgroundColor: '#fff',
            borderLeft: `4px solid ${getErrorColor(error.type)}`,
            borderRadius: '4px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            marginBottom: '10px',
            padding: '12px',
            maxWidth: '400px',
            wordWrap: 'break-word',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div
                style={{
                  fontWeight: 'bold',
                  color: getErrorColor(error.type),
                  textTransform: 'uppercase',
                  fontSize: '0.8em',
                  marginBottom: '4px',
                }}
              >
                {error.type} Error
              </div>
              <div style={{ color: '#495057' }}>{error.message}</div>
              {error.details && (
                <details
                  style={{
                    marginTop: '8px',
                    fontSize: '0.85em',
                    color: '#6c757d',
                    whiteSpace: 'pre-wrap',
                    overflow: 'auto',
                  }}
                >
                  <summary>Details</summary>
                  {JSON.stringify(error.details, null, 2)}
                </details>
              )}
            </div>
            <button
              onClick={() => removeError(error.id)}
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

export default ErrorDisplay;