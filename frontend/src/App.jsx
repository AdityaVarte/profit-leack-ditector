import { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Leaks from './pages/Leaks'
import History from './pages/History'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '📊', end: true },
  { to: '/leaks', label: 'Leak Detector', icon: '🔍' },
  { to: '/history', label: 'History', icon: '📋' },
]

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        {/* ── Top nav ── */}
        <header className="sticky top-0 z-50 border-b border-surface-700/50"
          style={{ background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-8 w-8">
                <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-30"></span>
                <span className="relative inline-flex rounded-full h-8 w-8 items-center justify-center bg-brand-600 text-white text-sm font-bold">₹</span>
              </span>
              <div>
                <p className="font-extrabold text-sm leading-none gradient-text">Profit Leak</p>
                <p className="text-[10px] text-slate-500 leading-none mt-0.5">Detector</p>
              </div>
            </div>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map(({ to, label, icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200 ${
                      isActive
                        ? 'nav-active text-brand-300 border-brand-500/30'
                        : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-surface-800'
                    }`
                  }
                >
                  <span>{icon}</span>
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-800 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <nav className="md:hidden border-t border-surface-700/50 px-4 py-3 flex flex-col gap-1 animate-slide-up">
              {NAV_ITEMS.map(({ to, label, icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive ? 'nav-active text-brand-300' : 'text-slate-400'
                    }`
                  }
                >
                  <span>{icon}</span>
                  {label}
                </NavLink>
              ))}
            </nav>
          )}
        </header>

        {/* ── Page content ── */}
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/leaks" element={<Leaks />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>

        {/* ── Footer ── */}
        <footer className="border-t border-surface-700/40 py-4 text-center text-xs text-slate-600">
          Profit Leak Detector © 2026 — Hackathon Build
        </footer>
      </div>
    </BrowserRouter>
  )
}
