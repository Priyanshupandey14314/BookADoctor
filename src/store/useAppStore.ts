import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CATEGORIES,
  INITIAL_CITIES,
  INITIAL_CUSTOMERS,
  INITIAL_DOCTORS,
  INITIAL_FEE_SETTINGS,
  INITIAL_PAYMENTS,
  INITIAL_SAVED_PATIENTS,
  INITIAL_SUBADMINS,
  INITIAL_USER,
} from '../data/seed';
import type {
  Appointment,
  Category,
  City,
  CustomerRecord,
  Doctor,
  FeeSettings,
  PaymentRecord,
  SavedPatient,
  SubAdmin,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'bookadoctor_state_v1';

interface PersistedState {
  selectedCity: string;
  user: UserProfile | null;
  doctors: Doctor[];
  categories: Category[];
  cities: City[];
  savedPatients: SavedPatient[];
  appointments: Appointment[];
  payments: PaymentRecord[];
  subAdmins: SubAdmin[];
  customers: CustomerRecord[];
  feeSettings: FeeSettings;
}

function getDefaultState(): PersistedState {
  return {
    selectedCity: 'Bengaluru',
    user: INITIAL_USER,
    doctors: INITIAL_DOCTORS,
    categories: INITIAL_CATEGORIES,
    cities: INITIAL_CITIES,
    savedPatients: INITIAL_SAVED_PATIENTS,
    appointments: INITIAL_APPOINTMENTS,
    payments: INITIAL_PAYMENTS,
    subAdmins: INITIAL_SUBADMINS,
    customers: INITIAL_CUSTOMERS,
    feeSettings: INITIAL_FEE_SETTINGS,
  };
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultState();
    return {
      selectedCity: parsed.selectedCity || defaults.selectedCity,
      user: parsed.user !== undefined ? parsed.user : defaults.user,
      doctors: Array.isArray(parsed.doctors) && parsed.doctors.length ? parsed.doctors : defaults.doctors,
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : defaults.categories,
      cities: Array.isArray(parsed.cities) && parsed.cities.length ? parsed.cities : defaults.cities,
      savedPatients: Array.isArray(parsed.savedPatients) ? parsed.savedPatients : defaults.savedPatients,
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : defaults.appointments,
      payments: Array.isArray(parsed.payments) ? parsed.payments : defaults.payments,
      subAdmins: Array.isArray(parsed.subAdmins) ? parsed.subAdmins : defaults.subAdmins,
      customers: Array.isArray(parsed.customers) ? parsed.customers : defaults.customers,
      feeSettings: parsed.feeSettings ?? defaults.feeSettings,
    };
  } catch {
    return getDefaultState();
  }
}

