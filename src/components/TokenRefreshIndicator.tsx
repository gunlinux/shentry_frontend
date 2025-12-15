import React from 'react';
import { useAuthStore } from '../store/authStore';

const TokenRefreshIndicator: React.FC = () => {
  const refreshLoading = useAuthStore(state => state.refreshLoading);
  
  if (!refreshLoading) {
    return null; // Don't render anything when not refreshing
  }
  
  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      backgroundColor: '#1976d2',
      color: 'white',
      padding: '8px 16px',
      borderRadius: '4px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }}>
      <span>Refreshing authentication...</span>
      <div style={{
        width: '12px',
        height: '12px',
        border: '2px solid transparent',
        borderTopColor: 'white',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }}></div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default TokenRefreshIndicator;