import { useState } from 'react'
import { Save, Server, ArrowLeft, RefreshCw } from 'lucide-react'

import { api, ApiError } from '../config/api'
import { PageWrapper, PageHeader, ErrorAlert } from '../components/Layout.jsx'
import FormField from '../components/FormField.jsx'

const EMPTY = {
  terminal_id: '',
  name: '',
  location: '',
  terminal_type: 'gate',
  connection_type: 'wifi',
  ip_address: '',
  port: '',
  device_identifier: '',
  vendor: '',
  model: '',
  latitude: '',
  longitude: '',
  is_active: true,
}

function AddTerminal({ onBack, onSaved }) {
  const [formData, setFormData] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [showConfirmation, setShowConfirmation] = useState(false)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setFieldErrors((previous) => ({ ...previous, [name]: undefined }))
    setError('')
  }

  const handleConfirmSave = async () => {
    setSaving(true)
    setError('')
    setFieldErrors({})

    try {
      const created = await api.terminals.create({
        ...formData,
        port: formData.port ? Number(formData.port) : null,
        latitude: formData.latitude || null,
        longitude: formData.longitude || null,
      })

      setShowConfirmation(false)
      onSaved(created)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        setFieldErrors(err.fields || {})
      } else {
        setError('Unable to register this terminal.')
      }

      setShowConfirmation(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Add Terminal"
        description="Register an authorized attendance terminal."
        onBack={onBack}
      />

      <ErrorAlert message={error} />

      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <h3 className="text-xl font-semibold text-slate-900">
              Register this terminal?
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              {formData.terminal_id} â€” {formData.name}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Events from this device will only be accepted once the local
              connector reports it under this terminal ID.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmation(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving && <RefreshCw size={15} className="animate-spin" />}
                {saving ? 'Savingâ€¦' : 'Confirm Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault()
          setShowConfirmation(true)
        }}
        className="group max-w-5xl bg-white border border-slate-200 rounded-2xl shadow-sm"
      >
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <Server size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Terminal Information
            </h2>
            <p className="text-sm text-slate-500">
              The terminal ID must match what the connector reports.
            </p>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Terminal ID"
            name="terminal_id"
            value={formData.terminal_id}
            onChange={handleChange}
            placeholder="e.g. GATE-02"
            required
          />

          <FormField
            label="Terminal Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Main Office Gate"
            required
          />

          <FormField
            label="Location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. Main Entrance"
            required
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Terminal Type
            </label>
            <select
              name="terminal_type"
              value={formData.terminal_type}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            >
              <option value="gate">Office Gate</option>
              <option value="administration">Administration</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Connection Type
            </label>
            <select
              name="connection_type"
              value={formData.connection_type}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            >
              <option value="wifi">Wi-Fi / LAN</option>
              <option value="usb">USB</option>
              <option value="bluetooth">Bluetooth</option>
              <option value="other">Other</option>
            </select>
          </div>

          <FormField
            label="IP Address"
            name="ip_address"
            value={formData.ip_address}
            onChange={handleChange}
            placeholder="e.g. 192.168.1.100"
          />

          <FormField
            label="Port"
            name="port"
            type="number"
            value={formData.port}
            onChange={handleChange}
            placeholder="e.g. 4370"
          />

          <FormField
            label="Vendor"
            name="vendor"
            value={formData.vendor}
            onChange={handleChange}
            placeholder="e.g. ZKTeco"
          />

          <FormField
            label="Model"
            name="model"
            value={formData.model}
            onChange={handleChange}
            placeholder="e.g. K40 Pro"
          />

          <FormField
            label="Device Identifier"
            name="device_identifier"
            value={formData.device_identifier}
            onChange={handleChange}
            placeholder="Serial number reported by the device"
          />

          <FormField
            label="Latitude"
            name="latitude"
            type="number"
            step="any"
            value={formData.latitude}
            onChange={handleChange}
            placeholder="Terminal's own location"
          />

          <FormField
            label="Longitude"
            name="longitude"
            type="number"
            step="any"
            value={formData.longitude}
            onChange={handleChange}
            placeholder="Terminal's own location"
          />

          <div className="md:col-span-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-slate-700">
                Activate this terminal
              </span>
            </label>
          </div>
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
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:brightness-110 transition"
          >
            <Save size={18} />
            Save Terminal
          </button>
        </div>
      </form>
    </PageWrapper>
  )
}

export default AddTerminal
