import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Loader2 } from 'lucide-react';

// Views
import PortfolioView from './components/PortfolioView';
import AdminLayout from './components/AdminLayout';
import LoginPage from './components/auth/LoginPage';

// Admin Sub-views
import DashboardView from './components/admin/DashboardView';
import MapScraperView from './components/admin/MapScraperView';
import CRMView from './components/admin/CRMView';
import ReportsView from './components/admin/ReportsView';
import TeamView from './components/admin/TeamView';

// Auth Guard
const RequireAuth = ({ children }: { children?: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
        <Loader2 className="animate-spin w-10 h-10 text-brand" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/lh/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <div className="bg-dark-bg min-h-screen text-slate-200 selection:bg-brand/30 selection:text-white font-sans">
        <Routes>
          {/* Public Website */}
          <Route path="/" element={<PortfolioView />} />

          {/* SaaS Entry Point (Login) */}
          <Route path="/lh/login" element={<LoginPage />} />

          {/* SaaS Private Area */}
          <Route path="/lh" element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardView />} />
            <Route path="mapa" element={<MapScraperView />} />
            <Route path="crm" element={<CRMView />} />
            <Route path="auditoria" element={<ReportsView />} />
            <Route path="equipo" element={<TeamView />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;