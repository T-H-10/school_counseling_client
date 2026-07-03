export default function ReportDocuments({ documents }) {
  return (
    <section className="break-inside-avoid" data-testid="report-documents">
      <h2 className="text-base font-semibold text-gray-800 border-b border-gray-300 pb-1 mb-3">
        מסמכים מצורפים ({documents.length})
      </h2>
      {documents.length === 0 ? (
        <p className="text-sm text-gray-400">אין מסמכים</p>
      ) : (
        <ul className="space-y-1">
          {documents.map(doc => (
            <li key={doc.id} className="flex items-center gap-3 text-sm text-gray-800">
              <span className="text-xs text-gray-500 font-mono">{doc.display_date}</span>
              <span>{doc.title}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
