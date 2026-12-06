import { useCallback, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Users,
  Pencil,
  Power,
  PowerOff,
  RefreshCw,
  X,
  Fingerprint,
  Trash2,
  ShieldAlert,
} from 'lucide-react'

import { api, ApiError } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import { useDebounced } from '../hooks/useDebounced'
import {
  PageWrapper,
  PageHeader,
  RefreshButton,
  ErrorAlert,
} from '../components/Layout.jsx'
import FormField from '../components/FormField.jsx'

const FINGERS = [
  'left_thumb',
  'left_index',
  'left_middle',
  'left_ring',
  'left_little',
  'right_thumb',
  'right_index',
  'right_middle',
  'right_ring',
  'right_little',
]

const FIELD_LABELS = {
  left_thumb: 'Left Thumb',
  left_index: 'Left Index',
  left_middle: 'Left Middle',
  left_ring: 'Left Ring',
  left_little: 'Left Little',
  right_thumb: 'Right Thumb',
  right_index: 'Right Index',
  right_middle: 'Right Middle',
  right_ring: 'Right Ring',
  right_little: 'Right Little',
}

function FingerprintPanel({ person, onClose, onChanged }) {
  const load = useCallback(() => api.staff.fingerprints(person.id), [person.id])

  const {
    data: templates,
    loading,
    error,
    setError,
    reload,
  } = useApiResource(load)

  const [message, setMessage] = useState('')
  const [finger, setFinger] = useState('right_thumb')
  const [deviceIndex, setDeviceIndex] = useState('')
  const [templateData, setTemplateData] = useState('')
  const [saving, setSaving] = useState(false)

  const records = templates || []

  const enroll = async (event) => {
    event.preventDefault()

    if (!templateData.trim()) {
      setError('Paste the base64 template produced by the terminal.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.staff.enrollFingerprint(person.id, {
        finger,
        template_data: templateData.trim(),
        device_index: deviceIndex === '' ? null : Number(deviceIndex),
      })

      setTemplateData('')
      setDeviceIndex('')
      setMessage(`${FIELD_LABELS[finger]} enrolled.`)

      await reload()
      onChanged?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Enrollment failed.')
    } finally {
      setSaving(false)
    }
  }

  const revoke = async (template) => {
    setSaving(true)
    setError('')

    try {
      await api.staff.revokeFingerprint(person.id, template.id)

      setMessage(`${FIELD_LABELS[template.finger]} revoked.`)
      await reload()
      onChanged?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not revoke.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-3xl my-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Fingerprint size={22} className="text-blue-600" />
              Fingerprint Enrollment
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {person.staff_id} â€” {person.first_name} {person.last_name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Loading templatesâ€¦
            </p>
          ) : records.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No fingers enrolled. This staff member cannot be identified at
              a terminal until one is.
            </p>
          ) : (
            <ul className="space-y-2 mb-6">
              {records.map((template) => (
                <li
                  key={template.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">
                      {FIELD_LABELS[template.finger] || template.finger}
                    </p>
                    <p className="text-xs text-slate-500">
                      Device index {template.device_index ?? 'â€”'} â€¢{' '}
                      {template.template_size} bytes
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        template.is_active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {template.is_active ? 'Enrolled' : 'Revoked'}
                    </span>

                    {template.is_active && (
                      <button
                        type="button"
                        onClick={() => revoke(template)}
                        disabled={saving}
                        className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        title="Revoke this finger"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={enroll}
            className="border-t border-slate-200 pt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Finger
              </label>
              <select
                value={finger}
                onChange={(event) => setFinger(event.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {FINGERS.map((option) => (
                  <option key={option} value={option}>
                    {FIELD_LABELS[option]}
                  </option>
                ))}
              </select>
            </div>

            <FormField
              label="Device Index"
              name="device_index"
              type="number"
              value={deviceIndex}
              onChange={(event) => setDeviceIndex(event.target.value)}
              placeholder="Terminal-side index"
            />

            <div className="md:col-span-2">
              <FormField
                label="Template (base64)"
                name="template_data"
                value={templateData}
                onChange={(event) => setTemplateData(event.target.value)}
                placeholder="Base64 payload exported by the terminal"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Fingerprint size={18} />
                {saving ? 'Enrollingâ€¦' : 'Enroll Finger'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function EditStaffModal({ person, onClose, onSaved }) {
  const [form, setForm] = useState({
    first_name: person.first_name || '',
    last_name: person.last_name || '',
    email: person.email || '',
    phone: person.phone || '',
    department: person.department || '',
    position: person.position || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setError('')

    try {
      const updated = await api.staff.update(person.id, form)
      onSaved(updated)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.field('email') || err.message)
          : 'Could not save changes.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            Edit {person.staff_id}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Staff ID cannot be changed once registered.
          </p>
        </div>

        <form onSubmit={submit}>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {error && (
              <div className="md:col-span-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <FormField
              label="First Name"
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              required
            />

            <FormField
              label="Last Name"
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              required
            />

            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <FormField
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />

            <FormField
              label="Department"
              name="department"
              value={form.department}
              onChange={handleChange}
            />

            <FormField
              label="Position"
              name="position"
              value={form.position}
              onChange={handleChange}
            />
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Savingâ€¦' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function StaffDetailModal({ person, canEdit, onClose, onEdit, onFingerprints, onToggle }) {
  const [busy, setBusy] = useState(false)

  const toggle = async () => {
    setBusy(true)

    try {
      await onToggle(person)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-2xl">
              {person.first_name?.charAt(0)}
              {person.last_name?.charAt(0)}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {person.first_name} {person.last_name}
              </h2>
              <p className="text-sm text-slate-500">{person.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Detail label="Staff ID" value={person.staff_id} />
            <Detail label="Phone" value={person.phone || 'â€”'} />
            <Detail label="Position" value={person.position || 'â€”'} />
          </div>

          <div className="space-y-4">
            <Detail label="Department" value={person.department || 'â€”'} />

            <div>
              <span className="text-sm font-medium text-slate-500">
                Status
              </span>
              <div className="mt-1">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                    person.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {person.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-sm font-medium text-slate-500">
                Fingerprints
              </span>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                    person.has_fingerprint
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {person.fingerprint_count} enrolled
                </span>

                {!person.has_fingerprint && (
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <ShieldAlert size={13} />
                    Cannot be identified at a terminal
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onFingerprints}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100"
          >
            <Fingerprint size={16} />
            Fingerprints
          </button>

          {canEdit && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100"
              >
                <Pencil size={16} />
                Edit
              </button>

              <button
                type="button"
                onClick={toggle}
                disabled={busy}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold disabled:opacity-50 ${
                  person.is_active
                    ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                    : 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100'
                }`}
              >
                {person.is_active ? <PowerOff size={16} /> : <Power size={16} />}
                {person.is_active ? 'Deactivate' : 'Activate'}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <p className="text-sm font-semibold text-slate-700 mt-1">{value}</p>
    </div>
  )
}

function Staff({ can, onAddStaff, onBack }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  const [enrolling, setEnrolling] = useState(null)

  const canEdit = can ? can('staff.manage') : false
  const debouncedSearch = useDebounced(search)

  const fetchStaff = useCallback(
    (searchValue, statusValue) =>
      api.staff.list({
        search: searchValue || undefined,
        is_active:
          statusValue === 'all'
            ? undefined
            : statusValue === 'active'
              ? 'true'
              : 'false',
      }),
    [],
  )

  const load = useCallback(
    () => fetchStaff(debouncedSearch, statusFilter),
    [fetchStaff, debouncedSearch, statusFilter],
  )

  const {
    data,
    loading,
    error,
    setError,
    reload,
  } = useApiResource(load)

  const staff = useMemo(() => data || [], [data])

  const activeCount = useMemo(
    () => staff.filter((person) => person.is_active).length,
    [staff],
  )

  const toggleActive = async (person) => {
    setError('')
    setNotice('')

    try {
      const updated = person.is_active
        ? await api.staff.deactivate(person.id)
        : await api.staff.activate(person.id)

      setNotice(
        person.is_active
          ? `${person.staff_id} deactivated. Terminals will stop admitting them on the next sync.`
          : `${person.staff_id} reactivated.`,
      )

      setSelected((current) =>
        current && current.id === updated.id ? updated : current,
      )

      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Action failed.')
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Staff Management"
        description="Manage registered staff members."
        onBack={onBack}
        actions={
          <>
            <RefreshButton
              onClick={() => reload(() => fetchStaff(debouncedSearch, statusFilter))}
              loading={loading}
            />
            {canEdit && (
              <button
                type="button"
                onClick={onAddStaff}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:brightness-110 transition-all duration-200"
              >
                <Plus size={19} />
                Add Staff
              </button>
            )}
          </>
        }
      />

      <ErrorAlert message={error} />

      {notice && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Users size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Staff Directory</h2>
              <p className="text-sm text-slate-500">
                {staff.length} shown â€¢ {activeCount} active
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2.5 md:w-72">
              <Search size={18} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, ID, departmentâ€¦"
                className="bg-transparent outline-none text-sm w-full text-slate-700"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value

                setStatusFilter(value)
                reload(() => fetchStaff(debouncedSearch, value))
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="all">All</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw size={30} className="mx-auto text-blue-600 animate-spin" />
            <p className="mt-4 text-slate-500">Loading staffâ€¦</p>
          </div>
        ) : staff.length === 0 ? (          <div className="p-16 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center">
              <Users size={30} className="text-slate-400" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {search || statusFilter !== 'all'
                ? 'No matching staff'
                : 'No staff registered'}
            </h3>

            <p className="mt-2 text-slate-500">
              {search || statusFilter !== 'all'
                ? 'Try a different search or filter.'
                : 'Add your first staff member to begin tracking attendance.'}
            </p>

            {!search && statusFilter === 'all' && canEdit && (
              <button
                type="button"
                onClick={onAddStaff}
                className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
              >
                <Plus size={18} />
                Add First Staff
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
            {staff.map((person) => (
              <button
                type="button"
                key={person.id}
                onClick={() => setSelected(person)}
                className="text-left bg-white rounded-2xl border-2 border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-lg transition-all duration-200"
              >
                <div className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg shrink-0">
                      {person.first_name?.charAt(0)}
                      {person.last_name?.charAt(0)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 truncate">
                        {person.first_name} {person.last_name}
                      </p>
                      <p className="text-sm text-slate-500">{person.staff_id}</p>
                    </div>

                    {!person.is_active && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                        INACTIVE
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs">
                    <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600">
                      {person.department || 'No department'}
                    </span>

                    {!person.has_fingerprint && (
                      <span
                        className="px-2 py-1 rounded-lg bg-amber-100 text-amber-700 flex items-center gap-1"
                        title="No fingerprint enrolled"
                      >
                        <Fingerprint size={12} />
                        No finger
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && !editing && (
        <StaffDetailModal
          person={selected}
          canEdit={canEdit}
          onClose={() => setSelected(null)}
          onEdit={() => setEditing(selected)}
          onFingerprints={() => setEnrolling(selected)}
          onToggle={toggleActive}
        />
      )}

      {editing && (
        <EditStaffModal
          person={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setEditing(null)
            setSelected(updated)
            setNotice(`${updated.staff_id} updated.`)
            reload()
          }}
        />
      )}

      {enrolling && (
        <FingerprintPanel
          person={enrolling}
          onClose={() => setEnrolling(null)}
          onChanged={reload}
        />
      )}
    </PageWrapper>
  )
}

export default Staff
