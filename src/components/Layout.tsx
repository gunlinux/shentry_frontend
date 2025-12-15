import { useState, useEffect } from 'react';
import SidebarNavigation from './SidebarNavigation';
import TopNavigationBar from './TopNavigationBar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isMobile, setIsMobile] = useState(false);

  // Check for mobile view and handle responsiveness
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Initial check
    checkIfMobile();

    // Add event listener for window resize
    window.addEventListener('resize', checkIfMobile);

    // Clean up event listener
    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);


  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa'
    }}>
      {/* Top Navigation Bar */}
      <header>
        <TopNavigationBar />
      </header>

      {/* Main Content Area */}
      <div style={{
        display: 'flex',
        flex: 1,
        backgroundColor: '#f8f9fa'
      }}>
        {/* Sidebar - Show based on mobile state */}
        <aside style={{
          display: isMobile ? 'none' : 'block',
        }}>
          <SidebarNavigation />
        </aside>

        {/* Main Content */}
        <main style={{
          flex: 1,
          padding: '20px',
          maxWidth: '100%',
          backgroundColor: '#fff',
          margin: isMobile ? '10px' : '20px',
          borderRadius: '4px',
          minHeight: 'calc(100vh - 120px)' // Account for header and margins
        }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;