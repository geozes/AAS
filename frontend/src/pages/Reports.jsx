import { useCallback, useMemo, useState } from 'react'
import {
  BarChart3,
  Download,
  Users,
  Clock,
  CheckCircle2,
  UserX,
  RefreshCw,
  TrendingUp,
  ArrowLeft,
  CalendarDays,
} from 'lucide-react'

import StatCard from '../components/StatCard.jsx'
import FormField from '../components/FormField.jsx'
import { api, ApiError, downloadReportCsv } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import {
  PageWrapper,
  PageHeader,
  RefreshButton,
  ErrorAlert,
} from '../components/Layout.jsx'

const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'This Quarter' },
  { key: 'year', label: 'This Year' },
]

const AVATAR_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-orange-100 text-orange-700',
  'bg-teal-100 text-teal-700',
  'bg-rose-100 text-rose-700',
  'bg-indigo-100 text-indigo-700',
]

function isoDate(value) {
  return new Date(value).toISOString().slice(0, 10)
}

function shortDay(value) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
  })
}

function DepartmentBars({ data }) {
  if (!data.length) {
    return <Empty message="No department data for this period." />
  }

  const max = Math.max(...data.map((row) => row.total), 1)

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-1">
        Attendance by Department
      </h3>
      <p className="text-sm text-slate-500 mb-5">
        Recorded days per department
      </p>

      <div className="space-y-4">
        {data.map((row) => (
          <div key={row.department}>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-medium text-slate-700 truncate">
                {row.department}
              </span>
              <span className="text-slate-500 tabular-nums">
                {row.total} â€¢ {row.rate}%
              </span>
            </div>

            <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex">
              {[
                { key: 'present', value: row.present, color: 'bg-green-500' },
                { key: 'late', value: row.late, color: 'bg-orange-400' },
                { key: 'absent', value: row.absent, color: 'bg-red-400' },
              ].map((segment) => (
                <div
                  key={segment.key}
                  className={segment.color}
                  style={{
                    width: `${(segment.value / max) * 100}%`,
                  }}
                  title={`${segment.value} ${segment.key}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-5 mt-5 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-green-500" /> Present
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-orange-400" /> Late
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-400" /> Absent
        </span>
      </div>
    </div>
  )
}

function TrendChart({ data }) {
  if (!data.length) {
    return <Empty message="No trend data for this period." />
  }

  const max = Math.max(...data.map((row) => row.present + row.absent), 1)

  const width = 560
  const height = 200
  const padding = { top: 16, right: 16, bottom: 32, left: 36 }

  const innerW = width - padding.left - padding.right
  const innerH = height - padding.top - padding.bottom

  const xFor = (index) =>
    padding.left +
    (data.length === 1 ? innerW / 2 : (index / (data.length - 1)) * innerW)

  const yFor = (value) => padding.top + innerH - (value / max) * innerH

  const line = (key) =>
    data
      .map((row, index) => `${xFor(index).toFixed(1)},${yFor(row[key]).toFixed(1)}`)
      .join(' ')

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900 mb-1">
        Attendance Trend
      </h3>
      <p className="text-sm text-slate-500 mb-4">
        Present versus absent per day
      </p>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="Attendance trend"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const y = padding.top + innerH - fraction * innerH

          return (
            <g key={fraction}>
              <line
                x1={padding.left}
                y1={y}
                x2={padding.left + innerW}
                y2={y}
                style={{ stroke: 'var(--aas-chart-grid)' }}
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                fontSize="10"
                textAnchor="end"
                style={{ fill: 'var(--aas-chart-label)' }}
              >
                {Math.round(max * fraction)}
              </text>
            </g>
          )
        })}

        <polyline
          points={line('present')}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: 'var(--aas-chart-present)' }}
        />

        <polyline
          points={line('absent')}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: 'var(--aas-chart-absent)' }}
        />

        {data.map((row, index) => (
          <g key={isoDate(row.date)}>
            <circle
              cx={xFor(index)}
              cy={yFor(row.present)}
              r="3.5"
              style={{ fill: 'var(--aas-chart-present)' }}
            />
            <circle
              cx={xFor(index)}
              cy={yFor(row.absent)}
              r="3.5"
              style={{ fill: 'var(--aas-chart-absent)' }}
            />
            <text
              x={xFor(index)}
              y={padding.top + innerH + 18}
              fontSize="10"
              textAnchor="middle"
              style={{ fill: 'var(--aas-chart-label)' }}
            >
              {shortDay(row.date)}
            </text>
          </g>
        ))}
      </svg>

      <div className="flex items-center gap-6 mt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-500" /> Present
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500" /> Absent
        </span>
      </div>
    </div>
  )
}

function Empty({ message }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
      <BarChart3 size={32} className="mx-auto text-slate-300" />
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  )
}

function Reports({ onBack }) {
  const [period, setPeriod] = useState('week')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const custom = Boolean(start && end)

  const params = useMemo(
    () => (custom ? { start, end } : { period }),
    [custom, start, end, period],
  )

  const fetchReport = useCallback(
    (query) => api.reports(query),
    [],
  )

  const load = useCallback(() => fetchReport(params), [fetchReport, params])

  const { data, loading, reload } = useApiResource(load)

  const exportCsv = async () => {
    setExporting(true)
    setError('')
    setNotice('')

    try {
      const filename = await downloadReportCsv(params)
      setNotice(`Downloaded ${filename}`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Export failed.')
    } finally {
      setExporting(false)
    }
  }

  const summary = data?.summary
  const range = data?.range

  return (
    <PageWrapper>
      <PageHeader
        title="Reports"
        description="Attendance analytics and export."
        onBack={onBack}
        actions={
          <>
            <RefreshButton
              onClick={() => reload(() => fetchReport(params))}
              loading={loading}
            />
            <button
              type="button"
              onClick={exportCsv}
              disabled={exporting || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {exporting ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Download size={17} />
              )}
              {exporting ? 'Exportingâ€¦' : 'Export CSV'}
            </button>
          </>
        }
      />

      <ErrorAlert message={error} />

      {notice && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      <div className="mb-6 flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => {
                setPeriod(option.key)
                setStart('')
                setEnd('')
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                !custom && period === option.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex items-end gap-3 md:ml-auto">
          <FormField
            label="From"
            name="start"
            type="date"
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />

          <FormField
            label="To"
            name="end"
            type="date"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
          />

          {custom && (
            <button
              type="button"
              onClick={() => {
                setStart('')
                setEnd('')
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {range && (
        <p className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={15} />
          {isoDate(range.start)} â†’ {isoDate(range.end)} ({range.days} day
          {range.days === 1 ? '' : 's'})
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Records"
          value={loading ? 'â€¦' : summary?.staff_counted ?? 0}
          description="Staff with activity"
          icon={<BarChart3 size={24} />}
          iconBg="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Attendance Rate"
          value={loading ? 'â€¦' : `${summary?.attendance_rate ?? 0}%`}
          description={`${summary?.present ?? 0} present â€¢ ${summary?.late ?? 0} late`}
          icon={<CheckCircle2 size={24} />}
          iconBg="bg-green-100 text-green-600"
        />

        <StatCard
          title="Hours Worked"
          value={loading ? 'â€¦' : `${data?.working_time?.total_hours ?? 0}h`}
          description={
            loading
              ? 'Loading'
              : `${data?.working_time?.average_hours ?? 0}h average per completed day`
          }
          icon={<Clock size={24} />}
          iconBg="bg-orange-100 text-orange-600"
        />

        <StatCard
          title="Absences"
          value={loading ? 'â€¦' : summary?.absent ?? 0}
          description="Recorded in this period"
          icon={<UserX size={24} />}
          iconBg="bg-red-100 text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
        {loading ? (
          <>
            <LoadingCard />
            <LoadingCard />
          </>
        ) : (
          <>
            <DepartmentBars data={data?.departments || []} />
            <TrendChart data={data?.daily || []} />
          </>
        )}
      </div>

      <div className="mt-8 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
            <Users size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">Staff Detail</h2>
            <p className="text-sm text-slate-500">
              Per-staff totals for the selected period
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw size={28} className="mx-auto text-blue-600 animate-spin" />
          </div>
        ) : !data?.staff?.length ? (
          <div className="p-16 text-center">
            <TrendingUp size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">
              No attendance in this period
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try a wider date range.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Staff</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4 text-right">Present</th>
                  <th className="px-6 py-4 text-right">Late</th>
                  <th className="px-6 py-4 text-right">Absent</th>
                  <th className="px-6 py-4 text-right">Rate</th>
                </tr>
              </thead>

              <tbody>
                {data.staff.map((row, index) => (
                  <tr
                    key={row.staff_pk}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}
                        >
                          {row.full_name?.charAt(0) || '?'}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-900">
                            {row.full_name}
                          </p>
                          <p className="text-xs text-slate-500">{row.staff_id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {row.department}
                    </td>

                    <td className="px-6 py-4 text-right text-sm text-green-600 font-medium tabular-nums">
                      {row.present}
                    </td>

                    <td className="px-6 py-4 text-right text-sm text-orange-600 font-medium tabular-nums">
                      {row.late}
                    </td>

                    <td className="px-6 py-4 text-right text-sm text-red-600 font-medium tabular-nums">
                      {row.absent}
                    </td>

                    <td className="px-6 py-4 text-right text-sm font-semibold text-slate-700 tabular-nums">
                      {row.rate}%
                    </td>
                  </tr>
                ))}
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
        Back to Dashboard
      </button>
    </PageWrapper>
  )
}

function LoadingCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <RefreshCw size={22} className="mx-auto text-blue-600 animate-spin" />
      <p className="mt-3 text-center text-sm text-slate-500">Crunching numbersâ€¦</p>
    </div>
  )
}

export default Reports
