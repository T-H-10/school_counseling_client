const ICONS = {
  danger: (
    <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-950/40 flex items-center justify-center mx-auto mb-5">
      <svg className="w-9 h-9 text-red-400 dark:text-red-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.02-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
      </svg>
    </div>
  ),
  default: (
    <div className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-950/40 flex items-center justify-center mx-auto mb-5">
      <svg className="w-9 h-9 text-indigo-400 dark:text-indigo-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
      </svg>
    </div>
  ),
}

const CONFIRM_BUTTON_CLASS = {
  danger: 'bg-red-500 hover:bg-red-600',
  default: 'bg-indigo-600 hover:bg-indigo-700',
}

export default function ConfirmActionModal({
  isOpen,
  onConfirm,
  onCancel,
  confirming,
  message,
  title = 'האם אתה בטוח?',
  confirmLabel = 'כן, מחק רשומה',
  confirmingLabel = 'מוחק...',
  variant = 'danger',
  testId = 'confirm-delete-modal',
  confirmTestId = 'confirm-delete-confirm',
  cancelTestId = 'confirm-delete-cancel',
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div
        data-testid={testId}
        className="bg-white dark:bg-gray-900 rounded-2xl p-8 w-full max-w-sm text-center shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        {ICONS[variant]}

        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-7 leading-relaxed">
          {message ?? 'פעולה זו תמחק את הרשומה מהמערכת.'}
        </p>

        <div className="flex items-center gap-3 justify-center">
          <button
            onClick={onConfirm}
            disabled={confirming}
            data-testid={confirmTestId}
            className={`flex-1 disabled:opacity-60 text-white font-medium py-2.5 rounded-xl transition-colors text-sm ${CONFIRM_BUTTON_CLASS[variant]}`}
          >
            {confirming ? confirmingLabel : confirmLabel}
          </button>
          <button
            onClick={onCancel}
            disabled={confirming}
            data-testid={cancelTestId}
            className="flex-1 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium py-2.5 rounded-xl transition-colors text-sm"
          >
            ביטול
          </button>
        </div>
      </div>
    </div>
  )
}
