import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  ClipboardPen,
  FileText,
  History,
  LayoutDashboard,
  ListOrdered,
  Pill,
  Plus,
  Search,
  Tent,
  Trash2,
  Users,
} from 'lucide-react';
import { StatusText } from '../../components/ui/StatusText';
import { useApp } from '../../context/AppContext';
import { DashboardLayout, SidebarNavItem } from '../../layouts/DashboardLayout';
import { DoctorTab, PrescriptionItem } from '../../types';
import { formatDateReadable } from '../../utils/formatters';

export const DoctorDashboard: React.FC = () => {
  const {
    doctorTab,
    setDoctorTab,
    camps,
    patients,
    appointments,
    consultations,
    prescriptions,
    labReports,
    followUps,
    activeConsultationAppointmentId,
    setActiveConsultationAppointmentId,
    activeHistoryPatientId,
    setActiveHistoryPatientId,
    updateAppointmentStatus,
    saveConsultationAndOptionalRx,
    updateFollowUpStatus,
    showToast,
  } = useApp();

  const [queueFilter, setQueueFilter] = useState<'Active Queue' | 'Completed' | 'All'>('Active Queue');
  const [patientSearch, setPatientSearch] = useState('');
  const [followUpFilter, setFollowUpFilter] = useState<'All' | 'Pending' | 'Reminded' | 'Completed'>('All');

  // Consultation form state
  const currentConsultApt =
    appointments.find((a) => a.id === activeConsultationAppointmentId) ||
    appointments.find((a) => a.status === 'Checked In' || a.status === 'In Consultation') ||
    appointments[0];

  const currentConsultPatient =
    patients.find((p) => p.id === currentConsultApt?.patientId) || patients[0];

  const [chiefComplaint, setChiefComplaint] = useState(
    currentConsultApt?.reason || 'Routine blood pressure and blood glucose review'
  );
  const [diagnosis, setDiagnosis] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [labOrdered, setLabOrdered] = useState('None');
  const [followUpRequired, setFollowUpRequired] = useState(true);
  const [followUpDate, setFollowUpDate] = useState('2026-12-26');
  const [consultError, setConsultError] = useState('');

  // Prescription builder state
  const [rxAdvice, setRxAdvice] = useState(
    'Maintain low-sodium balanced diet, hydrate well, and monitor blood pressure weekly.'
  );
  const [rxItems, setRxItems] = useState<PrescriptionItem[]>([
    {
      medicineName: 'Amlodipine 5 mg Tablet',
      dosage: '1 Tablet',
      frequency: 'Once daily (Morning)',
      duration: '30 Days',
      instructions: 'Take after breakfast',
    },
  ]);

  const activeQueueList = useMemo(() => {
    const priorityRank = { Urgent: 0, Priority: 1, Routine: 2 };
    return appointments
      .filter((a) => {
        if (queueFilter === 'Active Queue') {
          return a.status === 'Checked In' || a.status === 'In Consultation' || a.status === 'Scheduled';
        }
        if (queueFilter === 'Completed') return a.status === 'Completed';
        return true;
      })
      .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
  }, [appointments, queueFilter]);

  const waitingCount = appointments.filter(
    (a) => a.status === 'Checked In' || a.status === 'In Consultation'
  ).length;

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'camps', label: 'Assigned Health Camps', icon: Tent },
    { id: 'patients', label: 'Patient List', icon: Users },
    { id: 'queue', label: 'Consultation Queue', icon: ListOrdered, badgeCount: waitingCount },
    { id: 'history', label: 'Medical History', icon: History },
    { id: 'consultation', label: 'Consultation Form', icon: ClipboardPen },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    {
      id: 'followups',
      label: 'Follow-ups',
      icon: CalendarCheck,
      badgeCount: followUps.filter((f) => f.status !== 'Completed').length,
    },
  ];

  const assignedCamps = camps.filter(
    (c) => c.leadDoctorId === 'DOC-01' || c.status === 'Active' || c.status === 'Scheduled'
  );

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    return patients.filter(
      (p) =>
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.chronicConditions.some((c) => c.toLowerCase().includes(q))
    );
  }, [patients, patientSearch]);

  const selectedHistoryPatient =
    patients.find((p) => p.id === activeHistoryPatientId) || patients[0];
  const patientConsultations = consultations.filter(
    (c) => c.patientId === selectedHistoryPatient.id
  );
  const patientReports = labReports.filter((r) => r.patientId === selectedHistoryPatient.id);

  const handleStartConsultation = (aptId: string) => {
    const apt = appointments.find((a) => a.id === aptId);
    if (!apt) return;
    updateAppointmentStatus(aptId, 'In Consultation');
    setActiveConsultationAppointmentId(aptId);
    setChiefComplaint(apt.reason);
    setDiagnosis('');
    setClinicalNotes('');
    setConsultError('');
    setDoctorTab('consultation');
  };

  const handleSaveConsultation = (goToRx: boolean) => {
    if (!currentConsultApt || !currentConsultPatient) return;
    if (!chiefComplaint.trim() || !diagnosis.trim()) {
      setConsultError('Chief complaint and clinical diagnosis are required.');
      return;
    }

    setConsultError('');
    saveConsultationAndOptionalRx(
      {
        appointmentId: currentConsultApt.id,
        patientId: currentConsultPatient.id,
        patientName: currentConsultPatient.fullName,
        campId: currentConsultApt.campId,
        campTitle: currentConsultApt.campTitle,
        doctorId: currentConsultApt.doctorId,
        doctorName: currentConsultApt.doctorName,
        date: new Date().toISOString().slice(0, 10),
        chiefComplaint: chiefComplaint.trim(),
        diagnosis: diagnosis.trim(),
        clinicalNotes: clinicalNotes.trim() || 'Clinical examination completed.',
        vitals: currentConsultApt.vitals || currentConsultPatient.latestVitals,
        labOrdered,
        followUpRequired,
        followUpDate: followUpRequired ? followUpDate : undefined,
      },
      goToRx
        ? undefined
        : rxItems.length > 0
          ? {
              patientId: currentConsultPatient.id,
              patientName: currentConsultPatient.fullName,
              doctorName: currentConsultApt.doctorName,
              campTitle: currentConsultApt.campTitle,
              date: new Date().toISOString().slice(0, 10),
              diagnosis: diagnosis.trim(),
              items: rxItems,
              advice: rxAdvice,
            }
          : undefined
    );

    if (goToRx) {
      setDoctorTab('prescriptions');
    } else {
      setDoctorTab('queue');
    }
  };

  const addRxRow = () => {
    setRxItems((prev) => [
      ...prev,
      {
        medicineName: '',
        dosage: '1 Tablet',
        frequency: 'Once daily',
        duration: '15 Days',
        instructions: 'After meals',
      },
    ]);
  };

  const updateRxRow = (idx: number, field: keyof PrescriptionItem, value: string) => {
    setRxItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeRxRow = (idx: number) => {
    setRxItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePublishPrescription = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = rxItems.filter((item) => item.medicineName.trim().length > 0);
    if (validItems.length === 0) {
      showToast('Add at least one medicine', 'Medicine name cannot be empty.', 'error');
      return;
    }

    saveConsultationAndOptionalRx(
      {
        appointmentId: currentConsultApt?.id || 'APT-CUSTOM',
        patientId: currentConsultPatient.id,
        patientName: currentConsultPatient.fullName,
        campId: currentConsultApt?.campId || camps[0].id,
        campTitle: currentConsultApt?.campTitle || camps[0].title,
        doctorId: 'DOC-01',
        doctorName: 'Dr. Ananya Deshmukh',
        date: new Date().toISOString().slice(0, 10),
        chiefComplaint: chiefComplaint || 'Clinical follow-up',
        diagnosis: diagnosis || 'Hypertension & Preventive Care',
        clinicalNotes: clinicalNotes || 'Prescription issued from doctor workspace.',
        vitals: currentConsultApt?.vitals || currentConsultPatient.latestVitals,
        labOrdered,
        followUpRequired,
        followUpDate: followUpRequired ? followUpDate : undefined,
      },
      {
        patientId: currentConsultPatient.id,
        patientName: currentConsultPatient.fullName,
        doctorName: 'Dr. Ananya Deshmukh',
        campTitle: currentConsultApt?.campTitle || camps[0].title,
        date: new Date().toISOString().slice(0, 10),
        diagnosis: diagnosis || 'Hypertension & Preventive Care',
        items: validItems,
        advice: rxAdvice,
      }
    );
  };

  return (
    <DashboardLayout
      roleLabel="Doctor Workspace"
      navItems={navItems}
      activeTab={doctorTab}
      onSelectTab={(id) => setDoctorTab(id as DoctorTab)}
    >
      {/* OVERVIEW */}
      {doctorTab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Clinical Consultation Overview
              </h1>
              <p className="text-xs text-slate-600">
                Assigned Camp: Kengeri Civic Cardiac & Diabetes Screening Camp · Booth 1
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDoctorTab('queue')}
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap shrink-0"
            >
              Open Live Queue ({waitingCount})
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Waiting / In Consult</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {waitingCount}
              </p>
              <p className="mt-1 text-xs text-teal-700">Vitals pre-recorded by triage</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Assigned Camps</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {assignedCamps.length}
              </p>
              <p className="mt-1 text-xs text-slate-600">Active & upcoming outreach</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Consultations Logged</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {consultations.length}
              </p>
              <p className="mt-1 text-xs text-emerald-700">Digital records synced</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Follow-Ups Due</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {followUps.filter((f) => f.status !== 'Completed').length}
              </p>
              <p className="mt-1 text-xs text-amber-700">Scheduled across 14 days</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Next Patients Ready for Consultation
              </h2>
              <button
                type="button"
                onClick={() => setDoctorTab('queue')}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Manage full queue
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {activeQueueList.slice(0, 4).map((apt) => (
                <div
                  key={apt.id}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-navy-900 tabular-nums">
                        {apt.tokenNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-900">{apt.patientName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">
                        {apt.patientAge}y {apt.patientGender}
                      </span>
                      <span aria-hidden="true">·</span>
                      <StatusText status={apt.priority} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{apt.reason}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusText status={apt.status} />
                    <button
                      type="button"
                      onClick={() => handleStartConsultation(apt.id)}
                      className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 whitespace-nowrap"
                    >
                      Start Consultation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ASSIGNED CAMPS */}
      {doctorTab === 'camps' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Assigned Health Camps
            </h1>
            <p className="text-xs text-slate-600">
              View camp schedules, station assignments, and registered patient volume.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {assignedCamps.map((camp) => (
              <div key={camp.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">{camp.id}</span>
                  <StatusText status={camp.status} />
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-navy-900">
                  {camp.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{camp.venue}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <span className="text-slate-400">Schedule</span>
                    <p className="font-medium text-slate-800">
                      {formatDateReadable(camp.date)} · {camp.timeRange}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Registered Patients</span>
                    <p className="font-mono font-semibold text-navy-900 tabular-nums">
                      {camp.registeredCount} / {camp.capacity}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setDoctorTab('queue')}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                  >
                    Open Camp Queue
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PATIENT LIST */}
      {doctorTab === 'patients' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Patient List</h1>
              <p className="text-xs text-slate-600">
                Inspect patient demographics, chronic condition flags, and past vitals.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search patient or condition..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Latest BP / Glucose</th>
                  <th className="px-5 py-3 font-semibold">Chronic Conditions</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{p.fullName}</p>
                      <p className="text-[11px] text-slate-500">
                        {p.id} · {p.age}y {p.gender} · {p.bloodGroup}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-slate-700">
                      {p.latestVitals.bloodPressure} · {p.latestVitals.bloodGlucoseMgDl} mg/dL
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {p.chronicConditions.length > 0 ? p.chronicConditions.join(', ') : 'None'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusText status={p.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveHistoryPatientId(p.id);
                          setDoctorTab('history');
                        }}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                      >
                        Medical History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONSULTATION QUEUE */}
      {doctorTab === 'queue' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Consultation Queue
              </h1>
              <p className="text-xs text-slate-600">
                Ordered by triage urgency (Urgent, Priority, Routine). Click Start Consultation to begin.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {(['Active Queue', 'Completed', 'All'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setQueueFilter(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    queueFilter === tab ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {activeQueueList.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-sm font-bold text-navy-900 tabular-nums">
                      {apt.tokenNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-900 text-sm">{apt.patientName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500">
                      {apt.patientAge}y {apt.patientGender}
                    </span>
                    <span aria-hidden="true">·</span>
                    <StatusText status={apt.priority} />
                    <span aria-hidden="true">·</span>
                    <StatusText status={apt.status} />
                  </div>
                  <p className="text-xs text-slate-700">{apt.reason}</p>
                  {apt.vitals && (
                    <p className="font-mono text-[11px] text-teal-800 tabular-nums">
                      Triage Vitals: BP {apt.vitals.bloodPressure} · HR {apt.vitals.heartRate} bpm ·
                      SpO2 {apt.vitals.spo2}% · Glucose {apt.vitals.bloodGlucoseMgDl} mg/dL
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveHistoryPatientId(apt.patientId);
                      setDoctorTab('history');
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View History
                  </button>
                  {apt.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => handleStartConsultation(apt.id)}
                      className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                    >
                      Start Consultation
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PATIENT MEDICAL HISTORY */}
      {doctorTab === 'history' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Patient Medical History
              </h1>
              <p className="text-xs text-slate-600">
                Review past camp consultations, longitudinal vitals, and lab diagnostics.
              </p>
            </div>
            <select
              value={selectedHistoryPatient.id}
              onChange={(e) => setActiveHistoryPatientId(e.target.value)}
              aria-label="Select patient"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.id})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Blood Pressure</p>
              <p className="mt-1 font-mono text-lg font-bold text-navy-900 tabular-nums">
                {selectedHistoryPatient.latestVitals.bloodPressure}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Blood Glucose</p>
              <p className="mt-1 font-mono text-lg font-bold text-navy-900 tabular-nums">
                {selectedHistoryPatient.latestVitals.bloodGlucoseMgDl} mg/dL
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">SpO2 / Heart Rate</p>
              <p className="mt-1 font-mono text-lg font-bold text-navy-900 tabular-nums">
                {selectedHistoryPatient.latestVitals.spo2}% ·{' '}
                {selectedHistoryPatient.latestVitals.heartRate} bpm
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Allergies</p>
              <p className="mt-1 text-sm font-semibold text-rose-700">
                {selectedHistoryPatient.allergies.join(', ')}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Past Camp Consultations ({patientConsultations.length})
              </h2>
              {patientConsultations.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">
                  No prior consultation notes logged for this patient yet.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {patientConsultations.map((c) => (
                    <div key={c.id} className="rounded-lg border border-slate-200 p-4 text-xs">
                      <div className="flex items-center justify-between text-slate-500">
                        <span>{formatDateReadable(c.date)}</span>
                        <span>{c.doctorName}</span>
                      </div>
                      <p className="mt-1.5 font-semibold text-navy-900">{c.diagnosis}</p>
                      <p className="mt-1 text-slate-600">{c.clinicalNotes}</p>
                      <p className="mt-2 text-[11px] text-teal-700">Lab: {c.labOrdered}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Diagnostic Screening Reports ({patientReports.length})
              </h2>
              {patientReports.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">
                  No diagnostic reports attached for this patient.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {patientReports.map((r) => (
                    <div key={r.id} className="rounded-lg border border-slate-200 p-4 text-xs">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-navy-900">{r.testName}</p>
                        <StatusText status={r.interpretation} />
                      </div>
                      <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {r.resultValue}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Reference: {r.referenceRange} · {formatDateReadable(r.date)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CONSULTATION FORM */}
      {doctorTab === 'consultation' && (
        <div className="space-y-6 max-w-4xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Clinical Consultation Form
              </h1>
              <p className="text-xs text-slate-600">
                Record diagnosis, clinical findings, lab requests, and follow-up plan.
              </p>
            </div>
            <select
              value={currentConsultApt?.id || ''}
              onChange={(e) => {
                setActiveConsultationAppointmentId(e.target.value);
                const apt = appointments.find((a) => a.id === e.target.value);
                if (apt) setChiefComplaint(apt.reason);
              }}
              aria-label="Select active appointment"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
            >
              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.tokenNumber} · {a.patientName} ({a.status})
                </option>
              ))}
            </select>
          </div>

          {currentConsultPatient && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="font-display text-base font-semibold text-navy-900">
                    {currentConsultPatient.fullName} ({currentConsultPatient.age}y{' '}
                    {currentConsultPatient.gender})
                  </p>
                  <p className="text-xs text-slate-500">
                    Allergies: {currentConsultPatient.allergies.join(', ')} · Blood Group:{' '}
                    {currentConsultPatient.bloodGroup}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                  {currentConsultApt?.tokenNumber}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 font-mono tabular-nums">
                <div>
                  <span className="font-sans text-slate-500">BP</span>
                  <p className="font-semibold text-slate-900">
                    {(currentConsultApt?.vitals || currentConsultPatient.latestVitals).bloodPressure}
                  </p>
                </div>
                <div>
                  <span className="font-sans text-slate-500">Pulse</span>
                  <p className="font-semibold text-slate-900">
                    {(currentConsultApt?.vitals || currentConsultPatient.latestVitals).heartRate} bpm
                  </p>
                </div>
                <div>
                  <span className="font-sans text-slate-500">SpO2</span>
                  <p className="font-semibold text-slate-900">
                    {(currentConsultApt?.vitals || currentConsultPatient.latestVitals).spo2}%
                  </p>
                </div>
                <div>
                  <span className="font-sans text-slate-500">Glucose</span>
                  <p className="font-semibold text-slate-900">
                    {(currentConsultApt?.vitals || currentConsultPatient.latestVitals).bloodGlucoseMgDl}{' '}
                    mg/dL
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            {consultError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {consultError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Chief Complaint & Symptoms *
              </label>
              <textarea
                rows={2}
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Primary Clinical Diagnosis *
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g., Stage 1 Essential Hypertension"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Point-of-Care Lab / Screening Ordered
                </label>
                <select
                  value={labOrdered}
                  onChange={(e) => setLabOrdered(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="None">None required</option>
                  <option value="Fasting Blood Glucose & HbA1c">
                    Fasting Blood Glucose & HbA1c
                  </option>
                  <option value="Resting 12-Lead ECG">Resting 12-Lead ECG</option>
                  <option value="Point-of-Care Hemoglobin">Point-of-Care Hemoglobin</option>
                  <option value="Lipid Panel">Lipid Panel</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Examination Findings & Advice
              </label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Auscultation findings, dietary guidance, red-flag warnings..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={followUpRequired}
                  onChange={(e) => setFollowUpRequired(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                Schedule Follow-Up Visit
              </label>

              {followUpRequired && (
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => handleSaveConsultation(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                Save Consultation Only
              </button>
              <button
                type="button"
                onClick={() => handleSaveConsultation(true)}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Save & Write e-Prescription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRESCRIPTION INTERFACE */}
      {doctorTab === 'prescriptions' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Digital Prescription Builder
            </h1>
            <p className="text-xs text-slate-600">
              Build structured prescriptions that sync immediately to the patient’s portal and pharmacy booth.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handlePublishPrescription}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-7"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs text-slate-500">Patient</p>
                  <p className="font-semibold text-navy-900 text-sm">
                    {currentConsultPatient?.fullName} ({currentConsultPatient?.id})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addRxRow}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Medicine</span>
                </button>
              </div>

              <div className="space-y-3">
                {rxItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={item.medicineName}
                        onChange={(e) => updateRxRow(idx, 'medicineName', e.target.value)}
                        placeholder="Medicine Name & Strength (e.g., Metformin 500 mg)"
                        className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                      />
                      {rxItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRxRow(idx)}
                          aria-label="Remove medicine"
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={item.dosage}
                        onChange={(e) => updateRxRow(idx, 'dosage', e.target.value)}
                        placeholder="Dosage"
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={item.frequency}
                        onChange={(e) => updateRxRow(idx, 'frequency', e.target.value)}
                        placeholder="Frequency"
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={item.duration}
                        onChange={(e) => updateRxRow(idx, 'duration', e.target.value)}
                        placeholder="Duration"
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Patient Lifestyle & Dosage Advice
                </label>
                <textarea
                  rows={2}
                  value={rxAdvice}
                  onChange={(e) => setRxAdvice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Issue e-Prescription to Patient Record
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Issued Prescriptions ({prescriptions.length})
              </h2>
              <div className="mt-4 space-y-3">
                {prescriptions.map((rx) => (
                  <div key={rx.id} className="rounded-lg border border-slate-200 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-teal-700">{rx.id}</span>
                      <span className="text-slate-500">{formatDateReadable(rx.date)}</span>
                    </div>
                    <p className="mt-1 font-semibold text-navy-900">{rx.patientName}</p>
                    <p className="text-slate-600">{rx.diagnosis}</p>
                    <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-slate-700">
                      {rx.items.map((med, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <FileText className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>
                            {med.medicineName} — {med.frequency} ({med.duration})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOLLOW-UP MANAGEMENT */}
      {doctorTab === 'followups' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Follow-up Management
              </h1>
              <p className="text-xs text-slate-600">
                Track patients needing repeat vitals, lab reviews, or specialist referrals.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {(['All', 'Pending', 'Reminded', 'Completed'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFollowUpFilter(f)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    followUpFilter === f ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Reason / Review</th>
                  <th className="px-5 py-3 font-semibold">Scheduled Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {followUps
                  .filter((f) => followUpFilter === 'All' || f.status === followUpFilter)
                  .map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy-900">{f.patientName}</p>
                        <p className="font-mono text-[11px] text-slate-500">{f.phone}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{f.reason}</td>
                      <td className="px-5 py-3.5 font-mono tabular-nums">
                        {formatDateReadable(f.scheduledDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusText status={f.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          {f.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => updateFollowUpStatus(f.id, 'Reminded')}
                              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                            >
                              Send Reminder
                            </button>
                          )}
                          {f.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => updateFollowUpStatus(f.id, 'Completed')}
                              className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              Mark Done
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
