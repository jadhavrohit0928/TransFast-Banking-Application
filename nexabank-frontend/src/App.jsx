import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
 
// Layouts
import Layout      from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import BankLayout  from './components/layout/BankLayout';
 
// User pages
import Login         from './pages/Login';
import Register      from './pages/Register';
import CreateAccount from './pages/CreatAccount';
import Dashboard     from './pages/Dashboard';
import Transfer      from './pages/Transfer';
import Transactions  from './pages/Transactions';
import Beneficiary   from './pages/Beneficiary';
import KYC           from './pages/KYC';
import Support       from './pages/Support';
import Profile       from './pages/Profile';
 
// Admin pages
import AdminDashboard    from './pages/Admin/AdminDashboard';
import AdminUsers        from './pages/Admin/AdminUsers';
import AdminTransactions from './pages/Admin/AdminTransactions';
import AdminTickets      from './pages/Admin/AdminTickets';
 
// Bank pages
import BankDashboard from './pages/Bank/BankDashboard';
 
const qc = new QueryClient({
  defaultOptions:{ queries:{ retry:1, refetchOnWindowFocus:false, staleTime:30000 } }
});
 
function RoleRoute({ role, children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
}
 
function UserRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
 
function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
}
 
function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/create-account" element={<UserRoute><CreateAccount /></UserRoute>} />
 
      {/* ── Admin Routes ── */}
      <Route path="/admin" element={<RoleRoute role="Admin"><AdminLayout /></RoleRoute>}>
        <Route index              element={<AdminDashboard />} />
        <Route path="users"       element={<AdminUsers />} />
        <Route path="transactions" element={<AdminTransactions />} />
        <Route path="tickets"     element={<AdminTickets />} />
      </Route>
 
      {/* ── Bank Manager Routes ── */}
      <Route path="/bank" element={<RoleRoute role="BankManager"><BankLayout /></RoleRoute>}>
        <Route index element={<BankDashboard />} />
      </Route>
 
      {/* ── User Routes ── */}
      <Route path="/" element={<UserRoute><Layout /></UserRoute>}>
        <Route index             element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"   element={<Dashboard />} />
        <Route path="transfer"    element={<Transfer />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="beneficiary" element={<Beneficiary />} />
        <Route path="kyc"         element={<KYC />} />
        <Route path="support"     element={<Support />} />
        <Route path="profile"     element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
 
export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right"
            toastOptions={{ duration:4000,
              style:{ borderRadius:'12px',background:'#1E293B',color:'#fff',fontSize:'14px' } }} />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
