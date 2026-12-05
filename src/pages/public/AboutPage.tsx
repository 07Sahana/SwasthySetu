import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { useApp } from '../../context/AppContext';
import { ABOUT_TEAM_IMAGE } from '../../data/mockData';

export const AboutPage: React.FC = () => {
  const { setPublicPage, loginAsRole } = useApp();

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-teal-700">About SwasthyaSetu</p>
            <h1
              className="mt-2 font-display font-bold tracking-tight text-navy-900"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.15, textWrap: 'balance' }}
            >
              Bridging primary healthcare gaps through structured community camp coordination.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Designed as a VTU academic engineering project, the Smart Community Health Camp Management System replaces fragmented spreadsheets and paper registers with a unified clinical workflow tailored for public health outreach.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-xl border border-slate-200">
            <MediaFrame
              src={ABOUT_TEAM_IMAGE}
              alt="Multidisciplinary team of doctors, nurses, and community health volunteers inside a bright health pavilion"
              aspectClass="aspect-[16/9]"
            />
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-900">
                Why community health camps need dedicated software
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Temporary medical camps operate under intense time and crowd pressure. Hundreds of residents arrive within a 5-hour window across cardiology, vision, maternal, and general medicine stations. Without coordinated digital intake, patients wait without visibility, volunteers duplicate paper forms, and follow-up care breaks down after the camp concludes.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  'Eliminates lost paper slips with deterministic QR tokens and digital vitals logs.',
                  'Balances doctor consultation queues using triage priority (Routine, Priority, Urgent).',
                  'Preserves searchable medical histories, lab results, and e-prescriptions for repeat camps.',
                  'Gives program administrators real-time attendance, outcome, and feedback analytics.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-7">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Four Role-Based Portals
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Click any portal below to explore the live frontend workspace.
              </p>

              <div className="mt-6 divide-y divide-slate-100">
                {[
                  {
                    role: 'admin' as const,
                    title: '01. Program Administrators',
                    desc: 'Plan district camps, manage doctors and volunteers, track turnout analytics, and resolve feedback.',
                  },
                  {
                    role: 'doctor' as const,
                    title: '02. Attending Physicians',
                    desc: 'Review live triage queues, inspect patient medical histories, log consultations, and issue prescriptions.',
                  },
                  {
                    role: 'volunteer' as const,
                    title: '03. Field Volunteers',
                    desc: 'Register walk-in citizens, scan QR passes, record vitals, manage booth queues, and complete checklists.',
                  },
                  {
                    role: 'patient' as const,
                    title: '04. Citizens & Patients',
                    desc: 'Discover nearby camps, book time slots, watch live queue tokens, and download prescriptions & reports.',
                  },
                ].map((item) => (
                  <div key={item.role} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div>
                      <h3 className="text-sm font-semibold text-navy-900">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => loginAsRole(item.role)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-navy-900">
                Want to organize a health camp in your ward or campus?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Reach out to our coordination team or inspect upcoming scheduled drives.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPublicPage('camps')}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                Browse Camps
              </button>
              <button
                type="button"
                onClick={() => setPublicPage('contact')}
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
              >
                Contact Coordination Desk
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
