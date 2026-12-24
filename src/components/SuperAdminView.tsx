import { useMemo, useState } from 'react';
import { MONTHLY_REVENUE_DATA, WEEKLY_BOOKINGS_DATA } from '../data/seed';
import type {
  AppView,
  Appointment,
  Category,
  City,
  CustomerRecord,
  Doctor,
  FeeSettings,
  PaymentRecord,
  SubAdmin,
} from '../types';
import { MaterialIcon } from './MaterialIcon';
import { SmartImage } from './SmartImage';

interface SuperAdminViewProps {
  doctors: Doctor[];
  categories: Category[];
  cities: City[];
  subAdmins: SubAdmin[];
  customers: CustomerRecord[];
  appointments: Appointment[];
  payments: PaymentRecord[];
  feeSettings: FeeSettings;
  onAddDoctor: (payload: { name: string; detail: string; fee?: number }) => void;
  onUpdateDoctor: (id: string, updates: Partial<Doctor>) => void;
  onDeleteDoctor: (id: string) => void;
  onAddCategory: (name: string) => void;
  onUpdateCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddCity: (name: string, detail?: string) => void;
  onUpdateCity: (id: string, name: string) => void;
  onDeleteCity: (id: string) => void;
  onToggleSubAdminPermission: (id: string, key: keyof SubAdmin['permissions']) => void;
  onSaveSubAdmin: (payload: { id?: string; name: string; detail: string }) => void;
  onDeleteSubAdmin: (id: string) => void;
  onSaveCustomer: (payload: { id?: string; name: string; detail: string }) => void;
  onDeleteCustomer: (id: string) => void;
  onUpdateAppointment: (id: string, updates: Partial<Appointment>) => void;
  onCancelAppointment: (id: string) => void;
  onGenerateSlots: (doctorId: string, dateRange: string, times: string[]) => void;
  onClearSlots: (doctorId: string) => void;
  onUpdateFeeSettings: (settings: FeeSettings) => void;
  onNavigate: (view: AppView) => void;
}

type SASection =
  | 'dashboard'
  | 'doctors'
  | 'subadmins'
  | 'categories'
  | 'cities'
  | 'slots'
  | 'customers'
  | 'appointments'
  | 'payments'
  | 'settings';

type ModalEntity = 'doctor' | 'subadmin' | 'category' | 'city' | 'customer' | 'appointment';

function generateQuarterHourSlots(startTime: string, endTime: string): string[] {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const startMin = (sh || 9) * 60 + (sm || 0);
  const endMin = (eh || 13) * 60 + (em || 0);
  const out: string[] = [];
  for (let m = startMin; m < endMin && out.length < 32; m += 15) {
    const h24 = Math.floor(m / 60);
    const mins = m % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    out.push(`${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`);
  }
  return out;
}

