import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import CounselorRoute from './components/CounselorRoute'
import RoleHome from './components/RoleHome'
import AppLayout from './components/layout/AppLayout'
// Eager: the login screen is the first paint — it must not wait for a chunk.
import LoginPage from './pages/LoginPage'
import StudentsPage from './pages/StudentsPage'
import StudentProfilePage from './pages/StudentProfilePage'
import StudentReportPage from './pages/StudentReportPage'
import LessonsPage from './pages/LessonsPage'
import LessonDetailPage from './pages/LessonDetailPage'
import CalendarPage from './pages/CalendarPage'
import ClassesPage from './pages/ClassesPage'
import DocumentsPage from './pages/DocumentsPage'
import ClassDetailPage from './pages/ClassDetailPage'
import AdminOverviewPage from './pages/admin/AdminOverviewPage'
import AdminSchoolsPage from './pages/admin/AdminSchoolsPage'
import AdminCounselorsPage from './pages/admin/AdminCounselorsPage'
import AdminSchoolYearsPage from './pages/admin/AdminSchoolYearsPage'
import AdminArchivePage from './pages/admin/AdminArchivePage'
import AdminSupportPage from './pages/admin/AdminSupportPage'

function ThemedToaster() {
  const { isDark } = useTheme()
  return (
    <Toaster
      position="bottom-left"
      toastOptions={{
        duration: 3500,
        style: {
          direction: 'rtl',
          fontFamily: 'Rubik, sans-serif',
          background: isDark ? '#1f2937' : '#ffffff',
          color: isDark ? '#f9fafb' : '#111827',
          border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        },
      }}
    />
  )
}

export default function App() {
  return (
    <ThemeProvider>
    <ThemedToaster />
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          {/* Standalone (outside AppLayout) so the printed page has no shell chrome */}
          <Route
            path="/students/:id/report"
            element={
              <CounselorRoute>
                <StudentReportPage />
              </CounselorRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<RoleHome />} />
            <Route path="students" element={<CounselorRoute><StudentsPage /></CounselorRoute>} />
            <Route path="students/:id" element={<CounselorRoute><StudentProfilePage /></CounselorRoute>} />
            <Route path="lessons" element={<CounselorRoute><LessonsPage /></CounselorRoute>} />
            <Route path="lessons/:id" element={<CounselorRoute><LessonDetailPage /></CounselorRoute>} />
            <Route path="calendar" element={<CounselorRoute><CalendarPage /></CounselorRoute>} />
            <Route path="classes" element={<CounselorRoute><ClassesPage /></CounselorRoute>} />
            <Route path="classes/:level/:number" element={<CounselorRoute><ClassDetailPage /></CounselorRoute>} />
            <Route path="documents" element={<CounselorRoute><DocumentsPage /></CounselorRoute>} />
            <Route path="admin" element={<AdminRoute><AdminOverviewPage /></AdminRoute>} />
            <Route path="admin/schools" element={<AdminRoute><AdminSchoolsPage /></AdminRoute>} />
            <Route path="admin/counselors" element={<AdminRoute><AdminCounselorsPage /></AdminRoute>} />
            <Route path="admin/school-years" element={<AdminRoute><AdminSchoolYearsPage /></AdminRoute>} />
            <Route path="admin/archive" element={<AdminRoute><AdminArchivePage /></AdminRoute>} />
            <Route path="admin/support" element={<AdminRoute><AdminSupportPage /></AdminRoute>} />
            <Route path="admin/backup" element={<AdminRoute><AdminBackupPage /></AdminRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
    </ThemeProvider>
  )
}
