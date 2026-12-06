import { useCallback, useState } from 'react'
import { Lock, RefreshCw, ShieldCheck, TriangleAlert } from 'lucide-react'

import { api, ApiError } from '../config/api'
import { useApiResource } from '../hooks/useApiResource'
import { ErrorAlert, PageHeader, PageWrapper } from '../components/Layout.jsx'

/**
 * The role/capability matrix.
 *
 * Administrators can read it; only a superuser can change it. The server
 * enforces that independently, so this page reflects the rule rather than
 * being what enforces it — a non-superuser reaching this URL directly
 * still gets a 403 on every write.
 */
export default function Permissions({ can, onBack }) {
  const [pending, setPending] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(() => api.system.permissions(), [])

  const { data, loading, reload } = useApiResource(load)

  const mayModify = can
    ? can('settings.manage') && data?.can_modify === true
    : false

  const maySee = can ? can('settings.manage') : false

  async function toggle(role, capability, granted) {
    setPending(`${role}:${capability}`)
    setError('')
    setNotice('')

    try {
      await api.system.setPermission(role, capability, granted)

      setNotice(`${capability} ${granted ? 'granted to' : 'revoked from'} ${role}.`)

      await reload(() => api.system.permissions())
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message || 'Could not change that permission.'
          : 'Could not change that permission.',
      )
    } finally {
      setPending(null)
    }
  }

  if (!maySee) {
    return (
      <PageWrapper>
        <ErrorAlert>
          <span className="flex items-center gap-2">
            <Lock size={15} />
            Viewing permission settings requires administrative access.
          </span>
        </ErrorAlert>

        <button
          type="button"
          onClick={onBack}
          className="aas-ghost-btn"
        >
          Back
        </button>
      </PageWrapper>
    )
  }

  const roles = data?.roles || {}
  const catalogue = data?.catalogue || []

  return (
    <PageWrapper>
      <PageHeader
        title="Permissions"
        description={
          mayModify
            ? 'Adjust what each role may do. Changes apply immediately and are recorded in the audit trail.'
            : 'What each role may do. Only a superuser can change these settings.'
        }
        onBack={onBack}
        actions={
          <button
            type="button"
            className="aas-ghost-btn"
            onClick={() => reload(() => api.system.permissions())}
            disabled={loading}
          >
            <RefreshCw size={14} />
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        }
      />

      {!mayModify && (
        <div className="aas-note mb-6 flex items-start gap-2 px-4 py-3 text-sm">
          <TriangleAlert size={15} className="mt-0.5 shrink-0" />
          <span>
            You are viewing this as read-only. Modifying permission settings
            requires the Superuser role.
          </span>
        </div>
      )}

      <ErrorAlert message={error} />

      {notice && (
        <div className="aas-note mb-6 px-4 py-3 text-sm text-[color:var(--aas-success)]">
          {notice}
        </div>
      )}

      {loading && !data && (
        <p className="text-sm text-slate-500">Loading permissions…</p>
      )}

      {data && (
        <div className="space-y-6">
          {Object.entries(roles).map(([role, info]) => (
            <RoleCard
              key={role}
              role={role}
              info={info}
              catalogue={catalogue}
              mayModify={mayModify}
              pending={pending}
              onToggle={toggle}
            />
          ))}
        </div>
      )}
    </PageWrapper>
  )
}

function RoleCard({ role, info, catalogue, mayModify, pending, onToggle }) {
  const held = new Set(info.capabilities)
  const label = role.charAt(0).toUpperCase() + role.slice(1)

  if (info.unrestricted) {
    return (
      <section className="aas-card p-5">
        <header className="mb-3 flex flex-wrap items-center gap-3">
          <ShieldCheck size={17} className="text-slate-400" />

          <h3 className="text-sm font-semibold text-slate-900">{label}</h3>

          <span className="aas-tag">Unrestricted</span>
        </header>

        <p className="text-sm text-slate-500">
          Holds every capability, and is the only role that may change
          permission settings. This cannot be narrowed.
        </p>
      </section>
    )
  }

  return (
    <section className="aas-card p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-slate-900">{label}</h3>

          <span className="aas-tag">
            {info.capabilities.filter((name) => name !== '*').length} of{' '}
            {catalogue.length}
          </span>
        </div>

        {info.overridden.length > 0 && (
          <span className="text-xs text-slate-500">
            {info.overridden.length} adjusted
          </span>
        )}
      </header>

      <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
        {catalogue.map((capability) => {
          const isHeld = held.has(capability)
          const key = `${role}:${capability}`
          const busy = pending === key

          return (
            <li key={capability}>
              <button
                type="button"
                role="switch"
                aria-checked={isHeld}
                disabled={!mayModify || busy}
                onClick={() => onToggle(role, capability, !isHeld)}
                className="aas-perm-row"
              >
                <span
                  className="aas-perm-toggle"
                  data-on={isHeld ? 'true' : 'false'}
                  aria-hidden="true"
                />

                <span className="truncate text-xs text-slate-700">
                  {capability}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}