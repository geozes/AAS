import { useCallback, useMemo, useState } from 'react'
import {
  Clock,
  LogOut,
  Search,
  RefreshCw,
  AlertTriangle,
  Fingerprint,
  Check,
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

const STATUS_STYLES = {
  present: 'bg-green-100 text-green-700',
  late: 'bg-orange-100 text-orange-700',
  absent: 'bg-red-100 text-red-700',
}

const todayString = () => {
  const now = new Date()

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

const formatDuration = (minutes) => {
  if (minutes === null || minutes === undefined) return '—'

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return hours ? `${hours}h ${rest}m` : `${rest}m`
}

/**
 * Manual attendance.
 *
 * Direction is decided by the server from whether a record already
 * exists, so this screen sends a single "record attendance" intent
 * rather than pretending to know which half of the day it is.
 */
function Attendance({ onBack }) {
  const [selectedStaff, setSelectedStaff] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState(todayString())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [position, setPosition] = useState(null)

  const debouncedSearch = useDebounced(search)

  const fetchAttendance = useCallback(
    (dateValue, statusValue, searchValue) =>
      Promise.all([
        api.staff.list({ is_active: 'true' }),
        api.attendance.list({
          date: dateValue || undefined,
          status: statusValue === 'all' ? undefined : statusValue,
          search: searchValue || undefined,
        }),
        api.attendance.rules().catch(() => null),
      ]).then(([staffList, attendanceList, attendanceRules]) => ({
        staffList,
        attendanceList,
        attendanceRules,
      })),
    [],
  )

  const load = useCallback(
    () => fetchAttendance(dateFilter, statusFilter, debouncedSearch),
    [fetchAttendance, dateFilter, statusFilter, debouncedSearch],
  )

  const { data, loading, reload } = useApiResource(load)

  const staff = useMemo(() => data?.staffList || [], [data])
  const records = useMemo(() => data?.attendanceList || [], [data])
  const rules = data?.attendanceRules || null

  const capturePosition = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null)
        return
      }

      navigator.geolocation.getCurrentPosition(
        (result) =>
          resolve({
            latitude: result.coords.latitude,
            longitude: result.coords.longitude,
          }),
        () => resolve(null),
        { timeout: 8000, maximumAge: 60000 },
      )
    })

  const record = async () => {
    if (!selectedStaff) {
      setError('Select a staff member first.')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')
    setPosition('locating')

    const coordinates = await capturePosition()

    setPosition(null)

    try {
      const result = await api.attendance.checkIn({
        staff: Number(selectedStaff),
        ...(coordinates || {}),
      })

      setNotice(result.message)

      if (result.gps_flagged) {
        setError(
          `Recorded, but flagged: this check-in was about ${Math.round(
            result.distance_meters,
          )}m from the registered location.`,
        )
      }

      setSelectedStaff('')
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Check-in failed.')
    } finally {
      setSaving(false)
    }
  }

  const checkOut = async (row) => {
    setSaving(true)
    setError('')
    setNotice('')
    setPosition('locating')

    const coordinates = await capturePosition()

    setPosition(null)

    try {
      const result = await api.attendance.checkOut(row.id, coordinates || {})

      setNotice(result.message)
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Check-out failed.')
    } finally {
      setSaving(false)
    }
  }

  const selectedPerson = staff.find((person) => person.id === Number(selectedStaff))
  const alreadyToday = selectedPerson
    ? records.find(
        (row) =>
          row.staff === selectedPerson.id && row.date === dateFilter,
      )
    : null

  return (
    <PageWrapper>
      <PageHeader
        title="Attendance"
        description="Record and review daily attendance."
        onBack={onBack}
        actions={
          <RefreshButton
            onClick={() =>
              reload(() =>
                fetchAttendance(dateFilter, statusFilter, debouncedSearch),
              )
            }
            loading={loading}
          />
        }
      />

      <ErrorAlert message={error} />

      {notice && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-700 flex items-center gap-2">
          <Check size={16} />
          {notice}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <Clock size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">Record Attendance</h2>
            <p className="text-sm text-slate-500">
              {rules
                ? `Shift starts ${rules.work_start} • late after ${rules.late_threshold}`
                : 'Select a staff member to record attendance.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <select
            value={selectedStaff}
            onChange={(event) => setSelectedStaff(event.target.value)}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select staff member</option>

            {staff.map((person) => (
              <option key={person.id} value={person.id}>
                {person.staff_id} — {person.first_name} {person.last_name}
                {person.has_fingerprint ? '' : ' (no fingerprint)'}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={record}
            disabled={saving || !selectedStaff}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {position === 'locating' ? (
              <RefreshCw size={19} className="animate-spin" />
            ) : (
              <Fingerprint size={19} />
            )}
            {alreadyToday && !alreadyToday.check_out_time
              ? 'Record Check-out'
              : 'Record Check-in'}
          </button>
        </div>

        {alreadyToday && (
          <p className="mt-3 text-xs text-slate-500">
            {selectedPerson?.first_name} already has a record for{' '}
            {dateFilter}: checked in{' '}
            {alreadyToday.check_in_time || '—'}
            {alreadyToday.check_out_time
              ? `, checked out ${alreadyToday.check_out_time}`
              : ', not yet checked out'}
            . The next entry will close the day.
          </p>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900">Attendance Records</h2>
            <p className="text-sm text-slate-500 mt-1">
              {records.length} record(s) for this view
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => {
                const value = event.target.value

                setDateFilter(value)
                reload(() =>
                  fetchAttendance(value, statusFilter, debouncedSearch),
                )
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 outline-none focus:border-blue-500"
            />

            <select
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value

                setStatusFilter(value)
                reload(() => fetchAttendance(dateFilter, value, debouncedSearch))
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="all">All statuses</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>

            <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2.5">
              <Search size={17} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="bg-transparent outline-none text-sm w-36"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw size={28} className="mx-auto text-blue-600 animate-spin" />
            <p className="mt-3 text-slate-500">Loading attendance…</p>
          </div>
        ) : records.length === 0 ? (
          <div className="p-16 text-center">
            <Clock size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-700">
              No attendance records
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Nothing matches this date and filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4">Staff</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Check In</th>
                  <th className="px-6 py-4">Check Out</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {records.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{row.staff_name}</p>
                      <p className="text-xs text-slate-500">{row.staff_id}</p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">{row.date}</td>

                    <td className="px-6 py-4 text-sm text-slate-600 tabular-nums">
                      {row.check_in_time || '—'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600 tabular-nums">
                      {row.check_out_time || '—'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600 tabular-nums">
                      {formatDuration(row.worked_minutes)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          STATUS_STYLES[row.status] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {row.status}
                      </span>

                      {row.gps_flagged && (
                        <span
                          className="ml-2 inline-flex items-center gap-1 text-xs text-amber-600"
                          title="Recorded outside the workplace radius"
                        >
                          <AlertTriangle size={13} />
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      {row.check_in_time && !row.check_out_time ? (
                        <button
                          type="button"
                          onClick={() => checkOut(row)}
                          disabled={saving}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-700 disabled:opacity-50"
                        >
                          <LogOut size={16} />
                          Check Out
                        </button>
                      ) : row.check_in_time ? (
                        <span className="inline-flex items-center gap-1.5 text-sm text-green-600 font-medium">
                          <Check size={15} />
                          Complete
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageWrapper>
  )
}

export default Attendance
