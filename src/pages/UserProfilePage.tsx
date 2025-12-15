import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useUsersStore } from '../store/usersStore';
import { validateUser, ValidationErrors } from '../utils/validation';
import { User } from '../types';

const UserProfilePage: React.FC = () => {
  const { user: currentUser, updateUser: updateAuthUser } = useAuthStore();
  const { updateUser } = useUsersStore();
  const updateUsersStoreUser = updateUser;
  const [profile, setProfile] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (currentUser) {
      setProfile(currentUser);
      setFormData({
        name: currentUser.name,
        telegram_chat_id: currentUser.telegram_chat_id || ''
      });
    }
  }, [currentUser]);

  const handleInputChange = (field: keyof User, value: string) => {
    setFormData(prev => ({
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

  const handleValidation = () => {
    const errors = validateUser({
      name: formData.name || '',
      telegram_chat_id: formData.telegram_chat_id
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!handleValidation() || !currentUser) {
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Update user in auth store and users store
      if (currentUser) {
        await updateAuthUser(formData as Partial<User>);
        await updateUsersStoreUser(currentUser.id, formData as Partial<User>);

        // The user is updated in the store, get the fresh data
        setProfile(useAuthStore.getState().user || currentUser);
      }

      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel edit and reset form
      setFormData({
        name: profile?.name || '',
        telegram_chat_id: profile?.telegram_chat_id || ''
      });
      setValidationErrors({});
    }
    setIsEditing(!isEditing);
  };

  if (!profile) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        padding: '20px'
      }}>
        <div>Loading profile...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h1 style={{ 
          fontSize: '1.75rem', 
          fontWeight: 'bold', 
          color: '#333',
          margin: 0
        }}>
          User Profile
        </h1>
      </div>

      {/* Success/Error Messages */}
      {message && (
        <div style={{
          padding: '12px',
          marginBottom: '20px',
          borderRadius: '4px',
          backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
          color: message.type === 'success' ? '#155724' : '#721c24',
          border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          {message.text}
        </div>
      )}

      {/* Profile Card */}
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
          alignItems: 'center', 
          marginBottom: '20px' 
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#007bff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            marginRight: '16px'
          }}>
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ 
              margin: '0 0 4px 0', 
              fontSize: '1.25rem', 
              fontWeight: 'bold',
              color: '#333'
            }}>
              {profile.name}
            </h2>
            <p style={{ 
              margin: 0, 
              color: '#6c757d' 
            }}>
              User ID: {profile.id}
            </p>
          </div>
        </div>

        {/* Profile Details */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px',
          marginBottom: '20px'
        }}>
          <div>
            <strong>Name:</strong>
            {isEditing ? (
              <div>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: validationErrors.name ? '1px solid #dc3545' : '1px solid #ced4da',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    marginTop: '4px'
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
            ) : (
              <div style={{ marginTop: '4px' }}>{profile.name}</div>
            )}
          </div>

          <div>
            <strong>Telegram Chat ID:</strong>
            {isEditing ? (
              <div>
                <input
                  type="text"
                  value={formData.telegram_chat_id || ''}
                  onChange={(e) => handleInputChange('telegram_chat_id', e.target.value)}
                  placeholder="Enter Telegram Chat ID (optional)"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: validationErrors.telegram_chat_id ? '1px solid #dc3545' : '1px solid #ced4da',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    marginTop: '4px'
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
            ) : (
              <div style={{ marginTop: '4px' }}>
                {profile.telegram_chat_id ? profile.telegram_chat_id : 'Not set'}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          {!isEditing ? (
            <button
              onClick={handleEditToggle}
              style={{
                padding: '8px 16px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={handleEditToggle}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                style={{
                  padding: '8px 16px',
                  backgroundColor: loading ? '#6c757d' : '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Security Section - Placeholder for future implementation */}
      <div style={{ 
        backgroundColor: '#fff', 
        padding: '20px', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef'
      }}>
        <h3 style={{ 
          margin: '0 0 16px 0', 
          fontSize: '1.1rem', 
          fontWeight: 'bold',
          color: '#333'
        }}>
          Security
        </h3>
        <div style={{ marginBottom: '16px' }}>
          <p style={{ margin: '0 0 8px 0', color: '#6c757d' }}>
            Change your password: <span style={{ color: '#007bff', cursor: 'pointer' }}>Change Password</span>
          </p>
        </div>
        <p style={{ margin: 0, color: '#6c757d', fontSize: '0.9rem' }}>
          Last login: {new Date().toLocaleString()} (this would come from the backend in a real implementation)
        </p>
      </div>
    </div>
  );
};

export default UserProfilePage;