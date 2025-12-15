import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { useUsersStore } from '../store/usersStore';
import UserManagement from '../components/UserManagement';
import { validateUser, ValidationErrors } from '../utils/validation';

interface UserFilters {
  name: string;
  telegramChatId: string;
}

const UserManagementPage: React.FC = () => {
  const {
    users,
    fetchUsers,
    createUser,
    deleteUser
  } = useUsersStore();

  const [filters, setFilters] = useState<UserFilters>({
    name: '',
    telegramChatId: ''
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newUser, setNewUser] = useState<Omit<User, 'id'> & { id?: number }>({
    name: '',
    telegram_chat_id: ''
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  // Apply filters to users
  const filteredUsers = users.filter(user => {
    const matchesName = user.name.toLowerCase().includes(filters.name.toLowerCase());
    const matchesTelegramId = !filters.telegramChatId ||
      (user.telegram_chat_id && user.telegram_chat_id.includes(filters.telegramChatId));
    return matchesName && matchesTelegramId;
  });

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleFilterChange = (field: keyof UserFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleValidation = () => {
    const errors = validateUser(newUser as { name: string; telegram_chat_id?: string });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateUser = async () => {
    if (!handleValidation()) {
      return; // Don't submit if validation fails
    }

    try {
      await createUser(newUser as Omit<User, 'id'>);
      setNewUser({ name: '', telegram_chat_id: '' });
      setValidationErrors({}); // Clear validation errors
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  const handleEditUser = (user: User) => {
    // In a real implementation, this would open an edit modal/form
    console.log('Edit user:', user);
  };

  const handleDeleteUser = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id);
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleInputChange = (field: keyof User, value: string) => {
    setNewUser(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '1.75rem',
          fontWeight: 'bold',
          color: '#333',
          margin: 0
        }}>
          User Management
        </h1>
        <p style={{
          color: '#6c757d',
          margin: '8px 0 0 0'
        }}>
          Manage users and their access to the system
        </p>
      </div>

      {/* Stats Overview */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '24px'
      }}>
        <div style={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#007bff',
            marginBottom: '4px'
          }}>
            {users.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Total Users
          </div>
        </div>

        <div style={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#28a745',
            marginBottom: '4px'
          }}>
            {users.filter(u => u.telegram_chat_id).length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Users with Telegram
          </div>
        </div>

        <div style={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <div style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: '#ffc107',
            marginBottom: '4px'
          }}>
            {filteredUsers.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Filtered Users
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div style={{
        backgroundColor: '#fff',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef',
        marginBottom: '20px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '1.25rem',
            fontWeight: 'bold',
            color: '#333'
          }}>
            Users
          </h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {showCreateForm ? 'Cancel' : 'Add User'}
          </button>
        </div>

        {/* Filter Controls */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '20px'
        }}>
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#495057'
            }}>
              Filter by Name
            </label>
            <input
              type="text"
              value={filters.name}
              onChange={(e) => handleFilterChange('name', e.target.value)}
              placeholder="Search users..."
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#495057'
            }}>
              Filter by Telegram ID
            </label>
            <input
              type="text"
              value={filters.telegramChatId}
              onChange={(e) => handleFilterChange('telegramChatId', e.target.value)}
              placeholder="Search by ID..."
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            />
          </div>
        </div>

        {/* Create User Form */}
        {showCreateForm && (
          <div style={{
            marginBottom: '20px',
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            border: '1px solid #e9ecef'
          }}>
            <h3 style={{
              margin: '0 0 16px 0',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Add New User
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  User Name
                </label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter user name"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: validationErrors.name ? '1px solid #dc3545' : '1px solid #ced4da',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                  }}
                />
                {validationErrors.name && (
                  <div style={{
                    color: '#dc3545',
                    fontSize: '0.8rem',
                    marginTop: '4px'
                  }}>
                    {validationErrors.name}
                  </div>
                )}
              </div>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Telegram Chat ID
                </label>
                <input
                  type="text"
                  value={newUser.telegram_chat_id || ''}
                  onChange={(e) => handleInputChange('telegram_chat_id', e.target.value)}
                  placeholder="Enter Telegram Chat ID (optional)"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: validationErrors.telegram_chat_id ? '1px solid #dc3545' : '1px solid #ced4da',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                  }}
                />
                {validationErrors.telegram_chat_id && (
                  <div style={{
                    color: '#dc3545',
                    fontSize: '0.8rem',
                    marginTop: '4px'
                  }}>
                    {validationErrors.telegram_chat_id}
                  </div>
                )}
              </div>
            </div>
            <div style={{
              marginTop: '16px',
              textAlign: 'right'
            }}>
              <button
                onClick={handleCreateUser}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginRight: '8px'
                }}
              >
                Add User
              </button>
            </div>
          </div>
        )}

        {/* Users List */}
        <UserManagement
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
        />
      </div>
    </div>
  );
};

export default UserManagementPage;