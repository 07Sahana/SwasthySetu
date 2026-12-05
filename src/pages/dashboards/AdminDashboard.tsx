import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Download,
  LayoutDashboard,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Tent,
  UserCog,
  Users,
} from 'lucide-react';
import {
  CampOutcomeDonutChart,
  MonthlyTrendBarChart,
  SpecialtyDistributionChart,
} from '../../components/ui/Charts';
import { Modal } from '../../components/ui/Modal';
import { StatusText } from '../../components/ui/StatusText';
import { useApp } from '../../context/AppContext';
import { CAMP_CARDIO_IMAGE, MONTHLY_ANALYTICS, SPECIALTY_VOLUME } from '../../data/mockData';
import { DashboardLayout, SidebarNavItem } from '../../layouts/DashboardLayout';
import { AdminTab, AppointmentStatus, CampStatus, Patient } from '../../types';
import {
  downloadTextFile,
  formatDateReadable,
  getCsvFromObjects,
  isValidEmail,
  isValidPhone,
} from '../../utils/formatters';

export const AdminDashboard: React.FC = () => {
  const {
    adminTab,
    setAdminTab,
    camps,
    patients,
    doctors,
    volunteers,
    appointments,
    feedbackList,
    settings,
    createCamp,
    updateCampStatus,
    addStaffMember,
    toggleDoctorAvailability,
    toggleVolunteerStatus,
    updateAppointmentStatus,
    resolveFeedback,
    updateSettings,
    resetDemoData,
    showToast,
  } = useApp();

  // Search & filter states
  const [campSearch, setCampSearch] = useState('');
  const [campStatusFilter, setCampStatusFilter] = useState<'All' | CampStatus>('All');
  const [patientSearch, setPatientSearch] = useState('');
  const [patientStatusFilter, setPatientStatusFilter] = useState<string>('All');
  const [staffTypeTab, setStaffTypeTab] = useState<'doctors' | 'volunteers'>('doctors');
  const [staffSearch, setStaffSearch] = useState('');
  const [aptSearch, setAptSearch] = useState('');
  const [aptStatusFilter, setAptStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [feedbackFilter, setFeedbackFilter] = useState<'All' | 'Open' | 'Resolved'>('All');
  const [analyticsWindow, setAnalyticsWindow] = useState<'6m' | 'q4'>('6m');

  // Modals
  const [newCampOpen, setNewCampOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [newStaffOpen, setNewStaffOpen] = useState(false);
  const [resolveModalId, setResolveModalId] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');

  // Create Camp Form
  const [campTitle, setCampTitle] = useState('');
  const [campDistrict, setCampDistrict] = useState('Bengaluru Urban');
  const [campVenue, setCampVenue] = useState('');
  const [campDate, setCampDate] = useState('2026-12-28');
  const [campTime, setCampTime] = useState('09:00 AM – 03:30 PM');
  const [campCapacity, setCampCapacity] = useState(String(settings.defaultCampCapacity));
  const [campLeadDocId, setCampLeadDocId] = useState(doctors[0]?.id || 'DOC-01');
  const [campSpecialtiesText, setCampSpecialtiesText] = useState('General Medicine, Cardiology');
  const [campFormError, setCampFormError] = useState('');

  // Add Staff Form
  const [staffRoleType, setStaffRoleType] = useState<'doctor' | 'volunteer'>('doctor');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffSpecOrStation, setStaffSpecOrStation] = useState('');
  const [staffLicenseOrShift, setStaffLicenseOrShift] = useState('');
  const [staffError, setStaffError] = useState('');

  // Settings form state
  const [draftSettings, setDraftSettings] = useState(settings);

  const openFeedbackCount = feedbackList.filter((f) => f.status === 'Open').length;

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'camps', label: 'Camp Management', icon: Tent, badgeCount: camps.length },
    { id: 'patients', label: 'Patient Management', icon: Users, badgeCount: patients.length },
    {
      id: 'staff',
      label: 'Doctors & Volunteers',
      icon: UserCog,
      badgeCount: doctors.length + volunteers.length,
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: CalendarDays,
      badgeCount: appointments.length,
    },
    { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
    {
      id: 'feedback',
      label: 'Feedback & Complaints',
      icon: MessageSquare,
      badgeCount: openFeedbackCount,
    },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const filteredCamps = useMemo(() => {
    return camps.filter((c) => {
      const matchStatus = campStatusFilter === 'All' || c.status === campStatusFilter;
      const q = campSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.venue.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [camps, campStatusFilter, campSearch]);

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const matchStatus = patientStatusFilter === 'All' || p.status === patientStatusFilter;
      const q = patientSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.phone.includes(q);
      return matchStatus && matchQ;
    });
  }, [patients, patientStatusFilter, patientSearch]);

  const filteredDoctors = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    return doctors.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q)
    );
  }, [doctors, staffSearch]);

  const filteredVolunteers = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    return volunteers.filter(
      (v) =>
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.station.toLowerCase().includes(q) ||
        v.roleTitle.toLowerCase().includes(q)
    );
  }, [volunteers, staffSearch]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const matchStatus = aptStatusFilter === 'All' || a.status === aptStatusFilter;
      const q = aptSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        a.tokenNumber.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.campTitle.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [appointments, aptStatusFilter, aptSearch]);

  const filteredFeedback = useMemo(() => {
    return feedbackList.filter(
      (f) => feedbackFilter === 'All' || f.status === feedbackFilter
    );
  }, [feedbackList, feedbackFilter]);

  const handleCreateCamp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campVenue.trim()) {
      setCampFormError('Camp title and venue address are required.');
      return;
    }
    const cap = Number(campCapacity);
    if (!Number.isFinite(cap) || cap < 20) {
      setCampFormError('Camp capacity must be at least 20.');
      return;
    }

    const doc = doctors.find((d) => d.id === campLeadDocId) || doctors[0];
    const specs = campSpecialtiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    createCamp({
      title: campTitle.trim(),
      district: campDistrict,
      venue: campVenue.trim(),
      date: campDate,
      timeRange: campTime,
      specialties: specs.length > 0 ? specs : ['General Medicine'],
      leadDoctorId: doc.id,
      leadDoctorName: doc.name,
      capacity: cap,
      status: 'Scheduled',
      image: CAMP_CARDIO_IMAGE,
      description: `Scheduled community outreach camp at ${campVenue.trim()} led by ${doc.name}.`,
      servicesProvided: ['Doctor Consultation', 'Vitals Triage', 'Essential Medicines'],
    });

    setNewCampOpen(false);
    setCampTitle('');
    setCampVenue('');
    setCampFormError('');
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) {
      setStaffError('Full name is required.');
      return;
    }
    if (!isValidEmail(staffEmail)) {
      setStaffError('Valid email address is required.');
      return;
    }
    if (!isValidPhone(staffPhone)) {
      setStaffError('Valid 10-digit phone number is required.');
      return;
    }

    if (staffRoleType === 'doctor') {
      addStaffMember('doctor', {
        name: staffName.trim().startsWith('Dr.') ? staffName.trim() : `Dr. ${staffName.trim()}`,
        specialty: staffSpecOrStation.trim() || 'General Medicine',
        qualification: 'MBBS, MD',
        licenseNumber: staffLicenseOrShift.trim() || 'KMC-90512',
        phone: staffPhone.trim(),
        email: staffEmail.trim(),
        assignedCampIds: [camps[0]?.id || 'CMP-2026-01'],
        availability: 'Available',
      });
    } else {
      addStaffMember('volunteer', {
        name: staffName.trim(),
        roleTitle: 'Field Support Volunteer',
        phone: staffPhone.trim(),
        email: staffEmail.trim(),
        assignedCampIds: [camps[0]?.id || 'CMP-2026-01'],
        station: staffSpecOrStation.trim() || 'Desk A · Triage & Check-In',
        shift: staffLicenseOrShift.trim() || '08:30 AM – 03:30 PM',
        status: 'Active',
      });
    }

    setNewStaffOpen(false);
    setStaffName('');
    setStaffEmail('');
    setStaffPhone('');
    setStaffSpecOrStation('');
    setStaffLicenseOrShift('');
    setStaffError('');
  };

  const handleExportPatients = () => {
    const csv = getCsvFromObjects(
      patients.map((p) => ({
        ID: p.id,
        Name: p.fullName,
        Age: p.age,
        Gender: p.gender,
        BloodGroup: p.bloodGroup,
        District: p.district,
        Phone: p.phone,
        Status: p.status,
        LastVisit: p.lastVisitDate,
      }))
    );
    downloadTextFile('swasthyasetu_patients_demo.csv', csv);
    showToast('Patient directory exported', 'CSV file downloaded.');
  };

  const handleExportAnalytics = () => {
    const csv = getCsvFromObjects(MONTHLY_ANALYTICS);
    downloadTextFile('swasthyasetu_monthly_analytics.csv', csv);
    showToast('Analytics report exported', 'Monthly metrics CSV downloaded.');
  };

  const visibleAnalytics =
    analyticsWindow === 'q4' ? MONTHLY_ANALYTICS.slice(3) : MONTHLY_ANALYTICS;

  return (
    <DashboardLayout
      roleLabel="Administrator Portal"
      navItems={navItems}
      activeTab={adminTab}
      onSelectTab={(id) => setAdminTab(id as AdminTab)}
    >
      {/* OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Program Operations Overview
              </h1>
              <p className="text-xs text-slate-600">
                Real-time community camp coordination metrics (fictional demonstration data).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdminTab('camps');
                setNewCampOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Schedule Health Camp</span>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Total Patients</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {patients.length}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                {patients.filter((p) => p.status === 'Follow-up Due').length} pending follow-up
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Health Camps</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {camps.length}
              </p>
              <p className="mt-1 text-xs text-teal-700">
                {camps.filter((c) => c.status === 'Active').length} active ·{' '}
                {camps.filter((c) => c.status === 'Scheduled').length} scheduled
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Doctors & Volunteers</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {doctors.length + volunteers.length}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {doctors.length} doctors · {volunteers.length} volunteers
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Total Appointments</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-900 tabular-nums">
                {appointments.length}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {appointments.filter((a) => a.status === 'Checked In' || a.status === 'In Consultation').length}{' '}
                in active queue
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="font-display text-base font-semibold text-navy-900">
                6-Month Screening Throughput
              </h2>
              <div className="mt-4">
                <MonthlyTrendBarChart data={MONTHLY_ANALYTICS} />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-navy-900">
                  Camp Slot Utilization
                </h2>
                <button
                  type="button"
                  onClick={() => setAdminTab('camps')}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Manage all
                </button>
              </div>
              <div className="mt-4 space-y-4">
                {camps.slice(0, 4).map((camp) => {
                  const pct = Math.round((camp.registeredCount / camp.capacity) * 100);
                  return (
                    <div key={camp.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 truncate">{camp.title}</span>
                        <span className="font-mono text-slate-600 tabular-nums shrink-0">
                          {camp.registeredCount}/{camp.capacity}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div className="h-full bg-navy-900" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Recent Appointments Queue
              </h2>
              <button
                type="button"
                onClick={() => setAdminTab('appointments')}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                View all appointments
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Token</th>
                    <th className="px-5 py-3 font-semibold">Patient</th>
                    <th className="px-5 py-3 font-semibold">Camp</th>
                    <th className="px-5 py-3 font-semibold">Doctor</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.slice(0, 5).map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono font-semibold text-navy-900 tabular-nums">
                        {apt.tokenNumber}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">{apt.patientName}</td>
                      <td className="px-5 py-3 text-slate-600 max-w-xs truncate">
                        {apt.campTitle}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{apt.doctorName}</td>
                      <td className="px-5 py-3">
                        <StatusText status={apt.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CAMP MANAGEMENT */}
      {adminTab === 'camps' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Camp Management</h1>
              <p className="text-xs text-slate-600">
                Create, monitor, and update community health camp schedules.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewCampOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create New Camp</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {(['All', 'Active', 'Scheduled', 'Completed'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setCampStatusFilter(s)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    campStatusFilter === s
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={campSearch}
                onChange={(e) => setCampSearch(e.target.value)}
                placeholder="Search camp or district..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Camp ID</th>
                  <th className="px-5 py-3 font-semibold">Camp Title & Venue</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Lead Doctor</th>
                  <th className="px-5 py-3 font-semibold">Capacity</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCamps.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-slate-600">{c.id}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{c.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {c.district} · {c.venue}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap tabular-nums">
                      {formatDateReadable(c.date)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{c.leadDoctorName}</td>
                    <td className="px-5 py-3.5 font-mono tabular-nums">
                      {c.registeredCount} / {c.capacity}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusText status={c.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={c.status}
                        onChange={(e) => updateCampStatus(c.id, e.target.value as CampStatus)}
                        aria-label={`Change status for ${c.title}`}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PATIENT MANAGEMENT */}
      {adminTab === 'patients' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Patient Management</h1>
              <p className="text-xs text-slate-600">
                Search registered citizens, inspect clinical vitals, or export CSV rosters.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportPatients}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {['All', 'Active', 'Follow-up Due', 'Discharged'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPatientStatusFilter(s)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    patientStatusFilter === s
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search name, ID, or district..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Patient ID</th>
                  <th className="px-5 py-3 font-semibold">Full Name</th>
                  <th className="px-5 py-3 font-semibold">Age / Gender</th>
                  <th className="px-5 py-3 font-semibold">Blood Group</th>
                  <th className="px-5 py-3 font-semibold">District</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-slate-600">{p.id}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{p.fullName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">{p.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">
                      {p.age} yrs · {p.gender}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-slate-800">
                      {p.bloodGroup}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{p.district}</td>
                    <td className="px-5 py-3.5">
                      <StatusText status={p.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedPatient(p)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                      >
                        View Dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DOCTOR & VOLUNTEER MANAGEMENT */}
      {adminTab === 'staff' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Doctors & Volunteers
              </h1>
              <p className="text-xs text-slate-600">
                Manage clinical specialists, field volunteers, and camp assignments.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStaffRoleType(staffTypeTab === 'doctors' ? 'doctor' : 'volunteer');
                setNewStaffOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Staff Member</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setStaffTypeTab('doctors')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                  staffTypeTab === 'doctors'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Doctors ({doctors.length})
              </button>
              <button
                type="button"
                onClick={() => setStaffTypeTab('volunteers')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                  staffTypeTab === 'volunteers'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Volunteers ({volunteers.length})
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search name, specialty, or station..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {staffTypeTab === 'doctors' ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredDoctors.map((doc) => (
                <div key={doc.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-semibold text-navy-900">
                        {doc.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        {doc.specialty} · {doc.qualification}
                      </p>
                    </div>
                    <StatusText status={doc.availability} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400">License:</span>{' '}
                      <span className="font-mono text-slate-800">{doc.licenseNumber}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Consultations:</span>{' '}
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {doc.consultationsCount}
                      </span>
                    </div>
                    <div className="col-span-2 truncate">
                      <span className="text-slate-400">Contact:</span> {doc.phone} · {doc.email}
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleDoctorAvailability(doc.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      Cycle Availability
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredVolunteers.map((vol) => (
                <div key={vol.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-semibold text-navy-900">
                        {vol.name}
                      </p>
                      <p className="text-xs text-slate-600">{vol.roleTitle}</p>
                    </div>
                    <StatusText status={vol.status} />
                  </div>
                  <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <p>
                      <span className="text-slate-400">Assigned Station:</span> {vol.station}
                    </p>
                    <p>
                      <span className="text-slate-400">Shift:</span> {vol.shift}
                    </p>
                    <p>
                      <span className="text-slate-400">Contact:</span> {vol.phone}
                    </p>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleVolunteerStatus(vol.id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      Cycle Shift Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* APPOINTMENT MANAGEMENT */}
      {adminTab === 'appointments' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Appointment Management
            </h1>
            <p className="text-xs text-slate-600">
              Monitor camp bookings, check-in status, and update token progression.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1">
              {(['All', 'Scheduled', 'Checked In', 'In Consultation', 'Completed', 'Cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAptStatusFilter(st)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      aptStatusFilter === st
                        ? 'bg-white text-navy-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={aptSearch}
                onChange={(e) => setAptSearch(e.target.value)}
                placeholder="Search token, patient, doctor..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Token</th>
                  <th className="px-5 py-3 font-semibold">Patient</th>
                  <th className="px-5 py-3 font-semibold">Camp & Slot</th>
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Manage Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono font-semibold text-navy-900 tabular-nums">
                      {apt.tokenNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{apt.patientName}</p>
                      <p className="text-[11px] text-slate-500">
                        {apt.specialty} · {apt.priority}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-800 max-w-xs truncate">{apt.campTitle}</p>
                      <p className="text-[11px] text-slate-500">
                        {formatDateReadable(apt.date)} · {apt.timeSlot}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{apt.doctorName}</td>
                    <td className="px-5 py-3.5">
                      <StatusText status={apt.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={apt.status}
                        onChange={(e) =>
                          updateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                        }
                        aria-label={`Status for ${apt.tokenNumber}`}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Checked In">Checked In</option>
                        <option value="In Consultation">In Consultation</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORTS & ANALYTICS */}
      {adminTab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Reports & Analytics
              </h1>
              <p className="text-xs text-slate-600">
                Fictional outreach performance data across screening volume and specialty demand.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setAnalyticsWindow('6m')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    analyticsWindow === '6m' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  6 Months
                </button>
                <button
                  type="button"
                  onClick={() => setAnalyticsWindow('q4')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    analyticsWindow === 'q4' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Q4 Focus
                </button>
              </div>
              <button
                type="button"
                onClick={handleExportAnalytics}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download CSV</span>
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Patient Footfall vs Follow-up Continuity
              </h2>
              <div className="mt-4">
                <MonthlyTrendBarChart data={visibleAnalytics} />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Clinical Outcome Distribution
              </h2>
              <div className="mt-6">
                <CampOutcomeDonutChart
                  segments={[
                    { label: 'Routine / Normal', value: 1840, color: '#0D9488' },
                    { label: 'Medication Prescribed', value: 940, color: '#0F2942' },
                    { label: 'Follow-up Scheduled', value: 365, color: '#D97706' },
                    { label: 'Hospital Referral', value: 120, color: '#DC2626' },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-navy-900">
              Consultation Volume by Specialty (2026 Demo)
            </h2>
            <div className="mt-5">
              <SpecialtyDistributionChart data={SPECIALTY_VOLUME} />
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK & COMPLAINTS */}
      {adminTab === 'feedback' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Feedback & Complaints
              </h1>
              <p className="text-xs text-slate-600">
                Review citizen and volunteer reports from active and completed camps.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {(['All', 'Open', 'Resolved'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFeedbackFilter(f)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    feedbackFilter === f ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredFeedback.map((fb) => (
              <div key={fb.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-navy-900">{fb.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{fb.authorRole}</span>
                      <span aria-hidden="true">·</span>
                      <span>{fb.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{fb.rating}/5 Rating</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-teal-700">{fb.campTitle}</p>
                  </div>
                  <StatusText status={fb.status} />
                </div>

                <p className="mt-3 text-sm text-slate-700">{fb.message}</p>

                {fb.adminResponse && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                    <span className="font-semibold text-navy-900">Admin Response:</span>{' '}
                    {fb.adminResponse}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Submitted {formatDateReadable(fb.submittedAt)}</span>
                  {fb.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => {
                        setResolveModalId(fb.id);
                        setAdminReplyText('');
                      }}
                      className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                    >
                      Respond & Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {adminTab === 'settings' && (
        <div className="space-y-6 max-w-3xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">Platform Settings</h1>
            <p className="text-xs text-slate-600">
              Configure operational defaults for camp scheduling, QR check-in, and triage rules.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings(draftSettings);
            }}
            className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={draftSettings.organizationName}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, organizationName: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Helpline Phone
                </label>
                <input
                  type="text"
                  value={draftSettings.helplinePhone}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, helplinePhone: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Support Email
                </label>
                <input
                  type="email"
                  value={draftSettings.supportEmail}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, supportEmail: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Default Camp Slot Capacity
                </label>
                <input
                  type="number"
                  min={20}
                  max={1000}
                  value={draftSettings.defaultCampCapacity}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      defaultCampCapacity: Number(e.target.value) || 180,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">
              <label className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">Enable QR Auto Check-In</p>
                  <p className="text-xs text-slate-500">
                    Automatically move scanned QR passes into the triage queue.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draftSettings.enableQrAutoCheckIn}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, enableQrAutoCheckIn: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
              </label>

              <label className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">Require Vitals Before Consultation</p>
                  <p className="text-xs text-slate-500">
                    Ensure volunteers record BP and pulse prior to doctor call-in.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draftSettings.requireVitalsBeforeConsultation}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      requireVitalsBeforeConsultation: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
              </label>

              <label className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">SMS Follow-Up Reminders</p>
                  <p className="text-xs text-slate-500">
                    Queue scheduled follow-up notifications 48 hours before camp date.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draftSettings.enableSmsFollowUpReminders}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      enableSmsFollowUpReminders: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Demo Dataset</span>
              </button>

              <button
                type="submit"
                className="rounded-lg bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Save Settings
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Camp Modal */}
      <Modal
        isOpen={newCampOpen}
        onClose={() => setNewCampOpen(false)}
        title="Schedule New Health Camp"
        subtitle="Creates a live camp listing available immediately on public and patient pages."
      >
        <form onSubmit={handleCreateCamp} className="space-y-4">
          {campFormError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {campFormError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">Camp Title *</label>
            <input
              type="text"
              value={campTitle}
              onChange={(e) => setCampTitle(e.target.value)}
              placeholder="e.g., Whitefield Community Cardiac & Eye Camp"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">District</label>
              <select
                value={campDistrict}
                onChange={(e) => setCampDistrict(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Bengaluru Urban</option>
                <option>Mandya</option>
                <option>Dharwad</option>
                <option>Tumakuru</option>
                <option>Mysuru</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Lead Doctor</label>
              <select
                value={campLeadDocId}
                onChange={(e) => setCampLeadDocId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Venue Address *</label>
            <input
              type="text"
              value={campVenue}
              onChange={(e) => setCampVenue(e.target.value)}
              placeholder="Civic Auditorium or Taluk School Grounds"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Date</label>
              <input
                type="date"
                value={campDate}
                onChange={(e) => setCampDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Time Range</label>
              <input
                type="text"
                value={campTime}
                onChange={(e) => setCampTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Capacity</label>
              <input
                type="number"
                value={campCapacity}
                onChange={(e) => setCampCapacity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Specialties (comma separated)
            </label>
            <input
              type="text"
              value={campSpecialtiesText}
              onChange={(e) => setCampSpecialtiesText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setNewCampOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Publish Camp
            </button>
          </div>
        </form>
      </Modal>

      {/* Patient Dossier Modal */}
      <Modal
        isOpen={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        title={selectedPatient?.fullName || ''}
        subtitle={selectedPatient ? `${selectedPatient.id} · ${selectedPatient.district}` : ''}
      >
        {selectedPatient && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
              <div>
                <span className="text-slate-500">Age / Gender</span>
                <p className="font-semibold text-slate-900">
                  {selectedPatient.age} yrs · {selectedPatient.gender}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Blood Group</span>
                <p className="font-mono font-semibold text-slate-900">
                  {selectedPatient.bloodGroup}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Phone</span>
                <p className="font-mono text-slate-900">{selectedPatient.phone}</p>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <span className="text-slate-500">Address & Emergency Contact</span>
                <p className="text-slate-800">
                  {selectedPatient.address} · Emergency: {selectedPatient.emergencyContact}
                </p>
              </div>
            </div>

            <div>
              <p className="font-semibold text-slate-900">Latest Recorded Vitals</p>
              <div className="mt-2 grid grid-cols-3 gap-3 rounded-lg border border-slate-200 p-3 font-mono tabular-nums">
                <div>
                  <span className="text-slate-500 font-sans">BP</span>
                  <p className="font-semibold text-navy-900">
                    {selectedPatient.latestVitals.bloodPressure}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">Glucose</span>
                  <p className="font-semibold text-navy-900">
                    {selectedPatient.latestVitals.bloodGlucoseMgDl} mg/dL
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 font-sans">SpO2</span>
                  <p className="font-semibold text-navy-900">
                    {selectedPatient.latestVitals.spo2}%
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="font-semibold text-slate-900">Known Allergies</p>
                <p className="mt-1 text-slate-600">{selectedPatient.allergies.join(', ')}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="font-semibold text-slate-900">Chronic Conditions</p>
                <p className="mt-1 text-slate-600">
                  {selectedPatient.chronicConditions.length > 0
                    ? selectedPatient.chronicConditions.join(', ')
                    : 'None recorded'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Staff Modal */}
      <Modal
        isOpen={newStaffOpen}
        onClose={() => setNewStaffOpen(false)}
        title="Add Clinical or Volunteer Staff"
      >
        <form onSubmit={handleAddStaff} className="space-y-4">
          {staffError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {staffError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setStaffRoleType('doctor')}
              className={`rounded-md py-1.5 text-xs font-semibold ${
                staffRoleType === 'doctor' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Doctor
            </button>
            <button
              type="button"
              onClick={() => setStaffRoleType('volunteer')}
              className={`rounded-md py-1.5 text-xs font-semibold ${
                staffRoleType === 'volunteer'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Volunteer
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Phone *</label>
              <input
                type="tel"
                value={staffPhone}
                onChange={(e) => setStaffPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Email *</label>
            <input
              type="email"
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {staffRoleType === 'doctor' ? 'Specialty' : 'Assigned Station'}
              </label>
              <input
                type="text"
                value={staffSpecOrStation}
                onChange={(e) => setStaffSpecOrStation(e.target.value)}
                placeholder={staffRoleType === 'doctor' ? 'Cardiology' : 'Desk A · Vitals'}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {staffRoleType === 'doctor' ? 'Medical License No.' : 'Shift Hours'}
              </label>
              <input
                type="text"
                value={staffLicenseOrShift}
                onChange={(e) => setStaffLicenseOrShift(e.target.value)}
                placeholder={staffRoleType === 'doctor' ? 'KMC-88421' : '08:30 AM – 03:30 PM'}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setNewStaffOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Save Staff Member
            </button>
          </div>
        </form>
      </Modal>

      {/* Resolve Feedback Modal */}
      <Modal
        isOpen={Boolean(resolveModalId)}
        onClose={() => setResolveModalId(null)}
        title="Respond & Resolve Feedback"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!resolveModalId) return;
            resolveFeedback(
              resolveModalId,
              adminReplyText.trim() || 'Reviewed and addressed by camp coordination team.'
            );
            setResolveModalId(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Administrator Resolution Note
            </label>
            <textarea
              rows={3}
              value={adminReplyText}
              onChange={(e) => setAdminReplyText(e.target.value)}
              placeholder="Describe the corrective action taken or thank the citizen..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setResolveModalId(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Mark Resolved
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
