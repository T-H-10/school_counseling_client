import { fieldClass, sectionLabel } from '../../utils/formClasses'
import FieldError from '../ui/FieldError'

export default function EnrollmentFields({ form, fieldErrors, onChange, schoolYears, classLevels, loadingLists }) {
  const activeYears = schoolYears.filter(y => y.is_active)
  const otherYears  = schoolYears.filter(y => !y.is_active)

  return (
    <>
      {/* ── Enrollment ── */}
      <p className={sectionLabel}>שיוך לכיתה</p>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          שנת לימודים <span className="text-red-400">*</span>
        </label>
        <select
          name="school_year"
          value={form.school_year}
          onChange={onChange}
          data-testid="student-school-year"
          className={fieldClass(fieldErrors.school_year)}
          required
          disabled={loadingLists}
        >
          <option value="">בחר שנת לימודים</option>
          {activeYears.map(sy => (
            <option key={sy.id} value={sy.id}>{sy.name} (פעיל)</option>
          ))}
          {otherYears.map(sy => (
            <option key={sy.id} value={sy.id}>{sy.name}</option>
          ))}
        </select>
        <FieldError msg={fieldErrors.school_year} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            שכבה <span className="text-red-400">*</span>
          </label>
          <select
            name="class_level"
            value={form.class_level}
            onChange={onChange}
            data-testid="student-class-level"
            className={fieldClass(fieldErrors.class_level)}
            required
            disabled={loadingLists}
          >
            <option value="">בחר שכבה</option>
            {classLevels.map(cl => (
              <option key={cl.id} value={cl.id}>{cl.name}</option>
            ))}
          </select>
          <FieldError msg={fieldErrors.class_level} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            מספר כיתה <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            name="class_number"
            value={form.class_number}
            onChange={onChange}
            placeholder="1"
            data-testid="student-class-number"
            className={`${fieldClass(fieldErrors.class_number)} font-mono`}
            min={1}
            max={99}
            required
          />
          <FieldError msg={fieldErrors.class_number} />
        </div>
      </div>
    </>
  )
}
