import { useCallback, useMemo, useState } from 'react'
import {
  Search,
  Router,
  Plus,
  Edit,
  Wifi,
  WifiOff,
  Radar,
  ListChecks,
  RefreshCw,
  Server,
  AlertCircle,
} from 'lucide-react'

import { api } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import { PageWrapper, PageHeader, RefreshButton, ErrorAlert } from '../components/Layout.jsx'

const STATUS_META = {
  online: { label: 'Online', className: 'bg-green-100 text-green-700', Icon: Wifi },
  offline: { label: 'Offline', className: 'bg-amber-100 text-amber-700', Icon: WifiOff },
  inactive: { label: 'Deactivated', className: 'bg-red-100 text-red-700', Icon: WifiOff },
  never_seen: { label: 'Never seen', className: 'bg-slate-100 text-slate-600', Icon: AlertCircle },
}

function lastSeenLabel(value) {
  if (!value) return 'Has never reported'

  const elapsed = (Date.now() - new Date(value).getTime()) / 1000

  if (elapsed < 90) return 'Seen just now'
  if (elapsed < 3600) return `Seen ${Math.round(elapsed / 60)} min ago`
  if (elapsed < 86400) return `Seen ${Math.round(elapsed / 3600)} h ago`

  return `Seen ${new Date(value).toLocaleString()}`
}

function Gate({ onAddTerminal, onDiscover, onEvents, onManageTerminal, onBack }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const fetchTerminals = useCallback(
    (searchValue, statusValue) =>
      api.terminals.list({
        search: searchValue || undefined,
        connection_status: statusValue === 'all' ? undefined : statusValue,
      }),
    [],
  )

  const load = useCallback(
    () => fetchTerminals(search, filter),
    [fetchTerminals, search, filter],
  )

  const { data, loading, error, reload } = useApiResource(load)

  const terminals = useMemo(() => data || [], [data])

  const counts = useMemo(
    () => ({
      all: terminals.length,
      online: terminals.filter((t) => t.connection_status === 'online').length,
      offline: terminals.filter((t) => t.connection_status === 'offline').length,
      inactive: terminals.filter((t) => t.connection_status === 'inactive').length,
    }),
    [terminals],
  )

  return (
    <PageWrapper>
      <PageHeader
        title="Terminal Management"
        description="Registered fingerprint attendance terminals."
        onBack={onBack}
        actions={
          <>
            <RefreshButton
              onClick={() => reload(() => fetchTerminals(search, filter))}
              loading={loading}
            />
            <button
              type="button"
              onClick={onEvents}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-100"
            >
              <ListChecks size={17} />
              Events
            </button>
            <button
              type="button"
              onClick={onDiscover}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100"
            >
              <Radar size={17} />
              Discover
            </button>
            <button
              type="button"
              onClick={onAddTerminal}
              className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:brightness-110 transition-all duration-200"
            >
              <Plus size={19} />
              Add Terminal
            </button>
          </>
        }
      />

      <ErrorAlert message={error} />

      <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { key: 'all', label: 'All terminals' },
          { key: 'online', label: 'Online' },
          { key: 'offline', label: 'Offline' },
          { key: 'inactive', label: 'Deactivated' },
        ].map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => {
              setFilter(card.key)
              reload(() => fetchTerminals(search, card.key))
            }}
            className={`text-left bg-white rounded-2xl border p-5 transition ${
              filter === card.key
                ? 'border-blue-500 ring-2 ring-blue-100'
                : 'border-slate-200 hover:border-blue-300'
            }`}
          >
            <p className="text-xs font-semibold text-slate-500 uppercase">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
              {counts[card.key]}
            </p>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2.5 flex-1 max-w-md">
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search terminals…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="bg-transparent outline-none text-sm w-full text-slate-700"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw size={30} className="mx-auto text-blue-600 animate-spin" />
            <p className="mt-4 text-slate-500">Loading terminals…</p>
          </div>
        ) : terminals.length === 0 ? (
          <div className="p-16 text-center">
            <Router size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">
              No terminals found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add a terminal manually, or scan the network to discover one.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4">Terminal</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {terminals.map((terminal) => {
                  const meta = STATUS_META[terminal.connection_status] || STATUS_META.never_seen
                  const StatusIcon = meta.Icon

                  return (
                    <tr
                      key={terminal.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                            <Server size={19} className="text-blue-600" />
                          </div>

                          <div>
                            <p className="font-semibold text-slate-900">{terminal.name}</p>
                            <p className="text-xs text-slate-500">{terminal.terminal_id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm text-slate-700">{terminal.location || 'Not specified'}</p>
                        <p className="text-xs text-slate-400 mt-1 capitalize">
                          {terminal.terminal_type}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        {terminal.vendor || terminal.model ? (
                          <>
                            <p className="text-sm text-slate-700">{terminal.vendor || 'Unknown vendor'}</p>
                            <p className="text-xs text-slate-400 mt-1">
                              {terminal.model || 'Unknown model'}
                              {terminal.ip_address ? ` • ${terminal.ip_address}` : ''}
                            </p>
                          </>
                        ) : (
                          <span className="text-sm text-slate-400">Not identified</span>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${meta.className}`}>
                          <StatusIcon size={13} />
                          {meta.label}
                        </span>
                        <p className="text-xs text-slate-400 mt-1">
                          {terminal.is_active ? lastSeenLabel(terminal.last_seen) : 'Events will be rejected'}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          onClick={() => onManageTerminal(terminal.id)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:border-blue-300 hover:text-blue-600 transition"
                        >
                          <Edit size={15} />
                          Manage
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageWrapper>
  )
}

export default Gate
