import { useState } from 'react'
import {
  Radar,
  Check,
  Plus,
  RefreshCw,
  Server,
  ArrowLeft,
  Info,
} from 'lucide-react'

import { api, ApiError } from '../config/api'
import { PageWrapper, PageHeader, ErrorAlert } from '../components/Layout.jsx'

/**
 * Terminal discovery.
 *
 * Runs the sweep, shows only devices that actually answered a port
 * probe, and registers the ones the administrator selects. Nothing is
 * written to the database until an explicit register action, which is
 * why a scan can be repeated safely.
 */
function DiscoverTerminals({ onBack, onRegistered }) {
  const [scanning, setScanning] = useState(false)
  const [devices, setDevices] = useState([])
  const [selected, setSelected] = useState(new Set())
  const [meta, setMeta] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [registering, setRegistering] = useState(false)

  const [form, setForm] = useState({
    location: 'Main Entrance',
    terminal_type: 'gate',
    connection_type: 'wifi',
  })

  const runScan = async () => {
    setScanning(true)
    setError('')
    setNotice('')
    setSelected(new Set())

    try {
      const result = await api.terminals.discover({})

      setDevices(result.discovered || [])
      setMeta(result)

      if (!result.discovered?.length) {
        setNotice(
          'No devices answered on the scanned ports. Check that the terminal is powered, on the same network, and that the local connector is running.',
        )
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Discovery could not be started.',
      )
    } finally {
      setScanning(false)
    }
  }

  const toggle = (key) => {
    setSelected((previous) => {
      const next = new Set(previous)

      if (next.has(key)) next.delete(key)
      else next.add(key)

      return next
    })
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const registerSelected = async () => {
    setRegistering(true)
    setError('')

    const chosen = devices.filter((device) => selected.has(deviceKey(device)))

    try {
      const created = []

      for (const device of chosen) {
        // Sequence numbers keep generated terminal IDs unique when
        // several devices share a vendor.
        const suffix = String(device.port || '').replace(/\D/g, '') || '00'

        const terminal = await api.terminals.create({
          terminal_id: `AUTO-${device.ip_address.replace(/\./g, '-')}-${suffix}`,
          name: `${device.vendor || 'Attendance Terminal'} ${device.ip_address}`,
          location: form.location,
          terminal_type: form.terminal_type,
          connection_type: form.connection_type,
          ip_address: device.ip_address,
          port: device.port,
          device_identifier: device.device_identifier,
          vendor: device.vendor,
          model: device.model,
          is_active: true,
        })

        created.push(terminal)
      }

      setNotice(`${created.length} terminal(s) registered.`)
      setDevices((previous) => previous.filter((d) => !selected.has(deviceKey(d))))
      setSelected(new Set())
      onRegistered?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed.')
    } finally {
      setRegistering(false)
    }
  }

  return (
    <PageWrapper>
      <PageHeader
        title="Discover Terminals"
        description="Scan the local network for attendance devices."
        onBack={onBack}
        actions={
          <button
            type="button"
            onClick={runScan}
            disabled={scanning}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:brightness-110 disabled:opacity-60"
          >
            {scanning ? (
              <RefreshCw size={19} className="animate-spin" />
            ) : (
              <Radar size={19} />
            )}
            {scanning ? 'Scanning…' : 'Start Scan'}
          </button>
        }
      />

      <ErrorAlert message={error} />

      {notice && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800 flex items-start gap-2">
          <Info size={17} className="shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-900">
        <p className="font-semibold">How discovery works</p>
        <p className="mt-1 text-blue-800">
          The local connector sweeps the office subnet and probes the ports
          terminals listen on. Only devices that actually answer are listed
          below — nothing is inferred or pre-filled.
        </p>
      </div>

      {scanning && (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
          <RefreshCw size={30} className="mx-auto text-blue-600 animate-spin" />
          <p className="mt-4 text-slate-600 font-medium">
            Scanning the local network…
          </p>
          <p className="mt-1 text-sm text-slate-400">
            This can take a moment across a full subnet.
          </p>
        </div>
      )}

      {!scanning && devices.length === 0 && meta && (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
          <Radar size={40} className="mx-auto text-slate-300" />
          <h3 className="mt-4 font-semibold text-slate-800">
            No devices found
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Scanned {meta.subnet} on port{meta.ports.length === 1 ? '' : 's'}{' '}
            {meta.ports.join(', ')}. Terminals must be powered on and on the
            same network as the connector.
          </p>
        </div>
      )}

      {!scanning && devices.length > 0 && (
        <>
          <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Location for selected devices
              </label>
              <input
                type="text"
                value={form.location}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Terminal Type
              </label>
              <select
                name="terminal_type"
                value={form.terminal_type}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500"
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
                value={form.connection_type}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white outline-none focus:border-blue-500"
              >
                <option value="wifi">Wi-Fi / LAN</option>
                <option value="usb">USB</option>
                <option value="bluetooth">Bluetooth</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  Discovered Devices
                </h2>
                <p className="text-sm text-slate-500">
                  {devices.length} device(s) responded • {selected.size} selected
                </p>
              </div>

              <button
                type="button"
                onClick={registerSelected}
                disabled={selected.size === 0 || registering}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {registering ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <Plus size={18} />
                )}
                Register Selected
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-6 py-4 w-12">Select</th>
                    <th className="px-6 py-4">Address</th>
                    <th className="px-6 py-4">Port</th>
                    <th className="px-6 py-4">Vendor / Model</th>
                    <th className="px-6 py-4">Protocol</th>
                  </tr>
                </thead>

                <tbody>
                  {devices.map((device) => {
                    const key = deviceKey(device)
                    const isSelected = selected.has(key)

                    return (
                      <tr
                        key={key}
                        onClick={() => toggle(key)}
                        className={`border-b border-slate-100 last:border-b-0 cursor-pointer transition ${
                          isSelected ? 'bg-blue-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-6 py-4">
                          <span
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <Check size={13} />}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Server size={16} className="text-slate-400" />
                            <span className="text-sm font-semibold text-slate-800">
                              {device.ip_address}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-700 tabular-nums">
                            {device.port}
                          </span>
                          <p className="text-xs text-slate-400">{device.port_hint}</p>
                        </td>

                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-700">
                            {device.vendor || 'Unknown vendor'}
                          </p>
                          <p className="text-xs text-slate-400">
                            {device.model || 'Unidentified'}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600 font-mono">
                            {device.protocol}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={onBack}
        className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
      >
        <ArrowLeft size={17} />
        Back to Terminals
      </button>
    </PageWrapper>
  )
}

function deviceKey(device) {
  return `${device.ip_address}:${device.port}`
}

export default DiscoverTerminals
