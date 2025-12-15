import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEventsStore } from '../store/eventsStore';

const EventDetailView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const eventId = parseInt(id || '0', 10);

  const {
    currentEvent: event,
    fetchEventById,
    loading,
    error
  } = useEventsStore();

  useEffect(() => {
    // Fetch the specific event by ID
    const fetchEvent = async () => {
      try {
        await fetchEventById(eventId);
      } catch (err) {
        console.error('Error fetching event:', err);
      }
    };

    fetchEvent();
  }, [eventId, fetchEventById]);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        padding: '20px'
      }}>
        <div>Loading event details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Error loading event: {error}
        </div>
        <button 
          onClick={() => navigate('/events')}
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
          Back to Events
        </button>
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: '#dc3545', textAlign: 'center' }}>
          Event not found
        </div>
        <button 
          onClick={() => navigate('/events')}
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
          Back to Events
        </button>
      </div>
    );
  }

  // Format the timestamp for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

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
            Event: #{event.id}
          </h1>
          <p style={{ 
            color: '#6c757d', 
            margin: '8px 0 0 0' 
          }}>
            Event ID: {event.event_id} | Project: {event.project_id}
          </p>
        </div>
        <button
          onClick={() => navigate('/events')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Back to Events
        </button>
      </div>

      {/* Event Summary */}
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
          Event Summary
        </h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px'
        }}>
          <div>
            <strong>Event ID:</strong> {event.event_id || 'N/A'}
          </div>
          <div>
            <strong>Project ID:</strong> {event.project_id}
          </div>
          <div>
            <strong>Sent At:</strong> {formatDate(event.sent_at)}
          </div>
          <div>
            <strong>DSN:</strong> {event.dsn || 'N/A'}
          </div>
        </div>
      </div>

      {/* Event Payload */}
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
          Event Payload
        </h2>
        
        {event.items && event.items.length > 0 ? (
          <div>
            <div style={{
              fontFamily: 'monospace',
              fontSize: '0.9rem',
              padding: '16px',
              backgroundColor: '#f8f9fa',
              border: '1px solid #e9ecef',
              borderRadius: '4px',
              overflowX: 'auto',
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              {JSON.stringify(event.items, null, 2)}
            </div>
            <div style={{ 
              marginTop: '16px',
              textAlign: 'right'
            }}>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(event.items, null, 2));
                }}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#17a2b8',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        ) : (
          <div style={{ 
            padding: '20px', 
            textAlign: 'center', 
            color: '#6c757d',
            fontStyle: 'italic'
          }}>
            No payload data available for this event.
          </div>
        )}
      </div>

      {/* Additional Event Information */}
      {event.sent_at && (
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '20px', 
          borderRadius: '8px', 
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef'
        }}>
          <h2 style={{ 
            fontSize: '1.25rem', 
            fontWeight: 'bold', 
            color: '#333',
            marginBottom: '16px'
          }}>
            Additional Information
          </h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '20px'
          }}>
            <div>
              <strong>Time Since Event:</strong> 
              <div style={{ marginTop: '4px', color: '#6c757d' }}>
                {Math.floor((Date.now() - new Date(event.sent_at).getTime()) / (1000 * 60 * 60))} hours ago
              </div>
            </div>
            <div>
              <strong>Payload Size:</strong> 
              <div style={{ marginTop: '4px', color: '#6c757d' }}>
                {event.items ? JSON.stringify(event.items).length : 0} characters
              </div>
            </div>
            <div>
              <strong>Item Count:</strong> 
              <div style={{ marginTop: '4px', color: '#6c757d' }}>
                {event.items ? event.items.length : 0} items
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetailView;