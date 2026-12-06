import { useState } from 'react'
import { UserPlus, Save, ArrowLeft, Info } from 'lucide-react'

import { api, ApiError } from '../config/api'
import { PageWrapper, PageHeader, ErrorAlert } from '../components/Layout.jsx'
import FormField from '../components/FormField.jsx'

const EMPTY = {
  staff_id: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  department: '',
  position: '',
}

export default function AddStaff({ onBack, onSaved }) {
  const [formData, setFormData] = useState(EMPTY)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [showConfirmation, setShowConfirmation] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({ ...previous, [name]: value }))
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }))
    setErrorMessage('')
  }

  const handleConfirmSave = async () => {
    setIsSaving(true)
    setErrorMessage('')
    setFieldErrors({})

    try {
      const created = await api.staff.create(formData)

      setShowConfirmation(false)
      onSaved(created)
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message)
        setFieldErrors(err.fields || {})
      } else {
        setErrorMessage('Unable to save this staff member.')
      }

      setShowConfirmation(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Add Staff"
        description="Register a new staff member."
        onBack={onBack}
      />

      <ErrorAlert message={errorMessage} />

      <div className="mb-6 max-w-5xl rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-900 flex items-start gap-3">
        <Info size={18} className="shrink-0 mt-0.5" />
        <p>
          A staff record alone is not enough to clock in. After saving,
          open the staff member and enroll at least one fingerprint so
          terminals can identify them.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          setShowConfirmation(true)
        }}
        className="group max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-sm"
      >
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <UserPlus size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Staff Information
            </h2>
            <p className="text-sm text-slate-500">
              Fields marked with * are required.
            </p>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Staff ID"
            name="staff_id"
            value={formData.staff_id}
            onChange={handleChange}
            placeholder="e.g. STF001"
            required
          />

          <div />

          <FormField
            label="First Name"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            placeholder="Enter first name"
            required
          />

          <FormField
            label="Last Name"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            placeholder="Enter last name"
            required
          />

          <FormField
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@example.com"
            required
          />

          <FormField
            label="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+255 700 000 000"
          />

          <FormField
            label="Department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            placeholder="e.g. IT Department"
          />

          <FormField
            label="Position"
            name="position"
            value={formData.position}
            onChange={handleChange}
            placeholder="e.g. Software Developer"
          />
        </div>

        {Object.keys(fieldErrors).length > 0 && (
          <div className="mx-6 mb-6 p-4 rounded-xl bg-red-50 border border-red-200 space-y-1">
            {Object.entries(fieldErrors).map(([field, messages]) => (
              <p key={field} className="text-sm text-red-600">
                <span className="font-semibold">{field}:</span>{' '}
                {Array.isArray(messages) ? messages.join(' ') : messages}
              </p>
            ))}
          </div>
        )}

        <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100 transition"
          >
            <ArrowLeft size={18} />
            Cancel
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
          >
            <Save size={18} />
            Save Staff
          </button>
        </div>
      </form>

      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold text-slate-900">
              Register this staff member?
            </h2>

            <p className="mt-2 text-slate-500">
              {formData.staff_id} â€” {formData.first_name} {formData.last_name}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmation(false)}
                disabled={isSaving}
                className="px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Save size={18} />
                {isSaving ? 'Savingâ€¦' : 'Confirm Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
