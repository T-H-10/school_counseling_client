import { getHebrewDateString } from '../../utils/hebrewDate'

// Report components are intentionally light-only (no dark: variants) so the
// on-screen preview matches the printed page even in dark mode.
export default function ReportHeader({ report }) {
  const now = new Date()
  return (
    <header className="mb-6 border-b-2 border-gray-800 pb-4" data-testid="report-header">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1" data-testid="report-student-name">
            דוח תלמיד — {report.student.full_name}
          </h1>
          <p className="text-sm text-gray-600">
            {report.school.name} · סמל מוסד {report.school.institution_code}
          </p>
          <p className="text-sm text-gray-600">יועץ/ת: {report.counselor.full_name}</p>
        </div>
        <div className="text-end text-xs text-gray-500">
          <p>הופק בתאריך {now.toLocaleDateString('he-IL')}</p>
          <p>{getHebrewDateString(now, true)}</p>
          {report.year_filter && (
            <p className="font-medium text-gray-700 mt-1" data-testid="report-year-name">
              שנת לימודים: {report.year_filter.name}
            </p>
          )}
        </div>
      </div>
    </header>
  )
}
