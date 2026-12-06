import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Check,
  ChevronDown,
  ChevronRight,
  KeyRound,
  Palette,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'

import { useTheme } from '../context/theme'
import { useTimezone } from '../context/timezone'
import { api } from '../config/api'

/**
 * The settings menu, sitting immediately before the profile identity.
 *
 * Theme and Timezone expand in place rather than opening nested flyouts.
 * A flyout needs its own focus handling and would be unreachable by
 * keyboard once the pointer left the parent; an inline panel is one list,
 * one tab stop and one Escape target.
 */
export default function SettingsMenu({
  can,
  onChangePassword,
  onOpenPermissions,
  user,
}) {
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState(null)

  const wrapper = useRef(null)
  const trigger = useRef(null)
  const menuId = useId()

  const { theme, themes, setTheme } = useTheme()
  const { timezone, timezones, setTimezone } = useTimezone()

  const maySeePermissions = can ? can('settings.manage') : false
  const mayModify = can ? can('settings.manage') && user?.effective_role === 'superuser' : false

  // A click anywhere else, or Escape, closes the whole thing and returns
  // focus to the trigger so keyboard users are not stranded.
  useEffect(() => {
    if (!open) return undefined

    function onPointerDown(event) {
      if (!wrapper.current?.contains(event.target)) setOpen(false)
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function togglePanel(next) {
    setPanel((current) => (current === next ? null : next))
  }

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={trigger}
        type="button"
        className="aas-icon-btn"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        aria-label="Settings"
        title="Settings"
        onClick={() => {
          setOpen((value) => !value)
          setPanel(null)
        }}
      >
        <Settings size={16} />
      </button>

      {open && (
        <div id={menuId} role="menu" className="aas-menu right-0 top-12">
          <button
            type="button"
            role="menuitem"
            className="aas-menu__item"
            onClick={() => {
              setOpen(false)
              onChangePassword?.()
            }}
          >
            <KeyRound size={15} />
            Change Password
          </button>

          <button
            type="button"
            role="menuitem"
            aria-expanded={panel === 'theme'}
            className="aas-menu__item"
            onClick={() => togglePanel('theme')}
          >
            <Palette size={15} />
            Theme
            {panel === 'theme'
              ? <ChevronDown size={13} className="aas-menu__hint" />
              : <ChevronRight size={13} className="aas-menu__hint" />}
          </button>

          {panel === 'theme' && (
            <div role="group" aria-label="Theme" className="pb-1">
              {themes.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === option.id}
                  className="aas-option-row"
                  onClick={() => setTheme(option.id)}
                >
                  <span className="aas-tick">
                    {theme === option.id && <Check size={13} />}
                  </span>
                  <span>{option.label}</span>
                  <span className="aas-menu__hint">{option.hint}</span>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            role="menuitem"
            disabled={!maySeePermissions}
            className="aas-menu__item"
            onClick={() => {
              setOpen(false)
              onOpenPermissions?.()
            }}
          >
            <ShieldCheck size={15} />
            Permissions
            <span className="aas-menu__hint">
              {mayModify ? 'Edit' : maySeePermissions ? 'View' : 'Restricted'}
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            aria-expanded={panel === 'timezone'}
            className="aas-menu__item"
            onClick={() => togglePanel('timezone')}
          >
            <ClockIcon />
            Timezone
            {panel === 'timezone'
              ? <ChevronDown size={13} className="aas-menu__hint" />
              : <ChevronRight size={13} className="aas-menu__hint" />}
          </button>

          {panel === 'timezone' && (
            <div
              role="group"
              aria-label="Timezone"
              className="max-h-72 overflow-y-auto pb-1"
            >
              {timezones.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={timezone === zone.id}
                  className="aas-option-row"
                  onClick={() => setTimezone(zone.id)}
                >
                  <span className="aas-tick">
                    {timezone === zone.id && <Check size={13} />}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[0.8rem] text-[color:var(--aas-text)]">
                      {zone.label}
                    </span>
                    <span className="truncate text-[0.68rem] text-[color:var(--aas-text-subtle)]">
                      {zone.region}
                    </span>
                  </span>
                  <span className="aas-menu__hint">{zone.offset}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ClockIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

export function ChangePasswordDialog({ onClose }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [currentPasswordError, setCurrentPasswordError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const mismatch = confirm.length > 0 && next !== confirm

  async function submit(event) {
    event.preventDefault()
    setError('')
    setCurrentPasswordError('')
    setNotice('')

    if (next !== confirm) {
      setError('The new passwords do not match.')
      return
    }

    if (next.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }

    setSaving(true)

    try {
      await api.auth.changePassword(current, next)

      setNotice('Password updated. Other sessions were signed out.')
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (err) {
      const currentPasswordError =
        err?.field?.('current_password') ||
        (err?.message?.toLowerCase().includes('current password')
          ? err.message
          : '')

      setCurrentPasswordError(currentPasswordError)
      setError(
        err?.field?.('new_password') ||
          (currentPasswordError
            ? ''
            : err?.message || 'Could not change the password.'),
      )
    } finally {
      setSaving(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        className="absolute inset-0"
        aria-hidden="true"
        onClick={onClose}
      />

        <form
          onSubmit={submit}
          className="aas-dialog relative z-10 w-full max-w-md rounded-2xl p-0 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        aria-describedby="change-password-description"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[color:var(--aas-border)] px-6 py-5">
          <div className="flex min-w-0 items-start gap-4">
            <span className="aas-emblem flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
              <KeyRound size={19} className="aas-chrome-text" />
            </span>

            <div className="min-w-0 pt-0.5">
              <h3
                id="change-password-title"
                className="text-base font-semibold tracking-tight text-[color:var(--aas-text)]"
              >
                Change password
              </h3>
              <p
                id="change-password-description"
                className="mt-1 text-xs leading-relaxed text-[color:var(--aas-text-muted)]"
              >
                Choose a new password to keep your account secure.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="aas-icon-btn shrink-0"
            style={{ width: '1.9rem', height: '1.9rem' }}
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <PasswordField
            label="Current password"
            value={current}
            onChange={(value) => {
              setCurrent(value)
              setCurrentPasswordError('')
              setError('')
            }}
            autoComplete="current-password"
            autoFocus
            required
            invalid={Boolean(currentPasswordError)}
            errorMessage={currentPasswordError}
          />

          <div className="rounded-xl border border-[color:var(--aas-border)] bg-[color:var(--aas-surface-2)]/60 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[color:var(--aas-text)]">
                New password
              </span>
              <span className="rounded-full border border-[color:var(--aas-border)] px-2 py-0.5 text-[0.65rem] text-[color:var(--aas-text-subtle)]">
                8 characters minimum
              </span>
            </div>

            <div className="space-y-4">
              <PasswordField
                label="New password"
                value={next}
                onChange={setNext}
                autoComplete="new-password"
                required
              />

              <PasswordField
                label="Confirm new password"
                value={confirm}
                onChange={setConfirm}
                autoComplete="new-password"
                invalid={mismatch}
                required
              />
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mx-6 mb-4 rounded-lg border border-[color:var(--aas-danger)]/30 bg-[color:var(--aas-danger)]/10 px-3 py-2 text-xs text-[color:var(--aas-danger)]"
          >
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="mx-6 mb-4 flex items-center gap-2 rounded-lg border border-[color:var(--aas-success)]/30 bg-[color:var(--aas-success)]/10 px-3 py-2 text-xs text-[color:var(--aas-success)]"
          >
            <Check size={14} className="shrink-0" />
            {notice}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-[color:var(--aas-border)] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[color:var(--aas-border)] px-4 py-2 text-sm font-medium text-[color:var(--aas-text-muted)] transition hover:bg-[color:var(--aas-surface-2)] hover:text-[color:var(--aas-text)]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || mismatch}
            className="aas-ghost-btn justify-center"
          >
            {saving ? 'Saving…' : 'Update password'}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  hint,
  invalid,
  autoFocus,
  required,
  errorMessage,
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-[color:var(--aas-text-muted)]">
        {label}
      </span>

      <input
        type="password"
        value={value}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        required={required}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-[color:var(--aas-border)] bg-[color:var(--aas-surface-2)] px-3 py-2.5 text-sm text-[color:var(--aas-text)] outline-none transition focus:border-[color:var(--aas-accent)] focus:ring-2 focus:ring-[color:var(--aas-focus-ring)]/30"
        style={invalid ? { borderColor: 'var(--aas-danger)' } : undefined}
      />

      {errorMessage && (
        <span className="mt-1 block text-[0.7rem] text-[color:var(--aas-danger)]">
          {errorMessage}
        </span>
      )}

      {hint && (
        <span className="mt-1 block text-[0.7rem] text-[color:var(--aas-text-subtle)]">
          {hint}
        </span>
      )}
    </label>
  )
}