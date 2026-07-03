import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getStudentReport } from '../api/studentReport'
import { getSchoolYears } from '../api/schoolYears'
import ReportHeader from '../components/studentReport/ReportHeader'
import ReportStudentDetails from '../components/studentReport/ReportStudentDetails'
import ReportEnrollments from '../components/studentReport/ReportEnrollments'
import ReportEvents from '../components/studentReport/ReportEvents'
import ReportDocuments from '../components/studentReport/ReportDocuments'

// Standalone printable page — rendered outside AppLayout so print output is
// exactly what's on screen (no sidebar/topbar to hide).
export default function StudentReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [report, setReport]   = useState(null)
  const [years, setYears]     = useState([])
  const [yearId, setYearId]   = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(false)

  useEffect(() => {
    getSchoolYears()
      .then(data => setYears(data.results ?? data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError(false)
    getStudentReport(id, yearId || null)
      .then(setReport)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [id, yearId])

  return (
    <div
      className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8 px-4 print:bg-white print:p-0"
      data-testid="student-report-page"
    >
      {/* Screen-only toolbar — hidden in print */}
      <div className="max-w-3xl mx-auto mb-4 flex items-center gap-3 flex-wrap print:hidden">
        <button
          onClick={() => navigate(`/students/${id}`)}
          data-testid="report-back-btn"
          className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
        >
          <span>→</span>
          <span>חזרה לפרופיל</span>
        </button>
        <div className="flex-1" />
        <select
          value={yearId}
          onChange={e => setYearId(e.target.value)}
          data-testid="report-year-select"
          className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg text-sm px-3 py-2"
        >
          <option value="">כל השנים</option>
          {years.map(year => (
            <option key={year.id} value={year.id}>{year.name}</option>
          ))}
        </select>
        <button
          onClick={() => window.print()}
          data-testid="report-print-btn"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          🖨️ הדפסה
        </button>
      </div>

      {/* The report sheet is intentionally light-only (no dark: variants) so the
          on-screen preview matches the printed page even in dark mode. */}
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-8 print:shadow-none print:border-0 print:rounded-none print:p-0 print:max-w-none">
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
            <ReportHeader report={report} />
            <ReportStudentDetails student={report.student} />
            <ReportEnrollments enrollments={report.enrollments} />
            <ReportEvents events={report.events} />
            <ReportDocuments documents={report.documents} />
          </div>
        )}
      </div>
    </div>
  )
}
