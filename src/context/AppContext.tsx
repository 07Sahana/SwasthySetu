import React, { createContext, useContext, useState } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CAMPS,
  INITIAL_CONSULTATIONS,
  INITIAL_DOCTORS,
  INITIAL_FEEDBACK,
  INITIAL_FOLLOWUPS,
  INITIAL_LAB_REPORTS,
  INITIAL_PATIENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_SETTINGS,
  INITIAL_VOLUNTEERS,
  INITIAL_VOLUNTEER_TASKS,
} from '../data/mockData';
import {
  AdminTab,
  Appointment,
  AppointmentStatus,
  Camp,
  CampStatus,
  ConsultationRecord,
  Doctor,
  DoctorTab,
  FeedbackItem,
  FollowUp,
  LabReport,
  Patient,
  PatientTab,
  PatientVitals,
  PlatformSettings,
  Prescription,
  PublicPage,
  QueuePriority,
  UserRole,
  Volunteer,
  VolunteerTab,
  VolunteerTask,
} from '../types';
import { generateQrCodeId, generateTokenNumber } from '../utils/formatters';

interface ToastState {
  id: number;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  // Navigation & Session
  viewMode: 'public' | 'dashboard';
  publicPage: PublicPage;
  setPublicPage: (page: PublicPage) => void;
  activeRole: UserRole;
  currentUserId: string;
  currentUserName: string;
  loginAsRole: (role: UserRole, customName?: string) => void;
  logoutToPublic: (targetPage?: PublicPage) => void;

  // Dashboard Active Tabs
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  doctorTab: DoctorTab;
  setDoctorTab: (tab: DoctorTab) => void;
  volunteerTab: VolunteerTab;
  setVolunteerTab: (tab: VolunteerTab) => void;
  patientTab: PatientTab;
  setPatientTab: (tab: PatientTab) => void;

  // Cross-view selection helpers
  selectedCampIdForBooking: string;
  setSelectedCampIdForBooking: (campId: string) => void;
  activeConsultationAppointmentId: string | null;
  setActiveConsultationAppointmentId: (id: string | null) => void;
  activeHistoryPatientId: string;
  setActiveHistoryPatientId: (id: string) => void;

  // Domain Data
  camps: Camp[];
  patients: Patient[];
  doctors: Doctor[];
  volunteers: Volunteer[];
  appointments: Appointment[];
  consultations: ConsultationRecord[];
  prescriptions: Prescription[];
  labReports: LabReport[];
  followUps: FollowUp[];
  feedbackList: FeedbackItem[];
  volunteerTasks: VolunteerTask[];
  settings: PlatformSettings;

  // Actions
  createCamp: (camp: Omit<Camp, 'id' | 'registeredCount'>) => void;
  updateCampStatus: (campId: string, status: CampStatus) => void;
  registerNewPatient: (
    data: Omit<Patient, 'id' | 'lastVisitDate' | 'status' | 'latestVitals'>,
    vitals?: Partial<PatientVitals>
  ) => Patient;
  updatePatientProfile: (patientId: string, patch: Partial<Patient>) => void;
  addStaffMember: (
    type: 'doctor' | 'volunteer',
    payload: Omit<Doctor, 'id' | 'consultationsCount'> | Omit<Volunteer, 'id'>
  ) => void;
  toggleDoctorAvailability: (doctorId: string) => void;
  toggleVolunteerStatus: (volunteerId: string) => void;
  bookAppointment: (input: {
    patientId: string;
    campId: string;
    doctorId: string;
    specialty: string;
    timeSlot: string;
    reason: string;
    priority?: QueuePriority;
    checkInImmediately?: boolean;
    vitals?: PatientVitals;
  }) => Appointment;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  checkInAppointmentWithVitals: (appointmentId: string, vitals: PatientVitals) => void;
  bumpAppointmentPriority: (appointmentId: string, priority: QueuePriority) => void;
  saveConsultationAndOptionalRx: (
    consultation: Omit<ConsultationRecord, 'id'>,
    prescription?: Omit<Prescription, 'id' | 'consultationId'>
  ) => void;
  updateFollowUpStatus: (followUpId: string, status: FollowUp['status']) => void;
  toggleFollowUpReminder: (followUpId: string) => void;
  submitFeedback: (item: Omit<FeedbackItem, 'id' | 'submittedAt' | 'status'>) => void;
  resolveFeedback: (feedbackId: string, adminResponse: string) => void;
  toggleVolunteerTask: (taskId: string, notes?: string) => void;
  updateSettings: (next: PlatformSettings) => void;
  resetDemoData: () => void;

