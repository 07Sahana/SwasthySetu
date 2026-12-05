import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicPage } from '../types';

interface PublicLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PublicPage; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'services', label: 'Services' },
  { id: 'camps', label: 'Health Camps' },
  { id: 'contact', label: 'Contact' },
];

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const { publicPage, setPublicPage, loginAsRole, settings } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (page: PublicPage) => {
    setPublicPage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-xl font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            SwasthyaSetu
          </button>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = publicPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-teal-600 ${
                    isActive
                      ? 'text-navy-900 font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-teal-600'
                      : ''
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action + mobile drawer trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('login')}
              className="hidden md:inline-flex items-center justify-center rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
            >
              Portal Login
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col space-y-2">
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  publicPage === 'home' ? 'bg-slate-100 text-navy-900' : 'text-slate-700'
                }`}
              >
                Home
              </button>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    publicPage === item.id ? 'bg-slate-100 text-navy-900' : 'text-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleNavigate('login')}
                  className="rounded-lg bg-navy-900 px-3 py-2.5 text-center text-sm font-medium text-white"
                >
                  Portal Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('register')}
                  className="rounded-lg border border-slate-300 px-3 py-2.5 text-center text-sm font-medium text-slate-800"
                >
                  Register
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <p className="font-display text-lg font-bold text-navy-900">SwasthyaSetu</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Smart Community Health Camp Management System coordinating rural and urban primary care outreach.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                VTU Academic Project · Frontend Demonstration Build
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Public Platform</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <button type="button" onClick={() => handleNavigate('home')} className="hover:text-navy-900">
                    Home Overview
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNavigate('about')} className="hover:text-navy-900">
                    About the Platform
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNavigate('how-it-works')} className="hover:text-navy-900">
                    How It Works
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNavigate('services')} className="hover:text-navy-900">
                    Health Services
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNavigate('camps')} className="hover:text-navy-900">
                    Upcoming Health Camps
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Role Workspaces</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <button type="button" onClick={() => loginAsRole('admin')} className="hover:text-navy-900">
                    Administrator Dashboard
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => loginAsRole('doctor')} className="hover:text-navy-900">
                    Doctor Consultation Desk
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => loginAsRole('volunteer')} className="hover:text-navy-900">
                    Volunteer Triage & QR
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => loginAsRole('patient')} className="hover:text-navy-900">
                    Patient Health Portal
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Coordination Desk</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>Helpline: {settings.helplinePhone}</li>
                <li>Email: {settings.supportEmail}</li>
                <li>
                  <button type="button" onClick={() => handleNavigate('register')} className="font-medium text-teal-700 hover:underline">
                    New Citizen / Staff Registration
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleNavigate('contact')} className="font-medium text-navy-900 hover:underline">
                    Request a Community Camp
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Demonstration Notice: All sample patient profiles, clinical vitals, and camp statistics are fictional demonstration data.
            </p>
            <p>© 2026 SwasthyaSetu · Smart Community Health Camp Management System</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
