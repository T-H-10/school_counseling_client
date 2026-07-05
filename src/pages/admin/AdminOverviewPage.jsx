import { useEffect, useState, useCallback } from 'react'
import { getSchools } from '../../api/schools'
import { getCounselors } from '../../api/counselors'
import { getSupportRequests } from '../../api/support'
import { getArchiveSummary } from '../../api/archive'
import StatCard from '../../components/dashboard/StatCard'

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchAll = useCallback(() => {
    setLoading(true)
    setError(false)
    Promise.all([getSchools(), getCounselors(), getSupportRequests(), getArchiveSummary()])
      .then(([schoolsRes, counselorsRes, supportRes, archiveRes]) => {
        const schools = schoolsRes.data.results ?? schoolsRes.data
        const counselors = counselorsRes.data.results ?? counselorsRes.data
        const supportRequests = supportRes.data.results ?? supportRes.data
        const openTickets = supportRequests.filter(r => r.status === 'open').length
        const archivedTotal = Object.values(archiveRes.data).reduce((sum, n) => sum + n, 0)
        setStats({
          schoolCount: schools.length,
          counselorCount: counselors.length,
          openTickets,
          archivedTotal,
        })
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll]) // eslint-disable-line react-hooks/set-state-in-effect

  return (
    <div data-testid="admin-overview-page">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">סקירה כללית</h1>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">תצוגת מערכת למנהל</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">טוען...</div>
      ) : error ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <p className="text-red-500 dark:text-red-400 text-sm mb-4">שגיאה בטעינת הנתונים</p>
          <button onClick={fetchAll} className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors">נסה שוב</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="בתי ספר" value={stats.schoolCount} icon="🏫" colorClass="bg-indigo-50 dark:bg-indigo-950" />
          <StatCard label="יועצים" value={stats.counselorCount} icon="👤" colorClass="bg-blue-50 dark:bg-blue-950" />
          <StatCard label="פניות פתוחות" value={stats.openTickets} icon="📬" colorClass="bg-amber-50 dark:bg-amber-950" />
          <StatCard label="רשומות בארכיון" value={stats.archivedTotal} icon="🗄️" colorClass="bg-gray-50 dark:bg-gray-800" />
        </div>
      )}
    </div>
  )
}
