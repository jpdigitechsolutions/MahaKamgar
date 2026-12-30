import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';

// Pages
import { HomePage } from './pages/HomePage';
import { WorkersSearchPage } from './pages/WorkersSearchPage';
import { WorkerProfilePage } from './pages/WorkerProfilePage';
import { HiringRequestsPage } from './pages/HiringRequestsPage';
import { HiringRequestDetailPage } from './pages/HiringRequestDetailPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Dashboards
import { WorkerDashboard } from './pages/dashboards/WorkerDashboard';
import { CustomerDashboard } from './pages/dashboards/CustomerDashboard';
import { ContractorDashboard } from './pages/dashboards/ContractorDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';

// Protected Route Component
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-orange-500 selection:text-white">
            <Header />
            <main className="flex-1">
              <Routes>
                {/* Public Marketplace Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/workers" element={<WorkersSearchPage />} />
                <Route path="/workers/:id" element={<WorkerProfilePage />} />
                <Route path="/hiring-requests" element={<HiringRequestsPage />} />
                <Route path="/hiring-requests/:id" element={<HiringRequestDetailPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Role Protected Dashboards */}
                <Route
                  path="/dashboard/worker"
                  element={
                    <ProtectedRoute allowedRoles={['worker']}>
                      <WorkerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/customer"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/contractor"
                  element={
                    <ProtectedRoute allowedRoles={['contractor']}>
                      <ContractorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
