import { useMemo, useState } from 'react';
import { generateReceiptDownload } from '../store/useAppStore';
import type { AppView, Appointment, SavedPatient, UserProfile } from '../types';
import { MaterialIcon } from './MaterialIcon';

interface CustomerAccountViewProps {
  user: UserProfile;
  savedPatients: SavedPatient[];
  appointments: Appointment[];
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onSavePatient: (patient: Omit<SavedPatient, 'id'> & { id?: string }) => void;
  onDeletePatient: (id: string) => void;
  onNavigate: (view: AppView) => void;
}

export function CustomerAccountView({
  user,
  savedPatients,
  appointments,
  onUpdateUser,
  onSavePatient,
  onDeletePatient,
  onNavigate,
}: CustomerAccountViewProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [profName, setProfName] = useState(user.name);
  const [profMobile, setProfMobile] = useState(`+91 ${user.mobile}`);
  const [profCity, setProfCity] = useState(user.city);

  // Patient CRUD inline form
  const [patientFormOpen, setPatientFormOpen] = useState(false);
  const [editingPatientId, setEditingPatientId] = useState<string | undefined>(undefined);
  const [pfName, setPfName] = useState('');
  const [pfRelation, setPfRelation] = useState('');
  const [pfAge, setPfAge] = useState('');
  const [pfMobile, setPfMobile] = useState('');

  // Appointments tabs & receipt toast
  const [apptTab, setApptTab] = useState<'upcoming' | 'past'>('upcoming');
  const [receiptMsg, setReceiptMsg] = useState<string | null>(null);

  const upcomingAppts = useMemo(
    () => appointments.filter((a) => a.bucket === 'upcoming'),
    [appointments]
  );
  const pastAppts = useMemo(
    () => appointments.filter((a) => a.bucket === 'past'),
    [appointments]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name: profName.trim() || user.name,
      mobile: profMobile.replace(/^\+91\s*/, '').replace(/\D/g, '').slice(0, 10) || user.mobile,
      city: profCity.trim() || user.city,
    });
    setEditingProfile(false);
  };

  const openAddPatient = () => {
    setEditingPatientId(undefined);
    setPfName('');
    setPfRelation('');
    setPfAge('');
    setPfMobile('');
    setPatientFormOpen(true);
  };

  const openEditPatient = (pat: SavedPatient) => {
    setEditingPatientId(pat.id);
    setPfName(pat.name);
    setPfRelation(pat.relation);
    setPfAge(String(pat.age));
    setPfMobile(pat.mobile);
    setPatientFormOpen(true);
  };

  const handleSavePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pfName.trim()) return;
    onSavePatient({
      id: editingPatientId,
      name: pfName.trim(),
      relation: pfRelation.trim() || 'Family',
      age: parseInt(pfAge, 10) || 30,
      mobile: pfMobile.trim() || `+91 ${user.mobile}`,
      address: user.city,
    });
    setPatientFormOpen(false);
  };

  const handleDownloadReceipt = (appt: Appointment) => {
    generateReceiptDownload(appt);
    setReceiptMsg(`Receipt ${appt.id} downloaded`);
  };

  const statusBadgeClass = (status: Appointment['paymentStatus']) => {
    if (status === 'Paid') return 'bg-status-available-bg text-status-available-fg';
    if (status === 'Due at Clinic') return 'bg-status-pending-bg text-status-pending-fg';
    return 'bg-status-cancelled-bg text-status-cancelled-fg';
  };

  const shownAppts = apptTab === 'upcoming' ? upcomingAppts : pastAppts;

  return (
    <div className="min-h-screen flex flex-col bg-sky-tint/40 text-on-surface">
      {/* Header (Shell Parity) */}
      <header className="sticky top-0 z-30 bg-surface border-b border-sky-border">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-primary cursor-pointer"
          >
            <span className="w-10 h-10 rounded-md bg-sky-primary text-surface flex items-center justify-center">
              <MaterialIcon name="medical_services" className="text-[24px]" />
            </span>
            <span className="font-headline text-headline-md text-on-surface tracking-tight">
              BookADoctor
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1 min-h-[44px] px-3 sm:px-4 rounded font-label text-label-lg text-sky-action hover:bg-sky-tint cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="search" className="text-[18px]" />
              <span>Find Doctors</span>
            </button>
            <div className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-sky-tint border border-sky-border font-label text-label-lg text-on-surface whitespace-nowrap">
              <MaterialIcon name="account_circle" className="text-[18px] text-sky-primary" />
              <span>{user.name}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile Details (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-4 min-w-0">
                <span className="w-14 h-14 rounded-full bg-sky-tint border border-sky-border text-sky-action flex items-center justify-center font-headline text-headline-md shrink-0">
                  {user.initials}
                </span>
                <div className="flex flex-col min-w-0">
                  <h1 className="font-headline text-headline-md text-on-surface truncate">
                    {user.name}
                  </h1>
                  <span className="font-label text-label-sm bg-status-available-bg text-status-available-fg px-2.5 py-0.5 rounded-full self-start mt-1">
                    Verified Account
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfName(user.name);
                  setProfMobile(`+91 ${user.mobile}`);
                  setProfCity(user.city);
                  setEditingProfile((v) => !v);
                }}
                className="min-h-[40px] px-2 font-label text-label-sm text-sky-action hover:underline cursor-pointer shrink-0"
              >
                {editingProfile ? 'Close' : 'Edit'}
              </button>
            </div>

            {!editingProfile ? (
              <div className="flex flex-col gap-2 pt-3 border-t border-sky-tint">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="call" className="text-[18px] text-sky-primary shrink-0" />
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    +91 {user.mobile}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MaterialIcon name="mail" className="text-[18px] text-sky-primary shrink-0" />
                  <span className="font-body text-body-md text-on-surface truncate">
                    {user.email}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MaterialIcon
                    name="location_on"
                    className="text-[18px] text-sky-primary shrink-0"
                  />
                  <span className="font-body text-body-md text-on-surface">{user.city}</span>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSaveProfile}
                className="flex flex-col gap-2.5 pt-3 border-t border-sky-tint"
              >
                <input
                  type="text"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md"
                />
                <input
                  type="tel"
                  value={profMobile}
                  onChange={(e) => setProfMobile(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md tabular-nums"
                />
                <input
                  type="text"
                  value={profCity}
                  onChange={(e) => setProfCity(e.target.value)}
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] rounded bg-sky-action text-on-sky-action font-label text-label-sm cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="flex-1 min-h-[44px] rounded border border-sky-border font-label text-label-sm text-on-surface cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="bg-surface border border-sky-border rounded-md p-6 flex flex-col gap-2">
            <span className="font-label text-label-sm text-sky-action">Admin Portals</span>
            <button
              type="button"
              onClick={() => onNavigate('doctor-admin')}
              className="flex items-center justify-between px-3 py-2.5 rounded hover:bg-sky-tint font-label text-label-sm text-on-surface cursor-pointer"
            >
              <span>Open Doctor Admin Panel</span>
              <MaterialIcon name="chevron_right" className="text-[18px] text-sky-primary" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('super-admin')}
              className="flex items-center justify-between px-3 py-2.5 rounded hover:bg-sky-tint font-label text-label-sm text-on-surface cursor-pointer"
            >
              <span>Open Super Admin Panel</span>
              <MaterialIcon name="chevron_right" className="text-[18px] text-sky-primary" />
            </button>
          </section>
        </aside>

        {/* Right Column: Saved Patients + Appointments (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Saved Patients */}
          <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-headline text-headline-md text-on-surface">Saved Patients</h2>
                <p className="font-body text-body-md text-on-surface">
                  Manage self and family profiles for faster booking.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddPatient}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded bg-sky-action text-on-sky-action font-label text-label-sm shrink-0 hover:opacity-90 cursor-pointer"
              >
                <MaterialIcon name="person_add" className="text-[18px]" />
                <span>Add Patient</span>
              </button>
            </header>

            {patientFormOpen && (
              <form
                onSubmit={handleSavePatient}
                className="bg-sky-tint border border-sky-border rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={pfName}
                  onChange={(e) => setPfName(e.target.value)}
                  placeholder="Full Name"
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md"
                />
                <input
                  type="text"
                  required
                  value={pfRelation}
                  onChange={(e) => setPfRelation(e.target.value)}
                  placeholder="Relation (e.g. Father)"
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md"
                />
                <input
                  type="number"
                  value={pfAge}
                  onChange={(e) => setPfAge(e.target.value)}
                  placeholder="Age"
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md tabular-nums"
                />
                <input
                  type="tel"
                  required
                  value={pfMobile}
                  onChange={(e) => setPfMobile(e.target.value)}
                  placeholder="+91 Mobile"
                  className="min-h-[44px] bg-surface border border-sky-border rounded px-3 font-body text-body-md tabular-nums"
                />
                <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPatientFormOpen(false)}
                    className="min-h-[40px] px-4 rounded border border-sky-border bg-surface font-label text-label-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 rounded bg-sky-action text-on-sky-action font-label text-label-sm cursor-pointer"
                  >
                    Save Patient
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedPatients.map((pat) => (
                <article
                  key={pat.id}
                  className="p-4 rounded-md border border-sky-border bg-sky-tint/40 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-headline text-title-md text-on-surface truncate">
                        {pat.name}
                      </span>
                      <span className="font-label text-label-sm bg-sky-tint text-sky-action px-2 py-0.5 rounded-full shrink-0">
                        {pat.relation}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditPatient(pat)}
                        className="min-h-[36px] px-2 font-label text-label-sm text-sky-action hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePatient(pat.id)}
                        className="min-h-[36px] px-2 font-label text-label-sm text-status-cancelled-fg hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    {pat.age} yrs · {pat.mobile}
                  </span>
                </article>
              ))}
            </div>
          </section>

          {/* My Appointments */}
          <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">My Appointments</h2>
              <div
                className="inline-flex bg-sky-tint p-1 rounded border border-sky-border gap-1"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={apptTab === 'upcoming'}
                  onClick={() => setApptTab('upcoming')}
                  className={`min-h-[40px] px-4 rounded font-label text-label-sm cursor-pointer ${
                    apptTab === 'upcoming'
                      ? 'bg-sky-action text-on-sky-action'
                      : 'bg-surface text-on-surface'
                  }`}
                >
                  Upcoming ({upcomingAppts.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={apptTab === 'past'}
                  onClick={() => setApptTab('past')}
                  className={`min-h-[40px] px-4 rounded font-label text-label-sm cursor-pointer ${
                    apptTab === 'past'
                      ? 'bg-sky-action text-on-sky-action'
                      : 'bg-surface text-on-surface'
                  }`}
                >
                  Past ({pastAppts.length})
                </button>
              </div>
            </header>

            <div className="flex flex-col gap-4">
              {shownAppts.map((appt) => (
                <article
                  key={appt.id}
                  className="p-4 rounded-md border border-sky-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-label text-label-sm bg-sky-tint text-sky-action px-2.5 py-0.5 rounded-full tabular-nums">
                        {appt.id}
                      </span>
                      <span
                        className={`font-label text-label-sm px-2.5 py-0.5 rounded-full tabular-nums ${statusBadgeClass(
                          appt.paymentStatus
                        )}`}
                      >
                        {appt.paymentStatus === 'Paid'
                          ? `Paid · ₹${appt.paidOnline.toFixed(2)}`
                          : appt.paymentStatus === 'Due at Clinic' || appt.paymentStatus === 'Unpaid'
                            ? `Due at Clinic · ₹${appt.dueAtClinic.toLocaleString('en-IN')}`
                            : appt.paymentStatus}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-md text-on-surface">
                      {appt.doctorName} · {appt.doctorSpecialty}
                    </h3>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      {appt.dateLabel} · {appt.slot} · Patient: {appt.patientName}
                    </span>
                    <span className="font-label text-label-sm text-on-surface/80">
                      {appt.clinicName}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(appt)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded border border-sky-action text-sky-action font-label text-label-sm hover:bg-sky-tint shrink-0 cursor-pointer"
                  >
                    <MaterialIcon name="download" className="text-[18px]" />
                    <span>Receipt</span>
                  </button>
                </article>
              ))}
            </div>

            {receiptMsg && (
              <div
                role="status"
                className="bg-sky-tint border border-sky-primary rounded px-4 py-2.5 flex items-center justify-between"
              >
                <span className="font-label text-label-sm text-sky-action">{receiptMsg}</span>
                <button
                  type="button"
                  onClick={() => setReceiptMsg(null)}
                  className="text-sky-action font-label text-label-sm cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
