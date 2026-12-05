import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Shield, Stethoscope, UserCheck, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { isValidEmail } from '../../utils/formatters';

const DEMO_ROLES: {
  role: UserRole;
  title: string;
  userLabel: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    role: 'admin',
    title: 'Administrator',
    userLabel: 'Dr. Raghavendra Rao',
    desc: 'Camp planning, staff rosters, analytics & feedback.',
    icon: Shield,
  },
  {
    role: 'doctor',
    title: 'Doctor',
    userLabel: 'Dr. Ananya Deshmukh',
    desc: 'Consultation queue, patient history, Rx & follow-ups.',
    icon: Stethoscope,
  },
  {
    role: 'volunteer',
    title: 'Volunteer',
    userLabel: 'Rohan Hegde',
    desc: 'QR check-in scanner, walk-in registration & vitals.',
    icon: UserCheck,
  },
  {
    role: 'patient',
    title: 'Patient',
    userLabel: 'Ramesh Narayan',
    desc: 'Camp booking, live queue token, Rx & lab reports.',
    icon: Users,
  },
];

export const LoginPage: React.FC = () => {
  const { loginAsRole, setPublicPage, showToast } = useApp();

  const [role, setRole] = useState<UserRole>('patient');
  const [email, setEmail] = useState('ramesh.narayan@example.demo');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    const defaultEmails: Record<UserRole, string> = {
      admin: 'admin@swasthyasetu.demo',
      doctor: 'ananya.deshmukh@swasthyasetu.demo',
      volunteer: 'rohan.hegde@swasthyasetu.demo',
      patient: 'ramesh.narayan@example.demo',
    };
    setEmail(defaultEmails[nextRole]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setError('');
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      showToast('Signed in (Demo Mode)', `Welcome to the ${role} workspace.`);
      loginAsRole(role);
    }, 300);
  };

  return (
    <div className="bg-slate-50 py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Standard Login Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
            <p className="text-xs font-medium text-teal-700">Portal Access</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy-900">
              Sign in to SwasthyaSetu
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Frontend demonstration sign-in. No backend authentication API is connected yet.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">Account Role</label>
                <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['patient', 'volunteer', 'doctor', 'admin'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleChange(r)}
                      className={`rounded-md py-1.5 text-xs font-semibold capitalize transition-colors ${
                        role === r
                          ? 'bg-white text-navy-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
              >
                {isLoading ? 'Opening Workspace...' : 'Sign In to Dashboard'}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
              New citizen, volunteer, or clinician?{' '}
              <button
                type="button"
                onClick={() => setPublicPage('register')}
                className="font-semibold text-teal-700 hover:underline"
              >
                Create an account
              </button>
            </div>
          </div>

          {/* Instant Demo Role Launcher */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">
              One-Click Role Demonstration
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Launch any role dashboard immediately with pre-populated fictional clinical data.
            </p>

            <div className="mt-5 space-y-3">
              {DEMO_ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => loginAsRole(item.role)}
                    className="flex w-full items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 text-left transition-colors hover:border-teal-600 hover:bg-slate-50"
                  >
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-slate-100 p-2 text-navy-900">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {item.title} Dashboard
                        </p>
                        <p className="text-xs text-slate-500">
                          Demo user: {item.userLabel}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
