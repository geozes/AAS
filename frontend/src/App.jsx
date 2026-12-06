import { useState } from 'react'
import { Fingerprint, Loader2 } from 'lucide-react'
import { Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth'
import { ThemeProvider } from './context/ThemeContext'
import { TimezoneProvider } from './context/TimezoneContext'
import Login from './pages/Login'
import Landing from './pages/Landing'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import { Watermark } from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Staff from './pages/Staff.jsx'
import AddStaff from './pages/AddStaff.jsx'
import Attendance from './pages/Attendance.jsx'
import Gate from './pages/Gate.jsx'
import AddTerminal from './pages/AddTerminal.jsx'
import ManageTerminal from './pages/ManageTerminal.jsx'
import DiscoverTerminals from './pages/DiscoverTerminals.jsx'
import Reports from './pages/Reports.jsx'
import TerminalEvents from './pages/TerminalEvents.jsx'
import Permissions from './pages/Permissions.jsx'

function Splash() {
  return (
    <div className="aas-shell flex min-h-screen items-center justify-center">
      <Watermark />

      <div className="relative z-10 text-center">
        <div className="aas-emblem mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl">
          <Fingerprint size={26} className="aas-chrome-text" />
        </div>

        <Loader2 size={22} className="mx-auto animate-spin text-slate-500" />

        <p className="mt-3 text-sm text-slate-500">Restoring your session...</p>
      </div>
    </div>
  )
}

function Shell() {
  const { user, signOut, can } = useAuth()
  const [page, setPage] = useState('dashboard')

  const go = (next) => setPage(next)

  return (
    <div className="aas-shell flex h-screen overflow-hidden">
      <Watermark />

      <Sidebar
        currentPage={page}
        onNavigate={go}
        user={user}
        can={can}
        onLogout={signOut}
      />

      <div className="relative z-10 ml-64 min-w-0 flex-1 overflow-y-auto">
        <Header
          user={user}
          can={can}
          onOpenPermissions={() => go('permissions')}
        />

        <div className="mx-auto w-full max-w-7xl px-5 py-6 sm:px-8 sm:py-8">
          {page === 'dashboard' && <Dashboard onNavigate={go} />}

          {page === 'staff' && (
            <Staff
              can={can}
              onAddStaff={() => go('add-staff')}
              onBack={() => go('dashboard')}
            />
          )}

          {page === 'add-staff' && (
            <AddStaff
              onBack={() => go('staff')}
              onSaved={() => go('staff')}
            />
          )}

          {page === 'attendance' && (
            <Attendance onBack={() => go('dashboard')} />
          )}

          {page === 'gate' && (
            <Gate
              onAddTerminal={() => go('add-terminal')}
              onDiscover={() => go('discover-terminals')}
              onEvents={() => go('terminal-events')}
              onManageTerminal={(id) => go(`manage-terminal-${id}`)}
              onBack={() => go('dashboard')}
            />
          )}

          {page === 'add-terminal' && (
            <AddTerminal
              onBack={() => go('gate')}
              onSaved={() => go('gate')}
            />
          )}

          {page === 'discover-terminals' && (
            <DiscoverTerminals
              onBack={() => go('gate')}
              onRegistered={() => go('gate')}
            />
          )}

          {page === 'terminal-events' && (
            <TerminalEvents onBack={() => go('gate')} />
          )}

          {page.startsWith('manage-terminal-') && (
            <ManageTerminal
              terminalId={page.replace('manage-terminal-', '')}
              can={can}
              onBack={() => go('gate')}
              onSaved={() => go('gate')}
            />
          )}

          {page === 'reports' && <Reports onBack={() => go('dashboard')} />}

          {page === 'permissions' && (
            <Permissions can={can} onBack={() => go('dashboard')} />
          )}
        </div>
      </div>
    </div>
  )
}

function ProtectedApp() {
  const { isAuthenticated, checking } = useAuth()

  if (checking) return <Splash />

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Shell />
}

export default function App() {
  return (
    <ThemeProvider>
      <TimezoneProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={<ProtectedApp />} />
          </Routes>
        </AuthProvider>
      </TimezoneProvider>
    </ThemeProvider>
  )
}
