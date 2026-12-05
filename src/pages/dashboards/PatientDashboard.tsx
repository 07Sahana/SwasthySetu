import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  Clock,
  Download,
  FileText,
  History,
  MessageSquarePlus,
  Stethoscope,
  Tent,
  User,
} from 'lucide-react';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { Modal } from '../../components/ui/Modal';
import { QrCodeDisplay } from '../../components/ui/QrCodeDisplay';
import { StatusText } from '../../components/ui/StatusText';
import { useApp } from '../../context/AppContext';
import { DashboardLayout, SidebarNavItem } from '../../layouts/DashboardLayout';
import { Appointment, PatientTab } from '../../types';
import { downloadTextFile, formatDateReadable } from '../../utils/formatters';

export const PatientDashboard: React.FC = () => {
  const {
    patientTab,
    setPatientTab,
    currentUserId,
    currentUserName,
    camps,
    patients,
    doctors,
    appointments,
    consultations,
    prescriptions,
    labReports,
    followUps,
    selectedCampIdForBooking,
    setSelectedCampIdForBooking,
    updatePatientProfile,
    bookAppointment,
    updateAppointmentStatus,
    toggleFollowUpReminder,
    submitFeedback,
    showToast,
  } = useApp();

  const patient =
    patients.find((p) => p.id === currentUserId || p.fullName === currentUserName) || patients[0];

  // Profile edit state
  const [editName, setEditName] = useState(patient.fullName);
  const [editPhone, setEditPhone] = useState(patient.phone);
  const [editAddress, setEditAddress] = useState(patient.address);
  const [editEmergency, setEditEmergency] = useState(patient.emergencyContact);
  const [editAllergies, setEditAllergies] = useState(patient.allergies.join(', '));

  // Camp Registration & Appointment Booking state
  const [campSearch, setCampSearch] = useState('');
  const [regCampId, setRegCampId] = useState(selectedCampIdForBooking || camps[0]?.id);
  const [regBooth, setRegBooth] = useState('Cardiology');
  const [regMobility, setRegMobility] = useState(false);
  const [regFasting, setRegFasting] = useState(false);
  const [regNotes, setRegNotes] = useState('');

  const [bookCampId, setBookCampId] = useState(selectedCampIdForBooking || camps[0]?.id);
  const [bookDoctorId, setBookDoctorId] = useState(doctors[0]?.id || 'DOC-01');
  const [bookSlot, setBookSlot] = useState('10:30 AM');
  const [bookReason, setBookReason] = useState('');
  const [bookError, setBookError] = useState('');
  const [bookedAptModal, setBookedAptModal] = useState<Appointment | null>(null);

  // History filter & QR pass modal
  const [aptHistoryFilter, setAptHistoryFilter] = useState<string>('All');
  const [qrModalApt, setQrModalApt] = useState<Appointment | null>(null);
  const [rxSubTab, setRxSubTab] = useState<'prescriptions' | 'reports'>('prescriptions');

  // Feedback form
  const [fbCampTitle, setFbCampTitle] = useState(camps[0]?.title || '');
  const [fbCategory, setFbCategory] = useState<
    'Clinical Care' | 'Queue & Registration' | 'Facilities' | 'Complaint'
  >('Clinical Care');
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState('');
  const [fbSubmitted, setFbSubmitted] = useState(false);

  const myAppointments = useMemo(
    () =>
      appointments.filter(
        (a) => a.patientId === patient.id || a.patientName === patient.fullName
      ),
    [appointments, patient.id, patient.fullName]
  );

  const activeQueueApt =
    myAppointments.find(
      (a) => a.status === 'Checked In' || a.status === 'In Consultation' || a.status === 'Scheduled'
    ) || myAppointments[0];

  const myConsultations = consultations.filter(
    (c) => c.patientId === patient.id || c.patientName === patient.fullName
  );
  const myPrescriptions = prescriptions.filter(
    (p) => p.patientId === patient.id || p.patientName === patient.fullName
  );
  const myReports = labReports.filter((r) => r.patientId === patient.id);
  const myFollowUps = followUps.filter(
    (f) => f.patientId === patient.id || f.patientName === patient.fullName
  );

  const navItems: SidebarNavItem[] = [
    { id: 'profile', label: 'Personal Profile', icon: User },
    { id: 'upcoming-camps', label: 'Upcoming Health Camps', icon: Tent },
    { id: 'camp-registration', label: 'Camp Registration', icon: ClipboardList },
    { id: 'book-appointment', label: 'Appointment Booking', icon: CalendarPlus },
    {
      id: 'appointment-history',
      label: 'Appointment History',
      icon: CalendarCheck,
      badgeCount: myAppointments.length,
    },
    { id: 'queue-status', label: 'Queue Status', icon: Clock },
    { id: 'consultation-history', label: 'Consultation History', icon: Stethoscope },
    { id: 'prescriptions-reports', label: 'Prescriptions & Reports', icon: FileText },
    {
      id: 'follow-ups',
      label: 'Follow-up Reminders',
      icon: BellRing,
      badgeCount: myFollowUps.filter((f) => f.status !== 'Completed').length,
    },
    { id: 'feedback', label: 'Feedback Form', icon: MessageSquarePlus },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updatePatientProfile(patient.id, {
      fullName: editName.trim() || patient.fullName,
      phone: editPhone.trim() || patient.phone,
      address: editAddress.trim() || patient.address,
      emergencyContact: editEmergency.trim() || patient.emergencyContact,
      allergies: editAllergies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
  };

  const handleCampRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    const camp = camps.find((c) => c.id === regCampId) || camps[0];
    const apt = bookAppointment({
      patientId: patient.id,
      campId: camp.id,
      doctorId: camp.leadDoctorId,
      specialty: regBooth,
      timeSlot: '09:30 AM',
      reason:
        regNotes.trim() ||
        `Camp screening (${regBooth}${regFasting ? ' · Fasting' : ''}${
          regMobility ? ' · Wheelchair Assist' : ''
        })`,
      priority: regMobility ? 'Priority' : 'Routine',
    });
    setBookedAptModal(apt);
    showToast('Camp registration confirmed', `QR Pass ${apt.tokenNumber} generated.`);
  };

  const handleAppointmentBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookReason.trim()) {
      setBookError('Please enter your primary symptoms or reason for booking.');
      return;
    }
    setBookError('');
    const camp = camps.find((c) => c.id === bookCampId) || camps[0];
    const doc = doctors.find((d) => d.id === bookDoctorId) || doctors[0];

    const apt = bookAppointment({
      patientId: patient.id,
      campId: camp.id,
      doctorId: doc.id,
      specialty: doc.specialty,
      timeSlot: bookSlot,
      reason: bookReason.trim(),
    });
    setBookReason('');
    setBookedAptModal(apt);
    showToast('Appointment booked', `Token ${apt.tokenNumber} scheduled with ${doc.name}.`);
  };

  const handleDownloadRx = (rxId: string) => {
    const rx = myPrescriptions.find((r) => r.id === rxId);
    if (!rx) return;
    const content = [
      `SWASTHYASETU DIGITAL PRESCRIPTION (${rx.id})`,
      `Patient: ${rx.patientName}`,
      `Doctor: ${rx.doctorName}`,
      `Camp: ${rx.campTitle}`,
      `Date: ${rx.date}`,
      `Diagnosis: ${rx.diagnosis}`,
      '',
      'Medicines:',
      ...rx.items.map(
        (m, i) =>
          `${i + 1}. ${m.medicineName} - ${m.dosage} | ${m.frequency} | ${m.duration} (${m.instructions})`
      ),
      '',
      `Advice: ${rx.advice}`,
    ].join('\n');
    downloadTextFile(`${rx.id}_prescription.txt`, content, 'text/plain;charset=utf-8;');
    showToast('Prescription downloaded', `${rx.id}_prescription.txt saved.`);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fbMessage.trim().length < 8) {
      showToast('Please write a brief message', 'Minimum 8 characters required.', 'error');
      return;
    }
    submitFeedback({
      authorName: patient.fullName,
      authorRole: 'Patient',
      campTitle: fbCampTitle,
      rating: fbRating,
      category: fbCategory,
      message: fbMessage.trim(),
    });
    setFbMessage('');
    setFbSubmitted(true);
  };

  return (
    <DashboardLayout
      roleLabel="Patient Portal"
      navItems={navItems}
      activeTab={patientTab}
      onSelectTab={(id) => setPatientTab(id as PatientTab)}
    >
      {/* PERSONAL PROFILE */}
      {patientTab === 'profile' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Personal Health Profile
            </h1>
            <p className="text-xs text-slate-600">
              Manage your citizen health card, allergy alerts, and emergency contact details.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-8"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Blood Group & Age
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`${patient.bloodGroup} · ${patient.age} yrs · ${patient.gender}`}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    value={editEmergency}
                    onChange={(e) => setEditEmergency(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Address</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Known Allergies (comma separated)
                  </label>
                  <input
                    type="text"
                    value={editAllergies}
                    onChange={(e) => setEditAllergies(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>

            <div className="rounded-xl border border-slate-200 bg-navy-900 p-6 text-white lg:col-span-4 flex flex-col items-center justify-between text-center">
              <div>
                <p className="text-xs font-medium text-teal-300">Digital Citizen Health ID</p>
                <p className="mt-1 font-display text-lg font-bold">{patient.fullName}</p>
                <p className="text-xs text-slate-300">
                  {patient.id} · Blood Group {patient.bloodGroup}
                </p>
              </div>
              <div className="my-4">
                <QrCodeDisplay value={activeQueueApt?.qrCode || patient.id} size={118} />
              </div>
              <p className="text-[11px] text-slate-300">
                Present this QR card at any SwasthyaSetu camp entry desk for quick check-in.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* UPCOMING HEALTH CAMPS */}
      {patientTab === 'upcoming-camps' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Upcoming Health Camps
              </h1>
              <p className="text-xs text-slate-600">
                Explore scheduled community camps and reserve your preferred consultation booth.
              </p>
            </div>
            <input
              type="text"
              value={campSearch}
              onChange={(e) => setCampSearch(e.target.value)}
              placeholder="Search district or specialty..."
              className="w-full sm:w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {camps
              .filter(
                (c) =>
                  c.status !== 'Completed' &&
                  (!campSearch.trim() ||
                    c.title.toLowerCase().includes(campSearch.toLowerCase()) ||
                    c.district.toLowerCase().includes(campSearch.toLowerCase()))
              )
              .map((camp) => (
                <div
                  key={camp.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white flex flex-col"
                >
                  <MediaFrame src={camp.image} alt={camp.title} aspectClass="aspect-[16/9]" />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{camp.district}</span>
                        <StatusText status={camp.status} />
                      </div>
                      <h2 className="mt-1.5 font-display text-base font-semibold text-navy-900">
                        {camp.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        {formatDateReadable(camp.date)} · {camp.timeRange}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{camp.venue}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="font-mono text-xs text-slate-700 tabular-nums">
                        {camp.capacity - camp.registeredCount} slots left
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCampIdForBooking(camp.id);
                            setRegCampId(camp.id);
                            setPatientTab('camp-registration');
                          }}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                        >
                          Quick Register
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBookCampId(camp.id);
                            setPatientTab('book-appointment');
                          }}
                          className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                        >
                          Book Slot
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* HEALTH CAMP REGISTRATION */}
      {patientTab === 'camp-registration' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Health Camp Registration
            </h1>
            <p className="text-xs text-slate-600">
              Register for general screening and request mobility or fasting diagnostic preparation.
            </p>
          </div>

          <form
            onSubmit={handleCampRegistration}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700">Select Camp</label>
              <select
                value={regCampId}
                onChange={(e) => setRegCampId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {camps
                  .filter((c) => c.status !== 'Completed')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({formatDateReadable(c.date)})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Primary Screening Station
              </label>
              <select
                value={regBooth}
                onChange={(e) => setRegBooth(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Cardiology</option>
                <option>General Medicine</option>
                <option>Ophthalmology</option>
                <option>Blood Diagnostics</option>
                <option>Pediatrics</option>
              </select>
            </div>

            <div className="space-y-2 pt-1 text-xs text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={regMobility}
                  onChange={(e) => setRegMobility(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                Request wheelchair / senior citizen priority escort at camp gate
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={regFasting}
                  onChange={(e) => setRegFasting(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                Attending empty stomach for Fasting Blood Glucose screening
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Additional Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={regNotes}
                onChange={(e) => setRegNotes(e.target.value)}
                placeholder="Any current medications or symptoms..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Generate Camp Registration QR Pass
            </button>
          </form>
        </div>
      )}

      {/* APPOINTMENT BOOKING */}
      {patientTab === 'book-appointment' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Book Doctor Appointment
            </h1>
            <p className="text-xs text-slate-600">
              Choose your camp, specialist doctor, and time slot to receive a confirmed queue token.
            </p>
          </div>

          <form
            onSubmit={handleAppointmentBook}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            {bookError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {bookError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">1. Health Camp</label>
              <select
                value={bookCampId}
                onChange={(e) => setBookCampId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {camps
                  .filter((c) => c.status !== 'Completed')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} · {formatDateReadable(c.date)}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  2. Specialist Doctor
                </label>
                <select
                  value={bookDoctorId}
                  onChange={(e) => setBookDoctorId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  3. Preferred Time Slot
                </label>
                <select
                  value={bookSlot}
                  onChange={(e) => setBookSlot(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option>09:00 AM</option>
                  <option>10:30 AM</option>
                  <option>12:00 PM</option>
                  <option>02:00 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                4. Consultation Reason / Symptoms *
              </label>
              <textarea
                rows={3}
                value={bookReason}
                onChange={(e) => setBookReason(e.target.value)}
                placeholder="Describe symptoms, prescription refill need, or screening request..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Confirm Appointment Slot
            </button>
          </form>
        </div>
      )}

      {/* APPOINTMENT HISTORY */}
      {patientTab === 'appointment-history' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Appointment History
              </h1>
              <p className="text-xs text-slate-600">
                View upcoming bookings, download QR check-in passes, or cancel scheduled slots.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              {['All', 'Scheduled', 'Checked In', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAptHistoryFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    aptHistoryFilter === st ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Token</th>
                  <th className="px-5 py-3 font-semibold">Camp & Date</th>
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myAppointments
                  .filter((a) => aptHistoryFilter === 'All' || a.status === aptHistoryFilter)
                  .map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono font-semibold text-navy-900">
                        {apt.tokenNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{apt.campTitle}</p>
                        <p className="text-[11px] text-slate-500">
                          {formatDateReadable(apt.date)} · {apt.timeSlot}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{apt.doctorName}</td>
                      <td className="px-5 py-3.5">
                        <StatusText status={apt.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setQrModalApt(apt)}
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                          >
                            QR Pass
                          </button>
                          {apt.status === 'Scheduled' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateAppointmentStatus(apt.id, 'Cancelled');
                                showToast('Appointment cancelled', `${apt.tokenNumber} cancelled.`, 'info');
                              }}
                              className="rounded-md border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              Cancel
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

      {/* QUEUE STATUS */}
      {patientTab === 'queue-status' && (
        <div className="space-y-6 max-w-4xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">Live Queue Status</h1>
            <p className="text-xs text-slate-600">
              Track your real-time camp token progression and estimated consultation wait time.
            </p>
          </div>

          {activeQueueApt ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs text-slate-500">{activeQueueApt.campTitle}</p>
                    <h2 className="mt-1 font-display text-xl font-bold text-navy-900">
                      Your Token:{' '}
                      <span className="font-mono text-teal-700 tabular-nums">
                        {activeQueueApt.tokenNumber}
                      </span>
                    </h2>
                  </div>
                  <StatusText status={activeQueueApt.status} />
                </div>

                <div className="grid grid-cols-3 gap-4 rounded-lg bg-slate-50 p-4 text-center">
                  <div>
                    <p className="text-[11px] text-slate-500">Now Serving</p>
                    <p className="mt-1 font-mono text-lg font-bold text-navy-900 tabular-nums">
                      TKN-100
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Tokens Ahead</p>
                    <p className="mt-1 font-mono text-lg font-bold text-teal-700 tabular-nums">
                      {activeQueueApt.status === 'In Consultation' ? '0' : '2'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Est. Wait Time</p>
                    <p className="mt-1 font-mono text-lg font-bold text-navy-900 tabular-nums">
                      {activeQueueApt.status === 'In Consultation' ? 'Now' : '12 min'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                  {['Scheduled', 'Checked In', 'In Consultation', 'Completed'].map((stage, idx) => {
                    const order = ['Scheduled', 'Checked In', 'In Consultation', 'Completed'];
                    const currentIdx = order.indexOf(activeQueueApt.status);
                    const reached = currentIdx >= idx;
                    return (
                      <div key={stage} className="space-y-1.5">
                        <div
                          className={`h-2 rounded-sm ${
                            reached ? 'bg-teal-600' : 'bg-slate-200'
                          }`}
                        />
                        <p className={reached ? 'font-semibold text-navy-900' : 'text-slate-400'}>
                          {stage}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <p>
                    Attending Physician:{' '}
                    <span className="font-semibold text-slate-900">
                      {activeQueueApt.doctorName}
                    </span>{' '}
                    ({activeQueueApt.specialty})
                  </p>
                  <p className="mt-1">Scheduled Slot: {activeQueueApt.timeSlot}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col items-center justify-center text-center lg:col-span-4">
                <p className="mb-3 text-xs font-semibold text-slate-700">
                  Show at Check-In Desk
                </p>
                <QrCodeDisplay value={activeQueueApt.qrCode} label={activeQueueApt.tokenNumber} />
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-navy-900">No active queue token</p>
              <button
                type="button"
                onClick={() => setPatientTab('book-appointment')}
                className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Book an Appointment
              </button>
            </div>
          )}
        </div>
      )}

      {/* MEDICAL CONSULTATION HISTORY */}
      {patientTab === 'consultation-history' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Medical Consultation History
            </h1>
            <p className="text-xs text-slate-600">
              Complete summary of past camp visits, recorded vitals, and doctor assessments.
            </p>
          </div>

          <div className="space-y-4">
            {myConsultations.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                No completed consultations found yet.
              </div>
            ) : (
              myConsultations.map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs">
                    <div>
                      <p className="font-semibold text-navy-900 text-sm">{c.diagnosis}</p>
                      <p className="text-slate-500">
                        {c.campTitle} · {c.doctorName}
                      </p>
                    </div>
                    <span className="font-mono text-slate-600">
                      {formatDateReadable(c.date)}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Chief Complaint:</span>{' '}
                    {c.chiefComplaint}
                  </p>
                  <p className="mt-2 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Doctor Notes:</span>{' '}
                    {c.clinicalNotes}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 font-mono text-xs tabular-nums sm:grid-cols-4">
                    <div>BP: {c.vitals.bloodPressure}</div>
                    <div>HR: {c.vitals.heartRate} bpm</div>
                    <div>SpO2: {c.vitals.spo2}%</div>
                    <div>Glucose: {c.vitals.bloodGlucoseMgDl} mg/dL</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PRESCRIPTIONS & REPORTS */}
      {patientTab === 'prescriptions-reports' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Prescriptions & Lab Reports
              </h1>
              <p className="text-xs text-slate-600">
                Download digital prescriptions issued by camp physicians and view diagnostic test results.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setRxSubTab('prescriptions')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                  rxSubTab === 'prescriptions'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Prescriptions ({myPrescriptions.length})
              </button>
              <button
                type="button"
                onClick={() => setRxSubTab('reports')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                  rxSubTab === 'reports' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Lab Reports ({myReports.length})
              </button>
            </div>
          </div>

          {rxSubTab === 'prescriptions' ? (
            <div className="space-y-4">
              {myPrescriptions.map((rx) => (
                <div key={rx.id} className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="font-mono text-xs font-semibold text-teal-700">{rx.id}</p>
                      <h2 className="mt-0.5 font-display text-base font-semibold text-navy-900">
                        {rx.diagnosis}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {rx.doctorName} · {rx.campTitle} · {formatDateReadable(rx.date)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadRx(rx.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download Rx</span>
                    </button>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2 pr-4 font-semibold">Medicine</th>
                          <th className="py-2 pr-4 font-semibold">Dosage</th>
                          <th className="py-2 pr-4 font-semibold">Frequency</th>
                          <th className="py-2 pr-4 font-semibold">Duration</th>
                          <th className="py-2 font-semibold">Instructions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {rx.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 pr-4 font-semibold text-slate-900">
                              {item.medicineName}
                            </td>
                            <td className="py-2.5 pr-4 text-slate-700">{item.dosage}</td>
                            <td className="py-2.5 pr-4 text-slate-700">{item.frequency}</td>
                            <td className="py-2.5 pr-4 font-mono">{item.duration}</td>
                            <td className="py-2.5 text-slate-600">{item.instructions}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                    <span className="font-semibold text-navy-900">Doctor Advice:</span> {rx.advice}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myReports.map((rep) => (
                <div key={rep.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-500">{rep.id}</span>
                    <StatusText status={rep.interpretation} />
                  </div>
                  <h2 className="mt-2 font-display text-base font-semibold text-navy-900">
                    {rep.testName}
                  </h2>
                  <p className="mt-2 font-mono text-xl font-bold text-navy-900 tabular-nums">
                    {rep.resultValue}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Reference Range: {rep.referenceRange}
                  </p>
                  <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    {rep.campTitle} · {formatDateReadable(rep.date)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FOLLOW-UP REMINDERS */}
      {patientTab === 'follow-ups' && (
        <div className="space-y-6 max-w-3xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Follow-up Reminders
            </h1>
            <p className="text-xs text-slate-600">
              Manage upcoming physician-recommended checkups and SMS reminder preferences.
            </p>
          </div>

          <div className="space-y-4">
            {myFollowUps.map((f) => (
              <div
                key={f.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-teal-700">
                      {formatDateReadable(f.scheduledDate)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <StatusText status={f.status} />
                  </div>
                  <p className="mt-1 font-display text-base font-semibold text-navy-900">
                    {f.reason}
                  </p>
                  <p className="text-xs text-slate-600">
                    {f.doctorName} · {f.campTitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={f.reminderEnabled}
                      onChange={() => toggleFollowUpReminder(f.id)}
                      className="h-4 w-4 rounded border-slate-300 text-teal-600"
                    />
                    SMS Alert
                  </label>
                  <button
                    type="button"
                    onClick={() => setPatientTab('book-appointment')}
                    className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    Book Slot
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEEDBACK FORM */}
      {patientTab === 'feedback' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              Camp Feedback & Complaints
            </h1>
            <p className="text-xs text-slate-600">
              Share your experience or report an issue. Submissions are reviewed by camp administrators.
            </p>
          </div>

          <form
            onSubmit={handleFeedbackSubmit}
            className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            {fbSubmitted && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                Feedback submitted! You can view it inside the Administrator Dashboard under Feedback & Complaints.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Camp Attended</label>
                <select
                  value={fbCampTitle}
                  onChange={(e) => setFbCampTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {camps.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={fbCategory}
                  onChange={(e) =>
                    setFbCategory(
                      e.target.value as
                        | 'Clinical Care'
                        | 'Queue & Registration'
                        | 'Facilities'
                        | 'Complaint'
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option>Clinical Care</option>
                  <option>Queue & Registration</option>
                  <option>Facilities</option>
                  <option>Complaint</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Overall Experience Rating
              </label>
              <div className="mt-1.5 flex gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setFbRating(num)}
                    className={`rounded-lg border px-3.5 py-1.5 font-mono text-xs font-semibold ${
                      fbRating === num
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {num}/5
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Your Feedback or Complaint *
              </label>
              <textarea
                rows={4}
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                placeholder="Tell us about check-in speed, doctor care, or facility improvements..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Submit Feedback
            </button>
          </form>
        </div>
      )}

      {/* QR Pass Modal */}
      <Modal
        isOpen={Boolean(qrModalApt || bookedAptModal)}
        onClose={() => {
          setQrModalApt(null);
          setBookedAptModal(null);
        }}
        title="Digital Camp Appointment Pass"
        subtitle={(qrModalApt || bookedAptModal)?.campTitle}
      >
        {(qrModalApt || bookedAptModal) && (
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
              <QrCodeDisplay
                value={(qrModalApt || bookedAptModal)!.qrCode}
                label={`${(qrModalApt || bookedAptModal)!.tokenNumber} · ${
                  (qrModalApt || bookedAptModal)!.patientName
                }`}
              />
            </div>
            <p className="text-xs text-slate-600">
              Show this QR code to the Volunteer Check-In Desk on{' '}
              {formatDateReadable((qrModalApt || bookedAptModal)!.date)} at{' '}
              {(qrModalApt || bookedAptModal)!.timeSlot}.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setQrModalApt(null);
                  setBookedAptModal(null);
                  setPatientTab('queue-status');
                }}
                className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Track Queue Status
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};
