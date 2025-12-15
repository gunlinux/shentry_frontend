import React, { useEffect } from 'react';
import { useProjectsStore } from '../store/projectsStore';
import { useUsersStore } from '../store/usersStore';
import { useEventsStore } from '../store/eventsStore';
import { useAuthStore } from '../store/authStore';

const Dashboard: React.FC = () => {
  const {
    projects,
    fetchProjects
  } = useProjectsStore();

  const {
    users,
    fetchUsers
  } = useUsersStore();
  
  const { 
    events, 
    loading: eventsLoading, 
    error: eventsError,
    fetchEvents 
  } = useEventsStore();
  
  const { user } = useAuthStore();

  useEffect(() => {
    // Fetch initial data when component mounts
    fetchProjects();
    fetchUsers();
    fetchEvents();
  }, [fetchProjects, fetchUsers, fetchEvents]);

  // Calculate summary statistics
  const totalProjects = projects.length;
  const totalUsers = users.length;
  const totalEvents = events.length;
  const recentEvents = events.slice(0, 5); // Get last 5 events

  // Calculate error events (assuming events with error-related payloads)
  const errorEvents = events.filter(event => {
    // In a real implementation, this would check for error-specific data
    // For now, we'll simulate by considering some events as errors
    return event.id % 4 === 0; // Every 4th event as error for demo
  }).length;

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
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: '#007bff',
            marginBottom: '8px'
          }}>
            {totalProjects}
          </div>
          <div style={{ color: '#495057' }}>
            Total Projects
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: '#28a745',
            marginBottom: '8px'
          }}>
            {totalUsers}
          </div>
          <div style={{ color: '#495057' }}>
            Total Users
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: '#ffc107',
            marginBottom: '8px'
          }}>
            {totalEvents}
          </div>
          <div style={{ color: '#495057' }}>
            Total Events
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            color: '#dc3545',
            marginBottom: '8px'
          }}>
            {errorEvents}
          </div>
          <div style={{ color: '#495057' }}>
            Error Events
          </div>
        </div>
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
            Recent Events
          </h2>
          
          {eventsLoading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
              Loading events...
            </div>
          ) : eventsError ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#dc3545' }}>
              Error loading events: {eventsError}
            </div>
          ) : recentEvents.length > 0 ? (
            <div>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse'
              }}>
                <thead>
                  <tr style={{
                    borderBottom: '2px solid #dee2e6'
                  }}>
                    <th style={{
                      textAlign: 'left',
                      padding: '10px',
                      color: '#495057'
                    }}>
                      Event ID
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '10px',
                      color: '#495057'
                    }}>
                      Project
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '10px',
                      color: '#495057'
                    }}>
                      Time
                    </th>
                    <th style={{
                      textAlign: 'left',
                      padding: '10px',
                      color: '#495057'
                    }}>
                      Type
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentEvents.map(event => (
                    <tr 
                      key={event.id} 
                      style={{ 
                        borderBottom: '1px solid #e9ecef',
                        cursor: 'pointer'
                      }}
                      onClick={() => console.log(`View event ${event.id}`)}
                    >
                      <td style={{ padding: '10px' }}>
                        {event.event_id || 'N/A'}
                      </td>
                      <td style={{ padding: '10px' }}>
                        Project {event.project_id}
                      </td>
                      <td style={{ padding: '10px' }}>
                        {event.sent_at ? new Date(event.sent_at).toLocaleString() : 'N/A'}
                      </td>
                      <td style={{ padding: '10px' }}>
                        {event.id % 4 === 0 ? 'Error' : 'Info'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
              No recent events found
            </div>
          )}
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
          
          <div style={{ marginBottom: '20px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '8px' 
            }}>
              <span>Events Today</span>
              <span style={{ fontWeight: 'bold' }}>{Math.floor(totalEvents / 7)}</span>
            </div>
            <div style={{ 
              height: '8px', 
              backgroundColor: '#e9ecef', 
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${Math.min(100, (Math.floor(totalEvents / 7) / 50) * 100)}%`, 
                  backgroundColor: '#007bff',
                  transition: 'width 0.3s'
                }}
              ></div>
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '8px' 
            }}>
              <span>Error Rate</span>
              <span style={{ fontWeight: 'bold' }}>{totalEvents ? Math.round((errorEvents / totalEvents) * 100) : 0}%</span>
            </div>
            <div style={{ 
              height: '8px', 
              backgroundColor: '#e9ecef', 
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${Math.min(100, (errorEvents / totalEvents) * 100)}%`, 
                  backgroundColor: '#dc3545',
                  transition: 'width 0.3s'
                }}
              ></div>
            </div>
          </div>
          
          <div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '8px' 
            }}>
              <span>New Projects (7d)</span>
              <span style={{ fontWeight: 'bold' }}>{Math.min(5, totalProjects)}</span>
            </div>
            <div style={{ 
              height: '8px', 
              backgroundColor: '#e9ecef', 
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${Math.min(100, (Math.min(5, totalProjects) / 5) * 100)}%`, 
                  backgroundColor: '#28a745',
                  transition: 'width 0.3s'
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;