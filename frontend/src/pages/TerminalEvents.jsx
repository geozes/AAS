import { useCallback, useMemo, useState } from 'react'
import {
  ListChecks,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Copy,
  Clock,
} from 'lucide-react'

import { api } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import { PageWrapper, PageHeader, RefreshButton, ErrorAlert } from '../components/Layout.jsx'

const RESULT_META = {
  check_in: {
    label: 'Check-in',
    className: 'bg-green-100 text-green-700',
    Icon: CheckCircle2,
  },
  check_out: {
    label: 'Check-out',
    className: 'bg-blue-100 text-blue-700',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-red-100 text-red-700',
    Icon: XCircle,
  },
}

const REASONS = {
  terminal_unknown: 'Terminal not registered',
  terminal_inactive: 'Terminal deactivated',
  staff_unknown: 'Staff not found',
  staff_inactive: 'Staff deactivated',
  no_template: 'No fingerprint on file',
  already_complete: 'Already completed for the day',
  invalid_timestamp: 'Bad timestamp',
  gps_outside: 'Outside workplace radius',
  processing_error: 'Processing error',
}

/**
 * Terminal event log.
 *
 * Rejections are the reason this screen exists. A device admits someone
 * locally and the server then refuses the event; without a visible trail
 * of refusals, the register silently disagrees with who got through the
 * gate.
 */
function TerminalEvents({ onBack }) {
  const [resultFilter, setResultFilter] = useState('all')

  const fetchEvents = useCallback(
    (result) =>
      api.terminals.events({
        result: result === 'all' ? undefined : result,
      }),
    [],
  )

  const load = useCallback(() => fetchEvents(resultFilter), [fetchEvents, resultFilter])

  const { data, loading, error, reload } = useApiResource(load)

  const events = useMemo(() => data || [], [data])

  const rejected = events.filter((event) => event.result === 'rejected').length

  return (
    <PageWrapper>
      <PageHeader
        title="Terminal Events"
        description="Every event received from fingerprint terminals."
        onBack={onBack}
        actions={
          <RefreshButton
            onClick={() => reload(() => fetchEvents(resultFilter))}
            loading={loading}
          />
        }
      />

      <ErrorAlert message={error} />

      <div className="mb-6 flex flex-wrap gap-3">
        {[
          { key: 'all', label: 'All events' },
          { key: 'check_in', label: 'Check-ins' },
          { key: 'check_out', label: 'Check-outs' },
          { key: 'rejected', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setResultFilter(tab.key)
              reload(() => fetchEvents(tab.key))
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              resultFilter === tab.key
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}

        {rejected > 0 && resultFilter === 'rejected' && (
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-700 text-sm font-medium">
            <XCircle size={15} />
            {rejected} event(s) refused by the server
          </span>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw size={30} className="mx-auto text-blue-600 animate-spin" />
            <p className="mt-4 text-slate-500">Loading events…</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-16 text-center">
            <ListChecks size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">No events yet</h3>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              Events appear here once the local connector starts forwarding
              scans from a registered terminal.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4">Result</th>
                  <th className="px-6 py-4">Staff</th>
                  <th className="px-6 py-4">Terminal</th>
                  <th className="px-6 py-4">Event Time</th>
                  <th className="px-6 py-4">Event ID</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => {
                  const meta = RESULT_META[event.result] || RESULT_META.rejected
                  const ResultIcon = meta.Icon

                  return (
                    <tr
                      key={event.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${meta.className}`}
                        >
                          <ResultIcon size={13} />
                          {meta.label}
                        </span>

                        {event.rejection_reason && (
                          <p className="mt-1.5 text-xs text-red-600 max-w-xs">
                            {REASONS[event.rejection_reason] ||
                              event.rejection_reason}
                            {event.rejection_detail
                              ? ` — ${event.rejection_detail}`
                              : ''}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {event.staff_id ? (
                          <>
                            <p className="text-sm font-semibold text-slate-900">
                              {event.staff_id}
                            </p>
                            {event.device_user_name && (
                              <p className="text-xs text-slate-500">
                                {event.device_user_name}
                              </p>
                            )}
                          </>
                        ) : (
                          <span className="text-sm text-slate-400">
                            {event.device_user_id || 'Unmapped'}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {event.terminal_id}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock size={13} className="text-slate-400" />
                          {new Date(event.event_time).toLocaleString()}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                          {event.event_id}
                          <button
                            type="button"
                            onClick={() =>
                              navigator.clipboard?.writeText(event.event_id)
                            }
                            className="text-slate-300 hover:text-slate-600"
                            title="Copy event ID"
                          >
                            <Copy size={13} />
                          </button>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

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

export default TerminalEvents