export function SuperAdminView(props: SuperAdminViewProps) {
  const {
    doctors,
    categories,
    cities,
    subAdmins,
    customers,
    appointments,
    payments,
    feeSettings,
    onNavigate,
  } = props;

  const [section, setSection] = useState<SASection>('dashboard');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Add/Edit Modal
  const [formModal, setFormModal] = useState<{
    open: boolean;
    entity: ModalEntity;
    mode: 'add' | 'edit';
    id?: string;
    name: string;
    detail: string;
  }>({ open: false, entity: 'doctor', mode: 'add', name: '', detail: '' });

  // Delete Modal
  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    entity: string;
    label: string;
    onConfirm: () => void;
  }>({ open: false, entity: '', label: '', onConfirm: () => {} });

  // 15-min Slots Bulk Generator
  const [slotDocId, setSlotDocId] = useState(doctors[0]?.id || 'DOC-1042');
  const [slotFrom, setSlotFrom] = useState('2026-12-25');
  const [slotTo, setSlotTo] = useState('2026-12-31');
  const [slotStart, setSlotStart] = useState('09:00');
  const [slotEnd, setSlotEnd] = useState('13:00');

  const selectedSlotDoctor = doctors.find((d) => d.id === slotDocId) || doctors[0];
  const previewSlots = useMemo(() => {
    if (selectedSlotDoctor?.generatedSlots?.times.length) {
      return selectedSlotDoctor.generatedSlots.times;
    }
    return generateQuarterHourSlots(slotStart, slotEnd);
  }, [selectedSlotDoctor, slotStart, slotEnd]);

  // Convenience Fee & GST Settings
  const [convFee, setConvFee] = useState(String(feeSettings.convenienceFee));
  const [gstRate, setGstRate] = useState(String(feeSettings.gstRate));
  const liveConv = parseFloat(convFee) || 0;
  const liveGstRate = parseFloat(gstRate) || 0;
  const liveGst = Number((liveConv * (liveGstRate / 100)).toFixed(2));
  const liveNow = Number((liveConv + liveGst).toFixed(2));
  const liveTotal = Number((500 + liveNow).toFixed(2));

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  const openAddEdit = (
    entity: ModalEntity,
    mode: 'add' | 'edit',
    existing?: { id: string; name: string; detail?: string }
  ) => {
    setFormModal({
      open: true,
      entity,
      mode,
      id: existing?.id,
      name: existing?.name || '',
      detail: existing?.detail || '',
    });
  };

  const submitFormModal = (e: React.FormEvent) => {
    e.preventDefault();
    const name = formModal.name.trim();
    const detail = formModal.detail.trim();
    if (!name) return;

    if (formModal.entity === 'doctor') {
      if (formModal.mode === 'edit' && formModal.id) {
        props.onUpdateDoctor(formModal.id, { name });
      } else {
        props.onAddDoctor({ name, detail });
      }
    } else if (formModal.entity === 'subadmin') {
      props.onSaveSubAdmin({ id: formModal.mode === 'edit' ? formModal.id : undefined, name, detail });
    } else if (formModal.entity === 'category') {
      if (formModal.mode === 'edit' && formModal.id) {
        props.onUpdateCategory(formModal.id, name);
      } else {
        props.onAddCategory(name);
      }
    } else if (formModal.entity === 'city') {
      if (formModal.mode === 'edit' && formModal.id) {
        props.onUpdateCity(formModal.id, name);
      } else {
        props.onAddCity(name, detail);
      }
    } else if (formModal.entity === 'customer') {
      props.onSaveCustomer({ id: formModal.mode === 'edit' ? formModal.id : undefined, name, detail });
    } else if (formModal.entity === 'appointment' && formModal.id) {
      props.onUpdateAppointment(formModal.id, { slot: detail || name });
    }

    setFormModal((m) => ({ ...m, open: false }));
    showToast(`Saved "${name}" successfully.`);
  };

  const openDelete = (entity: string, label: string, onConfirm: () => void) => {
    setDeleteModal({ open: true, entity, label, onConfirm });
  };

  const handleGenerateSlots = (e: React.FormEvent) => {
    e.preventDefault();
    const generated = generateQuarterHourSlots(slotStart, slotEnd);
    const range = `${slotFrom} – ${slotTo}`;
    props.onGenerateSlots(slotDocId, range, generated);
    showToast(
      `Generated ${generated.length} slots/day for ${selectedSlotDoctor?.name || slotDocId}.`
    );
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    props.onUpdateFeeSettings({
      convenienceFee: Math.max(0, liveConv),
      gstRate: Math.max(0, liveGstRate),
    });
    showToast('Convenience fee & GST settings updated live for checkout.');
  };

  const totalPendingDues = useMemo(
    () => payments.reduce((sum, p) => sum + (p.status === 'Refunded' ? 0 : p.dueAmount), 0),
    [payments]
  );

  const navItems: { id: SASection; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'doctors', label: 'Doctors', icon: 'stethoscope' },
    { id: 'subadmins', label: 'Sub Admins', icon: 'shield_person' },
    { id: 'categories', label: 'Categories', icon: 'category' },
    { id: 'cities', label: 'Cities', icon: 'location_city' },
    { id: 'slots', label: '15-Min Slots', icon: 'schedule' },
    { id: 'customers', label: 'Customers', icon: 'groups' },
    { id: 'appointments', label: 'Appointments', icon: 'event_note' },
    { id: 'payments', label: 'Payments', icon: 'payments' },
    { id: 'settings', label: 'Fee & GST Settings', icon: 'tune' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-sky-tint/40 text-on-surface">
      {/* Left Sidebar */}
      <aside className="w-full md:w-64 bg-surface border-b md:border-b-0 md:border-r border-sky-border md:min-h-screen flex flex-col justify-between shrink-0">
        <div className="p-4 md:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              <span className="w-10 h-10 rounded-md bg-sky-primary text-surface flex items-center justify-center shrink-0">
                <MaterialIcon name="admin_panel_settings" className="text-[24px]" />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-on-surface">BookADoctor</span>
                <span className="font-label text-label-sm text-sky-action">Super Admin</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="md:hidden min-h-[36px] px-3 rounded border border-sky-border font-label text-label-sm text-sky-action cursor-pointer"
            >
              Home
            </button>
          </div>

          <nav
            aria-label="Super Admin Navigation"
            className="flex flex-row md:flex-col gap-1 overflow-x-auto no-scrollbar"
          >
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`shrink-0 flex items-center gap-2 min-h-[44px] px-4 py-2 rounded font-label text-label-lg text-left transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-sky-action text-on-sky-action'
                      : 'bg-surface text-on-surface hover:bg-sky-tint'
                  }`}
                >
                  <MaterialIcon
                    name={item.icon}
                    className={`text-[20px] ${active ? '' : 'text-sky-primary'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hidden md:flex items-center gap-2 min-h-[44px] px-4 py-2 rounded bg-surface text-sky-action hover:bg-sky-tint font-label text-label-lg text-left mt-2 border-t border-sky-tint pt-3 cursor-pointer"
            >
              <MaterialIcon name="arrow_back" className="text-[20px]" />
              <span>Back to Website</span>
            </button>
          </nav>
        </div>

        {/* Super Admin Footer */}
        <div className="hidden md:flex items-center gap-2.5 p-6 border-t border-sky-border bg-sky-tint/40">
          <span className="w-10 h-10 rounded-full bg-sky-action text-on-sky-action flex items-center justify-center shrink-0 font-label text-label-lg">
            RK
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-on-surface truncate">
              Rajesh Kulkarni
            </span>
            <span className="font-label text-label-sm text-sky-action">Platform Owner</span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-4 md:p-8 flex flex-col gap-6 min-w-0">
        {toastMsg && (
          <div
            role="status"
            className="bg-sky-tint border border-sky-border rounded-md px-4 py-2.5 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2">
              <MaterialIcon name="check_circle" className="text-[20px] text-sky-action" />
              <span className="font-label text-label-lg text-on-surface">{toastMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="min-h-[36px] px-2 rounded text-sky-action font-label text-label-sm cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. DASHBOARD */}
        {section === 'dashboard' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Platform Overview
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  BookADoctor India · {cities.length} Cities · Thu, 24 Dec 2026
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSection('slots')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded border border-sky-border bg-surface text-sky-action font-label text-label-lg hover:bg-sky-tint cursor-pointer"
                >
                  <MaterialIcon name="schedule" className="text-[18px]" />
                  <span>Bulk Slot Generator</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAddEdit('doctor', 'add')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  <MaterialIcon name="add" className="text-[18px]" />
                  <span>Add Doctor</span>
                </button>
              </div>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">Total Bookings</span>
                  <span className="w-10 h-10 rounded-md bg-sky-tint text-sky-primary flex items-center justify-center">
                    <MaterialIcon name="event_available" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {(12473 + appointments.length).toLocaleString('en-IN')}
                </span>
                <span className="font-label text-label-sm text-sky-action">+14.2% vs last month</span>
              </article>

              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">Gross Revenue</span>
                  <span className="w-10 h-10 rounded-md bg-sky-tint text-sky-action flex items-center justify-center">
                    <MaterialIcon name="account_balance_wallet" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  ₹68,64,000
                </span>
                <span className="font-label text-label-sm text-sky-action">
                  ₹4,41,792 conv. fee + GST
                </span>
              </article>

              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">Active Doctors</span>
                  <span className="w-10 h-10 rounded-md bg-sky-tint text-sky-primary flex items-center justify-center">
                    <MaterialIcon name="stethoscope" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {277 + doctors.length}
                </span>
                <span className="font-label text-label-sm text-sky-action">
                  {categories.length} specialties · {cities.length} cities
                </span>
              </article>

              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">
                    Pending Clinic Dues
                  </span>
                  <span className="w-10 h-10 rounded-md bg-sky-tint text-sky-action flex items-center justify-center">
                    <MaterialIcon name="payments" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                  ₹{(140800 + totalPendingDues).toLocaleString('en-IN')}
                </span>
                <span className="font-label text-label-sm text-sky-action">
                  {payments.filter((p) => p.dueAmount > 0 && p.status !== 'Refunded').length} open clinic dues
                </span>
              </article>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly Bookings Chart */}
              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-title-md text-on-surface">Weekly Bookings</h2>
                    <span className="font-body text-body-md text-on-surface">
                      Dec 18 – Dec 24, 2026
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface">
                      <span className="w-3 h-3 rounded-sm bg-sky-action" />
                      <span>Completed</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface">
                      <span className="w-3 h-3 rounded-sm bg-sky-primary" />
                      <span>Scheduled</span>
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2 items-end h-52 pt-4 border-b border-sky-border pb-2">
                  {WEEKLY_BOOKINGS_DATA.map((d) => (
                    <div
                      key={d.day}
                      className="flex flex-col items-center gap-1 h-full justify-end"
                      title={`${d.day}: ${d.total} bookings`}
                    >
                      <div className="w-full flex items-end justify-center gap-1 h-40">
                        <div
                          className="w-3.5 sm:w-4 bg-sky-action rounded-t"
                          style={{ height: `${d.completed}%` }}
                        />
                        <div
                          className="w-3.5 sm:w-4 bg-sky-primary rounded-t"
                          style={{ height: `${d.scheduled}%` }}
                        />
                      </div>
                      <span className="font-label text-label-sm text-on-surface">{d.day}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-on-surface">
                    Peak Day: Thursday (412 bookings)
                  </span>
                  <span className="font-label text-label-sm text-sky-action tabular-nums">
                    2,418 total this week
                  </span>
                </div>
              </article>

              {/* Revenue Chart */}
              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-title-md text-on-surface">
                      Revenue by Month (₹ Lakhs)
                    </h2>
                    <span className="font-body text-body-md text-on-surface">
                      Consultation Fees + Platform Convenience Fee
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-sky-tint text-sky-action font-label text-label-sm shrink-0">
                    H2 2026
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2 items-end h-52 pt-4 border-b border-sky-border pb-2">
                  {MONTHLY_REVENUE_DATA.map((m, idx) => (
                    <div
                      key={m.month}
                      className="flex flex-col items-center gap-1 h-full justify-end"
                    >
                      <span
                        className={`font-label text-label-sm tabular-nums ${
                          idx === MONTHLY_REVENUE_DATA.length - 1
                            ? 'text-sky-action'
                            : 'text-on-surface'
                        }`}
                      >
                        {m.label}
                      </span>
                      <div
                        className={`w-8 sm:w-10 rounded-t ${m.barClass}`}
                        style={{ height: `${m.height}%` }}
                      />
                      <span className="font-label text-label-sm text-on-surface">{m.month}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-on-surface">
                    Top City: Bengaluru (34% share)
                  </span>
                  <span className="font-label text-label-sm text-sky-action tabular-nums">
                    +16.7% MoM growth
                  </span>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* 2. DOCTORS */}
        {section === 'doctors' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Manage Doctors
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  Add, edit, or verify doctor profiles, fees, and clinic assignments.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddEdit('doctor', 'add')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
              >
                <MaterialIcon name="person_add" className="text-[18px]" />
                <span>Add Doctor</span>
              </button>
            </header>

            <div className="bg-surface border border-sky-border rounded-md overflow-x-auto shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)]">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead className="bg-sky-tint/60 border-b border-sky-border">
                  <tr>
                    <th className="p-4 font-label text-label-sm text-on-surface">Doctor</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Doctor ID</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Specialty</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">City</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Fee</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Status</th>
                    <th className="p-4 font-label text-label-sm text-on-surface text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-border">
                  {doctors.map((doc) => (
                    <tr key={doc.id}>
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <SmartImage
                            src={doc.photos[0]?.url || ''}
                            alt={doc.name}
                            className="w-10 h-10 rounded-full object-cover object-top border border-sky-border shrink-0"
                            fallbackIcon="person"
                          />
                          <span className="font-label text-label-lg text-on-surface">
                            {doc.name}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 font-body text-body-md text-sky-action tabular-nums">
                        {doc.id}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface">
                        {doc.specialty}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface">{doc.city}</td>
                      <td className="p-4 font-label text-label-lg text-on-surface tabular-nums">
                        ₹{doc.fee.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                            doc.verifiedStatus === 'Verified'
                              ? 'bg-status-available-bg text-status-available-fg'
                              : 'bg-status-pending-bg text-status-pending-fg'
                          }`}
                        >
                          {doc.verifiedStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              openAddEdit('doctor', 'edit', {
                                id: doc.id,
                                name: doc.name,
                                detail: `${doc.specialty} · ${doc.city}`,
                              })
                            }
                            className="min-h-[36px] px-2.5 rounded border border-sky-border text-sky-action font-label text-label-sm hover:bg-sky-tint cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openDelete('Doctor', `${doc.name} (${doc.id})`, () => {
                                props.onDeleteDoctor(doc.id);
                                showToast(`Deleted doctor ${doc.name}.`);
                              })
                            }
                            className="min-h-[36px] px-2.5 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 3. SUB ADMINS */}
        {section === 'subadmins' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Sub Admins & Permissions
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  Assign regional operations staff and toggle granular module access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddEdit('subadmin', 'add')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
              >
                <MaterialIcon name="add" className="text-[18px]" />
                <span>Add Sub Admin</span>
              </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subAdmins.map((sa) => (
                <article
                  key={sa.id}
                  className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-headline text-title-md text-on-surface truncate">
                        {sa.name}
                      </span>
                      <span className="font-body text-body-md text-on-surface truncate">
                        {sa.email} · {sa.zone}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-status-available-bg text-status-available-fg font-label text-label-sm shrink-0">
                      {sa.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-sky-border">
                    {(
                      [
                        ['manageDoctors', 'Manage Doctors'],
                        ['bulkSlots', 'Bulk Slots'],
                        ['viewPayments', 'View Payments'],
                        ['feeGstSettings', 'Fee & GST Settings'],
                      ] as const
                    ).map(([permKey, label]) => (
                      <label
                        key={permKey}
                        className="flex items-center gap-2 font-body text-body-md text-on-surface cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={sa.permissions[permKey]}
                          onChange={() => props.onToggleSubAdminPermission(sa.id, permKey)}
                          className="rounded border-sky-border text-sky-action focus:ring-sky-primary"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        openAddEdit('subadmin', 'edit', {
                          id: sa.id,
                          name: sa.name,
                          detail: sa.zone,
                        })
                      }
                      className="min-h-[36px] px-4 rounded border border-sky-border text-sky-action font-label text-label-sm hover:bg-sky-tint cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDelete('Sub Admin', sa.name, () => {
                          props.onDeleteSubAdmin(sa.id);
                          showToast(`Removed Sub Admin ${sa.name}.`);
                        })
                      }
                      className="min-h-[36px] px-4 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 4. CATEGORIES */}
        {section === 'categories' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Manage Categories
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  Medical specialties displayed on the home page and doctor filters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddEdit('category', 'add')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
              >
                <MaterialIcon name="add" className="text-[18px]" />
                <span>Add Category</span>
              </button>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <article
                  key={cat.id}
                  className="bg-surface border border-sky-border rounded-md p-4 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-md bg-sky-tint text-sky-action flex items-center justify-center shrink-0">
                      <MaterialIcon name={cat.icon} className="text-[20px]" />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-lg text-on-surface truncate">
                        {cat.name}
                      </span>
                      <span className="font-label text-label-sm text-sky-action tabular-nums">
                        {cat.doctorCount} doctors
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        openAddEdit('category', 'edit', { id: cat.id, name: cat.name })
                      }
                      className="min-h-[36px] px-2.5 rounded border border-sky-border text-sky-action font-label text-label-sm cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDelete('Category', cat.name, () => {
                          props.onDeleteCategory(cat.id);
                          showToast(`Deleted category ${cat.name}.`);
                        })
                      }
                      className="min-h-[36px] px-2.5 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 5. CITIES */}
        {section === 'cities' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Manage Cities
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  Active cities and clinic hubs shown in the location selector.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddEdit('city', 'add')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
              >
                <MaterialIcon name="add_location_alt" className="text-[18px]" />
                <span>Add City</span>
              </button>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cities.slice(0, 9).map((city) => (
                <article
                  key={city.id}
                  className="bg-surface border border-sky-border rounded-md p-4 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-headline text-title-md text-on-surface truncate">
                      {city.name}
                    </span>
                    <span className="font-body text-body-md text-sky-action tabular-nums">
                      {city.clinicsCount} clinics · {city.popular ? 'Popular' : 'Regional'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        openAddEdit('city', 'edit', { id: city.id, name: city.name })
                      }
                      className="min-h-[36px] px-2.5 rounded border border-sky-border text-sky-action font-label text-label-sm cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDelete('City', city.name, () => {
                          props.onDeleteCity(city.id);
                          showToast(`Deleted city ${city.name}.`);
                        })
                      }
                      className="min-h-[36px] px-2.5 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 6. 15-MINUTE SLOTS BULK GENERATOR */}
        {section === 'slots' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                15-Minute Slots Bulk Generator
              </h1>
              <p className="font-body text-body-md text-on-surface">
                Generate 15-minute appointment slots across date ranges for any doctor. Generated slots immediately appear in the Booking Flow.
              </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleGenerateSlots}
                className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4"
              >
                <h2 className="font-headline text-title-md text-on-surface">Slot Parameters</h2>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-lg text-on-surface">Doctor</label>
                  <select
                    value={slotDocId}
                    onChange={(e) => setSlotDocId(e.target.value)}
                    className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-3"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-sm text-on-surface">From Date</label>
                    <input
                      type="date"
                      value={slotFrom}
                      onChange={(e) => setSlotFrom(e.target.value)}
                      className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-2"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-sm text-on-surface">To Date</label>
                    <input
                      type="date"
                      value={slotTo}
                      onChange={(e) => setSlotTo(e.target.value)}
                      className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-2"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-sm text-on-surface">Start Time</label>
                    <input
                      type="time"
                      value={slotStart}
                      onChange={(e) => setSlotStart(e.target.value)}
                      className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-2"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-label text-label-sm text-on-surface">End Time</label>
                    <input
                      type="time"
                      value={slotEnd}
                      onChange={(e) => setSlotEnd(e.target.value)}
                      className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-2"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-sm text-on-surface">Interval</label>
                  <input
                    type="text"
                    value="15 Minutes (Fixed)"
                    readOnly
                    className="min-h-[44px] rounded border border-sky-border bg-sky-tint/40 text-on-surface font-body text-body-md px-3"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  Generate 15-Min Slots
                </button>
              </form>

              <div className="lg:col-span-2 bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-title-md text-on-surface">
                      Generated Schedule Preview
                    </h2>
                    <span className="font-body text-body-md text-sky-action tabular-nums">
                      {previewSlots.length} slots per day · {selectedSlotDoctor?.name} (
                      {selectedSlotDoctor?.id})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openDelete(
                        'Slot Batch',
                        `${slotFrom} – ${slotTo} slots for ${selectedSlotDoctor?.name}`,
                        () => {
                          props.onClearSlots(slotDocId);
                          showToast(`Cleared custom slot batch for ${selectedSlotDoctor?.name}.`);
                        }
                      )
                    }
                    className="min-h-[36px] px-4 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
                  >
                    Clear Batch
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {previewSlots.map((slot) => (
                    <span
                      key={slot}
                      className="min-h-[44px] rounded border border-sky-border bg-sky-tint/40 flex items-center justify-center font-label text-label-sm text-on-surface tabular-nums"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 7. CUSTOMERS */}
        {section === 'customers' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Manage Customers
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  Registered patient accounts, family profiles, and booking history.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddEdit('customer', 'add')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
              >
                <MaterialIcon name="person_add" className="text-[18px]" />
                <span>Add Customer</span>
              </button>
            </header>

            <div className="bg-surface border border-sky-border rounded-md overflow-x-auto shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="bg-sky-tint/60 border-b border-sky-border">
                  <tr>
                    <th className="p-4 font-label text-label-sm text-on-surface">Customer Name</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Mobile</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">City</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Bookings</th>
                    <th className="p-4 font-label text-label-sm text-on-surface text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-border">
                  {customers.map((cust) => (
                    <tr key={cust.id}>
                      <td className="p-4 font-label text-label-lg text-on-surface">{cust.name}</td>
                      <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                        {cust.mobile}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface">{cust.city}</td>
                      <td className="p-4 font-body text-body-md text-sky-action tabular-nums">
                        {cust.bookingsCount} bookings
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              openAddEdit('customer', 'edit', {
                                id: cust.id,
                                name: cust.name,
                                detail: cust.city,
                              })
                            }
                            className="min-h-[36px] px-2.5 rounded border border-sky-border text-sky-action font-label text-label-sm cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openDelete('Customer', cust.name, () => {
                                props.onDeleteCustomer(cust.id);
                                showToast(`Deleted customer ${cust.name}.`);
                              })
                            }
                            className="min-h-[36px] px-2.5 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 8. APPOINTMENTS */}
        {section === 'appointments' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                All Appointments
              </h1>
              <p className="font-body text-body-md text-on-surface">
                Track, reschedule, or cancel bookings across all doctors and cities.
              </p>
            </header>

            <div className="bg-surface border border-sky-border rounded-md overflow-x-auto shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)]">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead className="bg-sky-tint/60 border-b border-sky-border">
                  <tr>
                    <th className="p-4 font-label text-label-sm text-on-surface">Booking ID</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Patient</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Doctor</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Date & Slot</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Status</th>
                    <th className="p-4 font-label text-label-sm text-on-surface text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-border">
                  {appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td className="p-4 font-label text-label-lg text-sky-action tabular-nums">
                        {appt.id}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface">
                        {appt.patientName}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface">
                        {appt.doctorName}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                        {appt.dateLabel} · {appt.slot}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                            appt.appointmentStatus === 'Confirmed' ||
                            appt.appointmentStatus === 'Completed'
                              ? 'bg-status-available-bg text-status-available-fg'
                              : appt.appointmentStatus === 'Pay at Clinic'
                                ? 'bg-status-pending-bg text-status-pending-fg'
                                : 'bg-status-cancelled-bg text-status-cancelled-fg'
                          }`}
                        >
                          {appt.appointmentStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              openAddEdit('appointment', 'edit', {
                                id: appt.id,
                                name: appt.id,
                                detail: appt.slot,
                              })
                            }
                            className="min-h-[36px] px-2.5 rounded border border-sky-border text-sky-action font-label text-label-sm cursor-pointer"
                          >
                            Edit
                          </button>
                          {appt.appointmentStatus !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() =>
                                openDelete('Appointment', appt.id, () => {
                                  props.onCancelAppointment(appt.id);
                                  showToast(`Cancelled appointment ${appt.id}.`);
                                })
                              }
                              className="min-h-[36px] px-2.5 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm cursor-pointer"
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
          </section>
        )}

        {/* 9. PAYMENTS LEDGER */}
        {section === 'payments' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Payments Ledger
              </h1>
              <p className="font-body text-body-md text-on-surface">
                Online consultation collections, convenience fees, GST, and clinic-due balances.
              </p>
            </header>

            <div className="bg-surface border border-sky-border rounded-md overflow-x-auto shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)]">
              <table className="w-full text-left border-collapse min-w-[660px]">
                <thead className="bg-sky-tint/60 border-b border-sky-border">
                  <tr>
                    <th className="p-4 font-label text-label-sm text-on-surface">Txn ID</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Booking</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Fee</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Conv. + GST</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Total Paid</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-border">
                  {payments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="p-4 font-label text-label-lg text-sky-action tabular-nums">
                        {pay.id}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                        {pay.bookingId}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                        ₹{pay.consultationFee.toFixed(2)}
                        {pay.dueAmount > 0 ? ' due' : ''}
                      </td>
                      <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                        ₹{pay.convPlusGst.toFixed(2)}
                      </td>
                      <td className="p-4 font-label text-label-lg text-on-surface tabular-nums">
                        ₹{pay.totalPaid.toFixed(2)}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                            pay.status === 'Paid Full'
                              ? 'bg-status-available-bg text-status-available-fg'
                              : pay.status === 'Partial (Clinic Due)'
                                ? 'bg-status-pending-bg text-status-pending-fg'
                                : 'bg-status-cancelled-bg text-status-cancelled-fg'
                          }`}
                        >
                          {pay.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 10. CONVENIENCE FEE & GST SETTINGS */}
        {section === 'settings' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Convenience Fee & GST Settings
              </h1>
              <p className="font-body text-body-md text-on-surface">
                Configure platform booking fee and GST applied to every patient checkout.
              </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveSettings}
                className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-lg text-on-surface">
                    Convenience Fee (₹)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={convFee}
                    onChange={(e) => setConvFee(e.target.value)}
                    className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md tabular-nums px-3"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label-lg text-on-surface">
                    GST on Convenience Fee (%)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={gstRate}
                    onChange={(e) => setGstRate(e.target.value)}
                    className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md tabular-nums px-3"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg self-start hover:opacity-90 cursor-pointer"
                >
                  Save Fee Settings
                </button>
              </form>

              <article className="bg-sky-tint/50 border border-sky-border rounded-md p-6 flex flex-col gap-2.5">
                <h2 className="font-headline text-title-md text-on-surface">
                  Live ₹500 Consultation Breakdown
                </h2>
                <div className="flex justify-between font-body text-body-md text-on-surface">
                  <span>Doctor Consultation Fee</span>
                  <span className="tabular-nums">₹500.00</span>
                </div>
                <div className="flex justify-between font-body text-body-md text-on-surface">
                  <span>Platform Convenience Fee</span>
                  <span className="tabular-nums">₹{liveConv.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-body text-body-md text-on-surface">
                  <span>GST on Convenience Fee ({liveGstRate}%)</span>
                  <span className="tabular-nums">₹{liveGst.toFixed(2)}</span>
                </div>
                <div className="border-t border-sky-border pt-2 flex justify-between font-headline text-title-md text-sky-action">
                  <span>Pay Full Online</span>
                  <span className="tabular-nums">₹{liveTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-label text-label-sm text-on-surface">
                  <span>Pay Now (Clinic Due Option)</span>
                  <span className="tabular-nums">₹{liveNow.toFixed(2)} now + ₹500 at clinic</span>
                </div>
              </article>
            </div>
          </section>
        )}
      </main>

      {/* Add / Edit Modal */}
      {formModal.open && (
        <div
          className="fixed inset-0 bg-on-surface/50 flex items-center justify-center p-4 z-50"
          onClick={() => setFormModal((m) => ({ ...m, open: false }))}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-sky-border rounded-md p-6 w-full max-w-md shadow-[0_8px_24px_rgba(15,23,42,0.16)] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-md text-on-surface capitalize">
                {formModal.mode} {formModal.entity}
              </h3>
              <button
                type="button"
                onClick={() => setFormModal((m) => ({ ...m, open: false }))}
                className="min-h-[36px] min-w-[36px] rounded text-on-surface flex items-center justify-center hover:bg-sky-tint cursor-pointer"
                aria-label="Close modal"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <form onSubmit={submitFormModal} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">Name / Title</label>
                <input
                  type="text"
                  required
                  value={formModal.name}
                  onChange={(e) => setFormModal((m) => ({ ...m, name: e.target.value }))}
                  className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-3"
                  placeholder="Enter name"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">
                  Secondary Detail (Specialty / City / Slot)
                </label>
                <input
                  type="text"
                  value={formModal.detail}
                  onChange={(e) => setFormModal((m) => ({ ...m, detail: e.target.value }))}
                  className="min-h-[44px] rounded border border-sky-border bg-surface text-on-surface font-body text-body-md px-3"
                  placeholder="Enter detail"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormModal((m) => ({ ...m, open: false }))}
                  className="min-h-[44px] px-4 rounded border border-sky-border text-on-surface font-label text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.open && (
        <div
          className="fixed inset-0 bg-on-surface/50 flex items-center justify-center p-4 z-50"
          onClick={() => setDeleteModal((m) => ({ ...m, open: false }))}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-sky-border rounded-md p-6 w-full max-w-sm shadow-[0_8px_24px_rgba(15,23,42,0.16)] flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-full bg-status-cancelled-bg text-status-cancelled-fg flex items-center justify-center shrink-0">
                <MaterialIcon name="delete_forever" className="text-[20px]" />
              </span>
              <h3 className="font-headline text-title-md text-on-surface">
                Delete {deleteModal.entity}?
              </h3>
            </div>
            <p className="font-body text-body-md text-on-surface">
              Are you sure you want to delete {deleteModal.label}? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteModal((m) => ({ ...m, open: false }))}
                className="min-h-[44px] px-4 rounded border border-sky-border text-on-surface font-label text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteModal.onConfirm();
                  setDeleteModal((m) => ({ ...m, open: false }));
                }}
                className="min-h-[44px] px-6 rounded bg-status-cancelled-fg text-surface font-label text-label-lg cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
