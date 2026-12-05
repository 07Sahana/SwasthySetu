import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { isValidEmail, isValidPhone } from '../../utils/formatters';

export const RegisterPage: React.FC = () => {
  const { registerNewPatient, addStaffMember, loginAsRole, setPublicPage, showToast } = useApp();

  const [role, setRole] = useState<'patient' | 'volunteer' | 'doctor'>('patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('28');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [district, setDistrict] = useState('Bengaluru Urban');
  const [specialty, setSpecialty] = useState('General Medicine');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [station, setStation] = useState('Desk A · QR Check-In & Vitals');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredRole, setRegisteredRole] = useState<UserRole | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (role === 'doctor' && !licenseNumber.trim()) {
      setError('Please enter your medical registration / KMC license number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the demonstration consent checkbox.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    window.setTimeout(() => {
      if (role === 'patient') {
        registerNewPatient({
          fullName: fullName.trim(),
          age: Number(age) || 28,
          gender,
          phone: phone.trim(),
          email: email.trim(),
          bloodGroup,
          district,
          address: `${district} Community Ward`,
          emergencyContact: phone.trim(),
          allergies: ['None reported'],
          chronicConditions: [],
        });
      } else if (role === 'doctor') {
        addStaffMember('doctor', {
          name: fullName.trim().startsWith('Dr.') ? fullName.trim() : `Dr. ${fullName.trim()}`,
          specialty,
          qualification: 'MBBS, MD',
          licenseNumber: licenseNumber.trim(),
          phone: phone.trim(),
          email: email.trim(),
          assignedCampIds: ['CMP-2026-01'],
          availability: 'Available',
        });
      } else {
        addStaffMember('volunteer', {
          name: fullName.trim(),
          roleTitle: 'Community Field Volunteer',
          phone: phone.trim(),
          email: email.trim(),
          assignedCampIds: ['CMP-2026-01'],
          station,
          shift: '08:30 AM – 03:30 PM',
          status: 'Active',
        });
      }

      setIsSubmitting(false);
      setRegisteredRole(role);
      showToast('Registration complete', `Account created for ${fullName.trim()}.`);
    }, 350);
  };

  return (
    <div className="bg-slate-50 py-14">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          {registeredRole ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" aria-hidden="true" />
              <h1 className="mt-3 font-display text-2xl font-bold text-navy-900">
                Registration successful
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Your demonstration <span className="font-semibold capitalize">{registeredRole}</span> profile has been added to the active session state.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => loginAsRole(registeredRole, fullName)}
                  className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  Continue to Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setPublicPage('camps')}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
                >
                  Browse Health Camps
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs font-medium text-teal-700">New Account Onboarding</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-navy-900">
                Register for SwasthyaSetu
              </h1>
              <p className="mt-1 text-xs text-slate-600">
                Select your role below. Registrations update local demonstration state for this session.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Register As</label>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                    {(['patient', 'volunteer', 'doctor'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`rounded-md py-2 text-xs font-semibold capitalize transition-colors ${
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

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={role === 'doctor' ? 'Dr. Siddharth Verma' : 'Sahana Choragi'}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98450 11223"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.org"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">District</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      <option>Bengaluru Urban</option>
                      <option>Mandya</option>
                      <option>Dharwad</option>
                      <option>Tumakuru</option>
                      <option>Mysuru</option>
                    </select>
                  </div>
                </div>

                {role === 'patient' && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Age</label>
                      <input
                        type="number"
                        min={1}
                        max={115}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      >
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Blood Group
                      </label>
                      <select
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      >
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                          <option key={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {role === 'doctor' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Medical Specialty
                      </label>
                      <input
                        type="text"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        KMC / Medical License No. *
                      </label>
                      <input
                        type="text"
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        placeholder="e.g., KMC-92140"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {role === 'volunteer' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Preferred Camp Station
                    </label>
                    <select
                      value={station}
                      onChange={(e) => setStation(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      <option>Desk A · QR Check-In & Vitals</option>
                      <option>Desk B · Walk-in Intake</option>
                      <option>Pharmacy Booth 1</option>
                      <option>Senior Citizen Escort Team</option>
                    </select>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Password *</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 pt-1">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                  />
                  <span>
                    I understand this is a frontend-only VTU academic demonstration using local sample state.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-60"
                >
                  {isSubmitting ? 'Creating Account...' : 'Complete Registration'}
                </button>
              </form>

              <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setPublicPage('login')}
                  className="font-semibold text-navy-900 hover:underline"
                >
                  Sign in here
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
