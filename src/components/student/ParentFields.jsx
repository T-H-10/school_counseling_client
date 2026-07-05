import { fieldClass, fieldLabel, sectionLabel } from '../../utils/formClasses'
import { PARENTS_STATUS_OPTIONS } from '../../constants/parentsStatus'
import FieldError from '../ui/FieldError'

export default function ParentFields({ form, fieldErrors, onChange }) {
  return (
    <>
      {/* ── Parent details ── */}
      <p className={sectionLabel}>פרטי הורים</p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={fieldLabel}>שם אם</label>
          <input
            type="text"
            name="mother_name"
            value={form.mother_name}
            onChange={onChange}
            placeholder="שם האם"
            data-testid="student-mother-name"
            className={fieldClass(fieldErrors.mother_name)}
            maxLength={100}
          />
          <FieldError msg={fieldErrors.mother_name} />
        </div>
        <div>
          <label className={fieldLabel}>טלפון אם</label>
          <input
            type="tel"
            name="mother_phone"
            value={form.mother_phone}
            onChange={onChange}
            placeholder="05X-XXXXXXX"
            data-testid="student-mother-phone"
            className={`${fieldClass(fieldErrors.mother_phone)} font-mono`}
            maxLength={20}
          />
          <FieldError msg={fieldErrors.mother_phone} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={fieldLabel}>שם אב</label>
          <input
            type="text"
            name="father_name"
            value={form.father_name}
            onChange={onChange}
            placeholder="שם האב"
            data-testid="student-father-name"
            className={fieldClass(fieldErrors.father_name)}
            maxLength={100}
          />
          <FieldError msg={fieldErrors.father_name} />
        </div>
        <div>
          <label className={fieldLabel}>טלפון אב</label>
          <input
            type="tel"
            name="father_phone"
            value={form.father_phone}
            onChange={onChange}
            placeholder="05X-XXXXXXX"
            data-testid="student-father-phone"
            className={`${fieldClass(fieldErrors.father_phone)} font-mono`}
            maxLength={20}
          />
          <FieldError msg={fieldErrors.father_phone} />
        </div>
      </div>

      <div>
        <label className={fieldLabel}>מצב משפחתי</label>
        <select
          name="parents_status"
          value={form.parents_status}
          onChange={onChange}
          data-testid="student-parents-status"
          className={fieldClass(fieldErrors.parents_status)}
        >
          <option value="">בחר מצב...</option>
          {PARENTS_STATUS_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <FieldError msg={fieldErrors.parents_status} />
      </div>

      {/* ── Guardian / emergency contact ── */}
      <p className={sectionLabel}>אפוטרופוס / איש קשר נוסף</p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={fieldLabel}>שם אפוטרופוס</label>
          <input
            type="text"
            name="guardian_name"
            value={form.guardian_name}
            onChange={onChange}
            placeholder="שם האפוטרופוס"
            data-testid="student-guardian-name"
            className={fieldClass(fieldErrors.guardian_name)}
            maxLength={100}
          />
          <FieldError msg={fieldErrors.guardian_name} />
        </div>
        <div>
          <label className={fieldLabel}>קרבה</label>
          <input
            type="text"
            name="guardian_relation"
            value={form.guardian_relation}
            onChange={onChange}
            placeholder="דוד, סבתא..."
            data-testid="student-guardian-relation"
            className={fieldClass(fieldErrors.guardian_relation)}
            maxLength={50}
          />
          <FieldError msg={fieldErrors.guardian_relation} />
        </div>
      </div>

      <div>
        <label className={fieldLabel}>טלפון אפוטרופוס</label>
        <input
          type="tel"
          name="guardian_phone"
          value={form.guardian_phone}
          onChange={onChange}
          placeholder="05X-XXXXXXX"
          data-testid="student-guardian-phone"
          className={`${fieldClass(fieldErrors.guardian_phone)} font-mono`}
          maxLength={20}
        />
        <FieldError msg={fieldErrors.guardian_phone} />
      </div>
    </>
  )
}
