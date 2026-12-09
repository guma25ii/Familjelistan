import { Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext'

// Skyddar sidor: den som inte är inloggad skickas till inloggningen.
// Motsvarar ungefär [Authorize] i ASP.NET Core.
export default function RequireAuth() {
  const { session, loading } = useAuth()

  if (loading) return <p className="center-page placeholder">Laddar...</p>
  if (!session) return <Navigate to="/logga-in" replace />

  return <Outlet />
}
