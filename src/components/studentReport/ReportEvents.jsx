import { EVENT_TYPE_LABEL } from '../../constants/eventTypes'

const STATUS_LABEL = { pending: 'ממתין', completed: 'הושלם' }

export default function ReportEvents({ events }) {
  return (
    <section className="mb-6" data-testid="report-events">
      <h2 className="text-base font-semibold text-gray-800 border-b border-gray-300 pb-1 mb-3">
        היסטוריית מפגשים ({events.length})
      </h2>
      {events.length === 0 ? (
        <p className="text-sm text-gray-400">אין מפגשים רשומים</p>
      ) : (
        <div className="space-y-3">
          {events.map(event => (
            <div
              key={event.id}
              className="border border-gray-200 rounded-lg p-3 break-inside-avoid"
              data-testid="report-event"
            >
              <div className="flex items-center gap-2 flex-wrap mb-1 text-xs text-gray-500">
                <span className="font-medium text-gray-700">
                  {EVENT_TYPE_LABEL[event.event_type] ?? event.event_type}
                </span>
                <span>·</span>
                <span className="font-mono">{event.display_date}</span>
                <span>·</span>
                <span>{STATUS_LABEL[event.status] ?? event.status}</span>
              </div>
              <p className="text-sm font-semibold text-gray-800">{event.title}</p>
              {event.agenda && (
                <p className="text-sm text-gray-600 mt-0.5">
                  <span className="text-xs text-gray-400">מטרה: </span>
                  {event.agenda}
                </p>
              )}
              {event.description && (
                <p className="text-sm text-gray-600 mt-0.5">
                  <span className="text-xs text-gray-400">סיכום: </span>
                  {event.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
