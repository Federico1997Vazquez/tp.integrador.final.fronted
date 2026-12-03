import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CourtsPage from './pages/CourtsPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';

export default function App() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div>
      <header>
        <nav>
          <Link to="/courts">Canchas</Link>
          {isAuthenticated && <Link to="/bookings">Mis Reservas</Link>}
          {!isAuthenticated ? (
            <Link to="/login">Iniciar sesión</Link>
          ) : (
            <button type="button" onClick={logout}>
              Cerrar sesión ({user?.name || user?.email || 'Usuario'})
            </button>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/courts" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/courts" element={<CourtsPage />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/courts" replace />} />
        </Routes>
      </main>
    </div>
  );
}