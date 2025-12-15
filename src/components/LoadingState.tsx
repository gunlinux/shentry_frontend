import React from 'react';

interface LoadingStateProps {
  message?: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Loading...' }) => {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '200px',
      width: '100%'
    }}>
      <div style={{
        fontSize: '1.2rem',
        color: '#666'
      }}>
        {message}
      </div>
    </div>
  );
};

export default LoadingState;