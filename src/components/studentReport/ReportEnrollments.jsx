export default function ReportEnrollments({ enrollments }) {
  return (
    <section className="mb-6 break-inside-avoid" data-testid="report-enrollments">
      <h2 className="text-base font-semibold text-gray-800 border-b border-gray-300 pb-1 mb-3">
        היסטוריית שיבוץ
      </h2>
      {enrollments.length === 0 ? (
        <p className="text-sm text-gray-400">אין שיבוצים</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-start text-gray-500 border-b border-gray-200">
              <th className="text-start font-medium py-1.5">שנת לימודים</th>
              <th className="text-start font-medium py-1.5">כיתה</th>
              <th className="text-start font-medium py-1.5">מחנכ/ת</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map(e => (
              <tr key={e.id} className="border-b border-gray-100 text-gray-800">
                <td className="py-1.5">{e.school_year_name}</td>
                <td className="py-1.5">
                  {e.class_level_name
                    ? `${e.class_level_name}׳ ${e.class_number ?? ''}`.trim()
                    : '—'}
                </td>
                <td className="py-1.5">{e.teacher_name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
