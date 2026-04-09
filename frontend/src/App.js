import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminTasks from './pages/admin/Tasks';
import AdminUsers from './pages/admin/Users';
import AdminSubjects from './pages/admin/Subjects';
import AdminReports from './pages/admin/Reports';
// Add this import with other creator pages
import CreatorCourses from './pages/creator/Courses';

// In the Creator Routes section, add:
<Route path="/courses" element={<CreatorCourses />} />
// Creator Pages
import CreatorDashboard from './pages/creator/Dashboard';
import CreatorTasks from './pages/creator/Tasks';
import CreatorProfile from './pages/creator/Profile';
import CreatorTaskDetail from './pages/creator/TaskDetail';

// Layouts
import AdminLayout from './components/Layout/AdminLayout';
import CreatorLayout from './components/Layout/CreatorLayout';

// Loading component
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
  </div>
);

// Role-based routing component
const RoleBasedRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Admin Routes
  if (user.role === 'admin') {
    return (
      <AdminLayout>
        <Routes>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/dashboard" element={<AdminDashboard />} />
          <Route path="/tasks" element={<AdminTasks />} />
          <Route path="/users" element={<AdminUsers />} />
          <Route path="/subjects" element={<AdminSubjects />} />
          <Route path="/reports" element={<AdminReports />} />
          <Route path="/profile" element={<div>Admin Profile</div>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AdminLayout>
    );
  }

  // Creator Routes
  return (
    <CreatorLayout>
      <Routes>
        <Route path="/" element={<CreatorDashboard />} />
        <Route path="/dashboard" element={<CreatorDashboard />} />
        <Route path="/tasks" element={<CreatorTasks />} />
        <Route path="/tasks/:id" element={<CreatorTaskDetail />} />
        <Route path="/profile" element={<CreatorProfile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CreatorLayout>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <Routes>
          {/* Public routes - these are shown first */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected routes - only accessible after login */}
          <Route path="/*" element={<RoleBasedRoutes />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;