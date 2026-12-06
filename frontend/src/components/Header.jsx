import { useState } from 'react'
import { ShieldCheck, User } from 'lucide-react'

import SettingsMenu, { ChangePasswordDialog } from './SettingsMenu.jsx'

const ROLE_LABELS = {
  superuser: 'Superuser',
  admin: 'Administrator',
  secretary: 'Secretary',
  staff: 'Staff',
}

function Header({ user, can, onOpenPermissions }) {
  const [changingPassword, setChangingPassword] = useState(false)

  const name = user?.full_name || user?.username || 'Signed in'
  const role = ROLE_LABELS[user?.effective_role] || 'Staff'
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return (
    <header className="aas-topbar sticky top-0 z-30 flex h-20 items-center justify-between gap-6 px-5 sm:px-7 lg:px-8">
      <div className="min-w-0">
        <h2 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
          Control Centre
        </h2>

        <p className="truncate text-sm text-slate-500">
          Monitor staff attendance and terminal health.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <SettingsMenu
          can={can}
          user={user}
          onChangePassword={() => setChangingPassword(true)}
          onOpenPermissions={onOpenPermissions}
        />

        <div className="flex items-center gap-3">
          <div className="aas-emblem flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold">
            {initials ? (
              <span className="aas-chrome-text">{initials}</span>
            ) : (
              <User size={18} className="aas-chrome-text" />
            )}
          </div>

          <div className="hidden sm:block">
            <p className="max-w-[14rem] truncate text-sm font-semibold text-slate-900">
              {name}
            </p>

            <p className="flex items-center gap-1 text-xs text-slate-500">
              {user?.effective_role === 'superuser' && (
                <ShieldCheck size={12} className="text-slate-400" />
              )}
              {role}
            </p>
          </div>
        </div>
      </div>

      {changingPassword && (
        <ChangePasswordDialog
          onClose={() => setChangingPassword(false)}
        />
      )}
    </header>
  )
}

export default Header