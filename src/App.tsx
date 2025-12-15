import './App.css';
import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ErrorProvider } from './contexts/ErrorContext';
import { ToastProvider } from './contexts/ToastContext';
import FallbackUI from './components/FallbackUI'; // Import our fallback UI
import ProtectedRoute from './components/ProtectedRoute';
import TokenRefreshIndicator from './components/TokenRefreshIndicator';
import ErrorDisplay from './components/ErrorDisplay';
import ToastDisplay from './components/ToastDisplay';
import Layout from './components/Layout';

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Login = lazy(() => import('./pages/Login'));
const ProjectsDashboard = lazy(() => import('./pages/ProjectsDashboard'));
const EventsDashboard = lazy(() => import('./pages/EventsDashboard'));
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'));
const ProjectDetailView = lazy(() => import('./pages/ProjectDetailView'));
const EventDetailView = lazy(() => import('./pages/EventDetailView'));
const UserProfilePage = lazy(() => import('./pages/UserProfilePage'));

function App() {
  return (
    <ErrorProvider>
      <ToastProvider>
        <div className="App">
          <TokenRefreshIndicator />
          <ErrorDisplay position="top-right" />
          <ToastDisplay position="top-right" />
          <Suspense fallback={<FallbackUI />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/projects" element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectsDashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/projects/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <ProjectDetailView />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/events" element={
                <ProtectedRoute>
                  <Layout>
                    <EventsDashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/events/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <EventDetailView />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute>
                  <Layout>
                    <UserManagementPage />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout>
                    <UserProfilePage />
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
          </Suspense>
        </div>
      </ToastProvider>
    </ErrorProvider>
  );
}

export default App;