import React from 'react';
import {
  ArrowRight,
  Calendar,
  MapPin,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { StatusText } from '../../components/ui/StatusText';
import { useApp } from '../../context/AppContext';
import { HEALTH_SERVICES, HERO_IMAGE } from '../../data/mockData';
import { formatDateReadable } from '../../utils/formatters';

export const LandingPage: React.FC = () => {
  const { setPublicPage, camps, setSelectedCampIdForBooking, loginAsRole } = useApp();

  const featuredCamps = camps.filter((c) => c.status !== 'Completed').slice(0, 3);

  const handleCampBooking = (campId: string) => {
    setSelectedCampIdForBooking(campId);
    setPublicPage('camps');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-teal-700">
                Community Primary Care · Digital Outreach Network
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-navy-900"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.1, textWrap: 'balance' }}
              >
                Coordinated health camps from check-in to prescription.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                SwasthyaSetu unites camp administrators, specialist doctors, field volunteers, and citizens on one structured clinical workflow—eliminating paper bottlenecks and long waiting queues.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setPublicPage('camps')}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
                >
                  <span>Explore Upcoming Camps</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPublicPage('register')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <span>Register as Patient</span>
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-5 text-xs text-slate-500">
                <span>Role Portals:</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('admin')}
                  className="font-medium text-navy-900 hover:text-teal-700 hover:underline"
                >
                  Administrator
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('doctor')}
                  className="font-medium text-navy-900 hover:text-teal-700 hover:underline"
                >
                  Doctor
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('volunteer')}
                  className="font-medium text-navy-900 hover:text-teal-700 hover:underline"
                >
                  Volunteer
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('patient')}
                  className="font-medium text-navy-900 hover:text-teal-700 hover:underline"
                >
                  Patient
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <MediaFrame
                  src={HERO_IMAGE}
                  alt="Physician consulting with an elderly community member while a volunteer records digital vitals"
                  aspectClass="aspect-[16/10] lg:h-full"
                />
              </div>
            </div>
          </div>

          {/* 4-column quantitative proof strip directly below Hero */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 lg:grid-cols-4">
            <div>
              <p className="font-display text-2xl font-bold text-navy-900 tabular-nums sm:text-3xl">
                12,480+
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Citizens screened across 14 districts in 2026 (demo metric)
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-navy-900 tabular-nums sm:text-3xl">
                48 Camps
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Multi-specialty rural and urban outreach clinics coordinated
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-teal-700 tabular-nums sm:text-3xl">
                3.8 min
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Average QR check-in & vitals triage time at entry desks
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums sm:text-3xl">
                94.2%
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Completed e-prescriptions & follow-up care continuity rate
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Platform Capabilities (Asymmetric Bento Grid) */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Built for every person inside a health camp
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Four dedicated workspaces synchronized in real time so volunteers triage faster, doctors focus on diagnosis, and citizens carry reliable medical records.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPublicPage('how-it-works')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              <span>See end-to-end workflow</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-7 lg:col-span-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal-700">01. Field Triage & QR Check-In</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-navy-900">
                    Zero-paper citizen intake and instant vitals routing
                  </h3>
                </div>
                <QrCode className="h-6 w-6 shrink-0 text-teal-600" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Volunteers scan pre-registered QR passes or issue walk-in tokens in seconds, capturing blood pressure, SpO2, temperature, and blood glucose directly into the doctor’s live queue.
              </p>
              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-900">Walk-in & Pre-booked</p>
                  <p className="mt-1">Unified token numbering prevents duplicate queues.</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Priority Triage</p>
                  <p className="mt-1">Urgent vitals surface immediately for physician review.</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Task Checklists</p>
                  <p className="mt-1">Station readiness & equipment calibration tracked live.</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal-700">02. Clinical Consultation</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-navy-900">
                    Structured doctor desk & e-prescriptions
                  </h3>
                </div>
                <Stethoscope className="h-6 w-6 shrink-0 text-navy-900" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Doctors view longitudinal patient history, allergy alerts, and current vitals alongside a fast clinical diagnosis form and medication builder.
              </p>
              <button
                type="button"
                onClick={() => loginAsRole('doctor')}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-700"
              >
                <span>Open Doctor Workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal-700">03. Program Oversight</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-navy-900">
                    District-wide camp analytics & staffing
                  </h3>
                </div>
                <ShieldCheck className="h-6 w-6 shrink-0 text-navy-900" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Administrators schedule camps, assign specialists and volunteers, monitor slot utilization, resolve citizen feedback, and export outreach reports.
              </p>
              <button
                type="button"
                onClick={() => loginAsRole('admin')}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-700"
              >
                <span>Open Admin Workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-navy-900 p-7 text-white lg:col-span-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal-300">04. Citizen Continuity</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
                    Personal digital health card, live queue & prescriptions
                  </h3>
                </div>
                <Users className="h-6 w-6 shrink-0 text-teal-300" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Patients track real-time token wait times on their phone, download lab screening reports and prescriptions, and receive timely reminders for follow-up camps.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => loginAsRole('patient')}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 transition-colors"
                >
                  <span>Preview Patient Portal</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPublicPage('services')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors"
                >
                  <span>View All {HEALTH_SERVICES.length} Clinical Services</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Health Camps Preview */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Upcoming community health camps
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Select a scheduled camp to view specialties, available slots, and book your QR pass.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPublicPage('camps')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              <span>View full camp schedule</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredCamps.map((camp) => {
              const slotsLeft = Math.max(0, camp.capacity - camp.registeredCount);
              return (
                <article
                  key={camp.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
                >
                  <MediaFrame
                    src={camp.image}
                    alt={camp.title}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{camp.district}</span>
                      <StatusText status={camp.status} />
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-navy-900 leading-snug">
                      {camp.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">{camp.description}</p>

                    <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                        <span>
                          {formatDateReadable(camp.date)} · {camp.timeRange}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                        <span className="truncate">{camp.venue}</span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="font-mono text-xs font-medium text-slate-700 tabular-nums">
                        {slotsLeft} slots left
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCampBooking(camp.id)}
                        className="rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 whitespace-nowrap shrink-0"
                      >
                        Register Slot
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Attributable Field Testimonials */}
      <section className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900">
            Field outcomes from outreach teams
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <blockquote className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-sm leading-relaxed text-slate-700">
                “Before digitizing triage, doctors spent half of each camp deciphering handwritten paper slips. With SwasthyaSetu, blood pressure and glucose readings arrive on screen before the patient sits down—cutting consultation turnaround by 40%.”
              </p>
              <footer className="mt-4 border-t border-slate-100 pt-4 text-xs">
                <p className="font-semibold text-navy-900">Dr. Ananya Deshmukh, MD</p>
                <p className="text-slate-500">Lead General Physician · Kengeri Outreach Network</p>
              </footer>
            </blockquote>

            <blockquote className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-sm leading-relaxed text-slate-700">
                “Our taluk volunteers checked in 158 senior citizens in Mysuru without a single lost token. Elderly residents received clear printed and digital follow-up dates right at the exit pharmacy desk.”
              </p>
              <footer className="mt-4 border-t border-slate-100 pt-4 text-xs">
                <p className="font-semibold text-navy-900">Rohan Hegde</p>
                <p className="text-slate-500">Lead Field Volunteer · District Civic Health Drive</p>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>
    </div>
  );
};
