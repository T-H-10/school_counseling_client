// Shared Tailwind class strings for form controls.

export const inputClass =
  'w-full border border-gray-200 dark:border-gray-600 rounded-lg py-2 px-3 text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700 bg-white dark:bg-gray-800'

export const sectionLabel = 'text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide pt-1'

export const fieldLabel = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'

export function fieldClass(err) {
  return `w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 ${
    err
      ? 'border-red-400 dark:border-red-500 focus:ring-red-200 dark:focus:ring-red-800 text-gray-700 dark:text-gray-200'
      : 'border-gray-200 dark:border-gray-600 focus:ring-indigo-300 dark:focus:ring-indigo-700 text-gray-700 dark:text-gray-200'
  }`
}
