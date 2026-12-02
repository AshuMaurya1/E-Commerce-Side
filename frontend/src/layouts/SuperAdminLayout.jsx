import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Store,
  UserCog,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/superadmin', label: 'Admin Management', icon: UserCog, end: true },
  { to: '/superadmin/audit-logs', label: 'Audit Logs', icon: FileText },
];

export function SuperAdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-navy text-zinc-200">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-navy-800 px-5">
          <Link to="/superadmin" className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-emerald-600 text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">
              SUPERADMIN
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-zinc-400 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-sm px-3 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-navy-800 text-white'
                    : 'text-zinc-400 hover:bg-navy-800/60 hover:text-zinc-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-navy-800 p-3 space-y-0.5">
        <Link
          to="/admin"
          className="flex items-center gap-3 rounded-sm px-3 py-2 text-[13px] text-zinc-300 hover:bg-navy-800"
        >
          <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
          Admin Operations
        </Link>
        <Link
          to="/"
          className="flex items-center gap-3 rounded-sm px-3 py-2 text-[13px] text-zinc-300 hover:bg-navy-800"
        >
          <Store className="h-4 w-4" strokeWidth={1.75} />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-[13px] text-red-300 hover:bg-navy-800"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-warmwhite">
      <aside className="hidden lg:block w-60 shrink-0">{navContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{navContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-sm p-1.5 text-zinc-600 hover:bg-surface lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Platform Governance & RBAC
            </span>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-zinc-900">{user?.fullName}</p>
            <p className="text-xs text-emerald-700 font-medium">{user?.role}</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
