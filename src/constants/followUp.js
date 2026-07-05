export const FOLLOW_UP_OPTIONS = [
  { value: 'none',       label: 'רגיל' },
  { value: 'monitoring', label: 'במעקב' },
  { value: 'at_risk',    label: 'בסיכון' },
]

export const FOLLOW_UP_LABEL = Object.fromEntries(
  FOLLOW_UP_OPTIONS.map(({ value, label }) => [value, label])
)

// Badge classes for non-default levels only ('none' renders no badge).
export const FOLLOW_UP_BADGE_CLASS = {
  monitoring: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
  at_risk:    'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400',
}
