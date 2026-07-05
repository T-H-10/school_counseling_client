import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { canAccessCounselorArea } from '../utils/roleAccess'

// Mirror image of AdminRoute: guards the counselor-only pages (students,
// classes, lessons, calendar, documents) against a pure admin reaching them
// by typing the URL directly. A hybrid user (admin + counselor) still passes.
export default function CounselorRoute({ children }) {
  const { accessToken, user } = useAuth()

  if (!accessToken) return <Navigate to="/login" replace />
  if (!canAccessCounselorArea(user)) return <Navigate to="/admin" replace />

  return children
}
