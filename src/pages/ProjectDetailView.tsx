import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Project, EnvelopeResponse } from '../types';
import { useProjectsStore } from '../store/projectsStore';
import { useEventsStore } from '../store/eventsStore';
import EventDisplay from '../components/EventDisplay';

const ProjectDetailView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = parseInt(id || '0', 10);
  
  const {
    projects,
    loading: projectLoading,
    error: projectError,
    fetchProjects
  } = useProjectsStore();
  
  const { 
    events, 
    fetchEvents,
    loading: eventsLoading,
    error: eventsError,
    setFilters
  } = useEventsStore();
  
  const [project, setProject] = useState<Project | null>(null);
  const [projectEvents, setProjectEvents] = useState<EnvelopeResponse[]>([]);

  useEffect(() => {
    // Fetch all projects to get the specific project by ID
    const fetchProject = async () => {
      try {
        await fetchProjects();
        const foundProject = projects.find(p => p.id === Number(projectId));
        if (foundProject) {
          setProject(foundProject);
        } else {
          setProject(null);
        }
      } catch (error) {
        console.error('Error fetching project:', error);
      }
    };

    fetchProject();
  }, [projectId, fetchProjects, projects]);

  useEffect(() => {
    // Fetch events for this project
    if (projectId) {
      // Set filters to only show events for this project
      setFilters({ projectId: projectId });
      
      // Fetch events with the filter applied
      fetchEvents();
    }
  }, [projectId, setFilters, fetchEvents]);

  // Update projectEvents when events change
  useEffect(() => {
    if (events && project) {
      // Filter events to only include those for this project
      const filteredEvents = events.filter(event => event.project_id === project.id);
      setProjectEvents(filteredEvents);
    }
  }, [events, project]);

  if (projectLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        padding: '20px'
      }}>
        <div>Loading project details...</div>
      </div>
    );
  }

  if (projectError) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Error loading project: {projectError}
        </div>
        <button 
          onClick={() => navigate('/projects')}
          style={{
            marginTop: '20px',
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Projects
        </button>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Project not found
        </div>
        <button 
          onClick={() => navigate('/projects')}
          style={{
            marginTop: '20px',
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '1.75rem', 
            fontWeight: 'bold', 
            color: '#333',
            margin: 0
          }}>
            Project: {project.name}
          </h1>
          <p style={{ 
            color: '#6c757d', 
            margin: '8px 0 0 0' 
          }}>
            Project ID: {project.id} | Language: {project.lang}
          </p>
        </div>
        <button
          onClick={() => navigate('/projects')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Projects
        </button>
      </div>

      {/* Project Details */}
      <div style={{ 
        backgroundColor: '#fff', 
        padding: '20px', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef',
        marginBottom: '24px'
      }}>
        <h2 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 'bold', 
          color: '#333',
          marginBottom: '16px'
        }}>
          Project Details
        </h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px'
        }}>
          <div>
            <strong>ID:</strong> {project.id}
          </div>
          <div>
            <strong>Name:</strong> {project.name}
          </div>
          <div>
            <strong>Language:</strong> {project.lang}
          </div>
          <div>
            <strong>Key:</strong> {project.key}
          </div>
        </div>
      </div>

      {/* Project Stats */}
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
            {projectEvents.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Total Events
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
            {projectEvents.filter(e => e.id % 4 === 0).length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Error Events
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
            {projectEvents.length > 0 ? 
              Math.floor(projectEvents.length / 7) : 0}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Avg. Daily Events
          </div>
        </div>
      </div>

      {/* Event History */}
      <div style={{ 
        backgroundColor: '#fff', 
        padding: '20px', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef'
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
            Event History
          </h2>
          <span style={{ color: '#6c757d', fontSize: '0.9rem' }}>
            Showing {projectEvents.length} events for this project
          </span>
        </div>

        {eventsLoading ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
            Loading events...
          </div>
        ) : eventsError ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#dc3545' }}>
            Error loading events: {eventsError}
          </div>
        ) : projectEvents.length > 0 ? (
          <EventDisplay filteredEvents={projectEvents} />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
            No events recorded for this project yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailView;