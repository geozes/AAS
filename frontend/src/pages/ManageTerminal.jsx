import { useCallback, useState } from 'react'
import {
  Save,
  Power,
  PowerOff,
  RefreshCw,
  Server,
  ArrowLeft,
  Wifi,
  WifiOff,
  AlertCircle,
} from 'lucide-react'

import { api, ApiError } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import {
  PageWrapper,
  PageHeader,
  ErrorAlert,
} from '../components/Layout.jsx'
import FormField from '../components/FormField.jsx'

function lastSeenLabel(value) {
  if (!value) return 'This terminal has never reported to AAS.'

  const elapsed = (Date.now() - new Date(value).getTime()) / 1000

  if (elapsed < 90) return 'Reported just now'
  if (elapsed < 3600) return `Reported ${Math.round(elapsed / 60)} min ago`
  if (elapsed < 86400) return `Reported ${Math.round(elapsed / 3600)} h ago`

  return `Last reported ${new Date(value).toLocaleString()}`
}

function ManageTerminal({ terminalId, can, onBack, onSaved }) {
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const canEdit = can ? can('terminal.manage') : false

  const load = useCallback(() => api.terminals.get(terminalId), [terminalId])

  const { data, loading, reload } = useApiResource(load)

  // Edits are held in a draft so a failed save never leaves the form
  // showing values the server rejected.
  const terminal = draft ?? data

  const handleChange = (event) => {
    const { name, value } = event.target

    setDraft((previous) => {
      const base = previous ?? data

      return base ? { ...base, [name]: value } : base
    })

    setError('')
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!terminal) return

    setSaving(true)
    setError('')
    setNotice('')

    try {
      const updated = await api.terminals.update(terminalId, {
        terminal_id: terminal.terminal_id,
        name: terminal.name,
        location: terminal.location,
        terminal_type: terminal.terminal_type,
        connection_type: terminal.connection_type,
        ip_address: terminal.ip_address || null,
        port: terminal.port ? Number(terminal.port) : null,
        device_identifier: terminal.device_identifier,
        vendor: terminal.vendor,
        model: terminal.model,
        latitude: terminal.latitude || null,
        longitude: terminal.longitude || null,
        is_active: terminal.is_active,
      })

      setDraft(null)
      setNotice('Terminal updated.')

      await reload()
      onSaved?.(updated)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save changes.')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async () => {
    setSaving(true)
    setError('')
    setNotice('')

    try {
      const updated = terminal.is_active
        ? await api.terminals.deactivate(terminalId)
        : await api.terminals.activate(terminalId)

      setDraft(null)
      setNotice(
        updated.is_active
          ? 'Terminal activated. Its events will be accepted again.'
          : 'Terminal deactivated. Its events will be rejected.',
      )

      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to change status.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center py-20">
          <RefreshCw size={24} className="animate-spin text-blue-600" />
          <span className="ml-3 text-sm text-slate-500">
            Loading terminal…
          </span>
        </div>
      </PageWrapper>
    )
  }

  if (!terminal) {
    return (
      <PageWrapper>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
        >
          <ArrowLeft size={17} />
          Back to Terminals
        </button>

        <div className="mt-8 p-6 rounded-2xl bg-red-50 border border-red-200">
          <p className="text-sm text-red-600">{error || 'Terminal not found.'}</p>
        </div>
      </PageWrapper>
    )
  }

  const online = terminal.connection_status === 'online'

  return (
    <PageWrapper>
      <PageHeader
        title="Manage Terminal"
        description="Configure this attendance terminal."
        onBack={onBack}
        actions={
          canEdit ? (
            <button
              type="button"
              onClick={toggleActive}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-semibold disabled:opacity-50 transition ${
                terminal.is_active
                  ? 'border-red-200 text-red-600 hover:bg-red-50'
                  : 'border-green-200 text-green-600 hover:bg-green-50'
              }`}
            >
              {terminal.is_active ? <PowerOff size={17} /> : <Power size={17} />}
              {terminal.is_active ? 'Deactivate' : 'Activate'}
            </button>
          ) : null
        }
      />

      <ErrorAlert message={error} />

      {notice && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      <div className="mb-6 bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                online ? 'bg-green-50' : 'bg-amber-50'
              }`}
            >
              {online ? (
                <Wifi size={20} className="text-green-600" />
              ) : (
                <WifiOff size={20} className="text-amber-600" />
              )}
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Terminal Connection
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {lastSeenLabel(terminal.last_seen)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${
                online
                  ? 'bg-green-50 text-green-700'
                  : terminal.is_active
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-red-50 text-red-700'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  online ? 'bg-green-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {terminal.is_active
                ? online
                  ? 'Online'
                  : 'Offline'
                : 'Deactivated'}
            </span>

            {terminal.event_count !== undefined && (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm">
                {terminal.event_count} event(s) received
              </span>
            )}
          </div>
        </div>

        {terminal.is_active && !online && (
          <p className="mt-4 flex items-start gap-2 text-sm text-amber-700">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            This terminal is authorised but not reporting. Check that the
            local connector is running and reachable from this machine.
          </p>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl shadow-sm"
      >
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Server size={19} className="text-blue-600" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">{terminal.name}</h2>
            <p className="text-xs text-slate-500">{terminal.terminal_id}</p>
          </div>
        </div>

        <fieldset disabled={!canEdit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 disabled:opacity-60">
          <FormField
            label="Terminal ID"
            name="terminal_id"
            value={terminal.terminal_id || ''}
            onChange={handleChange}
            required
          />

          <FormField
            label="Terminal Name"
            name="name"
            value={terminal.name || ''}
            onChange={handleChange}
            required
          />

          <FormField
            label="Location"
            name="location"
            value={terminal.location || ''}
            onChange={handleChange}
            required
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Terminal Type
            </label>
            <select
              name="terminal_type"
              value={terminal.terminal_type || 'gate'}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500"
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
              value={terminal.connection_type || 'wifi'}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500"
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
            value={terminal.ip_address || ''}
            onChange={handleChange}
            placeholder="e.g. 192.168.1.100"
          />

          <FormField
            label="Port"
            name="port"
            type="number"
            value={terminal.port ?? ''}
            onChange={handleChange}
            placeholder="e.g. 4370"
          />

          <FormField
            label="Vendor"
            name="vendor"
            value={terminal.vendor || ''}
            onChange={handleChange}
            placeholder="e.g. ZKTeco"
          />

          <FormField
            label="Model"
            name="model"
            value={terminal.model || ''}
            onChange={handleChange}
            placeholder="e.g. K40 Pro"
          />

          <FormField
            label="Device Identifier"
            name="device_identifier"
            value={terminal.device_identifier || ''}
            onChange={handleChange}
            placeholder="Serial number / device ID"
          />

          <div />

          <FormField
            label="Latitude"
            name="latitude"
            type="number"
            step="any"
            value={terminal.latitude ?? ''}
            onChange={handleChange}
            placeholder="Terminal's own coordinates"
          />

          <FormField
            label="Longitude"
            name="longitude"
            type="number"
            step="any"
            value={terminal.longitude ?? ''}
            onChange={handleChange}
            placeholder="Terminal's own coordinates"
          />
        </fieldset>

        <div className="px-6 py-5 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          {canEdit && (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110 disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          )}
        </div>
      </form>
    </PageWrapper>
  )
}

export default ManageTerminal
