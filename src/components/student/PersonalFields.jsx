import { fieldClass, fieldLabel, sectionLabel } from '../../utils/formClasses'
import { GENDER_OPTIONS } from '../../constants/gender'
import FieldError from '../ui/FieldError'

export default function PersonalFields({ form, fieldErrors, onChange }) {
  return (
    <>
      {/* ── Personal details ── */}
      <p className={sectionLabel}>פרטי תלמיד</p>

      <div>
        <label className={fieldLabel}>
          שם מלא <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          name="full_name"
          value={form.full_name}
          onChange={onChange}
          placeholder="שם פרטי ושם משפחה"
          data-testid="student-full-name"
          className={fieldClass(fieldErrors.full_name)}
          maxLength={150}
          required
        />
        <FieldError msg={fieldErrors.full_name} />
      </div>

      <div>
        <label className={fieldLabel}>
          תעודת זהות <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          name="id_number"
          value={form.id_number}
          onChange={onChange}
          placeholder="8–9 ספרות"
          data-testid="student-id-number"
          className={`${fieldClass(fieldErrors.id_number)} font-mono`}
          maxLength={9}
          required
        />
        <FieldError msg={fieldErrors.id_number} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={fieldLabel}>תאריך לידה</label>
          <input
            type="date"
            name="birth_date"
            value={form.birth_date}
            onChange={onChange}
            data-testid="student-birth-date"
            className={fieldClass(fieldErrors.birth_date)}
          />
          <FieldError msg={fieldErrors.birth_date} />
        </div>
        <div>
          <label className={fieldLabel}>מגדר</label>
          <select
            name="gender"
            value={form.gender}
            onChange={onChange}
            data-testid="student-gender"
            className={fieldClass(fieldErrors.gender)}
          >
            <option value="">בחר מגדר...</option>
            {GENDER_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <FieldError msg={fieldErrors.gender} />
        </div>
      </div>

      <div>
        <label className={fieldLabel}>כתובת</label>
        <input
          type="text"
          name="address"
          value={form.address}
          onChange={onChange}
          placeholder="כתובת מגורים"
          data-testid="student-address"
          className={fieldClass(fieldErrors.address)}
          maxLength={255}
        />
        <FieldError msg={fieldErrors.address} />
      </div>

      <div>
        <label className={fieldLabel}>הערות</label>
        <textarea
          name="notes"
          value={form.notes}
          onChange={onChange}
          placeholder="הערות על התלמיד"
          data-testid="student-notes"
          className={fieldClass(fieldErrors.notes)}
          rows={3}
        />
        <FieldError msg={fieldErrors.notes} />
      </div>
    </>
  )
}
