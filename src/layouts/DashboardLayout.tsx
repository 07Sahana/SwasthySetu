import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Globe,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

interface DashboardLayoutProps {
  roleLabel: string;
  navItems: SidebarNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

const ROLE_OPTIONS: { role: UserRole; label: string }[] = [
  { role: 'admin', label: 'Administrator' },
  { role: 'doctor', label: 'Doctor' },
  { role: 'volunteer', label: 'Volunteer' },
  { role: 'patient', label: 'Patient' },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  roleLabel,
  navItems,
  activeTab,
  onSelectTab,
  children,
}) => {
  const { activeRole, currentUserName, loginAsRole, logoutToPublic } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = navItems.find((item) => item.id === activeTab);

  const handleNavClick = (id: string) => {
    onSelectTab(id);
    setSidebarOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-100">
      <div className="border-b border-white/10 px-5 py-4">
        <button
          type="button"
          onClick={() => logoutToPublic('home')}
          className="font-display text-lg font-bold tracking-tight text-white hover:text-teal-300 transition-colors"
        >
          SwasthyaSetu
        </button>
        <p className="mt-0.5 text-xs text-slate-300">{roleLabel}</p>
      </div>

      <nav aria-label={`${roleLabel} navigation`} className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span
                  className={`ml-2 font-mono text-xs tabular-nums ${
                    isActive ? 'text-white' : 'text-teal-300'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div>
          <label
            htmlFor="role-switcher-select"
            className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 mb-1.5"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Switch Demo Workspace</span>
          </label>
          <select
            id="role-switcher-select"
            value={activeRole}
            onChange={(e) => loginAsRole(e.target.value as UserRole)}
            className="w-full rounded-lg border border-white/15 bg-navy-800 px-2.5 py-2 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.role} value={opt.role}>
                {opt.label} Portal
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => logoutToPublic('home')}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Public Website</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{SidebarContent}</aside>

      {/* Mobile slide-over sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[82vw] h-full shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-3.5 rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="truncate">{roleLabel}</span>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-slate-900 truncate">
                  {activeNav?.label || 'Overview'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900 leading-tight">{currentUserName}</p>
              <p className="text-[11px] text-slate-500">Demo Session · Fictional Data</p>
            </div>
            <button
              type="button"
              onClick={() => logoutToPublic('login')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
};
