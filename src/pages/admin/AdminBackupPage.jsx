import { useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { listBackups, createBackup, restoreBackup } from '../../api/backup'
import { formatDate } from '../../utils/formatDate'
import ConfirmActionModal from '../../components/ConfirmActionModal'

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return ''
  const mb = bytes / (1024 * 1024)
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function AdminBackupPage() {
  const [backups, setBackups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [creating, setCreating] = useState(false)
  const [restoringFilename, setRestoringFilename] = useState(null)
  const [confirmFilename, setConfirmFilename] = useState(null)

  const fetchBackups = useCallback(() => {
    setLoading(true)
    setError(false)
    listBackups()
      .then(r => setBackups(r.data.results ?? r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchBackups() }, [fetchBackups]) // eslint-disable-line react-hooks/set-state-in-effect

  const handleCreate = async () => {
    setCreating(true)
    try {
      await createBackup()
      toast.success('הגיבוי נוצר בהצלחה')
      fetchBackups()
    } catch {
      toast.error('שגיאה ביצירת הגיבוי')
    } finally {
      setCreating(false)
    }
  }

  const handleRestore = async () => {
    const filename = confirmFilename
    setRestoringFilename(filename)
    try {
      await restoreBackup(filename)
      toast.success('השחזור הושלם בהצלחה')
      setConfirmFilename(null)
    } catch {
      toast.error('שגיאה בשחזור הגיבוי')
    } finally {
      setRestoringFilename(null)
    }
  }

  return (
    <div data-testid="admin-backup-page">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">גיבוי ושחזור</h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">גיבוי מקומי של בסיס הנתונים והקבצים</p>
        </div>
        <button
          onClick={handleCreate}
          disabled={creating}
          data-testid="admin-backup-create-btn"
          className="text-sm bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {creating ? 'יוצר גיבוי...' : 'צור גיבוי חדש'}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">טוען...</div>
      ) : error ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <p className="text-red-500 dark:text-red-400 text-sm mb-4">שגיאה בטעינת הגיבויים</p>
          <button onClick={fetchBackups} className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors">נסה שוב</button>
        </div>
      ) : backups.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center text-gray-400 dark:text-gray-500 text-sm">
          אין עדיין גיבויים
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
                <th className="text-start px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">קובץ</th>
                <th className="text-start px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">גודל</th>
                <th className="text-start px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">נוצר בתאריך</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {backups.map(backup => (
                <tr key={backup.filename} data-testid={`admin-backup-row-${backup.filename}`} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">{backup.filename}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatSize(backup.size_bytes)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(backup.modified_at)}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      onClick={() => setConfirmFilename(backup.filename)}
                      data-testid={`admin-backup-restore-${backup.filename}`}
                      className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-medium px-3 py-1 rounded-lg transition-colors"
                    >
                      שחזור
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmActionModal
        isOpen={!!confirmFilename}
        onConfirm={handleRestore}
        onCancel={() => setConfirmFilename(null)}
        confirming={!!restoringFilename}
        variant="danger"
        title="לשחזר מגיבוי?"
        message={confirmFilename ? `שחזור מהקובץ "${confirmFilename}" יחליף את הנתונים הקיימים. להמשיך?` : ''}
        confirmLabel="כן, שחזר"
        confirmingLabel="משחזר..."
        testId="admin-backup-confirm-restore-modal"
        confirmTestId="admin-backup-confirm-restore-btn"
        cancelTestId="admin-backup-cancel-restore-btn"
      />
    </div>
  )
}
