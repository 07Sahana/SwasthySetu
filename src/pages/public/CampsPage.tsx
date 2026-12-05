import React, { useMemo, useState } from 'react';
import { Calendar, MapPin, Search, Users } from 'lucide-react';
import { MediaFrame } from '../../components/ui/MediaFrame';
import { Modal } from '../../components/ui/Modal';
import { QrCodeDisplay } from '../../components/ui/QrCodeDisplay';
import { StatusText } from '../../components/ui/StatusText';
import { useApp } from '../../context/AppContext';
import { Appointment, Camp, CampStatus } from '../../types';
import { formatDateReadable, isValidPhone } from '../../utils/formatters';

export const CampsPage: React.FC = () => {
  const {
    camps,
    registerNewPatient,
    bookAppointment,
    loginAsRole,
    setPatientTab,
    showToast,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'All' | CampStatus>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [detailCamp, setDetailCamp] = useState<Camp | null>(null);
  const [bookingCamp, setBookingCamp] = useState<Camp | null>(null);
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  // Quick booking modal form state
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('34');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:30 AM');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(camps.map((c) => c.district)))],
    [camps]
  );

  const filteredCamps = useMemo(() => {
    return camps.filter((camp) => {
      const matchesStatus = statusFilter === 'All' || camp.status === statusFilter;
      const matchesDistrict = districtFilter === 'All' || camp.district === districtFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        camp.title.toLowerCase().includes(q) ||
        camp.venue.toLowerCase().includes(q) ||
        camp.district.toLowerCase().includes(q) ||
        camp.specialties.some((s) => s.toLowerCase().includes(q));
      return matchesStatus && matchesDistrict && matchesSearch;
    });
  }, [camps, statusFilter, districtFilter, searchQuery]);

  const openBookingModal = (camp: Camp) => {
    setBookingCamp(camp);
    setSpecialty(camp.specialties[0] || 'General Medicine');
    setConfirmedApt(null);
    setFormError('');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCamp) return;

    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Please enter the patient’s full name.');
      return;
    }
    const parsedAge = Number(age);
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 115) {
      setFormError('Please enter a valid age between 1 and 115.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Please briefly mention your consultation reason or symptoms.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    window.setTimeout(() => {
      const patient = registerNewPatient({
        fullName: fullName.trim(),
        age: parsedAge,
        gender,
        phone: phone.trim(),
        email: `${fullName.trim().toLowerCase().replace(/\s+/g, '.')}@citizen.demo`,
        bloodGroup: 'O+',
        district: bookingCamp.district,
        address: `${bookingCamp.district} Ward Resident`,
        emergencyContact: phone.trim(),
        allergies: ['None reported'],
        chronicConditions: [],
      });

      const apt = bookAppointment({
        patientId: patient.id,
        campId: bookingCamp.id,
        doctorId: bookingCamp.leadDoctorId,
        specialty: specialty || bookingCamp.specialties[0],
        timeSlot,
        reason: reason.trim(),
      });

      setIsSubmitting(false);
      setConfirmedApt(apt);
      showToast('Camp slot confirmed', `Token ${apt.tokenNumber} issued for ${bookingCamp.title}.`);
    }, 350);
  };

  return (
    <div className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-teal-700">Schedule & Registration</p>
          <h1
            className="mt-2 font-display font-bold tracking-tight text-navy-900"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', lineHeight: 1.15, textWrap: 'balance' }}
          >
            Upcoming community health camps.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Search camps by district or clinical specialty. Pre-registering generates a QR check-in pass to shorten wait times at the camp entry desk.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['All', 'Active', 'Scheduled', 'Completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'bg-white text-navy-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              aria-label="Filter by district"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Districts' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search camp, venue, or specialty..."
              aria-label="Search health camps"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        {filteredCamps.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              No health camps match your current filters
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Adjust your district or status filter to view all scheduled outreach clinics.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setDistrictFilter('All');
                setSearchQuery('');
              }}
              className="mt-4 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Show All Camps
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCamps.map((camp) => {
              const slotsLeft = Math.max(0, camp.capacity - camp.registeredCount);
              const fillPct = Math.min(100, Math.round((camp.registeredCount / camp.capacity) * 100));
              const isCompleted = camp.status === 'Completed';

              return (
                <article
                  key={camp.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
                >
                  <MediaFrame src={camp.image} alt={camp.title} aspectClass="aspect-[4/3]" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{camp.district}</span>
                      <StatusText status={camp.status} />
                    </div>

                    <h2 className="mt-2 font-display text-lg font-semibold text-navy-900 leading-snug">
                      {camp.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{camp.description}</p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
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
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                        <span className="tabular-nums">
                          {camp.registeredCount} / {camp.capacity} registered · {camp.leadDoctorName}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div
                          className={`h-full ${fillPct >= 90 ? 'bg-amber-600' : 'bg-teal-600'}`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-500">
                        Specialties: {camp.specialties.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => setDetailCamp(camp)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        Camp Details
                      </button>

                      {!isCompleted ? (
                        <button
                          type="button"
                          onClick={() => openBookingModal(camp)}
                          disabled={slotsLeft === 0}
                          className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:bg-slate-300 whitespace-nowrap shrink-0"
                        >
                          {slotsLeft === 0 ? 'Camp Full' : 'Register Now'}
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-slate-500">Camp Concluded</span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Camp Details Modal */}
      <Modal
        isOpen={Boolean(detailCamp)}
        onClose={() => setDetailCamp(null)}
        title={detailCamp?.title || ''}
        subtitle={detailCamp ? `${detailCamp.district} · ${formatDateReadable(detailCamp.date)}` : ''}
      >
        {detailCamp && (
          <div className="space-y-4">
            <MediaFrame
              src={detailCamp.image}
              alt={detailCamp.title}
              aspectClass="aspect-[16/9]"
              className="rounded-lg"
            />
            <p className="text-sm leading-relaxed text-slate-700">{detailCamp.description}</p>
            <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="font-semibold text-slate-900">Venue & Schedule</p>
                <p className="mt-1 text-slate-600">{detailCamp.venue}</p>
                <p className="mt-1 text-slate-600">
                  {formatDateReadable(detailCamp.date)} · {detailCamp.timeRange}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Lead Physician & Capacity</p>
                <p className="mt-1 text-slate-600">{detailCamp.leadDoctorName}</p>
                <p className="mt-1 font-mono text-slate-700 tabular-nums">
                  {detailCamp.registeredCount} of {detailCamp.capacity} slots filled
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-900">On-Site Services Available</p>
              <p className="mt-1 text-xs text-slate-600">
                {detailCamp.servicesProvided.join(' · ')}
              </p>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setDetailCamp(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              {detailCamp.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailCamp;
                    setDetailCamp(null);
                    openBookingModal(target);
                  }}
                  className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Book Slot for This Camp
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Camp Registration Modal */}
      <Modal
        isOpen={Boolean(bookingCamp)}
        onClose={() => setBookingCamp(null)}
        title={confirmedApt ? 'Registration Confirmed' : 'Register for Health Camp'}
        subtitle={bookingCamp?.title}
      >
        {confirmedApt ? (
          <div className="space-y-5 text-center">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-left text-xs text-emerald-900">
              <p className="font-semibold">Appointment pass generated</p>
              <p className="mt-1">
                Present this QR code at the camp check-in desk on{' '}
                {formatDateReadable(confirmedApt.date)} at {confirmedApt.timeSlot}.
              </p>
            </div>

            <div className="flex justify-center">
              <QrCodeDisplay
                value={confirmedApt.qrCode}
                label={`${confirmedApt.tokenNumber} · ${confirmedApt.patientName}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-left text-xs">
              <div>
                <span className="text-slate-500">Token Number</span>
                <p className="font-mono font-semibold text-navy-900 tabular-nums">
                  {confirmedApt.tokenNumber}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Specialty Booth</span>
                <p className="font-semibold text-navy-900">{confirmedApt.specialty}</p>
              </div>
              <div>
                <span className="text-slate-500">Attending Doctor</span>
                <p className="font-medium text-slate-800">{confirmedApt.doctorName}</p>
              </div>
              <div>
                <span className="text-slate-500">Time Slot</span>
                <p className="font-medium text-slate-800">{confirmedApt.timeSlot}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setBookingCamp(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  setBookingCamp(null);
                  loginAsRole('patient', confirmedApt.patientName);
                  setPatientTab('queue-status');
                }}
                className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                Open Patient Queue Tracker
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="space-y-4">
            {formError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {formError}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Shashank Kulkarni"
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
                  placeholder="+91 98450 12345"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Age *</label>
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
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Preferred Specialty
                </label>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {bookingCamp?.specialties.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Preferred Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="09:00 AM">09:00 AM – 10:00 AM</option>
                  <option value="10:30 AM">10:30 AM – 11:30 AM</option>
                  <option value="12:00 PM">12:00 PM – 01:00 PM</option>
                  <option value="02:00 PM">02:00 PM – 03:00 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Primary Symptoms / Screening Reason *
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Routine BP & diabetes screening, vision check..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setBookingCamp(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {isSubmitting ? 'Generating Pass...' : 'Confirm Slot & Issue QR Pass'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
