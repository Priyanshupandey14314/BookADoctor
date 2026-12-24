export type AppView =
  | 'home'
  | 'doctor-profile'
  | 'booking'
  | 'login'
  | 'account'
  | 'doctor-admin'
  | 'super-admin';

export type AvailabilityStatus = 'Available' | 'Few Slots' | 'Slot Full';
export type VerificationStatus = 'Verified' | 'Pending KYC';

export interface Doctor {
  id: string; // e.g., DOC-1042
  name: string;
  specialty: string;
  qualifications: string;
  experienceYears: number;
  area: string;
  city: string;
  clinicName: string;
  clinicAddress: string;
  timings: string;
  nextSlot: string;
  fee: number;
  status: AvailabilityStatus;
  verifiedStatus: VerificationStatus;
  about: string;
  services: string[];
  photos: { url: string; alt: string }[];
  quickSlots: string[];
  /** Custom slots generated via Super Admin Bulk Slot Generator */
  generatedSlots?: {
    dateRange: string;
    times: string[];
  };
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  doctorCount: number;
}

export interface City {
  id: string;
  name: string;
  icon: string;
  clinicsCount: number;
  popular: boolean;
}

export interface SavedPatient {
  id: string;
  name: string;
  relation: string;
  age: number;
  mobile: string;
  address: string;
}

export interface UserProfile {
  name: string;
  email: string;
  mobile: string;
  city: string;
  googleLinked: boolean;
  initials: string;
}

export type AppointmentPaymentStatus =
  | 'Paid'
  | 'Due at Clinic'
  | 'Unpaid'
  | 'Cancelled · Refunded';

export type AppointmentStatus = 'Confirmed' | 'Pay at Clinic' | 'Completed' | 'Cancelled';

export interface Appointment {
  id: string; // e.g. BAD-89421
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  clinicName: string;
  clinicAddress: string;
  patientName: string;
  patientRelation?: string;
  patientAge: number;
  patientMobile: string;
  patientAddress: string;
  dateLabel: string; // e.g. Thu, 24 Dec
  fullDate: string; // e.g. 24 Dec 2026
  slot: string; // e.g. 10:00 AM
  consultationFee: number;
  convenienceFee: number;
  gstAmount: number;
  paidOnline: number;
  dueAtClinic: number;
  paymentStatus: AppointmentPaymentStatus;
  appointmentStatus: AppointmentStatus;
  bucket: 'upcoming' | 'past';
  payMode: 'full' | 'partial';
}

export interface PaymentRecord {
  id: string; // TXN-99210
  bookingId: string;
  doctorName: string;
  consultationFee: number;
  convPlusGst: number;
  totalPaid: number;
  dueAmount: number;
  status: 'Paid Full' | 'Partial (Clinic Due)' | 'Refunded';
  date: string;
}

export interface SubAdminPermissions {
  manageDoctors: boolean;
  bulkSlots: boolean;
  viewPayments: boolean;
  feeGstSettings: boolean;
}

export interface SubAdmin {
  id: string;
  name: string;
  email: string;
  zone: string;
  status: 'Active' | 'Inactive';
  permissions: SubAdminPermissions;
}

export interface CustomerRecord {
  id: string;
  name: string;
  mobile: string;
  city: string;
  bookingsCount: number;
}

export interface FeeSettings {
  convenienceFee: number;
  gstRate: number; // percent
}
