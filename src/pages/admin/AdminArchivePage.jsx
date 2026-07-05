import { useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { getArchivedEntities, restoreArchivedEntity, getArchiveSummary } from '../../api/archive'
import { getSchools } from '../../api/schools'
import { formatDate } from '../../utils/formatDate'
import ConfirmActionModal from '../../components/ConfirmActionModal'

const TABS = [
  { key: 'students', label: 'תלמידות' },
  { key: 'enrollments', label: 'רישומים' },
  { key: 'studentEvents', label: 'אירועים' },
  { key: 'lessons', label: 'שיעורים' },
  { key: 'lessonAssignments', label: 'שיוכי כיתה' },
]

export default function AdminArchivePage() {
  const [tab, setTab] = useState('students')
  const [school, setSchool] = useState('')
  const [schools, setSchools] = useState([])
  const [rows, setRows] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [restoringId, setRestoringId] = useState(null)
  const [confirmRow, setConfirmRow] = useState(null)

  useEffect(() => {
    getSchools().then(r => setSchools(r.data.results ?? r.data)).catch(() => {})
  }, [])

  const fetchSummary = useCallback(() => {
    getArchiveSummary(school ? { school } : {})
      .then(r => setCounts(r.data))
      .catch(() => {})
  }, [school])

  const fetchRows = useCallback(() => {
    setLoading(true)
    setError(false)
    getArchivedEntities(tab, school ? { school } : {})
      .then(r => setRows(r.data.results ?? r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [tab, school])

  useEffect(() => { fetchRows() }, [fetchRows]) // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => { fetchSummary() }, [fetchSummary]) // eslint-disable-line react-hooks/set-state-in-effect

  const handleRestore = async () => {
    const row = confirmRow
    setRestoringId(row.id)
    try {
      await restoreArchivedEntity(row.entity_type, row.id)
      toast.success('הרשומה שוחזרה בהצלחה')
      setConfirmRow(null)
      fetchRows()
      fetchSummary()
    } catch {
      toast.error('שגיאה בשחזור הרשומה')
    } finally {
      setRestoringId(null)
    }
  }

  return (
    <div data-testid="admin-archive-page">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">ארכיון</h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">רשומות מחוקות לשחזור</p>
        </div>
        <select
          value={school}
          onChange={e => setSchool(e.target.value)}
          data-testid="admin-archive-school-filter"
          className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 text-sm rounded-lg px-3 py-2"
        >
          <option value="">כל בתי הספר</option>
          {schools.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            data-testid={`admin-archive-tab-${key}`}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap ${
              tab === key
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {label}
            {counts[key] != null && (
              <span className="mr-1.5 text-xs text-gray-400 dark:text-gray-500">({counts[key]})</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">טוען...</div>
      ) : error ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <p className="text-red-500 dark:text-red-400 text-sm mb-4">שגיאה בטעינת הנתונים</p>
          <button onClick={fetchRows} className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors">נסה שוב</button>
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center text-gray-400 dark:text-gray-500 text-sm">
          אין רשומות בארכיון
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
                <th className="text-start px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">תיאור</th>
                <th className="text-start px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">בית ספר</th>
                <th className="text-start px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">תאריך מחיקה</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.map(row => (
                <tr key={row.id} data-testid={`admin-archive-row-${row.entity_type}-${row.id}`} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">{row.display_label}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{row.school_name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(row.deleted_at)}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      onClick={() => setConfirmRow(row)}
                      disabled={!row.is_restorable}
                      title={row.is_restorable ? undefined : row.blocked_reason}
                      data-testid={`admin-archive-restore-${row.entity_type}-${row.id}`}
                      className="text-xs bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-3 py-1 rounded-lg transition-colors"
                    >
                      שחזור
                    </button>
                    {!row.is_restorable && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">{row.blocked_reason}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmActionModal
        isOpen={!!confirmRow}
        onConfirm={handleRestore}
        onCancel={() => setConfirmRow(null)}
        confirming={!!restoringId}
        variant="default"
        title="שחזור רשומה?"
        message={confirmRow ? `לשחזר את "${confirmRow.display_label}"?` : ''}
        confirmLabel="כן, שחזר"
        confirmingLabel="משחזר..."
        testId="admin-archive-confirm-restore-modal"
        confirmTestId="admin-archive-confirm-restore-btn"
        cancelTestId="admin-archive-cancel-restore-btn"
      />
    </div>
  )
}
