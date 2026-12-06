import {
  LayoutDashboard,
  Users,
  Clock3,
  Fingerprint,
  BarChart3,
  LogOut,
} from 'lucide-react'

function SidebarItem({ icon, label, active, onClick, badge }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className="aas-nav-item flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium"
    >
      <span className="aas-nav-icon shrink-0" aria-hidden="true">
        {icon}
      </span>

      <span className="aas-nav-shine flex-1 text-left">{label}</span>

      {badge !== undefined && badge !== null && (
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
            active
              ? 'bg-white/15 text-slate-900'
              : 'border border-white/10 bg-white/5 text-slate-400'
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  )
}

function Sidebar({ currentPage, onNavigate, onLogout }) {
  const items = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard size={19} />,
      match: (page) => page === 'dashboard',
    },
    {
      key: 'staff',
      label: 'Staff',
      icon: <Users size={19} />,
      match: (page) => ['staff', 'add-staff'].includes(page),
    },
    {
      key: 'attendance',
      label: 'Attendance',
      icon: <Clock3 size={19} />,
      match: (page) => page === 'attendance',
    },
    {
      key: 'gate',
      label: 'Terminals',
      icon: <Fingerprint size={19} />,
      match: (page) =>
        [
          'gate',
          'add-terminal',
          'discover-terminals',
          'terminal-events',
        ].includes(page) || page.startsWith('manage-terminal-'),
    },
    {
      key: 'reports',
      label: 'Reports',
      icon: <BarChart3 size={19} />,
      match: (page) => page === 'reports',
    },
  ]

  return (
    <aside className="aas-sidebar fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col p-5">
      <div className="mb-9 flex items-center gap-3 px-2">
        <div className="aas-emblem h-10 w-10 shrink-0 overflow-hidden rounded-xl" />

        <p className="aas-label min-w-0 text-[0.55rem] leading-tight">
          Advanced
          <br />
          Attendance System
        </p>
      </div>

      <nav className="space-y-1.5">
        {items.map((item) => (
          <SidebarItem
            key={item.key}
            icon={item.icon}
            label={item.label}
            active={item.match(currentPage)}
            onClick={() => onNavigate(item.key)}
          />
        ))}
      </nav>

      <div className="aas-rule my-6" aria-hidden="true" />

      <button type="button" onClick={onLogout} className="aas-logout mt-auto">
        <LogOut size={19} className="relative z-2" aria-hidden="true" />
        <span>Log Out</span>
      </button>
    </aside>
  )
}

export default Sidebar
