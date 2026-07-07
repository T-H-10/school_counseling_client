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

// Route-level code splitting: each page's code downloads on first visit
// instead of shipping in the initial bundle. Biggest win is CalendarPage,
// which pulls react-big-calendar + moment; router navigations run in a
// transition, so the current page stays visible while a chunk loads.
const StudentsPage = lazy(() => import('./pages/StudentsPage'))
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage'))
const StudentReportPage = lazy(() => import('./pages/StudentReportPage'))
const LessonsPage = lazy(() => import('./pages/LessonsPage'))
const LessonDetailPage = lazy(() => import('./pages/LessonDetailPage'))
const CalendarPage = lazy(() => import('./pages/CalendarPage'))
const ClassesPage = lazy(() => import('./pages/ClassesPage'))
const DocumentsPage = lazy(() => import('./pages/DocumentsPage'))
const ClassDetailPage = lazy(() => import('./pages/ClassDetailPage'))
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'))
const AdminSchoolsPage = lazy(() => import('./pages/admin/AdminSchoolsPage'))
const AdminCounselorsPage = lazy(() => import('./pages/admin/AdminCounselorsPage'))
const AdminSchoolYearsPage = lazy(() => import('./pages/admin/AdminSchoolYearsPage'))
const AdminArchivePage = lazy(() => import('./pages/admin/AdminArchivePage'))
const AdminSupportPage = lazy(() => import('./pages/admin/AdminSupportPage'))

function PageLoader() {
  return (
    <div
      className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm"
      data-testid="page-loader"
    >
      טוען...
    </div>
  )
}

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
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
    </ThemeProvider>
  )
}