export function generateReceiptDownload(appt: Appointment) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>BookADoctor Receipt — ${appt.id}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; color: #0f172a; margin: 40px auto; max-width: 640px; padding: 24px; border: 1px solid #bae6fd; border-radius: 12px; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e0f2fe; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 20px; font-weight: 700; color: #0369a1; }
    .badge { background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 999px; font-weight: 600; font-size: 13px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .lbl { font-size: 12px; font-weight: 600; color: #0369a1; margin-bottom: 4px; }
    .val { font-size: 14px; }
    .totals { border-top: 1px solid #bae6fd; padding-top: 16px; }
    .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
    .row.bold { font-weight: 700; font-size: 16px; margin-top: 12px; }
    .paid { color: #15803d; }
    .foot { margin-top: 24px; font-size: 12px; color: #475569; text-align: center; }
  </style>
</head>
<body>
  <div class="hdr">
    <div class="brand">BookADoctor India</div>
    <div class="badge">${appt.id}</div>
  </div>
  <div class="grid">
    <div><div class="lbl">Doctor</div><div class="val">${appt.doctorName} (${appt.doctorId})</div></div>
    <div><div class="lbl">Specialty</div><div class="val">${appt.doctorSpecialty}</div></div>
    <div><div class="lbl">Patient</div><div class="val">${appt.patientName} (${appt.patientAge} yrs)</div></div>
    <div><div class="lbl">Mobile</div><div class="val">${appt.patientMobile}</div></div>
    <div><div class="lbl">Date & Slot</div><div class="val">${appt.dateLabel} · ${appt.slot}</div></div>
    <div><div class="lbl">Status</div><div class="val">${appt.paymentStatus}</div></div>
    <div style="grid-column: span 2"><div class="lbl">Clinic</div><div class="val">${appt.clinicName} — ${appt.clinicAddress}</div></div>
  </div>
  <div class="totals">
    <div class="row"><span>Consultation Fee</span><span>₹${appt.consultationFee.toFixed(2)}</span></div>
    <div class="row"><span>Convenience Fee</span><span>₹${appt.convenienceFee.toFixed(2)}</span></div>
    <div class="row"><span>GST</span><span>₹${appt.gstAmount.toFixed(2)}</span></div>
    <div class="row bold"><span>Amount Paid Online</span><span class="paid">₹${appt.paidOnline.toFixed(2)}</span></div>
    <div class="row bold"><span>Amount Due at Clinic</span><span>₹${appt.dueAtClinic.toFixed(2)}</span></div>
  </div>
  <div class="foot">24/7 Patient Helpline: 1800-102-8800 · Thank you for booking with BookADoctor.</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `BookADoctor-Receipt-${appt.id}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function useAppStore() {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setSelectedCity = useCallback((city: string) => {
    setState((prev) => ({ ...prev, selectedCity: city }));
  }, []);

  const signInUser = useCallback((profile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      user: profile,
      selectedCity: profile.city.includes('Mumbai')
        ? 'Mumbai'
        : profile.city.includes('Delhi')
          ? 'Delhi NCR'
          : prev.selectedCity,
    }));
  }, []);

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const nextName = updates.name ?? prev.user.name;
      const initials = nextName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('');
      return {
        ...prev,
        user: { ...prev.user, ...updates, initials: initials || prev.user.initials },
      };
    });
  }, []);

  const savePatient = useCallback((patient: Omit<SavedPatient, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (patient.id) {
        return {
          ...prev,
          savedPatients: prev.savedPatients.map((p) =>
            p.id === patient.id ? { ...p, ...patient, id: p.id } : p
          ),
        };
      }
      const next: SavedPatient = {
        id: `pat-${Date.now()}`,
        name: patient.name,
        relation: patient.relation || 'Family',
        age: patient.age || 30,
        mobile: patient.mobile,
        address: patient.address || prev.selectedCity,
      };
      return { ...prev, savedPatients: [...prev.savedPatients, next] };
    });
  }, []);

  const deletePatient = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      savedPatients: prev.savedPatients.filter((p) => p.id !== id),
    }));
  }, []);

  const createAppointment = useCallback(
    (payload: {
      doctor: Doctor;
      patientName: string;
      patientRelation?: string;
      patientAge: number;
      patientMobile: string;
      patientAddress: string;
      dateLabel: string;
      fullDate: string;
      slot: string;
      payMode: 'full' | 'partial';
      saveToProfile?: boolean;
    }): Appointment => {
      const conv = state.feeSettings.convenienceFee;
      const gst = Number((conv * (state.feeSettings.gstRate / 100)).toFixed(2));
      const nowOnly = Number((conv + gst).toFixed(2));
      const total = Number((payload.doctor.fee + nowOnly).toFixed(2));
      const bookingId = `BAD-${Math.floor(89500 + Math.random() * 9000)}`;

      const appt: Appointment = {
        id: bookingId,
        doctorId: payload.doctor.id,
        doctorName: payload.doctor.name,
        doctorSpecialty: payload.doctor.specialty,
        clinicName: payload.doctor.clinicName,
        clinicAddress: payload.doctor.clinicAddress,
        patientName: payload.patientName,
        patientRelation: payload.patientRelation || 'Family',
        patientAge: payload.patientAge,
        patientMobile: payload.patientMobile,
        patientAddress: payload.patientAddress,
        dateLabel: payload.dateLabel,
        fullDate: payload.fullDate,
        slot: payload.slot,
        consultationFee: payload.doctor.fee,
        convenienceFee: conv,
        gstAmount: gst,
        paidOnline: payload.payMode === 'full' ? total : nowOnly,
        dueAtClinic: payload.payMode === 'full' ? 0 : payload.doctor.fee,
        paymentStatus: payload.payMode === 'full' ? 'Paid' : 'Due at Clinic',
        appointmentStatus: payload.payMode === 'full' ? 'Confirmed' : 'Pay at Clinic',
        bucket: 'upcoming',
        payMode: payload.payMode,
      };

      const payment: PaymentRecord = {
        id: `TXN-${Math.floor(99300 + Math.random() * 600)}`,
        bookingId,
        doctorName: payload.doctor.name,
        consultationFee: payload.doctor.fee,
        convPlusGst: nowOnly,
        totalPaid: appt.paidOnline,
        dueAmount: appt.dueAtClinic,
        status: payload.payMode === 'full' ? 'Paid Full' : 'Partial (Clinic Due)',
        date: payload.fullDate,
      };

      setState((prev) => {
        const nextPatients =
          payload.saveToProfile &&
          !prev.savedPatients.some(
            (p) => p.name.toLowerCase() === payload.patientName.toLowerCase()
          )
            ? [
                ...prev.savedPatients,
                {
                  id: `pat-${Date.now()}`,
                  name: payload.patientName,
                  relation: payload.patientRelation || 'Family',
                  age: payload.patientAge,
                  mobile: payload.patientMobile,
                  address: payload.patientAddress,
                },
              ]
            : prev.savedPatients;

        return {
          ...prev,
          savedPatients: nextPatients,
          appointments: [appt, ...prev.appointments],
          payments: [payment, ...prev.payments],
        };
      });

      return appt;
    },
    [state.feeSettings]
  );

  const markAppointmentPaid = useCallback((appointmentId: string) => {
    setState((prev) => {
      const target = prev.appointments.find((a) => a.id === appointmentId);
      if (!target) return prev;
      const fullTotal = Number(
        (target.consultationFee + target.convenienceFee + target.gstAmount).toFixed(2)
      );
      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId
            ? {
                ...a,
                paymentStatus: 'Paid',
                appointmentStatus: 'Confirmed',
                paidOnline: fullTotal,
                dueAtClinic: 0,
                payMode: 'full',
              }
            : a
        ),
        payments: prev.payments.map((p) =>
          p.bookingId === appointmentId
            ? {
                ...p,
                totalPaid: fullTotal,
                dueAmount: 0,
                status: 'Paid Full',
              }
            : p
        ),
      };
    });
  }, []);

  const updateDoctor = useCallback((doctorId: string, updates: Partial<Doctor>) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === doctorId ? { ...d, ...updates } : d)),
    }));
  }, []);

  const addDoctor = useCallback((payload: { name: string; detail: string; fee?: number; specialty?: string; city?: string }) => {
    setState((prev) => {
      const nextNum = 8000 + prev.doctors.length * 37;
      const parts = payload.detail.split('·').map((s) => s.trim());
      const specialty = payload.specialty || parts[0] || 'General Physician';
      const city = payload.city || parts[1] || prev.selectedCity || 'Bengaluru';
      const newDoc: Doctor = {
        id: `DOC-${nextNum}`,
        name: payload.name.startsWith('Dr.') ? payload.name : `Dr. ${payload.name}`,
        specialty,
        qualifications: 'MBBS, MD',
        experienceYears: 8,
        area: 'Central',
        city,
        clinicName: `${payload.name.replace(/^Dr\.\s*/i, '')} Clinic`,
        clinicAddress: `Main Road, ${city}`,
        timings: 'Mon – Sat: 9:30 AM – 1:30 PM | Evening: 4:30 PM – 8:00 PM',
        nextSlot: 'Tomorrow, 10:00 AM',
        fee: payload.fee ?? 600,
        status: 'Available',
        verifiedStatus: 'Verified',
        about: `${payload.name} is a specialist in ${specialty} practicing in ${city}.`,
        services: ['General Consultation', 'Follow-up Checkups', 'Preventive Screening'],
        photos: [
          { url: INITIAL_DOCTORS[0].photos[1].url, alt: 'Clinic reception' },
          { url: INITIAL_DOCTORS[0].photos[2].url, alt: 'Consultation room' },
          { url: INITIAL_DOCTORS[0].photos[3].url, alt: 'Diagnostics suite' },
          { url: INITIAL_DOCTORS[0].photos[0].url, alt: payload.name },
        ],
        quickSlots: ['Tomorrow, 10:00 AM', 'Tomorrow, 11:00 AM', 'Tomorrow, 4:30 PM', 'Fri, 10:15 AM'],
      };
      return { ...prev, doctors: [newDoc, ...prev.doctors] };
    });
  }, []);

  const deleteDoctor = useCallback((doctorId: string) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((d) => d.id !== doctorId),
    }));
  }, []);

  const addCategory = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        { id: `cat-${Date.now()}`, name, icon: 'medical_services', doctorCount: 1 },
      ],
    }));
  }, []);

  const updateCategory = useCallback((id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, name } : c)),
    }));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
  }, []);

  const addCity = useCallback((name: string, detail?: string) => {
    setState((prev) => ({
      ...prev,
      cities: [
        ...prev.cities,
        {
          id: `city-${Date.now()}`,
          name,
          icon: 'location_city',
          clinicsCount: parseInt(detail || '', 10) || 12,
          popular: true,
        },
      ],
    }));
  }, []);

  const updateCity = useCallback((id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      cities: prev.cities.map((c) => (c.id === id ? { ...c, name } : c)),
    }));
  }, []);

  const deleteCity = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      cities: prev.cities.filter((c) => c.id !== id),
    }));
  }, []);

  const toggleSubAdminPermission = useCallback(
    (id: string, key: keyof SubAdmin['permissions']) => {
      setState((prev) => ({
        ...prev,
        subAdmins: prev.subAdmins.map((sa) =>
          sa.id === id
            ? {
                ...sa,
                permissions: { ...sa.permissions, [key]: !sa.permissions[key] },
              }
            : sa
        ),
      }));
    },
    []
  );

  const saveSubAdmin = useCallback((payload: { id?: string; name: string; detail: string }) => {
    setState((prev) => {
      if (payload.id) {
        return {
          ...prev,
          subAdmins: prev.subAdmins.map((s) =>
            s.id === payload.id
              ? { ...s, name: payload.name, zone: payload.detail || s.zone }
              : s
          ),
        };
      }
      return {
        ...prev,
        subAdmins: [
          ...prev.subAdmins,
          {
            id: `sa-${Date.now()}`,
            name: payload.name,
            email: `${payload.name.toLowerCase().replace(/\s+/g, '.')}@bookadoctor.in`,
            zone: payload.detail || 'Regional Ops',
            status: 'Active',
            permissions: {
              manageDoctors: true,
              bulkSlots: true,
              viewPayments: false,
              feeGstSettings: false,
            },
          },
        ],
      };
    });
  }, []);

  const deleteSubAdmin = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      subAdmins: prev.subAdmins.filter((s) => s.id !== id),
    }));
  }, []);

  const saveCustomer = useCallback((payload: { id?: string; name: string; detail: string }) => {
    setState((prev) => {
      if (payload.id) {
        return {
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === payload.id
              ? { ...c, name: payload.name, city: payload.detail || c.city }
              : c
          ),
        };
      }
      return {
        ...prev,
        customers: [
          {
            id: `cust-${Date.now()}`,
            name: payload.name,
            mobile: '+91 98450 00000',
            city: payload.detail || prev.selectedCity,
            bookingsCount: 0,
          },
          ...prev.customers,
        ],
      };
    });
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
    }));
  }, []);

  const updateAppointment = useCallback((id: string, updates: Partial<Appointment>) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    }));
  }, []);

  const cancelAppointment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id
          ? {
              ...a,
              appointmentStatus: 'Cancelled',
              paymentStatus: 'Cancelled · Refunded',
              bucket: 'past',
            }
          : a
      ),
      payments: prev.payments.map((p) =>
        p.bookingId === id ? { ...p, status: 'Refunded' } : p
      ),
    }));
  }, []);

  const generateSlotsForDoctor = useCallback(
    (doctorId: string, dateRange: string, times: string[]) => {
      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.id === doctorId ? { ...d, generatedSlots: { dateRange, times } } : d
        ),
      }));
    },
    []
  );

  const clearSlotsForDoctor = useCallback((doctorId: string) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) =>
        d.id === doctorId ? { ...d, generatedSlots: undefined } : d
      ),
    }));
  }, []);

  const updateFeeSettings = useCallback((feeSettings: FeeSettings) => {
    setState((prev) => ({ ...prev, feeSettings }));
  }, []);

  return {
    ...state,
    setSelectedCity,
    signInUser,
    updateUser,
    savePatient,
    deletePatient,
    createAppointment,
    markAppointmentPaid,
    updateDoctor,
    addDoctor,
    deleteDoctor,
    addCategory,
    updateCategory,
    deleteCategory,
    addCity,
    updateCity,
    deleteCity,
    toggleSubAdminPermission,
    saveSubAdmin,
    deleteSubAdmin,
    saveCustomer,
    deleteCustomer,
    updateAppointment,
    cancelAppointment,
    generateSlotsForDoctor,
    clearSlotsForDoctor,
    updateFeeSettings,
  };
}
