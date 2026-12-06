import { useCallback, useMemo } from 'react'
import {
  Users,
  UserCheck,
  Clock,
  UserX,
  Router,
  LogIn,
  LogOut,
  AlertTriangle,
  ArrowRight,
  BarChart3,
} from 'lucide-react'

import StatCard from '../components/StatCard.jsx'
import { api } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import { trackSpotlight } from '../components/spotlight.js'
import {
  PageWrapper,
  PageHeader,
  RefreshButton,
  ErrorAlert,
} from '../components/Layout.jsx'

const EMPTY = {
  stats: {
    staff: { total: 0, active: 0, inactive: 0 },
    attendance: {
      present: 0,
      late: 0,
      absent: 0,
      checked_in: 0,
      completed: 0,
      in_progress: 0,
      rate: 0,
    },
    terminals: { total: 0, online: 0, offline: 0, active: 0, inactive: 0 },
  },
  recent: [],
  top_terminals: [],
}

const STATUS_STYLES = {
  present: 'bg-green-100 text-green-700',
  late: 'bg-orange-100 text-orange-700',
  absent: 'bg-red-100 text-red-700',
}

const TERMINAL_TILES = [
  { label: 'Online', key: 'online', tone: 'text-green-600', ring: 'ring-green-500/25' },
  { label: 'Offline', key: 'offline', tone: 'text-slate-400', ring: 'ring-white/10' },
  { label: 'Registered', key: 'total', tone: 'text-slate-900', ring: 'ring-white/15' },
]

function CardHeader({ icon, iconBg, title, description }) {
  return (
    <header className="aas-card-body flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <h2 className="truncate text-sm font-semibold text-slate-900">{title}</h2>
        <p className="truncate text-xs text-slate-500">{description}</p>
      </div>
    </header>
  )
}

