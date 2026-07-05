import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { canAccessAdminArea } from '../utils/roleAccess'

export default function AdminRoute({ children }) {
  const { accessToken, user } = useAuth()

  if (!accessToken) return <Navigate to="/login" replace />
  if (!canAccessAdminArea(user)) return <Navigate to="/" replace />

  return children
}
