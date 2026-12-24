import { useMemo, useState } from 'react';
import type { AppView, Appointment, Doctor } from '../types';
import { MaterialIcon } from './MaterialIcon';
import { SmartImage } from './SmartImage';

interface DoctorAdminViewProps {
  doctor: Doctor;
  appointments: Appointment[];
  onMarkPaid: (appointmentId: string) => void;
  onUpdateDoctor: (doctorId: string, updates: Partial<Doctor>) => void;
  onNavigate: (view: AppView) => void;
}

type AdminSection = 'dashboard' | 'patients' | 'patient-detail' | 'profile' | 'login';

export function DoctorAdminView({
  doctor,
  appointments,
  onMarkPaid,
  onUpdateDoctor,
  onNavigate,
}: DoctorAdminViewProps) {
  const [view, setView] = useState<AdminSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Paid' | 'Unpaid'>('all');
  const [selectedApptId, setSelectedApptId] = useState<string | null>(null);

  // Edit profile form
  const [profName, setProfName] = useState(doctor.name);
  const [profQuals, setProfQuals] = useState(doctor.qualifications);
  const [profFee, setProfFee] = useState(String(doctor.fee));
  const [profTimings, setProfTimings] = useState(doctor.timings);
  const [profAddress, setProfAddress] = useState(doctor.clinicAddress);
  const [profSaved, setProfSaved] = useState(false);

  const doctorAppointments = useMemo(
    () => appointments.filter((a) => a.doctorId === doctor.id && a.appointmentStatus !== 'Cancelled'),
    [appointments, doctor.id]
  );

  const isApptPaid = (a: Appointment) => a.paymentStatus === 'Paid';

  const kpis = useMemo(() => {
    const totalCount = doctorAppointments.length;
    const paidSum = doctorAppointments
      .filter((a) => isApptPaid(a))
      .reduce((sum, a) => sum + a.consultationFee, 0);
    const unpaidItems = doctorAppointments.filter((a) => !isApptPaid(a));
    const unpaidSum = unpaidItems.reduce((sum, a) => sum + a.consultationFee, 0);
    return {
      totalCount,
      paidCount: totalCount - unpaidItems.length,
      paidSum,
      unpaidSum,
      unpaidCount: unpaidItems.length,
    };
  }, [doctorAppointments]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctorAppointments.filter((a) => {
      const paidLabel = isApptPaid(a) ? 'Paid' : 'Unpaid';
      const matchesFilter = statusFilter === 'all' || paidLabel === statusFilter;
      const matchesSearch =
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.patientMobile.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''));
      return matchesFilter && matchesSearch;
    });
  }, [doctorAppointments, searchQuery, statusFilter]);

  const selectedAppt = useMemo(
    () => doctorAppointments.find((a) => a.id === selectedApptId) || doctorAppointments[0] || null,
    [doctorAppointments, selectedApptId]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDoctor(doctor.id, {
      name: profName.trim() || doctor.name,
      qualifications: profQuals.trim() || doctor.qualifications,
      fee: Number(profFee) || doctor.fee,
      timings: profTimings.trim() || doctor.timings,
      clinicAddress: profAddress.trim() || doctor.clinicAddress,
    });
    setProfSaved(true);
    setTimeout(() => setProfSaved(false), 3000);
  };

  const navItems: { id: AdminSection; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'patients', label: 'Patients', icon: 'groups' },
    { id: 'profile', label: 'Edit Profile', icon: 'edit_note' },
    { id: 'login', label: 'Doctor Login', icon: 'login' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-sky-tint/40 text-on-surface">
      {/* Left Sidebar */}
      <aside className="w-full md:w-64 bg-surface border-b md:border-b-0 md:border-r border-sky-border md:min-h-screen flex flex-col justify-between shrink-0">
        <div className="p-4 md:p-6 flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              <span className="w-10 h-10 rounded-md bg-sky-primary text-surface flex items-center justify-center shrink-0">
                <MaterialIcon name="medical_services" className="text-[24px]" />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-on-surface">BookADoctor</span>
                <span className="font-label text-label-sm text-sky-action">Doctor Admin</span>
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

          <nav aria-label="Doctor Admin Navigation" className="flex flex-row md:flex-col gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const active = view === item.id || (item.id === 'patients' && view === 'patient-detail');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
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

        {/* Doctor Badge Footer */}
        <div className="hidden md:flex items-center gap-2.5 p-6 border-t border-sky-border bg-sky-tint/40">
          <SmartImage
            src={doctor.photos[0]?.url || ''}
            alt={doctor.name}
            className="w-10 h-10 rounded-full object-cover object-top border border-sky-border shrink-0"
            fallbackIcon="person"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-on-surface truncate">{doctor.name}</span>
            <span className="font-label text-label-sm text-sky-action tabular-nums">
              {doctor.id}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-4 md:p-8 flex flex-col gap-6 min-w-0">
        {/* VIEW 1: DASHBOARD */}
        {view === 'dashboard' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Clinic Dashboard
                </h1>
                <p className="font-body text-body-md text-on-surface">
                  {doctor.name} · {doctor.clinicName}, {doctor.area} · Thu, 24 Dec 2026
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView('patients')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                <MaterialIcon name="groups" className="text-[18px]" />
                <span>View All Patients</span>
              </button>
            </header>

            {/* 3 KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">
                    Today's Appointments
                  </span>
                  <span className="w-10 h-10 rounded-md bg-sky-tint text-sky-primary flex items-center justify-center">
                    <MaterialIcon name="calendar_today" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-display-lg text-on-surface tabular-nums">
                  {kpis.totalCount}
                </span>
                <span className="font-label text-label-sm text-sky-action tabular-nums">
                  {kpis.paidCount} paid · {kpis.unpaidCount} awaiting clinic payment
                </span>
              </article>

              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">
                    Today's Collections
                  </span>
                  <span className="w-10 h-10 rounded-md bg-status-available-bg text-status-available-fg flex items-center justify-center">
                    <MaterialIcon name="payments" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-display-lg text-on-surface tabular-nums">
                  ₹{kpis.paidSum.toLocaleString('en-IN')}
                </span>
                <span className="font-label text-label-sm text-status-available-fg">
                  Paid online & at clinic
                </span>
              </article>

              <article className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">Unpaid Amount</span>
                  <span className="w-10 h-10 rounded-md bg-status-cancelled-bg text-status-cancelled-fg flex items-center justify-center">
                    <MaterialIcon name="pending_actions" className="text-[22px]" />
                  </span>
                </div>
                <span className="font-headline text-display-lg text-on-surface tabular-nums">
                  ₹{kpis.unpaidSum.toLocaleString('en-IN')}
                </span>
                <span className="font-label text-label-sm text-status-cancelled-fg tabular-nums">
                  {kpis.unpaidCount} patient{kpis.unpaidCount === 1 ? '' : 's'} due at clinic
                </span>
              </article>
            </div>

            {/* Today's Patient Queue */}
            <section className="bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Today's Patient Queue
                </h2>
                <button
                  type="button"
                  onClick={() => setView('patients')}
                  className="font-label text-label-lg text-sky-action hover:underline cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {doctorAppointments.slice(0, 4).map((appt) => {
                  const paid = isApptPaid(appt);
                  return (
                    <button
                      key={appt.id}
                      type="button"
                      onClick={() => {
                        setSelectedApptId(appt.id);
                        setView('patient-detail');
                      }}
                      className="text-left p-4 rounded border border-sky-border bg-sky-tint/40 hover:bg-sky-tint flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <div>
                        <span className="font-headline text-title-md text-on-surface block">
                          {appt.patientName}
                        </span>
                        <span className="font-body text-body-md text-on-surface tabular-nums">
                          {appt.slot} · ₹{appt.consultationFee}
                        </span>
                      </div>
                      <span
                        className={`font-label text-label-sm px-2.5 py-1 rounded-full ${
                          paid
                            ? 'bg-status-available-bg text-status-available-fg'
                            : 'bg-status-cancelled-bg text-status-cancelled-fg'
                        }`}
                      >
                        {paid ? 'Paid' : 'Unpaid'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </section>
        )}

        {/* VIEW 2: PATIENTS TABLE */}
        {view === 'patients' && (
          <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Patients & Appointments
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center min-h-[44px] bg-surface border border-sky-border rounded px-3 gap-1.5">
                  <MaterialIcon name="search" className="text-[18px] text-sky-primary" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name or mobile"
                    className="bg-transparent border-0 p-0 font-body text-body-md text-on-surface focus:outline-none focus:ring-0"
                  />
                </div>
                <div className="inline-flex bg-sky-tint p-1 rounded border border-sky-border gap-1">
                  {(['all', 'Paid', 'Unpaid'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`min-h-[36px] px-3 rounded font-label text-label-sm cursor-pointer ${
                        statusFilter === status
                          ? 'bg-sky-action text-on-sky-action'
                          : 'bg-surface text-on-surface'
                      }`}
                    >
                      {status === 'all' ? 'All' : status}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            <div className="bg-surface border border-sky-border rounded-md shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-sky-tint border-b border-sky-border">
                    <th className="p-4 font-label text-label-sm text-on-surface">Name</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Mobile</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Age</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Address</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Date</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Slot</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Status</th>
                    <th className="p-4 font-label text-label-sm text-on-surface">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-tint">
                  {filteredRows.map((appt) => {
                    const paid = isApptPaid(appt);
                    return (
                      <tr key={appt.id} className="hover:bg-sky-tint/30">
                        <td className="p-4 font-label text-label-lg text-on-surface">
                          {appt.patientName}
                        </td>
                        <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                          {appt.patientMobile}
                        </td>
                        <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                          {appt.patientAge}
                        </td>
                        <td className="p-4 font-body text-body-md text-on-surface">
                          {appt.patientAddress}
                        </td>
                        <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                          {appt.fullDate}
                        </td>
                        <td className="p-4 font-body text-body-md text-on-surface tabular-nums">
                          {appt.slot}
                        </td>
                        <td className="p-4">
                          <span
                            className={`font-label text-label-sm px-2.5 py-1 rounded-full ${
                              paid
                                ? 'bg-status-available-bg text-status-available-fg'
                                : 'bg-status-cancelled-bg text-status-cancelled-fg'
                            }`}
                          >
                            {paid ? 'Paid' : 'Unpaid'}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedApptId(appt.id);
                              setView('patient-detail');
                            }}
                            className="min-h-[36px] px-3 rounded border border-sky-action text-sky-action font-label text-label-sm hover:bg-sky-tint cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="p-8 text-center font-body text-body-md text-on-surface/70"
                      >
                        No matching patient appointments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW 3: PATIENT DETAIL */}
        {view === 'patient-detail' && selectedAppt && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setView('patients')}
                className="inline-flex items-center gap-1 min-h-[44px] px-2 font-label text-label-lg text-sky-action hover:underline cursor-pointer"
              >
                <MaterialIcon name="arrow_back" className="text-[18px]" />
                <span>Back to Patients</span>
              </button>
              {!isApptPaid(selectedAppt) && (
                <button
                  type="button"
                  onClick={() => onMarkPaid(selectedAppt.id)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  <MaterialIcon name="check_circle" className="text-[18px]" />
                  <span>Mark as Paid</span>
                </button>
              )}
            </div>

            <article className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  {selectedAppt.patientName}
                </h1>
                <span
                  className={`font-label text-label-sm px-4 py-1 rounded-full ${
                    isApptPaid(selectedAppt)
                      ? 'bg-status-available-bg text-status-available-fg'
                      : 'bg-status-cancelled-bg text-status-cancelled-fg'
                  }`}
                >
                  {isApptPaid(selectedAppt) ? 'Paid' : 'Unpaid'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-sky-tint">
                <div>
                  <span className="font-label text-label-sm text-sky-action block">
                    Mobile & Age
                  </span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    {selectedAppt.patientMobile} · {selectedAppt.patientAge} yrs
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-sky-action block">Address</span>
                  <span className="font-body text-body-md text-on-surface">
                    {selectedAppt.patientAddress}
                  </span>
                </div>
              </div>
            </article>

            <article className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">Payment History</h2>
              <div className="flex flex-col gap-2.5">
                <div className="p-4 rounded border border-sky-border flex items-center justify-between gap-2">
                  <div>
                    <span className="font-label text-label-lg text-on-surface block tabular-nums">
                      {selectedAppt.fullDate} · {selectedAppt.slot}
                    </span>
                    <span className="font-body text-body-md text-on-surface">
                      Clinic Consultation Fee ({selectedAppt.id})
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-headline text-title-md text-on-surface tabular-nums">
                      ₹{selectedAppt.consultationFee}
                    </span>
                    <span
                      className={`font-label text-label-sm px-2.5 py-1 rounded-full ${
                        isApptPaid(selectedAppt)
                          ? 'bg-status-available-bg text-status-available-fg'
                          : 'bg-status-cancelled-bg text-status-cancelled-fg'
                      }`}
                    >
                      {isApptPaid(selectedAppt) ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>
                </div>
                <div className="p-4 rounded border border-sky-border flex items-center justify-between gap-2">
                  <div>
                    <span className="font-label text-label-lg text-on-surface block tabular-nums">
                      14 Sep 2026 · 11:00 AM
                    </span>
                    <span className="font-body text-body-md text-on-surface">
                      Follow-up Consultation
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-headline text-title-md text-on-surface tabular-nums">
                      ₹{selectedAppt.consultationFee}
                    </span>
                    <span className="font-label text-label-sm bg-status-available-bg text-status-available-fg px-2.5 py-1 rounded-full">
                      Paid
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </section>
        )}

        {/* VIEW 4: EDIT PROFILE */}
        {view === 'profile' && (
          <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6 max-w-3xl">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Edit Doctor Profile
            </h1>
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">Doctor Name</label>
                <input
                  type="text"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">Qualifications</label>
                <input
                  type="text"
                  value={profQuals}
                  onChange={(e) => setProfQuals(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">
                  Consultation Fee (₹)
                </label>
                <input
                  type="number"
                  value={profFee}
                  onChange={(e) => setProfFee(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">Timings</label>
                <input
                  type="text"
                  value={profTimings}
                  onChange={(e) => setProfTimings(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md tabular-nums"
                />
              </div>
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">Clinic Address</label>
                <input
                  type="text"
                  value={profAddress}
                  onChange={(e) => setProfAddress(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md"
                />
              </div>
              <div className="md:col-span-2 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="min-h-[44px] px-8 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  Save Profile
                </button>
                {profSaved && (
                  <span className="font-label text-label-sm bg-status-available-bg text-status-available-fg px-4 py-1.5 rounded-full">
                    Profile Updated — live across listings
                  </span>
                )}
              </div>
            </form>
          </section>
        )}

        {/* VIEW 5: DOCTOR LOGIN */}
        {view === 'login' && (
          <section className="max-w-md mx-auto w-full bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4 mt-4">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Doctor Portal Login
            </h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setView('dashboard');
              }}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">
                  Doctor ID or Email
                </label>
                <input
                  type="text"
                  defaultValue={doctor.id}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-lg text-on-surface">Password</label>
                <input
                  type="password"
                  defaultValue="••••••••"
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-4 font-body text-body-md"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                Sign In to Portal
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
