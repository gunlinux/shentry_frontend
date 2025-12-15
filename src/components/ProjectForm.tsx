import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { useProjectsStore } from '../store/projectsStore';
import { validateProject, ValidationErrors } from '../utils/validation';
import { useToast } from '../contexts/ToastContext';

interface ProjectFormProps {
  project?: Project; // If provided, the form is in edit mode
  onSubmit: (project: Omit<Project, 'id'> | Partial<Project>) => void;
  onCancel: () => void;
  loading?: boolean;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ project, onSubmit, onCancel, loading = false }) => {
  const { createProject, updateProject } = useProjectsStore();
  const { addToast } = useToast();
  const isEditMode = !!project;

  const [formData, setFormData] = useState<Omit<Project, 'id'> | Partial<Project>>({
    name: project?.name || '',
    lang: project?.lang || '',
    key: project?.key || ''
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        lang: project.lang || '',
        key: project.key || ''
      });
    } else {
      setFormData({
        name: '',
        lang: '',
        key: ''
      });
    }
  }, [project]);

  const handleInputChange = (field: keyof Project, value: string) => {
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
    const errors = validateProject({
      name: (formData.name as string) || '',
      lang: (formData.lang as string) || '',
      key: (formData.key as string) || ''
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
      if (isEditMode && project) {
        // Update existing project
        await updateProject(project.id, formData as Partial<Project>);
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Project updated successfully!',
          duration: 3000
        });
      } else {
        // Create new project
        await createProject(formData as Omit<Project, 'id'>);
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Project created successfully!',
          duration: 3000
        });
      }

      onSubmit(formData as Omit<Project, 'id'> | Partial<Project>);
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} project:`, error);
      addToast({
        type: 'error',
        title: 'Error',
        message: `Failed to ${isEditMode ? 'update' : 'create'} project. Please try again.`,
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
        {isEditMode ? 'Edit Project' : 'Create New Project'}
      </h2>
      

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: 'bold',
            color: '#495057'
          }}>
            Project Name *
          </label>
          <input
            type="text"
            value={formData.name || ''}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Enter project name"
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

        <div style={{ marginBottom: '16px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: 'bold',
            color: '#495057'
          }}>
            Language *
          </label>
          <input
            type="text"
            value={formData.lang || ''}
            onChange={(e) => handleInputChange('lang', e.target.value)}
            placeholder="e.g., JavaScript, Python"
            style={{
              width: '100%',
              padding: '8px 12px',
              border: validationErrors.lang ? '1px solid #dc3545' : '1px solid #ced4da',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          />
          {validationErrors.lang && (
            <div style={{ 
              color: '#dc3545', 
              fontSize: '0.8rem', 
              marginTop: '4px' 
            }}>
              {validationErrors.lang}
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
            Project Key *
          </label>
          <input
            type="text"
            value={formData.key || ''}
            onChange={(e) => handleInputChange('key', e.target.value)}
            placeholder="Enter project key (unique identifier)"
            style={{
              width: '100%',
              padding: '8px 12px',
              border: validationErrors.key ? '1px solid #dc3545' : '1px solid #ced4da',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          />
          {validationErrors.key && (
            <div style={{ 
              color: '#dc3545', 
              fontSize: '0.8rem', 
              marginTop: '4px' 
            }}>
              {validationErrors.key}
            </div>
          )}
          <div style={{ 
            fontSize: '0.8rem', 
            color: '#6c757d',
            marginTop: '4px'
          }}>
            The key can only contain letters, numbers, underscores, and hyphens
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
            {loading ? (isEditMode ? 'Updating...' : 'Creating...') : isEditMode ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectForm;