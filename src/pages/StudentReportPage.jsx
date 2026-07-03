import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getStudentReport } from '../api/studentReport'

// Standalone printable page — rendered outside AppLayout so print output is
// exactly what's on screen (no sidebar/topbar to hide).
export default function StudentReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [report, setReport]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError(false)
    getStudentReport(id)
      .then(setReport)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div
      className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8 px-4 print:bg-white print:p-0"
      data-testid="student-report-page"
    >
      {/* The report sheet is intentionally light-only (no dark: variants) so the
          on-screen preview matches the printed page even in dark mode. */}
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-8 print:shadow-none print:border-0 print:rounded-none print:p-0">
        {loading ? (
          <p className="text-center text-sm text-gray-500 py-12" data-testid="report-loading">
            טוען דוח...
          </p>
        ) : error ? (
          <div className="text-center py-12" data-testid="report-error">
            <p className="text-red-500 text-sm mb-4">שגיאה בטעינת הדוח</p>
            <button
              onClick={() => navigate(`/students/${id}`)}
              className="text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              חזרה לפרופיל התלמיד
            </button>
          </div>
        ) : (
          <div data-testid="report-content">
            <h1 className="text-2xl font-bold text-gray-800 mb-1" data-testid="report-student-name">
              דוח תלמיד — {report.student.full_name}
            </h1>
            <p className="text-sm text-gray-500">{report.school.name}</p>
          </div>
        )}
      </div>
    </div>
  )
}
