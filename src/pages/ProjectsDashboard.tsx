import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { useProjectsStore } from '../store/projectsStore';
import ProjectList from '../components/ProjectList';
import { validateProject, ValidationErrors } from '../utils/validation';

// Define filter options interface
interface ProjectFilters {
  name: string;
  lang: string;
}

const ProjectsDashboard: React.FC = () => {
  const {
    projects,
    fetchProjects,
    createProject,
    deleteProject
  } = useProjectsStore();

  const [filters, setFilters] = useState<ProjectFilters>({
    name: '',
    lang: ''
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProject, setNewProject] = useState<Omit<Project, 'id'> & { id?: number }>({
    name: '',
    lang: '',
    key: ''
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  // Available languages for filtering
  const availableLanguages = Array.from(
    new Set(projects.map(project => project.lang))
  ).filter(lang => lang);

  // Apply filters to projects
  const filteredProjects = projects.filter(project => {
    const matchesName = project.name.toLowerCase().includes(filters.name.toLowerCase());
    const matchesLang = !filters.lang || project.lang === filters.lang;
    return matchesName && matchesLang;
  });

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleFilterChange = (field: keyof ProjectFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleValidation = () => {
    const errors = validateProject(newProject as { name: string; lang: string; key: string });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateProject = async () => {
    if (!handleValidation()) {
      return; // Don't submit if validation fails
    }

    try {
      await createProject(newProject as Omit<Project, 'id'>);
      setNewProject({ name: '', lang: '', key: '' });
      setValidationErrors({}); // Clear validation errors
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const handleEdit = (project: Project) => {
    // In a real implementation, this would open an edit modal/form
    console.log('Edit project:', project);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await deleteProject(id);
      } catch (error) {
        console.error('Error deleting project:', error);
      }
    }
  };

  const handleInputChange = (field: keyof Project, value: string) => {
    setNewProject(prev => ({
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
          Projects Dashboard
        </h1>
        <p style={{
          color: '#6c757d',
          margin: '8px 0 0 0'
        }}>
          Manage all your projects and their configurations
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
            {projects.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Total Projects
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
            {availableLanguages.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Languages Used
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
            {filteredProjects.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Filtered Projects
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
            Projects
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
            {showCreateForm ? 'Cancel' : 'Create Project'}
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
              placeholder="Search projects..."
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
              Filter by Language
            </label>
            <select
              value={filters.lang}
              onChange={(e) => handleFilterChange('lang', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            >
              <option value="">All Languages</option>
              {availableLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Create Project Form */}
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
              Create New Project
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
                  Project Name
                </label>
                <input
                  type="text"
                  value={newProject.name}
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

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Language
                </label>
                <input
                  type="text"
                  value={newProject.lang}
                  onChange={(e) => handleInputChange('lang', e.target.value)}
                  placeholder="e.g., JavaScript"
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

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Project Key
                </label>
                <input
                  type="text"
                  value={newProject.key}
                  onChange={(e) => handleInputChange('key', e.target.value)}
                  placeholder="Enter project key"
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
              </div>
            </div>
            <div style={{
              marginTop: '16px',
              textAlign: 'right'
            }}>
              <button
                onClick={handleCreateProject}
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
                Create Project
              </button>
            </div>
          </div>
        )}

        {/* Projects List */}
        <ProjectList
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default ProjectsDashboard;