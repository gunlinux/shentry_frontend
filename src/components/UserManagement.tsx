import React from 'react';
import { User } from '../types';
import { useUsersStore } from '../store/usersStore';
import Skeleton from './Skeleton';

interface UserManagementProps {
  onEdit?: (user: User) => void;
  onDelete?: (id: number) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ onEdit, onDelete }) => {
  const { users, loading, error } = useUsersStore();

  if (loading) {
    return (
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #e9ecef'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#333'
          }}>
            User Management
          </h2>
        </div>
        <div style={{ padding: '20px' }}>
          {/* Render skeleton placeholders for users */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="30%" />
            </div>
            <Skeleton height="16px" width="25%" />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="30%" />
            </div>
            <Skeleton height="16px" width="25%" />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="30%" />
            </div>
            <Skeleton height="16px" width="25%" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Error loading users: {error}
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      backgroundColor: '#fff', 
      borderRadius: '8px', 
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      border: '1px solid #e9ecef',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '20px',
        borderBottom: '1px solid #e9ecef'
      }}>
        <h2 style={{
          margin: 0,
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#333'
        }}>
          User Management
        </h2>
      </div>

      {users.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          color: '#6c757d' 
        }}>
          No users found.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}>
            <thead>
              <tr style={{
                backgroundColor: '#f8f9fa',
                borderBottom: '2px solid #dee2e6'
              }}>
                <th style={{
                  padding: '12px 20px',
                  textAlign: 'left',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Name
                </th>
                <th style={{
                  padding: '12px 20px',
                  textAlign: 'left',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Telegram Chat ID
                </th>
                <th style={{
                  padding: '12px 20px',
                  textAlign: 'left',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr 
                  key={user.id}
                  style={{
                    borderBottom: '1px solid #e9ecef',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f8f9fa';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <td style={{
                    padding: '12px 20px',
                    color: '#495057'
                  }}>
                    {user.name}
                  </td>
                  <td style={{
                    padding: '12px 20px',
                    color: user.telegram_chat_id ? '#28a745' : '#6c757d'
                  }}>
                    {user.telegram_chat_id ? user.telegram_chat_id : 'Not set'}
                  </td>
                  <td style={{
                    padding: '12px 20px',
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <button
                      onClick={() => onEdit && onEdit(user)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: 'transparent',
                        border: '1px solid #007bff',
                        borderRadius: '4px',
                        color: '#007bff',
                        cursor: 'pointer',
                        fontSize: '0.85rem'
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete && onDelete(user.id)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: 'transparent',
                        border: '1px solid #dc3545',
                        borderRadius: '4px',
                        color: '#dc3545',
                        cursor: 'pointer',
                        fontSize: '0.85rem'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserManagement;