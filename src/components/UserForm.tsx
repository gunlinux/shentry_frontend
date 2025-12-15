import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { useUsersStore } from '../store/usersStore';
import { validateUser, ValidationErrors } from '../utils/validation';
import { useToast } from '../contexts/ToastContext';

interface UserFormProps {
  user?: User; // If provided, the form is in edit mode
  onSubmit: (user: Omit<User, 'id'> | Partial<User>) => void;
  onCancel: () => void;
  loading?: boolean;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit, onCancel, loading = false }) => {
  const { createUser, updateUser } = useUsersStore();
  const { addToast } = useToast();
  const isEditMode = !!user;

  const [formData, setFormData] = useState<Omit<User, 'id'> | Partial<User>>({
    name: user?.name || '',
    telegram_chat_id: user?.telegram_chat_id || ''
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        telegram_chat_id: user.telegram_chat_id || ''
      });
    } else {
      setFormData({
        name: '',
        telegram_chat_id: ''
      });
    }
  }, [user]);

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
      name: (formData.name as string) || '',
      telegram_chat_id: formData.telegram_chat_id
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!handleValidation()) {
      return;
    }

    try {
      if (isEditMode && user) {
        // Update existing user
        await updateUser(user.id, formData as Partial<User>);
        addToast({
          type: 'success',
          title: 'Success',
          message: 'User updated successfully!',
          duration: 3000
        });
      } else {
        // Create new user
        await createUser(formData as Omit<User, 'id'>);
        addToast({
          type: 'success',
          title: 'Success',
          message: 'User created successfully!',
          duration: 3000
        });
      }

      onSubmit(formData as Omit<User, 'id'> | Partial<User>);
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} user:`, error);
      addToast({
        type: 'error',
        title: 'Error',
        message: `Failed to ${isEditMode ? 'update' : 'create'} user. Please try again.`,
        duration: 5000
      });
    }
  };

  return (
    <div style={{ 
      backgroundColor: '#fff', 
      padding: '20px', 
      borderRadius: '8px', 
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      border: '1px solid #e9ecef',
      maxWidth: '600px',
      margin: '0 auto'
    }}>
      <h2 style={{ 
        margin: '0 0 20px 0', 
        fontSize: '1.25rem', 
        fontWeight: 'bold',
        color: '#333'
      }}>
        {isEditMode ? 'Edit User' : 'Create New User'}
      </h2>
      

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: 'bold',
            color: '#495057'
          }}>
            User Name *
          </label>
          <input
            type="text"
            value={formData.name || ''}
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

        <div style={{ marginBottom: '20px' }}>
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
            value={formData.telegram_chat_id || ''}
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
          <div style={{ 
            fontSize: '0.8rem', 
            color: '#6c757d',
            marginTop: '4px'
          }}>
            Optional: For receiving notifications via Telegram
          </div>
        </div>

        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button
            type="button"
            onClick={onCancel}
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
            type="submit"
            disabled={loading}
            style={{
              padding: '8px 16px',
              backgroundColor: loading ? '#6c757d' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem'
            }}
          >
            {loading ? (isEditMode ? 'Updating...' : 'Creating...') : isEditMode ? 'Update User' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;