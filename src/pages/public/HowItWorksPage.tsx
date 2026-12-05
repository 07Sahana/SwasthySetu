import React, { useState } from 'react';
import { ArrowRight, CalendarCheck, ClipboardCheck, QrCode, Stethoscope } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

const STAGES = [
  {
    step: '01',
    title: 'Camp Scheduling & Staffing',
    icon: CalendarCheck,
    summary:
      'Administrators configure camp dates, districts, slot capacity, and assign specialist doctors and field volunteers.',
    actions: {
      admin: 'Creates camp schedule, sets slot capacity (e.g., 180 patients), and assigns medical & volunteer teams.',
      doctor: 'Receives assigned camp briefing, station booth number, and pre-registered specialty roster.',
      volunteer: 'Reviews shift schedule, triage desk station, and pre-camp calibration checklist.',
      patient: 'Discovers verified upcoming camps filtered by district, date, and medical specialties.',
    },
  },
  {
    step: '02',
    title: 'Pre-Registration & Digital QR Pass',
    icon: QrCode,
    summary:
      'Citizens book an appointment slot online or register on-site at Desk B, receiving a unique token and scannable QR pass.',
    actions: {
      admin: 'Monitors live registration fill rate and adjusts booth capacity before camp day.',
      doctor: 'Views expected patient load by chief complaint and chronic condition flags.',
      volunteer: 'Registers walk-in residents without smartphones and prints/assigns instant token numbers.',
      patient: 'Books preferred time slot and receives a digital QR Health Pass ready for entry.',
    },
  },
  {
    step: '03',
    title: 'QR Check-In & Vitals Triage',
    icon: ClipboardCheck,
    summary:
      'Volunteers scan the QR pass at the entry desk, record BP, pulse, SpO2, temperature, and blood sugar, and route to queue.',
    actions: {
      admin: 'Tracks real-time entry throughput and average wait times across camp stations.',
      doctor: 'Sees newly checked-in patients appear in priority order with complete vitals attached.',
      volunteer: 'Scans QR code, captures vitals in under 4 minutes, and flags urgent cases as Priority.',
      patient: 'Monitors live queue position and estimated wait time from their dashboard.',
    },
  },
  {
    step: '04',
    title: 'Consultation, e-Prescription & Follow-Up',
    icon: Stethoscope,
    summary:
      'Doctors record diagnosis and generate structured e-prescriptions; follow-up reminders sync automatically to the patient portal.',
    actions: {
      admin: 'Reviews aggregate screening outcomes, diagnosis distributions, and citizen feedback.',
      doctor: 'Completes structured consultation notes, prescribes medications, and schedules follow-up dates.',
      volunteer: 'Guides patients to the pharmacy booth and assists seniors with follow-up bookings.',
      patient: 'Downloads e-prescription, reviews lab values, enables follow-up reminders, and submits feedback.',
    },
  },
];

export const HowItWorksPage: React.FC = () => {
  const { setPublicPage, loginAsRole } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('patient');

  const roleLabels: { id: UserRole; label: string }[] = [
    { id: 'patient', label: 'Patient View' },
    { id: 'volunteer', label: 'Volunteer View' },
    { id: 'doctor', label: 'Doctor View' },
    { id: 'admin', label: 'Admin View' },
  ];

  return (
    <div className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-teal-700">Operational Workflow</p>
          <h1
            className="mt-2 font-display font-bold tracking-tight text-navy-900"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.15, textWrap: 'balance' }}
          >
            How a Smart Community Health Camp runs from start to finish.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Switch perspectives below to inspect what each user sees and does across all four stages of a community health camp.
          </p>
        </div>

        {/* Interactive Role Perspective Switcher */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {roleLabels.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedRole === role.id
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loginAsRole(selectedRole)}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap shrink-0"
          >
            <span>Launch {roleLabels.find((r) => r.id === selectedRole)?.label.replace(' View', '')} Portal</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* 4-Stage Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-teal-700">
                      Stage {stage.step}
                    </span>
                    <Icon className="h-5 w-5 text-navy-900" aria-hidden="true" />
                  </div>
                  <h2 className="mt-2 font-display text-xl font-semibold text-navy-900">
                    {stage.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{stage.summary}</p>
                </div>

                <div className="mt-5 rounded-lg bg-slate-50 p-4 border border-slate-100">
                  <p className="text-[11px] font-semibold text-teal-800">
                    {roleLabels.find((r) => r.id === selectedRole)?.label} Action
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {stage.actions[selectedRole]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-navy-900">
              Ready to try booking a camp appointment?
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Explore upcoming camps or register as a patient in under 30 seconds.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setPublicPage('camps')}
              className="rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 whitespace-nowrap shrink-0"
            >
              Browse Health Camps
            </button>
            <button
              type="button"
              onClick={() => setPublicPage('register')}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
