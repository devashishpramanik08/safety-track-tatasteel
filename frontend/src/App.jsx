import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ShiftThemeProvider } from './context/ShiftThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ReportIncident from './pages/ReportIncident';
import IncidentDetailEmployee from './pages/IncidentDetailEmployee';
import AdminDashboard from './pages/AdminDashboard';
import IncidentDetailAdmin from './pages/IncidentDetailAdmin';
import Analytics from './pages/Analytics';
import Permits from './pages/Permits';          // Feature 1: PTW
import SafetyCalendar from './pages/SafetyCalendar'; // Feature 6: Calendar

export default function App() {
  return (
    <AuthProvider>
      <ShiftThemeProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { 
                fontFamily: 'Inter, sans-serif', 
                fontSize: '13px',
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-default)',
                boxShadow: 'var(--shadow-card)',
              },
              success: { iconTheme: { primary: '#00B56A', secondary: '#fff' } },
              error: { iconTheme: { primary: '#D32F2F', secondary: '#fff' } },
            }}
          />

          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Employee & Common routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute role="employee"><EmployeeDashboard /></ProtectedRoute>
            } />
            <Route path="/report" element={
              <ProtectedRoute role="employee"><ReportIncident /></ProtectedRoute>
            } />
            <Route path="/incidents/:id" element={
              <ProtectedRoute role="employee"><IncidentDetailEmployee /></ProtectedRoute>
            } />

            {/* Shared module routes (accessible by employee and admin) */}
            <Route path="/permits" element={
              <ProtectedRoute><Permits /></ProtectedRoute>
            } />
            <Route path="/calendar" element={
              <ProtectedRoute><SafetyCalendar /></ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/incidents" element={
              <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/incidents/:id" element={
              <ProtectedRoute role="admin"><IncidentDetailAdmin /></ProtectedRoute>
            } />
            <Route path="/admin/analytics" element={
              <ProtectedRoute role="admin"><Analytics /></ProtectedRoute>
            } />
            <Route path="/admin/permits" element={
              <ProtectedRoute role="admin"><Permits /></ProtectedRoute>
            } />
            <Route path="/admin/calendar" element={
              <ProtectedRoute role="admin"><SafetyCalendar /></ProtectedRoute>
            } />

            {/* Root redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </ShiftThemeProvider>
    </AuthProvider>
  );
}

