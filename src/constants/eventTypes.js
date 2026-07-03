export const EVENT_TYPE_OPTIONS = [
  { value: 'meeting',        label: 'פגישה' },
  { value: 'call',           label: 'שיחה' },
  { value: 'teacher_report', label: 'דיווח מורה' },
  { value: 'other',          label: 'אחר' },
]

export const EVENT_TYPE_LABEL = Object.fromEntries(
  EVENT_TYPE_OPTIONS.map(({ value, label }) => [value, label])
)
