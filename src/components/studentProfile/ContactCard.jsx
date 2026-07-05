import { PARENTS_STATUS_LABEL } from '../../constants/parentsStatus'
import { GENDER_LABEL } from '../../constants/gender'
import { getHebrewDateString } from '../../utils/hebrewDate'

export default function ContactCard({ student }) {
  const hasContact = student && (
    student.mother_name || student.mother_phone ||
    student.father_name || student.father_phone ||
    student.address || student.parents_status || student.notes ||
    student.birth_date || student.gender ||
    student.guardian_name || student.guardian_phone ||
    student.external_care
  )

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 mb-6" data-testid="student-profile-contact">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3 pb-2 border-b border-gray-100 dark:border-gray-700">
        פרטי קשר
      </h2>
      {hasContact ? (
        <dl className="space-y-2">
          {student.birth_date && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-14 flex-shrink-0">תאריך לידה</dt>
              <dd className="text-gray-700 dark:text-gray-300" data-testid="student-profile-birth-date">
                {student.birth_date} · {getHebrewDateString(new Date(student.birth_date), false)}
              </dd>
            </div>
          )}
          {student.gender && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-14 flex-shrink-0">מגדר</dt>
              <dd className="text-gray-700 dark:text-gray-300" data-testid="student-profile-gender">
                {GENDER_LABEL[student.gender] ?? student.gender}
              </dd>
            </div>
          )}
          {(student.mother_name || student.mother_phone) && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-8 flex-shrink-0">אמא</dt>
              <dd className="text-gray-700 dark:text-gray-300">
                {[student.mother_name, student.mother_phone].filter(Boolean).join('  ·  ')}
              </dd>
            </div>
          )}
          {(student.father_name || student.father_phone) && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-8 flex-shrink-0">אבא</dt>
              <dd className="text-gray-700 dark:text-gray-300">
                {[student.father_name, student.father_phone].filter(Boolean).join('  ·  ')}
              </dd>
            </div>
          )}
          {student.address && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-8 flex-shrink-0">כתובת</dt>
              <dd className="text-gray-700 dark:text-gray-300">{student.address}</dd>
            </div>
          )}
          {student.parents_status && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-14 flex-shrink-0">מצב משפחתי</dt>
              <dd className="text-gray-700 dark:text-gray-300" data-testid="student-profile-parents-status">
                {PARENTS_STATUS_LABEL[student.parents_status] ?? student.parents_status}
              </dd>
            </div>
          )}
          {(student.guardian_name || student.guardian_phone) && (
            <div className="flex items-center gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-14 flex-shrink-0">אפוטרופוס</dt>
              <dd className="text-gray-700 dark:text-gray-300" data-testid="student-profile-guardian">
                {[student.guardian_name, student.guardian_relation, student.guardian_phone]
                  .filter(Boolean).join('  ·  ')}
              </dd>
            </div>
          )}
          {student.external_care && (
            <div className="flex gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-14 flex-shrink-0 pt-0.5">גורמים מטפלים</dt>
              <dd className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap" data-testid="student-profile-external-care">
                {student.external_care}
              </dd>
            </div>
          )}
          {student.notes && (
            <div className="flex gap-3 text-sm">
              <dt className="text-gray-400 dark:text-gray-500 w-8 flex-shrink-0 pt-0.5">הערות</dt>
              <dd className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap" data-testid="student-profile-notes">
                {student.notes}
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="text-sm text-gray-400 dark:text-gray-500">אין פרטי קשר</p>
      )}
    </div>
  )
}