function TerminalStatusCard({ terminals, loading, onNavigate }) {
  return (
    <div
      onMouseMove={trackSpotlight}
      className="aas-surface aas-card-hover flex flex-col p-5"
    >
      <CardHeader
        icon={<Router size={20} />}
        iconBg="bg-purple-100 text-purple-600"
        title="Terminal Status"
        description="Connection health"
      />

      <div className="aas-card-body mt-4 grid grid-cols-3 gap-2.5">
        {TERMINAL_TILES.map((tile) => (
          <button
            key={tile.key}
            type="button"
            onClick={() => onNavigate?.('gate')}
            className={`aas-tile ring-1 ring-inset ${tile.ring} transition hover:ring-white/30`}
          >
            <p
              className={`text-xl font-bold tabular-nums ${tile.tone}`}
            >
              {loading ? '…' : terminals[tile.key]}
            </p>

            <p className="aas-label mt-1 text-[0.55rem]">{tile.label}</p>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onNavigate?.('gate')}
        className="aas-ghost-btn aas-card-body mt-4 w-full justify-center"
      >
        Manage terminals
        <ArrowRight size={16} />
      </button>
    </div>
  )
}

function TopTerminalsCard({ rows, loading }) {
  const busiest = Math.max(1, ...rows.map((row) => row.scans))

  return (
    <div
      onMouseMove={trackSpotlight}
      className="aas-surface aas-card-hover flex flex-col p-5"
    >
      <CardHeader
        icon={<BarChart3 size={20} />}
        iconBg="bg-teal-100 text-teal-700"
        title="Most Used Daily Terminals"
        description="Scans recorded today"
      />

      {loading && (
        <p className="aas-card-body mt-5 text-sm text-slate-500">Loading…</p>
      )}

      {!loading && rows.length === 0 && (
        <div className="aas-card-body mt-5">
          <BarChart3 size={26} className="text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No scans today
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Terminals rank here once staff record attendance.
          </p>
        </div>
      )}

      {!loading && rows.length > 0 && (
        <ul className="aas-card-body mt-4 space-y-3.5">
          {rows.map((row, index) => (
            <li key={row.terminal_id}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="aas-rank">{index + 1}</span>

                  <span className="truncate text-sm font-medium text-slate-800">
                    {row.name}
                  </span>
                </div>

                <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
                  {row.scans}
                </span>
              </div>

              <div className="aas-bar mt-2">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(row.scans / busiest) * 100}%`,
                    background: 'var(--aas-chrome)',
                  }}
                />
              </div>

              {row.location && (
                <p className="mt-1.5 truncate text-[0.65rem] text-slate-500">
                  {row.location}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ActivityRow({ record }) {
  const isCheckout = record.activity === 'checked_out'

  return (
    <tr className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-sm shrink-0">
            {record.staff_name?.charAt(0) || '?'}
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate">
              {record.staff_name}
            </p>
            <p className="text-xs text-slate-500">
              {record.staff_id}
              {record.department ? ` • ${record.department}` : ''}
            </p>
          </div>
        </div>
      </td>

      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
            isCheckout
              ? 'bg-slate-100 text-slate-600'
              : 'bg-blue-100 text-blue-700'
          }`}
        >
          {isCheckout ? <LogOut size={13} /> : <LogIn size={13} />}
          {isCheckout ? 'Checked out' : 'Checked in'}
        </span>
      </td>

      <td className="px-6 py-4 text-sm text-slate-600 tabular-nums">
        {isCheckout ? record.check_out_time : record.check_in_time}
      </td>

      <td className="px-6 py-4">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
            STATUS_STYLES[record.status] || 'bg-slate-100 text-slate-600'
          }`}
        >
          {record.status}
        </span>
      </td>

      <td className="px-6 py-4 text-sm text-slate-500">
        {record.terminal || '—'}
        {record.gps_flagged && (
          <span
            className="ml-2 inline-flex items-center gap-1 text-xs text-amber-600"
            title="Check-in was recorded outside the workplace radius"
          >
            <AlertTriangle size={13} />
            GPS
          </span>
        )}
      </td>
    </tr>
  )
}

function Dashboard({ onNavigate }) {
  const load = useCallback(() => api.dashboard({ limit: 12 }), [])

  const {
    data,
    loading,
    error,
    reload,
  } = useApiResource(load)

  const payload = useMemo(() => ({ ...EMPTY, ...(data || {}) }), [data])

  const staff = payload.stats.staff
  const attendance = payload.stats.attendance
  const terminals = payload.stats.terminals

  return (
    <PageWrapper>
      <PageHeader
        title="Dashboard"
        description="Live overview of staff, attendance and terminal health."
        actions={<RefreshButton onClick={reload} loading={loading} />}
      />

      <ErrorAlert message={error} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Staff"
          value={loading ? '…' : staff.total}
          description={`${staff.active} active • ${staff.inactive} inactive`}
          icon={<Users size={24} />}
          iconBg="bg-blue-100 text-blue-600"
          onClick={() => onNavigate?.('staff')}
          navigateLabel="View staff directory"
        />

        <StatCard
          title="Present Today"
          value={loading ? '…' : attendance.present}
          description={`${attendance.completed} completed • ${attendance.in_progress} in progress`}
          icon={<UserCheck size={24} />}
          iconBg="bg-green-100 text-green-600"
          onClick={() => onNavigate?.('attendance')}
          navigateLabel="View attendance"
        />

        <StatCard
          title="Late Arrivals"
          value={loading ? '…' : attendance.late}
          description="Checked in after the grace period"
          icon={<Clock size={24} />}
          iconBg="bg-orange-100 text-orange-600"
          onClick={() => onNavigate?.('attendance')}
          navigateLabel="View attendance"
        />

        <StatCard
          title="Absent"
          value={loading ? '…' : attendance.absent}
          description={`${attendance.rate}% attendance rate`}
          icon={<UserX size={24} />}
          iconBg="bg-red-100 text-red-600"
          onClick={() => onNavigate?.('attendance')}
          navigateLabel="View attendance"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5">
          <TerminalStatusCard
            terminals={terminals}
            loading={loading}
            onNavigate={onNavigate}
          />

          <TopTerminalsCard rows={payload.top_terminals} loading={loading} />
        </div>

        <div
          onMouseMove={trackSpotlight}
          className="aas-surface aas-card-hover overflow-hidden lg:col-span-2"
        >
          <div className="aas-card-body flex items-center justify-between gap-4 border-b border-slate-200 p-5">
            <CardHeader
              icon={<Clock size={20} />}
              iconBg="bg-blue-100 text-blue-600"
              title="Recent Attendance"
              description="Latest check-in and check-out events"
            />

            <button
              type="button"
              onClick={() => onNavigate?.('attendance')}
              className="aas-ghost-btn shrink-0"
            >
              View all
              <ArrowRight size={15} />
            </button>
          </div>

          {loading && (
            <div className="aas-card-body p-12 text-center text-sm text-slate-500">
              Loading attendance…
            </div>
          )}

          {!loading && payload.recent.length === 0 && (
            <div className="aas-card-body p-12 text-center">
              <Clock size={36} className="mx-auto text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">
                No attendance yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Scans from registered terminals appear here as they arrive.
              </p>
            </div>
          )}

          {!loading && payload.recent.length > 0 && (
            <div className="aas-card-body overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {['Staff', 'Activity', 'Time', 'Status', 'Terminal'].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody>
                  {payload.recent.map((record) => (
                    <ActivityRow key={record.id} record={record} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}

export default Dashboard
