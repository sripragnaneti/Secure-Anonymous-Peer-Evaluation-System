import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import OTPVerification from './pages/OTPVerification';
import StudentDashboard from './pages/Dashboard/StudentDashboard';
import FacultyDashboard from './pages/Dashboard/FacultyDashboard';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import AttemptExam from './pages/Exam/AttemptExam';
import PeerEvaluation from './pages/Exam/PeerEvaluation';
import CreateExam from './pages/Faculty/CreateExam';
import ViewResults from './pages/Faculty/ViewResults';
import AccessDenied from './pages/Error/AccessDenied';

const AppContent = () => {
  const { user } = useAuth();

  return (
    <Router>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<OTPVerification />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        {/* Home Redirect based on role */}
        <Route path="/" element={
          user ? <Navigate to={`/${(user.role || 'student').toLowerCase()}/dashboard`} replace /> : <Navigate to="/login" replace />
        } />

        {/* Student Routes */}
        <Route path="/student/*" element={
          <ProtectedRoute allowedRoles={['STUDENT']}>
            <Routes>
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="attempt/:examId" element={<AttemptExam />} />
              <Route path="evaluate/:evalId" element={<PeerEvaluation />} />
            </Routes>
          </ProtectedRoute>
        } />

        {/* Faculty Routes */}
        <Route path="/faculty/*" element={
          <ProtectedRoute allowedRoles={['FACULTY']}>
            <Routes>
              <Route path="dashboard" element={<FacultyDashboard />} />
              <Route path="create-exam" element={<CreateExam />} />
              <Route path="results/:examId" element={<ViewResults />} />
            </Routes>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
            </Routes>
          </ProtectedRoute>
        } />

        {/* 404 Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
