import React from 'react';
import { Project } from '../types';
import { useNavigate } from 'react-router-dom';
import { useProjectsStore } from '../store/projectsStore';
import Skeleton from './Skeleton';

interface ProjectListProps {
  onEdit?: (project: Project) => void;
  onDelete?: (id: number) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ onEdit, onDelete }) => {
  const { projects, loading, error } = useProjectsStore();
  const navigate = useNavigate();

  const handleViewDetails = (projectId: number) => {
    navigate(`/projects/${projectId}`);
  };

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
            Projects
          </h2>
        </div>
        <div style={{ padding: '20px' }}>
          {/* Render skeleton placeholders for projects */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="40%" />
            </div>
            <Skeleton height="16px" width="30%" />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="40%" />
            </div>
            <Skeleton height="16px" width="30%" />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="40%" />
            </div>
            <Skeleton height="16px" width="30%" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Error loading projects: {error}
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
          Projects
        </h2>
      </div>

      {projects.length === 0 ? (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          color: '#6c757d' 
        }}>
          No projects found. Create your first project to get started.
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
                  Language
                </th>
                <th style={{
                  padding: '12px 20px',
                  textAlign: 'left',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Key
                </th>
                <th style={{
                  padding: '12px 20px',
                  textAlign: 'left',
                  fontWeight: 'bold',
                  color: '#495057'
                }}>
                  Events Count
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
              {projects.map((project) => (
                <tr 
                  key={project.id}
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
                    <button
                      onClick={() => handleViewDetails(project.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#007bff',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        padding: 0,
                        fontSize: 'inherit'
                      }}
                    >
                      {project.name}
                    </button>
                  </td>
                  <td style={{
                    padding: '12px 20px',
                    color: '#495057'
                  }}>
                    {project.lang}
                  </td>
                  <td style={{
                    padding: '12px 20px',
                    color: '#6c757d',
                    fontFamily: 'monospace',
                    fontSize: '0.9em'
                  }}>
                    {project.key}
                  </td>
                  <td style={{
                    padding: '12px 20px',
                    color: '#495057'
                  }}>
                    {Math.floor(Math.random() * 100)} {/* Placeholder for events count */}
                  </td>
                  <td style={{
                    padding: '12px 20px',
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <button
                      onClick={() => onEdit && onEdit(project)}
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
                      onClick={() => onDelete && onDelete(project.id)}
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

export default ProjectList;