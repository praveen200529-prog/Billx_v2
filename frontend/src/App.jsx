import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect, createContext, useContext } from 'react';
import nprogress from 'nprogress';
import 'nprogress/nprogress.css';
import './index.css';

// Pages
import LoginPage         from './pages/LoginPage';
import Dashboard         from './pages/Dashboard';
import ProjectDashboard  from './pages/ProjectDashboard';
import BOQPage           from './pages/BOQPage';
import RABillsList       from './pages/RABillsList';
import RABillDetail      from './pages/RABillDetail';
import BudgetPage        from './pages/BudgetPage';
import AnalyticsPage     from './pages/AnalyticsPage';
import CashFlowPage      from './pages/CashFlowPage';
import InvestorPage      from './pages/InvestorPage';
import ImportPage        from './pages/ImportPage';
import OrganizationsPage from './pages/OrganizationsPage';
import AdminPanel        from './pages/AdminPanel';
import ProjectsList      from './pages/ProjectsList';
import CreateProject     from './pages/CreateProject';
import EditProject       from './pages/EditProject';
import ExpensesPage      from './pages/ExpensesPage';
import CreateRABill      from './pages/CreateRABill';
import DailyLogPage      from './pages/DailyLogPage';

// Layout
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ToastContainer';

// Route Change Listener for NProgress
function RouteChangeListener() {
  const location = useLocation();
  useEffect(() => {
    nprogress.start();
    const timer = setTimeout(() => {
      nprogress.done();
    }, 300);
    return () => clearTimeout(timer);
  }, [location.pathname]);
  return null;
}

// ── Auth Context ──────────────────────────────────────────────
export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content fade-in">
        <TopBar />
        {children}
      </main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('billx_user')));

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('billx_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('billx_user');
  };

  const refreshUser = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem('billx_user', JSON.stringify(newUserData));
  };

  return (
    <ToastProvider>
      <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
        <BrowserRouter>
          <RouteChangeListener />
          <ToastContainer />
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={login} />} />

            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/projects" element={<ProtectedRoute><ProjectsList /></ProtectedRoute>} />
            <Route path="/projects/new" element={<ProtectedRoute><CreateProject /></ProtectedRoute>} />
            <Route path="/projects/:id/edit" element={<ProtectedRoute><EditProject /></ProtectedRoute>} />
            <Route path="/projects/:id" element={<ProtectedRoute><ProjectDashboard /></ProtectedRoute>} />
            <Route path="/projects/:id/budget" element={<ProtectedRoute><BudgetPage /></ProtectedRoute>} />
            <Route path="/projects/:id/boq" element={<ProtectedRoute><BOQPage /></ProtectedRoute>} />
            <Route path="/projects/:id/ra-bills" element={<ProtectedRoute><RABillsList /></ProtectedRoute>} />
            <Route path="/projects/:id/ra-bills/new" element={<ProtectedRoute><CreateRABill /></ProtectedRoute>} />
            <Route path="/projects/:id/ra-bills/:raId" element={<ProtectedRoute><RABillDetail /></ProtectedRoute>} />
            <Route path="/projects/:id/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/projects/:id/cashflow" element={<ProtectedRoute><CashFlowPage /></ProtectedRoute>} />
            <Route path="/projects/:id/investors" element={<ProtectedRoute><InvestorPage /></ProtectedRoute>} />
            <Route path="/projects/:id/expenses" element={<ExpensesPage />} />
            <Route path="/projects/:id/daily-log" element={<ProtectedRoute><DailyLogPage /></ProtectedRoute>} />

            <Route path="/import" element={<ProtectedRoute><ImportPage /></ProtectedRoute>} />
            <Route path="/organizations" element={<ProtectedRoute><OrganizationsPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    </ToastProvider>
  );
}
