import React from 'react';
import './FallbackUI.css';

interface FallbackUIProps {
  error?: Error;
  resetErrorBoundary?: () => void;
  message?: string;
  type?: 'network' | 'api' | 'unknown';
}

const FallbackUI: React.FC<FallbackUIProps> = ({ 
  error, 
  resetErrorBoundary, 
  message = 'Something went wrong',
  type = 'unknown'
}) => {
  const handleRetry = () => {
    if (resetErrorBoundary) {
      resetErrorBoundary();
    } else {
      window.location.reload();
    }
  };

  const renderMessage = () => {
    if (message) return message;
    
    switch (type) {
      case 'network':
        return 'Network error. Please check your connection.';
      case 'api':
        return 'Service temporarily unavailable. Please try again later.';
      default:
        return 'Something went wrong. Please try again.';
    }
  };

  const renderImage = () => {
    // Simple SVG illustration
    return (
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        className="error-icon"
      >
        <path 
          fillRule="evenodd" 
          d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" 
          clipRule="evenodd" 
        />
      </svg>
    );
  };

  return (
    <div className="fallback-ui-container">
      <div className="fallback-content">
        {renderImage()}
        <h2>Oops! {renderMessage()}</h2>
        
        {error && (
          <details className="error-details">
            <summary>Error Details</summary>
            <p>{error.message}</p>
          </details>
        )}
        
        <div className="fallback-actions">
          <button 
            onClick={handleRetry}
            className="retry-button"
          >
            Try Again
          </button>
          
          <a href="/" className="home-link">
            Back to Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default FallbackUI;