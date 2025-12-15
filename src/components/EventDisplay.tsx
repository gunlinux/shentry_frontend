import React, { useState } from 'react';
import { EnvelopeResponse } from '../types';
import { useEventsStore } from '../store/eventsStore';
import Skeleton from './Skeleton';
import VirtualizedList from './VirtualizedList';

interface EventDisplayProps {
  eventId?: number; // If provided, shows a single event; otherwise shows a list
  filteredEvents?: EnvelopeResponse[]; // If provided, shows these events instead of all events
}

const EventDisplay: React.FC<EventDisplayProps> = ({ eventId, filteredEvents }) => {
  const { events: allEvents, loading, error } = useEventsStore();
  const [expandedEventId, setExpandedEventId] = useState<number | null>(null);

  // If filteredEvents is provided, use those; otherwise, if eventId is provided, filter to show only that event; otherwise show all events
  const eventsToDisplay = filteredEvents
    ? filteredEvents
    : eventId
      ? allEvents.filter(event => event.id === eventId)
      : allEvents;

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
            Events
          </h2>
        </div>
        <div style={{ padding: '20px' }}>
          {/* Render skeleton placeholders for events */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="60%" />
            </div>
            <Skeleton height="16px" width="40%" />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="60%" />
            </div>
            <Skeleton height="16px" width="40%" />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px' }}>
              <Skeleton height="20px" width="60%" />
            </div>
            <Skeleton height="16px" width="40%" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Error loading events: {error}
        </div>
      </div>
    );
  }

  const toggleEventDetails = (id: number) => {
    setExpandedEventId(expandedEventId === id ? null : id);
  };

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
          {eventId ? 'Event Details' : 'Events'}
        </h2>
      </div>

      {eventsToDisplay.length === 0 ? (
        <div style={{
          padding: '40px',
          textAlign: 'center',
          color: '#6c757d'
        }}>
          {eventId
            ? 'Event not found.'
            : 'No events found. Events will appear here when captured by your projects.'}
        </div>
      ) : (
        // Only use virtualized list when not showing a single event
        !eventId ? (
          <VirtualizedList
            items={eventsToDisplay}
            itemHeight={150} // Approximate height of each event item
            containerHeight={600} // Height of the scroll container
            renderItem={(event) => (
              <div
                key={event.id}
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
                <div
                  style={{
                    padding: '16px 20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer'
                  }}
                  onClick={() => toggleEventDetails(event.id)}
                >
                  <div>
                    <div style={{
                      fontWeight: 'bold',
                      color: '#333',
                      marginBottom: '4px'
                    }}>
                      Event #{event.id} - {event.event_id || 'N/A'}
                    </div>
                    <div style={{
                      fontSize: '0.85rem',
                      color: '#6c757d'
                    }}>
                      Project ID: {event.project_id} | Sent: {event.sent_at || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{
                      padding: '4px 8px',
                      backgroundColor: expandedEventId === event.id ? '#007bff' : '#e9ecef',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      color: expandedEventId === event.id ? 'white' : '#495057'
                    }}>
                      {expandedEventId === event.id ? 'Hide' : 'Show'} Details
                    </span>
                  </div>
                </div>

                {expandedEventId === event.id && (
                  <div style={{
                    padding: '0 20px 20px',
                    borderTop: '1px solid #e9ecef',
                    backgroundColor: '#f8f9fa'
                  }}>
                    <div style={{
                      marginBottom: '12px'
                    }}>
                      <h4 style={{
                        margin: '0 0 8px 0',
                        color: '#333',
                        fontSize: '1rem'
                      }}>
                        Event Details
                      </h4>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '12px'
                      }}>
                        <div>
                          <strong>Project ID:</strong> {event.project_id}
                        </div>
                        <div>
                          <strong>Event ID:</strong> {event.event_id || 'N/A'}
                        </div>
                        <div>
                          <strong>Sent At:</strong> {event.sent_at || 'N/A'}
                        </div>
                        <div>
                          <strong>DSN:</strong> {event.dsn || 'N/A'}
                        </div>
                      </div>
                    </div>

                    {event.items && event.items.length > 0 && (
                      <div>
                        <h4 style={{
                          margin: '0 0 8px 0',
                          color: '#333',
                          fontSize: '1rem'
                        }}>
                          Event Items
                        </h4>
                        <div style={{
                          maxHeight: '200px',
                          overflowY: 'auto',
                          backgroundColor: '#fff',
                          border: '1px solid #dee2e6',
                          borderRadius: '4px',
                          padding: '12px',
                          fontFamily: 'monospace',
                          fontSize: '0.85rem',
                          color: '#495057'
                        }}>
                          {JSON.stringify(event.items, null, 2)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          />
        ) : (
          // Fallback to regular rendering for single events
          <div>
            {eventsToDisplay.map((event) => (
              <div
                key={event.id}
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
                <div
                  style={{
                    padding: '16px 20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer'
                  }}
                  onClick={() => toggleEventDetails(event.id)}
                >
                  <div>
                    <div style={{
                      fontWeight: 'bold',
                      color: '#333',
                      marginBottom: '4px'
                    }}>
                      Event #{event.id} - {event.event_id || 'N/A'}
                    </div>
                    <div style={{
                      fontSize: '0.85rem',
                      color: '#6c757d'
                    }}>
                      Project ID: {event.project_id} | Sent: {event.sent_at || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span style={{
                      padding: '4px 8px',
                      backgroundColor: expandedEventId === event.id ? '#007bff' : '#e9ecef',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      color: expandedEventId === event.id ? 'white' : '#495057'
                    }}>
                      {expandedEventId === event.id ? 'Hide' : 'Show'} Details
                    </span>
                  </div>
                </div>

                {expandedEventId === event.id && (
                  <div style={{
                    padding: '0 20px 20px',
                    borderTop: '1px solid #e9ecef',
                    backgroundColor: '#f8f9fa'
                  }}>
                    <div style={{
                      marginBottom: '12px'
                    }}>
                      <h4 style={{
                        margin: '0 0 8px 0',
                        color: '#333',
                        fontSize: '1rem'
                      }}>
                        Event Details
                      </h4>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '12px'
                      }}>
                        <div>
                          <strong>Project ID:</strong> {event.project_id}
                        </div>
                        <div>
                          <strong>Event ID:</strong> {event.event_id || 'N/A'}
                        </div>
                        <div>
                          <strong>Sent At:</strong> {event.sent_at || 'N/A'}
                        </div>
                        <div>
                          <strong>DSN:</strong> {event.dsn || 'N/A'}
                        </div>
                      </div>
                    </div>

                    {event.items && event.items.length > 0 && (
                      <div>
                        <h4 style={{
                          margin: '0 0 8px 0',
                          color: '#333',
                          fontSize: '1rem'
                        }}>
                          Event Items
                        </h4>
                        <div style={{
                          maxHeight: '200px',
                          overflowY: 'auto',
                          backgroundColor: '#fff',
                          border: '1px solid #dee2e6',
                          borderRadius: '4px',
                          padding: '12px',
                          fontFamily: 'monospace',
                          fontSize: '0.85rem',
                          color: '#495057'
                        }}>
                          {JSON.stringify(event.items, null, 2)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default EventDisplay;