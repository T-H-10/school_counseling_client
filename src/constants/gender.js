export const GENDER_OPTIONS = [
  { value: 'male',   label: 'זכר' },
  { value: 'female', label: 'נקבה' },
]

export const GENDER_LABEL = Object.fromEntries(
  GENDER_OPTIONS.map(({ value, label }) => [value, label])
)
