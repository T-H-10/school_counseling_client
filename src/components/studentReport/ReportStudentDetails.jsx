import { PARENTS_STATUS_LABEL } from '../../constants/parentsStatus'
import { GENDER_LABEL } from '../../constants/gender'
import { FOLLOW_UP_LABEL } from '../../constants/followUp'

function DetailRow({ label, value }) {
  if (!value) return null
  return (
    <div className="flex gap-3 text-sm">
      <dt className="text-gray-500 w-24 flex-shrink-0">{label}</dt>
      <dd className="text-gray-800 whitespace-pre-wrap">{value}</dd>
    </div>
  )
}

export default function ReportStudentDetails({ student }) {
  const currentClass = student.current_class_level
    ? `${student.current_class_level}׳ ${student.current_class_number ?? ''}`.trim()
    : null

  return (
    <section className="mb-6 break-inside-avoid" data-testid="report-details">
      <h2 className="text-base font-semibold text-gray-800 border-b border-gray-300 pb-1 mb-3">
        פרטי התלמיד
      </h2>
      <dl className="space-y-1.5">
        <DetailRow label="תעודת זהות" value={student.id_number} />
        <DetailRow label="כיתה" value={currentClass} />
        <DetailRow label="מחנכ/ת" value={student.current_teacher} />
        <DetailRow label="תאריך לידה" value={student.birth_date} />
        <DetailRow
          label="מגדר"
          value={student.gender ? GENDER_LABEL[student.gender] ?? student.gender : null}
        />
        <DetailRow label="כתובת" value={student.address} />
        <DetailRow
          label="אמא"
          value={[student.mother_name, student.mother_phone].filter(Boolean).join('  ·  ')}
        />
        <DetailRow
          label="אבא"
          value={[student.father_name, student.father_phone].filter(Boolean).join('  ·  ')}
        />
        <DetailRow
          label="מצב משפחתי"
          value={
            student.parents_status
              ? PARENTS_STATUS_LABEL[student.parents_status] ?? student.parents_status
              : null
          }
        />
        <DetailRow
          label="אפוטרופוס"
          value={[student.guardian_name, student.guardian_relation, student.guardian_phone]
            .filter(Boolean).join('  ·  ')}
        />
        <DetailRow label="גורמים מטפלים" value={student.external_care} />
        <DetailRow
          label="רמת מעקב"
          value={
            student.follow_up_level && student.follow_up_level !== 'none'
              ? FOLLOW_UP_LABEL[student.follow_up_level]
              : null
          }
        />
        <DetailRow label="הערות" value={student.notes} />
      </dl>
    </section>
  )
}
