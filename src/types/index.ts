export type UserRole = 'admin' | 'doctor' | 'volunteer' | 'patient';

export type PublicPage =
  | 'home'
  | 'about'
  | 'how-it-works'
  | 'services'
  | 'camps'
  | 'contact'
  | 'login'
  | 'register';

export type AdminTab =
  | 'overview'
  | 'camps'
  | 'patients'
  | 'staff'
  | 'appointments'
  | 'analytics'
  | 'feedback'
  | 'settings';

export type DoctorTab =
  | 'overview'
  | 'camps'
  | 'patients'
  | 'queue'
  | 'history'
  | 'consultation'
  | 'prescriptions'
  | 'followups';

export type VolunteerTab =
  | 'overview'
  | 'camps'
  | 'register-patient'
  | 'check-in'
  | 'qr-scanner'
  | 'queue'
  | 'tasks';

export type PatientTab =
  | 'profile'
  | 'upcoming-camps'
  | 'camp-registration'
  | 'book-appointment'
  | 'appointment-history'
  | 'queue-status'
  | 'consultation-history'
  | 'prescriptions-reports'
  | 'follow-ups'
  | 'feedback';

export type CampStatus = 'Scheduled' | 'Active' | 'Completed';
export type AppointmentStatus =
  | 'Scheduled'
  | 'Checked In'
  | 'In Consultation'
  | 'Completed'
  | 'Cancelled';

export type QueuePriority = 'Routine' | 'Priority' | 'Urgent';

export interface Camp {
  id: string;
  title: string;
  district: string;
  venue: string;
  date: string;
  timeRange: string;
  specialties: string[];
  leadDoctorId: string;
  leadDoctorName: string;
  capacity: number;
  registeredCount: number;
  status: CampStatus;
  image: string;
  description: string;
  servicesProvided: string[];
}

export interface PatientVitals {
  bloodPressure: string;
  heartRate: number;
  temperatureF: number;
  spo2: number;
  bloodGlucoseMgDl: number;
  bmi: number;
  recordedAt: string;
}

export interface Patient {
  id: string;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  bloodGroup: string;
  district: string;
  address: string;
  emergencyContact: string;
  allergies: string[];
  chronicConditions: string[];
  lastVisitDate: string;
  status: 'Active' | 'Follow-up Due' | 'Discharged';
  latestVitals: PatientVitals;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  licenseNumber: string;
  phone: string;
  email: string;
  assignedCampIds: string[];
  availability: 'Available' | 'In Camp' | 'On Leave';
  consultationsCount: number;
}

export interface Volunteer {
  id: string;
  name: string;
  roleTitle: string;
  phone: string;
  email: string;
  assignedCampIds: string[];
  station: string;
  shift: string;
  status: 'Active' | 'Standby' | 'Completed';
}

export interface Appointment {
  id: string;
  tokenNumber: string;
  qrCode: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  campId: string;
  campTitle: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  timeSlot: string;
  reason: string;
  priority: QueuePriority;
  status: AppointmentStatus;
  vitalsRecorded: boolean;
  vitals?: PatientVitals;
}

export interface PrescriptionItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface ConsultationRecord {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  campId: string;
  campTitle: string;
  doctorId: string;
  doctorName: string;
  date: string;
  chiefComplaint: string;
  diagnosis: string;
  clinicalNotes: string;
  vitals: PatientVitals;
  labOrdered: string;
  followUpRequired: boolean;
  followUpDate?: string;
}

export interface Prescription {
  id: string;
  consultationId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  campTitle: string;
  date: string;
  diagnosis: string;
  items: PrescriptionItem[];
  advice: string;
}

export interface LabReport {
  id: string;
  patientId: string;
  testName: string;
  campTitle: string;
  date: string;
  resultValue: string;
  referenceRange: string;
  interpretation: 'Normal' | 'Borderline' | 'Attention Needed';
  verifiedBy: string;
}

export interface FollowUp {
  id: string;
  patientId: string;
  patientName: string;
  phone: string;
  doctorId: string;
  doctorName: string;
  campTitle: string;
  scheduledDate: string;
  reason: string;
  status: 'Pending' | 'Reminded' | 'Completed';
  reminderEnabled: boolean;
}

export interface FeedbackItem {
  id: string;
  authorName: string;
  authorRole: 'Patient' | 'Volunteer' | 'Doctor';
  campTitle: string;
  rating: number;
  category: 'Clinical Care' | 'Queue & Registration' | 'Facilities' | 'Complaint';
  message: string;
  submittedAt: string;
  status: 'Open' | 'Resolved';
  adminResponse?: string;
}

export interface VolunteerTask {
  id: string;
  campId: string;
  title: string;
  station: string;
  dueTime: string;
  priority: 'Standard' | 'High';
  completed: boolean;
  notes?: string;
}

export interface HealthService {
  id: string;
  title: string;
  category: 'Primary Care' | 'Diagnostics' | 'Specialty' | 'Preventive';
  summary: string;
  procedures: string[];
  leadSpecialty: string;
  avgDurationMin: number;
  equipmentNote: string;
}

export interface PlatformSettings {
  organizationName: string;
  helplinePhone: string;
  supportEmail: string;
  defaultCampCapacity: number;
  enableQrAutoCheckIn: boolean;
  enableSmsFollowUpReminders: boolean;
  requireVitalsBeforeConsultation: boolean;
}
