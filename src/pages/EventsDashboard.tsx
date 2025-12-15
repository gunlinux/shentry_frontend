import React, { useState, useEffect, useCallback } from 'react';
import { useEventsStore } from '../store/eventsStore';
import { useProjectsStore } from '../store/projectsStore';
import EventDisplay from '../components/EventDisplay';
import PaginationControls from '../components/PaginationControls';
import { debounce } from '../utils/debounce';

// Define filter options interface
interface EventFilters {
  projectId: string;
  dateFrom: string;
  dateTo: string;
  eventType: string;
  searchQuery: string;
  level: string;
  dsn: string;
}

const EventsDashboard: React.FC = () => {
  const {
    events,
    pagination,
    filters: storeFilters,
    setFilters: setStoreFilters,
    fetchEvents,
    clearFilters
  } = useEventsStore();

  const { projects, fetchProjects } = useProjectsStore();

  const [localFilters, setLocalFilters] = useState<EventFilters>({
    projectId: storeFilters.projectId ? storeFilters.projectId.toString() : '',
    dateFrom: storeFilters.dateFrom || '',
    dateTo: storeFilters.dateTo || '',
    eventType: storeFilters.eventType || '',
    searchQuery: storeFilters.searchTerm || '',
    level: storeFilters.level || '',
    dsn: storeFilters.dsn || ''
  });

  useEffect(() => {
    // Fetch projects to populate the project filter dropdown
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    // Initialize with default filters if needed
    fetchEvents();
  }, [fetchEvents]);

  // Update local filters when store filters change
  useEffect(() => {
    setLocalFilters({
      projectId: storeFilters.projectId ? storeFilters.projectId.toString() : '',
      dateFrom: storeFilters.dateFrom || '',
      dateTo: storeFilters.dateTo || '',
      eventType: storeFilters.eventType || '',
      searchQuery: storeFilters.searchTerm || '',
      level: storeFilters.level || '',
      dsn: storeFilters.dsn || ''
    });
  }, [storeFilters]);

  const handleFilterChange = (field: keyof EventFilters, value: string) => {
    setLocalFilters(prev => ({
      ...prev,
      [field]: value
    }));

    // Apply debounced filtering only for search query changes
    if (field === 'searchQuery') {
      debouncedApplyFilters();
    }
  };

  // Create a debounced version of applyFilters
  const debouncedApplyFilters = useCallback(
    debounce(() => {
      setStoreFilters({
        projectId: localFilters.projectId ? Number(localFilters.projectId) : undefined,
        dateFrom: localFilters.dateFrom || undefined,
        dateTo: localFilters.dateTo || undefined,
        eventType: localFilters.eventType || undefined,
        searchTerm: localFilters.searchQuery || undefined,
        level: localFilters.level || undefined,
        dsn: localFilters.dsn || undefined
      });
    }, 300), // 300ms debounce delay
    [localFilters, setStoreFilters]
  );

  // Normal applyFilters function for immediate application (like when clicking Apply button)
  const applyFilters = () => {
    setStoreFilters({
      projectId: localFilters.projectId ? Number(localFilters.projectId) : undefined,
      dateFrom: localFilters.dateFrom || undefined,
      dateTo: localFilters.dateTo || undefined,
      eventType: localFilters.eventType || undefined,
      searchTerm: localFilters.searchQuery || undefined,
      level: localFilters.level || undefined,
      dsn: localFilters.dsn || undefined
    });
  };

  const resetFilters = () => {
    setLocalFilters({
      projectId: '',
      dateFrom: '',
      dateTo: '',
      eventType: '',
      searchQuery: '',
      level: '',
      dsn: ''
    });
    clearFilters();
  };

  // Calculate unique project IDs for the filter dropdown
  const uniqueProjectIds = Array.from(new Set(events.map(event => event.project_id.toString())));

  // Get project name for the selected filter
  const selectedProjectName = projects.find(p => p.id === storeFilters.projectId)?.name || '';

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ 
          fontSize: '1.75rem', 
          fontWeight: 'bold', 
          color: '#333',
          margin: 0
        }}>
          Events Dashboard
        </h1>
        <p style={{ 
          color: '#6c757d', 
          margin: '8px 0 0 0' 
        }}>
          View and filter all captured events from your projects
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
            {events.length}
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
            {uniqueProjectIds.length}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            Projects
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
            {storeFilters.projectId ?
              events.filter(e => e.project_id === storeFilters.projectId).length :
              'N/A'}
          </div>
          <div style={{ color: '#495057', fontSize: '0.9rem' }}>
            {storeFilters.projectId ? `Events for ${selectedProjectName}` : 'Filtered Events'}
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
            Events
          </h2>
        </div>

        {/* Advanced Filter Controls */}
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
              Filter by Project
            </label>
            <select
              value={localFilters.projectId}
              onChange={(e) => handleFilterChange('projectId', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            >
              <option value="">All Projects</option>
              {projects.map(project => (
                <option key={project.id} value={project.id.toString()}>
                  {project.name} (ID: {project.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#495057'
            }}>
              Filter by Date (From)
            </label>
            <input
              type="date"
              value={localFilters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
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
              Filter by Date (To)
            </label>
            <input
              type="date"
              value={localFilters.dateTo}
              onChange={(e) => handleFilterChange('dateTo', e.target.value)}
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
              Filter by Type
            </label>
            <select
              value={localFilters.eventType}
              onChange={(e) => handleFilterChange('eventType', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            >
              <option value="">All Types</option>
              <option value="error">Error</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="debug">Debug</option>
            </select>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#495057'
            }}>
              Search Events
            </label>
            <input
              type="text"
              value={localFilters.searchQuery}
              onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
              placeholder="Search events..."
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
              Filter by Level
            </label>
            <select
              value={localFilters.level}
              onChange={(e) => handleFilterChange('level', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ced4da',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
            >
              <option value="">All Levels</option>
              <option value="debug">Debug</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#495057'
            }}>
              Filter by DSN
            </label>
            <input
              type="text"
              value={localFilters.dsn}
              onChange={(e) => handleFilterChange('dsn', e.target.value)}
              placeholder="Enter DSN"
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

        {/* Filter Actions */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px',
          marginBottom: '20px'
        }}>
          <button
            onClick={resetFilters}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Reset Filters
          </button>
          <button
            onClick={applyFilters}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Apply Filters
          </button>
        </div>

        {/* Events List */}
        <EventDisplay filteredEvents={events.filter(event =>
          (!storeFilters.projectId || event.project_id.toString() === String(storeFilters.projectId)) &&
          (!storeFilters.level || !storeFilters.level.trim() || (event.items && event.items.some(item =>
            item.type && item.type.toLowerCase().includes(storeFilters.level!.toLowerCase())))) &&
          (!storeFilters.dsn || !storeFilters.dsn.trim() || (event.dsn && event.dsn.toLowerCase().includes(storeFilters.dsn.toLowerCase())))
        )} />
        
        {/* Pagination */}
        <PaginationControls
          currentPage={pagination.page}
          totalPages={Math.ceil(pagination.total / pagination.limit)}
          onPageChange={(page) => {
            // In a real implementation, we'd update the store with the new page
            console.log(`Changing to page ${page}`);
          }}
          hasNext={pagination.page < Math.ceil(pagination.total / pagination.limit)}
          hasPrev={pagination.page > 1}
        />
      </div>
    </div>
  );
};

export default EventsDashboard;