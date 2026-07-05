import { fieldClass, fieldLabel, sectionLabel } from '../../utils/formClasses'
import { FOLLOW_UP_OPTIONS } from '../../constants/followUp'
import FieldError from '../ui/FieldError'

export default function CareFields({ form, fieldErrors, onChange }) {
  return (
    <>
      {/* ── Care & follow-up ── */}
      <p className={sectionLabel}>מידע מקצועי ומעקב</p>

      <div>
        <label className={fieldLabel}>רמת מעקב</label>
        <select
          name="follow_up_level"
          value={form.follow_up_level}
          onChange={onChange}
          data-testid="student-follow-up-level"
          className={fieldClass(fieldErrors.follow_up_level)}
        >
          {FOLLOW_UP_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <FieldError msg={fieldErrors.follow_up_level} />
      </div>

      <div>
        <label className={fieldLabel}>גורמים מטפלים</label>
        <textarea
          name="external_care"
          value={form.external_care}
          onChange={onChange}
          placeholder="פסיכולוג, רווחה, טיפול חיצוני..."
          data-testid="student-external-care"
          className={fieldClass(fieldErrors.external_care)}
          rows={3}
        />
        <FieldError msg={fieldErrors.external_care} />
      </div>
    </>
  )
}