  // Toast
  toast: ToastState | null;
  showToast: (title: string, description?: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_ROLE_USERS: Record<UserRole, { id: string; name: string }> = {
  admin: { id: 'ADM-01', name: 'Dr. Raghavendra Rao (Admin)' },
  doctor: { id: 'DOC-01', name: 'Dr. Ananya Deshmukh' },
  volunteer: { id: 'VOL-01', name: 'Rohan Hegde' },
  patient: { id: 'PAT-1001', name: 'Ramesh Narayan' },
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [viewMode, setViewMode] = useState<'public' | 'dashboard'>('public');
  const [publicPage, setPublicPageState] = useState<PublicPage>('home');
  const [activeRole, setActiveRole] = useState<UserRole>('patient');
  const [currentUserId, setCurrentUserId] = useState<string>('PAT-1001');
  const [currentUserName, setCurrentUserName] = useState<string>('Ramesh Narayan');

  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [doctorTab, setDoctorTab] = useState<DoctorTab>('overview');
  const [volunteerTab, setVolunteerTab] = useState<VolunteerTab>('overview');
  const [patientTab, setPatientTab] = useState<PatientTab>('profile');

  const [selectedCampIdForBooking, setSelectedCampIdForBooking] = useState<string>(
    INITIAL_CAMPS[0].id
  );
  const [activeConsultationAppointmentId, setActiveConsultationAppointmentId] = useState<
    string | null
  >(INITIAL_APPOINTMENTS[0].id);
  const [activeHistoryPatientId, setActiveHistoryPatientId] = useState<string>('PAT-1001');

  const [camps, setCamps] = useState<Camp[]>(INITIAL_CAMPS);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(INITIAL_VOLUNTEERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>(INITIAL_CONSULTATIONS);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(INITIAL_PRESCRIPTIONS);
  const [labReports] = useState<LabReport[]>(INITIAL_LAB_REPORTS);
  const [followUps, setFollowUps] = useState<FollowUp[]>(INITIAL_FOLLOWUPS);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [volunteerTasks, setVolunteerTasks] = useState<VolunteerTask[]>(INITIAL_VOLUNTEER_TASKS);
  const [settings, setSettings] = useState<PlatformSettings>(INITIAL_SETTINGS);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (
    title: string,
    description?: string,
    tone: ToastState['tone'] = 'success'
  ) => {
    const id = Date.now();
    setToast({ id, title, description, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4000);
  };

  const dismissToast = () => setToast(null);

  const setPublicPage = (page: PublicPage) => {
    setViewMode('public');
    setPublicPageState(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginAsRole = (role: UserRole, customName?: string) => {
    const defaults = DEFAULT_ROLE_USERS[role];
    setActiveRole(role);
    setCurrentUserId(defaults.id);
    setCurrentUserName(customName?.trim() || defaults.name);
    setViewMode('dashboard');
    if (role === 'admin') setAdminTab('overview');
    if (role === 'doctor') setDoctorTab('overview');
    if (role === 'volunteer') setVolunteerTab('overview');
    if (role === 'patient') setPatientTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logoutToPublic = (targetPage: PublicPage = 'home') => {
    setViewMode('public');
    setPublicPageState(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const createCamp = (campInput: Omit<Camp, 'id' | 'registeredCount'>) => {
    const newCamp: Camp = {
      ...campInput,
      id: `CMP-2026-0${camps.length + 1}`,
      registeredCount: 0,
    };
    setCamps((prev) => [newCamp, ...prev]);
    showToast('Health camp scheduled', `${newCamp.title} is now listed for registration.`);
  };

  const updateCampStatus = (campId: string, status: CampStatus) => {
    setCamps((prev) => prev.map((c) => (c.id === campId ? { ...c, status } : c)));
    showToast('Camp status updated', `Camp ${campId} marked as ${status}.`);
  };

  const registerNewPatient = (
    data: Omit<Patient, 'id' | 'lastVisitDate' | 'status' | 'latestVitals'>,
    vitals?: Partial<PatientVitals>
  ): Patient => {
    const newPatient: Patient = {
      ...data,
      id: `PAT-${1001 + patients.length}`,
      lastVisitDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      latestVitals: {
        bloodPressure: vitals?.bloodPressure || '120/80 mmHg',
        heartRate: vitals?.heartRate || 74,
        temperatureF: vitals?.temperatureF || 98.4,
        spo2: vitals?.spo2 || 98,
        bloodGlucoseMgDl: vitals?.bloodGlucoseMgDl || 102,
        bmi: vitals?.bmi || 23.4,
        recordedAt: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    };
    setPatients((prev) => [newPatient, ...prev]);
    return newPatient;
  };

  const updatePatientProfile = (patientId: string, patch: Partial<Patient>) => {
    setPatients((prev) => prev.map((p) => (p.id === patientId ? { ...p, ...patch } : p)));
    if (patientId === currentUserId && patch.fullName) {
      setCurrentUserName(patch.fullName);
    }
    showToast('Profile saved', 'Your health profile details have been updated.');
  };

  const addStaffMember = (
    type: 'doctor' | 'volunteer',
    payload: Omit<Doctor, 'id' | 'consultationsCount'> | Omit<Volunteer, 'id'>
  ) => {
    if (type === 'doctor') {
      const docPayload = payload as Omit<Doctor, 'id' | 'consultationsCount'>;
      const newDoc: Doctor = {
        ...docPayload,
        id: `DOC-0${doctors.length + 1}`,
        consultationsCount: 0,
      };
      setDoctors((prev) => [newDoc, ...prev]);
      showToast('Doctor added', `${newDoc.name} added to the clinical roster.`);
    } else {
      const volPayload = payload as Omit<Volunteer, 'id'>;
      const newVol: Volunteer = {
        ...volPayload,
        id: `VOL-0${volunteers.length + 1}`,
      };
      setVolunteers((prev) => [newVol, ...prev]);
      showToast('Volunteer added', `${newVol.name} assigned to field support.`);
    }
  };

  const toggleDoctorAvailability = (doctorId: string) => {
    const order: Doctor['availability'][] = ['Available', 'In Camp', 'On Leave'];
    setDoctors((prev) =>
      prev.map((d) => {
        if (d.id !== doctorId) return d;
        const next = order[(order.indexOf(d.availability) + 1) % order.length];
        return { ...d, availability: next };
      })
    );
  };

  const toggleVolunteerStatus = (volunteerId: string) => {
    const order: Volunteer['status'][] = ['Active', 'Standby', 'Completed'];
    setVolunteers((prev) =>
      prev.map((v) => {
        if (v.id !== volunteerId) return v;
        const next = order[(order.indexOf(v.status) + 1) % order.length];
        return { ...v, status: next };
      })
    );
  };

  const bookAppointment = (input: {
    patientId: string;
    campId: string;
    doctorId: string;
    specialty: string;
    timeSlot: string;
    reason: string;
    priority?: QueuePriority;
    checkInImmediately?: boolean;
    vitals?: PatientVitals;
  }): Appointment => {
    const patient = patients.find((p) => p.id === input.patientId) || patients[0];
    const camp = camps.find((c) => c.id === input.campId) || camps[0];
    const doctor = doctors.find((d) => d.id === input.doctorId) || doctors[0];
    const count = appointments.length;

    const newApt: Appointment = {
      id: `APT-${501 + count}`,
      tokenNumber: generateTokenNumber('TKN', count),
      qrCode: generateQrCodeId(camp.id, count),
      patientId: patient.id,
      patientName: patient.fullName,
      patientAge: patient.age,
      patientGender: patient.gender,
      campId: camp.id,
      campTitle: camp.title,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: input.specialty,
      date: camp.date,
      timeSlot: input.timeSlot,
      reason: input.reason,
      priority: input.priority || 'Routine',
      status: input.checkInImmediately ? 'Checked In' : 'Scheduled',
      vitalsRecorded: Boolean(input.vitals),
      vitals: input.vitals,
    };

    setAppointments((prev) => [newApt, ...prev]);
    setCamps((prev) =>
      prev.map((c) =>
        c.id === camp.id
          ? { ...c, registeredCount: Math.min(c.capacity, c.registeredCount + 1) }
          : c
      )
    );
    return newApt;
  };

  const updateAppointmentStatus = (appointmentId: string, status: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt))
    );
  };

  const checkInAppointmentWithVitals = (appointmentId: string, vitals: PatientVitals) => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId
          ? { ...apt, status: 'Checked In', vitalsRecorded: true, vitals }
          : apt
      )
    );
    const target = appointments.find((a) => a.id === appointmentId);
    if (target) {
      setPatients((prev) =>
        prev.map((p) => (p.id === target.patientId ? { ...p, latestVitals: vitals } : p))
      );
    }
    showToast('Patient checked in', 'Vitals recorded and patient added to doctor queue.');
  };

  const bumpAppointmentPriority = (appointmentId: string, priority: QueuePriority) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, priority } : apt))
    );
    showToast('Queue priority updated', `Token priority set to ${priority}.`, 'info');
  };

  const saveConsultationAndOptionalRx = (
    consultationInput: Omit<ConsultationRecord, 'id'>,
    prescriptionInput?: Omit<Prescription, 'id' | 'consultationId'>
  ) => {
    const newConsultation: ConsultationRecord = {
      ...consultationInput,
      id: `CON-${301 + consultations.length}`,
    };
    setConsultations((prev) => [newConsultation, ...prev]);

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === consultationInput.appointmentId ? { ...apt, status: 'Completed' } : apt
      )
    );

    setPatients((prev) =>
      prev.map((p) =>
        p.id === consultationInput.patientId
          ? {
              ...p,
              lastVisitDate: consultationInput.date,
              status: consultationInput.followUpRequired ? 'Follow-up Due' : 'Active',
              latestVitals: consultationInput.vitals,
            }
          : p
      )
    );

    if (consultationInput.followUpRequired && consultationInput.followUpDate) {
      const patient = patients.find((p) => p.id === consultationInput.patientId);
      const newFollowUp: FollowUp = {
        id: `FUP-${201 + followUps.length}`,
        patientId: consultationInput.patientId,
        patientName: consultationInput.patientName,
        phone: patient?.phone || '+91 98000 00000',
        doctorId: consultationInput.doctorId,
        doctorName: consultationInput.doctorName,
        campTitle: consultationInput.campTitle,
        scheduledDate: consultationInput.followUpDate,
        reason: consultationInput.diagnosis,
        status: 'Pending',
        reminderEnabled: true,
      };
      setFollowUps((prev) => [newFollowUp, ...prev]);
    }

    if (prescriptionInput && prescriptionInput.items.length > 0) {
      const newRx: Prescription = {
        ...prescriptionInput,
        id: `RX-${701 + prescriptions.length}`,
        consultationId: newConsultation.id,
      };
      setPrescriptions((prev) => [newRx, ...prev]);
    }

    showToast(
      'Consultation saved',
      prescriptionInput && prescriptionInput.items.length > 0
        ? 'Clinical notes and e-prescription published to patient record.'
        : 'Clinical consultation saved to patient record.'
    );
  };

  const updateFollowUpStatus = (followUpId: string, status: FollowUp['status']) => {
    setFollowUps((prev) => prev.map((f) => (f.id === followUpId ? { ...f, status } : f)));
    showToast('Follow-up updated', `Follow-up status changed to ${status}.`);
  };

  const toggleFollowUpReminder = (followUpId: string) => {
    setFollowUps((prev) =>
      prev.map((f) =>
        f.id === followUpId ? { ...f, reminderEnabled: !f.reminderEnabled } : f
      )
    );
  };

  const submitFeedback = (item: Omit<FeedbackItem, 'id' | 'submittedAt' | 'status'>) => {
    const nextItem: FeedbackItem = {
      ...item,
      id: `FBK-${401 + feedbackList.length}`,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Open',
    };
    setFeedbackList((prev) => [nextItem, ...prev]);
    showToast('Feedback submitted', 'Thank you. Coordination administrators can now review it.');
  };

  const resolveFeedback = (feedbackId: string, adminResponse: string) => {
    setFeedbackList((prev) =>
      prev.map((f) =>
        f.id === feedbackId ? { ...f, status: 'Resolved', adminResponse } : f
      )
    );
    showToast('Feedback resolved', 'Response recorded and status marked Resolved.');
  };

  const toggleVolunteerTask = (taskId: string, notes?: string) => {
    setVolunteerTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, completed: !t.completed, notes: notes !== undefined ? notes : t.notes }
          : t
      )
    );
  };

  const updateSettings = (next: PlatformSettings) => {
    setSettings(next);
    showToast('Settings saved', 'Platform preferences updated for this session.');
  };

  const resetDemoData = () => {
    setCamps(INITIAL_CAMPS);
    setPatients(INITIAL_PATIENTS);
    setDoctors(INITIAL_DOCTORS);
    setVolunteers(INITIAL_VOLUNTEERS);
    setAppointments(INITIAL_APPOINTMENTS);
    setConsultations(INITIAL_CONSULTATIONS);
    setPrescriptions(INITIAL_PRESCRIPTIONS);
    setFollowUps(INITIAL_FOLLOWUPS);
    setFeedbackList(INITIAL_FEEDBACK);
    setVolunteerTasks(INITIAL_VOLUNTEER_TASKS);
    setSettings(INITIAL_SETTINGS);
    showToast('Demo data restored', 'All records reset to initial demonstration dataset.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        viewMode,
        publicPage,
        setPublicPage,
        activeRole,
        currentUserId,
        currentUserName,
        loginAsRole,
        logoutToPublic,
        adminTab,
        setAdminTab,
        doctorTab,
        setDoctorTab,
        volunteerTab,
        setVolunteerTab,
        patientTab,
        setPatientTab,
        selectedCampIdForBooking,
        setSelectedCampIdForBooking,
        activeConsultationAppointmentId,
        setActiveConsultationAppointmentId,
        activeHistoryPatientId,
        setActiveHistoryPatientId,
        camps,
        patients,
        doctors,
        volunteers,
        appointments,
        consultations,
        prescriptions,
        labReports,
        followUps,
        feedbackList,
        volunteerTasks,
        settings,
        createCamp,
        updateCampStatus,
        registerNewPatient,
        updatePatientProfile,
        addStaffMember,
        toggleDoctorAvailability,
        toggleVolunteerStatus,
        bookAppointment,
        updateAppointmentStatus,
        checkInAppointmentWithVitals,
        bumpAppointmentPriority,
        saveConsultationAndOptionalRx,
        updateFollowUpStatus,
        toggleFollowUpReminder,
        submitFeedback,
        resolveFeedback,
        toggleVolunteerTask,
        updateSettings,
        resetDemoData,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
