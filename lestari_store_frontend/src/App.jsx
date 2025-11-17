import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './stores/authStore';

// Pages (akan kita buat nanti)
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Products from './pages/products/Products';
import Kasir from './pages/kasir/Kasir';
import Transactions from './pages/transactions/Transactions';
import Purchases from './pages/purchases/Purchases';
import Reports from './pages/reports/Reports';
import Users from './pages/users/Users';

// Layout
import MainLayout from './components/layout/MainLayout';

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role jika ada allowedRoles
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// Public Route Component (redirect jika sudah login)
function PublicRoute({ children }) {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard - All roles */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Products - All roles */}
          <Route path="products" element={<Products />} />

          {/* Kasir/POS - All roles */}
          <Route path="kasir" element={<Kasir />} />

          {/* Transactions - All roles */}
          <Route path="transactions" element={<Transactions />} />

          {/* Purchases - Owner & Admin only */}
          <Route
            path="purchases"
            element={
              <ProtectedRoute allowedRoles={['admin', 'owner']}>
                <Purchases />
              </ProtectedRoute>
            }
          />

          {/* Reports - Owner & Admin only */}
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={['admin', 'owner']}>
                <Reports />
              </ProtectedRoute>
            }
          />

          {/* Users - Admin only */}
          <Route
            path="users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Users />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;