import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  Mail,
  History,
  Settings,
  Clock,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/medicines', label: 'Medicines', icon: Pill },
  { to: '/emails', label: 'Email Scheduler', icon: Mail },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function NavItems({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-pine-50 text-pine-600'
                : 'text-ink/70 hover:bg-sand-200 hover:text-ink'
            }`
          }
        >
          <Icon size={18} strokeWidth={2} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sand-300 bg-white/60 px-4 py-6 lg:flex lg:flex-col">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-500 text-white">
            <Clock size={18} />
          </div>
          <span className="font-display text-xl font-semibold text-ink">CareClock</span>
        </div>
        <NavItems />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white px-4 py-6 shadow-card">
            <div className="mb-8 flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-500 text-white">
                  <Clock size={18} />
                </div>
                <span className="font-display text-xl font-semibold text-ink">CareClock</span>
              </div>
              <button onClick={onClose} className="rounded-full p-1 hover:bg-sand-200" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <NavItems onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
