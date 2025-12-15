import React from 'react';
import { useAuthStore } from '../store/authStore';

const DashboardSkeleton: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ 
          fontSize: '1.75rem', 
          fontWeight: 'bold', 
          color: '#333',
          margin: 0
        }}>
          Dashboard
        </h1>
        <p style={{ 
          color: '#6c757d', 
          margin: '8px 0 0 0' 
        }}>
          Welcome back, {user?.name || 'User'}
        </p>
      </div>

      {/* Stats Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '20px',
        marginBottom: '24px'
      }}>
        {[1, 2, 3, 4].map((item) => (
          <div 
            key={item}
            style={{ 
              backgroundColor: '#fff', 
              padding: '20px', 
              borderRadius: '8px', 
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              border: '1px solid #e9ecef'
            }}
          >
            <div style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: '#007bff',
              marginBottom: '8px'
            }}>
              -- 
            </div>
            <div style={{ color: '#495057' }}>
              Statistic {item}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity and Projects */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '2fr 1fr', 
        gap: '20px'
      }}>
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <h2 style={{ 
            fontSize: '1.25rem', 
            fontWeight: 'bold', 
            color: '#333',
            marginBottom: '16px'
          }}>
            Recent Activity
          </h2>
          <div style={{ color: '#6c757d', textAlign: 'center', padding: '40px 0' }}>
            Loading recent activity...
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <h2 style={{ 
            fontSize: '1.25rem', 
            fontWeight: 'bold', 
            color: '#333',
            marginBottom: '16px'
          }}>
            Quick Stats
          </h2>
          <div style={{ color: '#6c757d', textAlign: 'center', padding: '40px 0' }}>
            Loading quick stats...
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeleton;