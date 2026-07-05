import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isPureAdmin } from '../utils/roleAccess'
import DashboardPage from '../pages/DashboardPage'

// Index route (/): a pure admin has no counselor dashboard to see (it 403s),
// so send them to /admin instead. A hybrid user (admin + counselor) still
// lands on the counselor dashboard by default — admin tools stay one click
// away in the sidebar.
export default function RoleHome() {
  const { user } = useAuth()

  if (isPureAdmin(user)) return <Navigate to="/admin" replace />

  return <DashboardPage />
}
