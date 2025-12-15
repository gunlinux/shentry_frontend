import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const SidebarNavigation: React.FC = () => {
  const location = useLocation();

  // Define navigation items
  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/projects', label: 'Projects' },
    { path: '/events', label: 'Events' },
    { path: '/users', label: 'Users' },
  ];

  // Function to check if the current path matches the nav item
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div style={{
      width: '250px',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh',
      borderRight: '1px solid #dee2e6',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Logo/Brand Area */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid #dee2e6',
        fontWeight: 'bold',
        fontSize: '1.2rem',
        color: '#333',
        backgroundColor: '#fff'
      }}>
        Resentry
      </div>
      
      {/* Navigation Items */}
      <nav style={{ flex: 1, paddingTop: '1rem' }}>
        <ul style={{
          listStyle: 'none',
          padding: 0,
          margin: 0
        }}>
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                style={{
                  display: 'block',
                  padding: '12px 20px',
                  textDecoration: 'none',
                  color: isActive(item.path) ? '#007bff' : '#495057',
                  backgroundColor: isActive(item.path) ? 'rgba(0, 123, 255, 0.1)' : 'transparent',
                  borderLeft: isActive(item.path) ? '4px solid #007bff' : '4px solid transparent',
                  fontWeight: isActive(item.path) ? 'bold' : 'normal',
                  transition: 'all 0.2s ease-in-out'
                }}
                onMouseOver={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.backgroundColor = '#e9ecef';
                    e.currentTarget.style.color = '#007bff';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isActive(item.path)) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#495057';
                  }
                }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* User Profile Section */}
      <div style={{
        padding: '20px',
        borderTop: '1px solid #dee2e6',
        backgroundColor: '#fff',
        marginTop: 'auto'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#007bff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold'
          }}>
            U
          </div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>User Name</div>
            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>Admin</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SidebarNavigation;