import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  LayoutDashboard,
  ListOrdered,
  QrCode,
  Search,
  Tent,
  UserPlus,
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { QrCodeDisplay } from '../../components/ui/QrCodeDisplay';
import { StatusText } from '../../components/ui/StatusText';
import { useApp } from '../../context/AppContext';
import { DashboardLayout, SidebarNavItem } from '../../layouts/DashboardLayout';
import { Appointment, QueuePriority, VolunteerTab } from '../../types';
import { formatDateReadable, isValidPhone } from '../../utils/formatters';

export const VolunteerDashboard: React.FC = () => {
  const {
    volunteerTab,
    setVolunteerTab,
    camps,
    appointments,
    volunteerTasks,
    registerNewPatient,
    bookAppointment,
    checkInAppointmentWithVitals,
    updateAppointmentStatus,
    bumpAppointmentPriority,
    toggleVolunteerTask,
    showToast,
  } = useApp();

  const [checkInSearch, setCheckInSearch] = useState('');
  const [selectedForCheckIn, setSelectedForCheckIn] = useState<Appointment | null>(null);
  const [vitalsBp, setVitalsBp] = useState('122/78 mmHg');
  const [vitalsHr, setVitalsHr] = useState('76');
  const [vitalsTemp, setVitalsTemp] = useState('98.4');
  const [vitalsSpo2, setVitalsSpo2] = useState('98');
  const [vitalsGlucose, setVitalsGlucose] = useState('108');

  // Walk-in registration state
  const [walkInName, setWalkInName] = useState('');
  const [walkInAge, setWalkInAge] = useState('45');
  const [walkInGender, setWalkInGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInCampId, setWalkInCampId] = useState(camps[0]?.id || 'CMP-2026-01');
  const [walkInSpecialty, setWalkInSpecialty] = useState('General Medicine');
  const [walkInPriority, setWalkInPriority] = useState<QueuePriority>('Routine');
  const [walkInReason, setWalkInReason] = useState('');
  const [walkInError, setWalkInError] = useState('');
  const [walkInIssuedApt, setWalkInIssuedApt] = useState<Appointment | null>(null);

  // QR Scanner state
  const [qrInput, setQrInput] = useState('');
  const [scannedApt, setScannedApt] = useState<Appointment | null>(null);
  const [qrError, setQrError] = useState('');

  // Queue filter
  const [queueFilter, setQueueFilter] = useState<string>('All');

  const pendingCheckIns = appointments.filter((a) => a.status === 'Scheduled');
  const checkedInCount = appointments.filter(
    (a) => a.status === 'Checked In' || a.status === 'In Consultation'
  ).length;
  const openTasksCount = volunteerTasks.filter((t) => !t.completed).length;

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'camps', label: 'Assigned Camps', icon: Tent },
    { id: 'register-patient', label: 'Patient Registration', icon: UserPlus },
    {
      id: 'check-in',
      label: 'Patient Check-In',
      icon: ClipboardCheck,
      badgeCount: pendingCheckIns.length,
    },
    { id: 'qr-scanner', label: 'QR Code Scanner', icon: QrCode },
    { id: 'queue', label: 'Queue Management', icon: ListOrdered, badgeCount: checkedInCount },
    { id: 'tasks', label: 'Assigned Tasks', icon: CheckSquare, badgeCount: openTasksCount },
  ];

  const assignedCamps = camps.filter((c) => c.status !== 'Completed');

  const filteredCheckIns = useMemo(() => {
    const q = checkInSearch.trim().toLowerCase();
    return appointments.filter(
      (a) =>
        a.status !== 'Cancelled' &&
        (!q ||
          a.patientName.toLowerCase().includes(q) ||
          a.tokenNumber.toLowerCase().includes(q) ||
          a.qrCode.toLowerCase().includes(q))
    );
  }, [appointments, checkInSearch]);

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) {
      setWalkInError('Citizen full name is required.');
      return;
    }
    if (!isValidPhone(walkInPhone)) {
      setWalkInError('Valid 10-digit mobile number is required.');
      return;
    }
    if (!walkInReason.trim()) {
      setWalkInError('Chief symptom or screening need is required.');
      return;
    }

    setWalkInError('');
    const camp = camps.find((c) => c.id === walkInCampId) || camps[0];
    const vitals = {
      bloodPressure: vitalsBp,
      heartRate: Number(vitalsHr) || 76,
      temperatureF: Number(vitalsTemp) || 98.4,
      spo2: Number(vitalsSpo2) || 98,
      bloodGlucoseMgDl: Number(vitalsGlucose) || 105,
      bmi: 24.0,
      recordedAt: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const patient = registerNewPatient(
      {
        fullName: walkInName.trim(),
        age: Number(walkInAge) || 40,
        gender: walkInGender,
        phone: walkInPhone.trim(),
        email: `${walkInName.trim().toLowerCase().replace(/\s+/g, '.')}@walkin.demo`,
        bloodGroup: 'O+',
        district: camp.district,
        address: `${camp.district} Walk-in Desk`,
        emergencyContact: walkInPhone.trim(),
        allergies: ['None reported'],
        chronicConditions: [],
      },
      vitals
    );

    const apt = bookAppointment({
      patientId: patient.id,
      campId: camp.id,
      doctorId: camp.leadDoctorId,
      specialty: walkInSpecialty,
      timeSlot: 'Walk-in Immediate',
      reason: walkInReason.trim(),
      priority: walkInPriority,
      checkInImmediately: true,
      vitals,
    });

    setWalkInIssuedApt(apt);
    setWalkInName('');
    setWalkInPhone('');
    setWalkInReason('');
    showToast('Walk-in patient registered', `Token ${apt.tokenNumber} added to doctor queue.`);
  };

  const handleQrLookup = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setQrError('Enter or select a QR pass code to scan.');
      setScannedApt(null);
      return;
    }
    const found = appointments.find(
      (a) => a.qrCode.toUpperCase() === clean || a.tokenNumber.toUpperCase() === clean
    );
    if (!found) {
      setQrError(`No pass found matching "${clean}". Try one of the active sample passes below.`);
      setScannedApt(null);
      return;
    }
    setQrError('');
    setQrInput(found.qrCode);
    setScannedApt(found);
  };

  const handleConfirmVitalsCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForCheckIn) return;
    checkInAppointmentWithVitals(selectedForCheckIn.id, {
      bloodPressure: vitalsBp,
      heartRate: Number(vitalsHr) || 76,
      temperatureF: Number(vitalsTemp) || 98.4,
      spo2: Number(vitalsSpo2) || 98,
      bloodGlucoseMgDl: Number(vitalsGlucose) || 105,
      bmi: 24.0,
      recordedAt: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setSelectedForCheckIn(null);
  };

  return (
    <DashboardLayout
      roleLabel="Volunteer Field Desk"
      navItems={navItems}
      activeTab={volunteerTab}
      onSelectTab={(id) => setVolunteerTab(id as VolunteerTab)}
    >
      {/* OVERVIEW */}
      {volunteerTab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Field Triage & Desk Overview
              </h1>
              <p className="text-xs text-slate-600">
                Station: Desk A · QR Check-In & Vitals · Kengeri Civic Health Camp
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setVolunteerTab('qr-scanner')}
                className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap"
              >
                Open QR Scanner
              </button>
              <button
                type="button"
                onClick={() => setVolunteerTab('register-patient')}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 whitespace-nowrap"
              >
                Walk-in Registration
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Awaiting Check-In</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {pendingCheckIns.length}
              </p>
              <p className="mt-1 text-xs text-amber-700">Pre-registered arrivals</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Active in Queue</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {checkedInCount}
              </p>
              <p className="mt-1 text-xs text-teal-700">Vitals cleared for doctor</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Assigned Camps</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {assignedCamps.length}
              </p>
              <p className="mt-1 text-xs text-slate-600">Active & upcoming shifts</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Checklist Tasks</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {volunteerTasks.length - openTasksCount}/{volunteerTasks.length}
              </p>
              <p className="mt-1 text-xs text-emerald-700">Station tasks completed</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-navy-900">
                  Pre-Registered Arrivals Pending Check-In
                </h2>
                <button
                  type="button"
                  onClick={() => setVolunteerTab('check-in')}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {pendingCheckIns.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">
                    All scheduled arrivals have been checked in.
                  </p>
                ) : (
                  pendingCheckIns.map((apt) => (
                    <div key={apt.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <p className="font-semibold text-navy-900">
                          {apt.tokenNumber} · {apt.patientName}
                        </p>
                        <p className="text-slate-500">
                          {apt.timeSlot} · {apt.specialty}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedForCheckIn(apt)}
                        className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                      >
                        Check In
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-navy-900">
                  Station Tasks
                </h2>
                <button
                  type="button"
                  onClick={() => setVolunteerTab('tasks')}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Open checklist
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {volunteerTasks.map((task) => (
                  <label
                    key={task.id}
                    className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-xs cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleVolunteerTask(task.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600"
                    />
                    <div className="flex-1">
                      <p
                        className={`font-medium ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {task.station} · Due {task.dueTime}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGNED CAMPS */}
      {volunteerTab === 'camps' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">Assigned Camps</h1>
            <p className="text-xs text-slate-600">
              Camp reporting locations, shift timings, and lead medical coordinators.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {assignedCamps.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">{c.id}</span>
                  <StatusText status={c.status} />
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-navy-900">{c.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{c.venue}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <span className="text-slate-400">Camp Date & Hours</span>
                    <p className="font-medium text-slate-800">
                      {formatDateReadable(c.date)} · {c.timeRange}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Lead Physician</span>
                    <p className="font-medium text-slate-800">{c.leadDoctorName}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WALK-IN PATIENT REGISTRATION */}
      {volunteerTab === 'register-patient' && (
        <div className="space-y-6 max-w-4xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              On-Site Patient Registration & Vitals
            </h1>
            <p className="text-xs text-slate-600">
              Register walk-in citizens without pre-booking, capture triage vitals, and issue an instant token.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleWalkInSubmit}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-8"
            >
              {walkInError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                  {walkInError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Citizen Full Name *
                  </label>
                  <input
                    type="text"
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    placeholder="e.g., Shivappa Gowda"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    placeholder="+91 98450 33445"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Age</label>
                  <input
                    type="number"
                    value={walkInAge}
                    onChange={(e) => setWalkInAge(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Gender</label>
                  <select
                    value={walkInGender}
                    onChange={(e) => setWalkInGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Camp</label>
                  <select
                    value={walkInCampId}
                    onChange={(e) => setWalkInCampId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {assignedCamps.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Triage Priority
                  </label>
                  <select
                    value={walkInPriority}
                    onChange={(e) => setWalkInPriority(e.target.value as QueuePriority)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Routine">Routine</option>
                    <option value="Priority">Priority (Senior / Pregnant)</option>
                    <option value="Urgent">Urgent (Abnormal Vitals)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">BP</label>
                  <input
                    type="text"
                    value={vitalsBp}
                    onChange={(e) => setVitalsBp(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">Pulse (bpm)</label>
                  <input
                    type="number"
                    value={vitalsHr}
                    onChange={(e) => setVitalsHr(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">SpO2 (%)</label>
                  <input
                    type="number"
                    value={vitalsSpo2}
                    onChange={(e) => setVitalsSpo2(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Glucose (mg/dL)
                  </label>
                  <input
                    type="number"
                    value={vitalsGlucose}
                    onChange={(e) => setVitalsGlucose(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Specialty & Chief Complaint *
                </label>
                <div className="mt-1 grid gap-2 sm:grid-cols-3">
                  <select
                    value={walkInSpecialty}
                    onChange={(e) => setWalkInSpecialty(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Ophthalmology</option>
                    <option>Pediatrics</option>
                  </select>
                  <input
                    type="text"
                    value={walkInReason}
                    onChange={(e) => setWalkInReason(e.target.value)}
                    placeholder="Symptoms or screening request..."
                    className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Register, Record Vitals & Issue Queue Token
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col items-center justify-center text-center lg:col-span-4">
              {walkInIssuedApt ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-emerald-700">
                    Token Issued & Checked In
                  </p>
                  <QrCodeDisplay
                    value={walkInIssuedApt.qrCode}
                    label={`${walkInIssuedApt.tokenNumber} · ${walkInIssuedApt.patientName}`}
                  />
                  <p className="text-xs text-slate-600">
                    Patient routed to {walkInIssuedApt.doctorName} ({walkInIssuedApt.priority}).
                  </p>
                </div>
              ) : (
                <div className="space-y-2 text-xs text-slate-500">
                  <QrCode className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
                  <p className="font-semibold text-slate-700">Token Pass Preview</p>
                  <p>
                    Complete the walk-in intake form to generate a scannable token pass for the citizen.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PATIENT CHECK-IN */}
      {volunteerTab === 'check-in' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Patient Check-In</h1>
              <p className="text-xs text-slate-600">
                Verify pre-booked appointments, capture triage vitals, and move patients into the doctor queue.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={checkInSearch}
                onChange={(e) => setCheckInSearch(e.target.value)}
                placeholder="Search name, token, or QR ID..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Token / QR</th>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Slot & Specialty</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCheckIns.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono">
                      <p className="font-semibold text-navy-900">{apt.tokenNumber}</p>
                      <p className="text-[11px] text-slate-500">{apt.qrCode}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{apt.patientName}</p>
                      <p className="text-[11px] text-slate-500">
                        {apt.patientAge}y {apt.patientGender}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-800">{apt.specialty}</p>
                      <p className="text-[11px] text-slate-500">{apt.timeSlot}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusText status={apt.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      {apt.status === 'Scheduled' ? (
                        <button
                          type="button"
                          onClick={() => setSelectedForCheckIn(apt)}
                          className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                        >
                          Record Vitals & Check In
                        </button>
                      ) : (
                        <span className="text-slate-500">Vitals Recorded</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QR CODE SCANNING INTERFACE */}
      {volunteerTab === 'qr-scanner' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              QR Pass Scanning Desk
            </h1>
            <p className="text-xs text-slate-600">
              Simulate scanning a citizen’s QR Health Pass or enter the pass code manually to verify and check in.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 lg:col-span-6">
              <div className="rounded-xl border-2 border-dashed border-teal-600/40 bg-slate-950 p-8 text-center text-white">
                <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-lg border-2 border-teal-400 bg-slate-900/90">
                  <QrCode className="h-20 w-20 text-teal-400" aria-hidden="true" />
                </div>
                <p className="mt-4 text-xs font-medium text-slate-300">
                  Optical Scanner Ready · Position citizen QR pass inside frame
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleQrLookup(qrInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="Enter QR Code (e.g., SS-2601-1003) or Token..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs uppercase focus:border-teal-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
                >
                  Verify Pass
                </button>
              </form>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Simulate Quick Camera Scan (Sample Scheduled Passes):
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {appointments.slice(0, 4).map((apt) => (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => handleQrLookup(apt.qrCode)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] font-medium text-navy-900 hover:border-teal-600 hover:bg-teal-50"
                    >
                      Scan {apt.qrCode} ({apt.patientName.split(' ')[0]})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Verification Result
              </h2>

              {qrError && (
                <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                  {qrError}
                </div>
              )}

              {scannedApt ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-start justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div>
                      <p className="font-mono text-xs font-semibold text-teal-700">
                        {scannedApt.tokenNumber} · {scannedApt.qrCode}
                      </p>
                      <p className="mt-1 font-display text-lg font-bold text-navy-900">
                        {scannedApt.patientName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {scannedApt.patientAge} yrs · {scannedApt.patientGender} ·{' '}
                        {scannedApt.specialty}
                      </p>
                    </div>
                    <StatusText status={scannedApt.status} />
                  </div>

                  <div className="text-xs space-y-1 text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-900">Camp:</span>{' '}
                      {scannedApt.campTitle}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-900">Doctor:</span>{' '}
                      {scannedApt.doctorName} ({scannedApt.timeSlot})
                    </p>
                    <p>
                      <span className="font-semibold text-slate-900">Reason:</span>{' '}
                      {scannedApt.reason}
                    </p>
                  </div>

                  {scannedApt.status === 'Scheduled' ? (
                    <button
                      type="button"
                      onClick={() => setSelectedForCheckIn(scannedApt)}
                      className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
                    >
                      Proceed to Vitals & Complete Check-In
                    </button>
                  ) : (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                      This pass is already {scannedApt.status}.
                    </div>
                  )}
                </div>
              ) : (
                !qrError && (
                  <p className="mt-4 text-xs text-slate-500">
                    No pass scanned yet. Click one of the sample QR passes on the left or enter a pass code to verify citizen identity.
                  </p>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* QUEUE MANAGEMENT */}
      {volunteerTab === 'queue' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Queue Management</h1>
              <p className="text-xs text-slate-600">
                Adjust triage priority or advance patient stages across camp consultation stations.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {['All', 'Scheduled', 'Checked In', 'In Consultation', 'Completed'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setQueueFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    queueFilter === st ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {appointments
              .filter((a) => queueFilter === 'All' || a.status === queueFilter)
              .map((apt) => (
                <div
                  key={apt.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-navy-900">{apt.tokenNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-900">{apt.patientName}</span>
                      <span aria-hidden="true">·</span>
                      <StatusText status={apt.priority} />
                      <span aria-hidden="true">·</span>
                      <StatusText status={apt.status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      {apt.doctorName} · {apt.specialty} · {apt.timeSlot}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={apt.priority}
                      onChange={(e) =>
                        bumpAppointmentPriority(apt.id, e.target.value as QueuePriority)
                      }
                      aria-label={`Priority for ${apt.tokenNumber}`}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="Routine">Routine</option>
                      <option value="Priority">Priority</option>
                      <option value="Urgent">Urgent</option>
                    </select>

                    {apt.status === 'Scheduled' && (
                      <button
                        type="button"
                        onClick={() => setSelectedForCheckIn(apt)}
                        className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        Check In
                      </button>
                    )}
                    {apt.status === 'Checked In' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'In Consultation')}
                        className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                      >
                        Send to Booth
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ASSIGNED TASKS */}
      {volunteerTab === 'tasks' && (
        <div className="space-y-6 max-w-3xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Assigned Field Tasks
            </h1>
            <p className="text-xs text-slate-600">
              Complete equipment calibration, triage desk checks, and pharmacy logistics tasks.
            </p>
          </div>

          <div className="space-y-3">
            {volunteerTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleVolunteerTask(task.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? 'line-through text-slate-400' : 'text-navy-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <span className="font-mono text-xs text-slate-500">Due {task.dueTime}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {task.station} · {task.priority} Priority
                  </p>
                  {task.notes && (
                    <p className="mt-2 rounded bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                      Note: {task.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vitals & Check-In Modal */}
      <Modal
        isOpen={Boolean(selectedForCheckIn)}
        onClose={() => setSelectedForCheckIn(null)}
        title="Record Triage Vitals & Check In"
        subtitle={
          selectedForCheckIn
            ? `${selectedForCheckIn.tokenNumber} · ${selectedForCheckIn.patientName}`
            : ''
        }
      >
        <form onSubmit={handleConfirmVitalsCheckIn} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Blood Pressure</label>
              <input
                type="text"
                value={vitalsBp}
                onChange={(e) => setVitalsBp(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Heart Rate (bpm)</label>
              <input
                type="number"
                value={vitalsHr}
                onChange={(e) => setVitalsHr(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                value={vitalsTemp}
                onChange={(e) => setVitalsTemp(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">SpO2 (%)</label>
              <input
                type="number"
                value={vitalsSpo2}
                onChange={(e) => setVitalsSpo2(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Blood Glucose (mg/dL)
              </label>
              <input
                type="number"
                value={vitalsGlucose}
                onChange={(e) => setVitalsGlucose(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setSelectedForCheckIn(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Save Vitals & Check In
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
