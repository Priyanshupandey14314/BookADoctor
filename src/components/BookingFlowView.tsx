import { useMemo, useState } from 'react';
import { BOOKING_DATES, DEFAULT_BOOKED_SLOTS, SLOT_GROUPS } from '../data/seed';
import { generateReceiptDownload } from '../store/useAppStore';
import type { AppView, Appointment, Doctor, FeeSettings, SavedPatient } from '../types';
import { MaterialIcon } from './MaterialIcon';
import { SmartImage } from './SmartImage';

interface BookingFlowViewProps {
  doctor: Doctor;
  savedPatients: SavedPatient[];
  appointments: Appointment[];
  feeSettings: FeeSettings;
  preferredSlot?: string;
  onBack: () => void;
  onNavigate: (view: AppView) => void;
  onCreateAppointment: (payload: {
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
  }) => Appointment;
}

const STEP_LABELS = [
  { step: 1, label: '1. Patient' },
  { step: 2, label: '2. Slot' },
  { step: 3, label: '3. Preview' },
  { step: 4, label: '4. Payment' },
  { step: 5, label: '5. Receipt' },
];

export function BookingFlowView({
  doctor,
  savedPatients,
  appointments,
  feeSettings,
  preferredSlot,
  onBack,
  onNavigate,
  onCreateAppointment,
}: BookingFlowViewProps) {
  const [step, setStep] = useState<number>(1);
  const [patientMode, setPatientMode] = useState<'existing' | 'new'>('existing');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(savedPatients[0]?.id || '');

  // New patient form
  const [newName, setNewName] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [patientError, setPatientError] = useState<string | null>(null);

  // Date & Slot
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const initialTime = useMemo(() => {
    if (!preferredSlot) return '10:00 AM';
    const match = preferredSlot.match(/\d{1,2}:\d{2}\s?(?:AM|PM)/i);
    if (match) {
      const normalized = match[0].toUpperCase();
      return normalized.length === 7 ? `0${normalized}` : normalized;
    }
    return '10:00 AM';
  }, [preferredSlot]);
  const [selectedSlot, setSelectedSlot] = useState<string>(initialTime);
  const [simulatedBooked, setSimulatedBooked] = useState<string[]>([]);
  const [slotAlertVisible, setSlotAlertVisible] = useState(false);

  // Payment & Receipt
  const [payMode, setPayMode] = useState<'full' | 'partial'>('full');
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);
  const [receiptDownloaded, setReceiptDownloaded] = useState(false);

  const selectedDate = BOOKING_DATES[selectedDateIdx];

  const convFee = feeSettings.convenienceFee;
  const gstAmount = Number((convFee * (feeSettings.gstRate / 100)).toFixed(2));
  const nowOnlyAmount = Number((convFee + gstAmount).toFixed(2));
  const totalPayable = Number((doctor.fee + nowOnlyAmount).toFixed(2));

  const bookedSlotsForDate = useMemo(() => {
    const booked = new Set<string>([...DEFAULT_BOOKED_SLOTS, ...simulatedBooked]);
    appointments.forEach((a) => {
      if (
        a.doctorId === doctor.id &&
        a.fullDate === selectedDate.fullDate &&
        a.appointmentStatus !== 'Cancelled'
      ) {
        booked.add(a.slot);
      }
    });
    return booked;
  }, [appointments, doctor.id, selectedDate.fullDate, simulatedBooked]);

  const effectivePatient = useMemo(() => {
    if (patientMode === 'new') {
      return {
        name: newName.trim() || 'New Patient',
        relation: 'Family',
        age: parseInt(newAge, 10) || 28,
        mobile: newMobile.trim() || '+91 98450 00000',
        address: newAddress.trim() || `${doctor.area}, ${doctor.city}`,
      };
    }
    const found = savedPatients.find((p) => p.id === selectedPatientId) || savedPatients[0];
    if (found) {
      return found;
    }
    return {
      name: 'Aarav Mehta',
      relation: 'Self',
      age: 32,
      mobile: '+91 98450 11223',
      address: 'Indiranagar, Bengaluru',
    };
  }, [patientMode, newName, newAge, newMobile, newAddress, savedPatients, selectedPatientId, doctor.area, doctor.city]);

  const patientDisplayLabel = `${effectivePatient.name} (${effectivePatient.relation}, ${effectivePatient.age} yrs)`;

  const handleContinueFromPatient = () => {
    if (patientMode === 'new') {
      if (!newName.trim() || !newMobile.trim()) {
        setPatientError('Please enter both full name and mobile number to continue.');
        return;
      }
    }
    setPatientError(null);
    setStep(2);
  };

  const handleSimulateSlotJustBooked = () => {
    if (selectedSlot) {
      setSimulatedBooked((prev) => (prev.includes(selectedSlot) ? prev : [...prev, selectedSlot]));
      setSlotAlertVisible(true);
    }
  };

  const handleContinueFromSlot = () => {
    if (bookedSlotsForDate.has(selectedSlot)) {
      setSlotAlertVisible(true);
      return;
    }
    setSlotAlertVisible(false);
    setStep(3);
  };

  const handleCompletePayment = () => {
    setPaymentFailed(false);
    const created = onCreateAppointment({
      doctor,
      patientName: effectivePatient.name,
      patientRelation: effectivePatient.relation,
      patientAge: effectivePatient.age,
      patientMobile: effectivePatient.mobile,
      patientAddress: effectivePatient.address,
      dateLabel: selectedDate.fullLabel,
      fullDate: selectedDate.fullDate,
      slot: selectedSlot,
      payMode,
      saveToProfile: patientMode === 'new' && saveToProfile,
    });
    setConfirmedAppt(created);
    setStep(5);
  };

  const handleDownloadReceipt = () => {
    if (!confirmedAppt) return;
    generateReceiptDownload(confirmedAppt);
    setReceiptDownloaded(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-tint/40 text-on-surface">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-sky-border no-print">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 md:py-4 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-4">
          <div className="flex items-center gap-3 md:gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 min-h-[44px] px-2 rounded font-label text-label-lg text-sky-action hover:bg-sky-tint cursor-pointer"
            >
              <MaterialIcon name="arrow_back" className="text-[20px]" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-md bg-sky-primary text-surface flex items-center justify-center">
                <MaterialIcon name="medical_services" className="text-[20px]" />
              </span>
              <span className="font-headline text-title-md text-on-surface">BookADoctor</span>
            </button>
          </div>

          {/* 5-Step Progress Bar */}
          <nav
            aria-label="Booking progress"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar w-full md:w-auto pb-1 md:pb-0"
          >
            {STEP_LABELS.map((item, idx) => {
              const active = step === item.step;
              const completed = step > item.step;
              const canJump = item.step < 5 || confirmedAppt !== null;
              return (
                <div key={item.step} className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && setStep(item.step)}
                    className={`inline-flex items-center gap-1 min-h-[40px] px-3.5 py-1 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-action text-on-sky-action'
                        : completed
                          ? 'bg-sky-tint text-sky-action border border-sky-action/40 cursor-pointer'
                          : 'bg-sky-tint text-on-surface border border-sky-border cursor-pointer'
                    }`}
                  >
                    {completed && <MaterialIcon name="check" className="text-[14px]" />}
                    <span>{item.label}</span>
                  </button>
                  {idx < STEP_LABELS.length - 1 && (
                    <MaterialIcon
                      name="chevron_right"
                      className="text-[16px] text-sky-primary shrink-0"
                    />
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Step Content (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* STEP 1: PATIENT */}
          {step === 1 && (
            <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6">
              <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                    Select Patient
                  </h1>
                  <p className="font-body text-body-md text-on-surface">
                    Choose an existing patient or add a new patient for this appointment.
                  </p>
                </div>
                <div
                  className="inline-flex bg-sky-tint p-1 rounded border border-sky-border gap-1"
                  role="tablist"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={patientMode === 'existing'}
                    onClick={() => setPatientMode('existing')}
                    className={`min-h-[40px] px-4 rounded font-label text-label-sm cursor-pointer ${
                      patientMode === 'existing'
                        ? 'bg-sky-action text-on-sky-action'
                        : 'bg-surface text-on-surface'
                    }`}
                  >
                    Existing Patient
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={patientMode === 'new'}
                    onClick={() => setPatientMode('new')}
                    className={`min-h-[40px] px-4 rounded font-label text-label-sm cursor-pointer ${
                      patientMode === 'new'
                        ? 'bg-sky-action text-on-sky-action'
                        : 'bg-surface text-on-surface'
                    }`}
                  >
                    New Patient
                  </button>
                </div>
              </header>

              {patientMode === 'existing' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedPatients.map((pat) => {
                    const selected = selectedPatientId === pat.id;
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => setSelectedPatientId(pat.id)}
                        className={`text-left p-4 rounded-md flex flex-col gap-1 transition-colors cursor-pointer ${
                          selected
                            ? 'border-2 border-sky-action bg-sky-tint'
                            : 'border border-sky-border bg-surface hover:bg-sky-tint'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-headline text-title-md text-on-surface">
                            {pat.name}
                          </span>
                          <span
                            className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${
                              selected
                                ? 'bg-surface text-sky-action border border-sky-border'
                                : 'bg-sky-tint text-sky-action'
                            }`}
                          >
                            {pat.relation}
                          </span>
                        </div>
                        <span className="font-body text-body-md text-on-surface tabular-nums">
                          {pat.age} yrs · {pat.mobile}
                        </span>
                        <span className="font-label text-label-sm text-on-surface/80">
                          {pat.address}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setPatientMode('new')}
                    className="p-4 rounded-md border border-dashed border-sky-action bg-surface hover:bg-sky-tint flex flex-col items-center justify-center gap-1 min-h-[108px] text-sky-action cursor-pointer"
                  >
                    <MaterialIcon name="person_add" className="text-[24px]" />
                    <span className="font-label text-label-lg">Add Patient</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="np-name" className="font-label text-label-lg text-on-surface">
                      Full Name
                    </label>
                    <input
                      id="np-name"
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Rohan Verma"
                      className="min-h-[48px] bg-surface border border-sky-border rounded px-4 font-body text-body-md text-on-surface focus:border-sky-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="np-mobile" className="font-label text-label-lg text-on-surface">
                      Mobile Number
                    </label>
                    <input
                      id="np-mobile"
                      type="tel"
                      value={newMobile}
                      onChange={(e) => setNewMobile(e.target.value)}
                      placeholder="+91 98450 00000"
                      className="min-h-[48px] bg-surface border border-sky-border rounded px-4 font-body text-body-md text-on-surface tabular-nums focus:border-sky-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="np-age" className="font-label text-label-lg text-on-surface">
                      Age
                    </label>
                    <input
                      id="np-age"
                      type="number"
                      value={newAge}
                      onChange={(e) => setNewAge(e.target.value)}
                      placeholder="e.g. 29"
                      className="min-h-[48px] bg-surface border border-sky-border rounded px-4 font-body text-body-md text-on-surface tabular-nums focus:border-sky-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="np-address" className="font-label text-label-lg text-on-surface">
                      Address
                    </label>
                    <input
                      id="np-address"
                      type="text"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="Area, City, Pincode"
                      className="min-h-[48px] bg-surface border border-sky-border rounded px-4 font-body text-body-md text-on-surface focus:border-sky-primary focus:outline-none"
                    />
                  </div>
                  <label className="md:col-span-2 flex items-center gap-2 min-h-[44px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveToProfile}
                      onChange={(e) => setSaveToProfile(e.target.checked)}
                      className="w-5 h-5 rounded border-sky-border text-sky-action focus:ring-sky-primary"
                    />
                    <span className="font-body text-body-md text-on-surface">
                      Save to my profile
                    </span>
                  </label>
                </div>
              )}

              {patientError && (
                <div
                  role="alert"
                  className="bg-status-cancelled-bg text-status-cancelled-fg rounded px-4 py-2.5 font-body text-body-md flex items-center gap-2"
                >
                  <MaterialIcon name="error" className="text-[20px] shrink-0" />
                  <span>{patientError}</span>
                </div>
              )}

              <footer className="pt-4 border-t border-sky-tint flex justify-end">
                <button
                  type="button"
                  onClick={handleContinueFromPatient}
                  className="inline-flex items-center gap-2 min-h-[48px] px-8 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  <span>Continue to Slot</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </button>
              </footer>
            </section>
          )}

          {/* STEP 2: SLOT */}
          {step === 2 && (
            <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6">
              <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                    Choose Date & 15-Min Slot
                  </h2>
                  <p className="font-body text-body-md text-on-surface">
                    Select a date and an available clinic consultation slot.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSimulateSlotJustBooked}
                  className="min-h-[40px] px-4 rounded border border-sky-border bg-sky-tint font-label text-label-sm text-sky-action hover:bg-sky-border/60 cursor-pointer"
                >
                  Simulate Slot Just Booked
                </button>
              </header>

              {slotAlertVisible && (
                <div
                  role="alert"
                  className="bg-status-cancelled-bg text-status-cancelled-fg rounded-md p-4 flex items-center gap-2.5"
                >
                  <MaterialIcon name="error" className="text-[22px] shrink-0" />
                  <span className="font-body text-body-md">
                    This slot was just booked by another patient. Please pick another available 15-minute slot.
                  </span>
                </div>
              )}

              {/* Date Strip */}
              <div className="grid grid-cols-5 gap-2">
                {BOOKING_DATES.map((d, idx) => {
                  const active = selectedDateIdx === idx;
                  return (
                    <button
                      key={d.fullDate}
                      type="button"
                      onClick={() => {
                        setSelectedDateIdx(idx);
                        setSlotAlertVisible(false);
                      }}
                      className={`min-h-[64px] p-2 rounded-md flex flex-col items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'border-2 border-sky-action bg-sky-tint'
                          : 'border border-sky-border bg-surface hover:bg-sky-tint'
                      }`}
                    >
                      <span
                        className={`font-label text-label-sm ${
                          active ? 'text-sky-action' : 'text-on-surface'
                        }`}
                      >
                        {d.dayLabel}
                      </span>
                      <span className="font-label text-label-lg text-on-surface tabular-nums">
                        {d.dateShort}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-surface border border-sky-border" />
                  <span className="font-label text-label-sm text-on-surface">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-sky-action" />
                  <span className="font-label text-label-sm text-on-surface">Selected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-status-cancelled-bg border border-status-cancelled-fg/30" />
                  <span className="font-label text-label-sm text-on-surface">Booked</span>
                </div>
              </div>

              {/* 15-min Slots */}
              <div className="flex flex-col gap-4">
                {SLOT_GROUPS.map((group) => (
                  <div key={group.label} className="flex flex-col gap-2">
                    <span className="font-label text-label-lg text-on-surface">{group.label}</span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {group.slots.map((slot) => {
                        const isBooked = bookedSlotsForDate.has(slot);
                        const isSelected = selectedSlot === slot && !isBooked;
                        if (isBooked) {
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled
                              className="min-h-[44px] px-2 rounded bg-status-cancelled-bg text-status-cancelled-fg font-label text-label-sm tabular-nums line-through cursor-not-allowed"
                            >
                              {slot}
                            </button>
                          );
                        }
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSlotAlertVisible(false);
                            }}
                            className={`min-h-[44px] px-2 rounded font-label text-label-sm tabular-nums transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-sky-action text-on-sky-action'
                                : 'border border-sky-border bg-surface text-on-surface hover:bg-sky-tint'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {doctor.generatedSlots && doctor.generatedSlots.times.length > 0 && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-sky-tint">
                    <span className="font-label text-label-lg text-sky-action">
                      Additional Admin-Generated Slots ({doctor.generatedSlots.dateRange})
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {doctor.generatedSlots.times.slice(0, 12).map((slot) => {
                        const isBooked = bookedSlotsForDate.has(slot);
                        const isSelected = selectedSlot === slot && !isBooked;
                        return (
                          <button
                            key={`gen-${slot}`}
                            type="button"
                            disabled={isBooked}
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSlotAlertVisible(false);
                            }}
                            className={`min-h-[44px] px-2 rounded font-label text-label-sm tabular-nums transition-colors ${
                              isBooked
                                ? 'bg-status-cancelled-bg text-status-cancelled-fg line-through cursor-not-allowed'
                                : isSelected
                                  ? 'bg-sky-action text-on-sky-action cursor-pointer'
                                  : 'border border-sky-border bg-sky-tint/40 text-on-surface hover:bg-sky-tint cursor-pointer'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <footer className="pt-4 border-t border-sky-tint flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] px-6 rounded border border-sky-action text-sky-action font-label text-label-lg hover:bg-sky-tint cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleContinueFromSlot}
                  className="inline-flex items-center gap-2 min-h-[48px] px-8 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  <span>Preview Booking</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </button>
              </footer>
            </section>
          )}

          {/* STEP 3: PREVIEW */}
          {step === 3 && (
            <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6">
              <header className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Review Appointment Details
                </h2>
                <p className="font-body text-body-md text-on-surface">
                  Verify patient, slot, clinic address, and fee breakdown before payment.
                </p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-md bg-sky-tint border border-sky-border flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-sky-action">Patient</span>
                    <span className="font-headline text-title-md text-on-surface">
                      {patientDisplayLabel}
                    </span>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      {effectivePatient.mobile}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[40px] px-2 font-label text-label-sm text-sky-action hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                <div className="p-4 rounded-md bg-sky-tint border border-sky-border flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-sky-action">Date & Slot</span>
                    <span className="font-headline text-title-md text-on-surface tabular-nums">
                      {selectedDate.fullLabel}
                    </span>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      {selectedSlot} (15-min slot)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[40px] px-2 font-label text-label-sm text-sky-action hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-md border border-sky-border flex items-start gap-2.5">
                <MaterialIcon name="location_on" className="text-[22px] text-sky-primary shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-lg text-on-surface">
                    {doctor.clinicName} · {doctor.name} ({doctor.id})
                  </span>
                  <span className="font-body text-body-md text-on-surface">
                    {doctor.clinicAddress}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-md bg-sky-tint/60 border border-sky-border flex flex-col gap-2">
                <span className="font-label text-label-lg text-on-surface">Price Breakdown</span>
                <div className="flex justify-between font-body text-body-md text-on-surface">
                  <span>Consultation Fee</span>
                  <span className="tabular-nums">₹{doctor.fee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-body text-body-md text-on-surface">
                  <span>Convenience Fee</span>
                  <span className="tabular-nums">₹{convFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-body text-body-md text-on-surface">
                  <span>GST ({feeSettings.gstRate}% on convenience fee)</span>
                  <span className="tabular-nums">₹{gstAmount.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-sky-border flex justify-between font-headline text-title-md text-on-surface">
                  <span>Total Payable</span>
                  <span className="tabular-nums">₹{totalPayable.toFixed(2)}</span>
                </div>
              </div>

              <footer className="pt-4 border-t border-sky-tint flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] px-6 rounded border border-sky-action text-sky-action font-label text-label-lg hover:bg-sky-tint cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 min-h-[48px] px-8 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  <span>Proceed to Payment</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </button>
              </footer>
            </section>
          )}

          {/* STEP 4: PAYMENT */}
          {step === 4 && (
            <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6">
              <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                    Choose Payment Option
                  </h2>
                  <p className="font-body text-body-md text-on-surface">
                    Pay full amount online or pay only the booking fee now.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPaymentFailed(true)}
                  className="min-h-[40px] px-4 rounded border border-sky-border bg-sky-tint font-label text-label-sm text-sky-action hover:bg-sky-border/60 cursor-pointer"
                >
                  Simulate Payment Failed
                </button>
              </header>

              {paymentFailed && (
                <div
                  role="alert"
                  className="bg-status-cancelled-bg text-status-cancelled-fg rounded-md p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-2">
                    <MaterialIcon name="error" className="text-[22px] shrink-0" />
                    <span className="font-body text-body-md">
                      Payment failed. No amount was deducted. Please retry.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPaymentFailed(false)}
                    className="min-h-[40px] px-4 rounded bg-surface text-status-cancelled-fg font-label text-label-sm shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-4">
                <label
                  className={`p-4 rounded-md flex items-start gap-4 cursor-pointer transition-colors ${
                    payMode === 'full'
                      ? 'border-2 border-sky-action bg-sky-tint'
                      : 'border border-sky-border bg-surface hover:bg-sky-tint'
                  }`}
                >
                  <input
                    type="radio"
                    name="pay-opt"
                    checked={payMode === 'full'}
                    onChange={() => setPayMode('full')}
                    className="mt-1 w-5 h-5 text-sky-action focus:ring-sky-primary"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    <span className="font-headline text-title-md text-on-surface tabular-nums">
                      Pay Full ₹{totalPayable.toFixed(2)}
                    </span>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      ₹{doctor.fee} fee + ₹{convFee} convenience fee + ₹{gstAmount.toFixed(2)} GST · Nothing due at clinic
                    </span>
                  </div>
                </label>

                <label
                  className={`p-4 rounded-md flex items-start gap-4 cursor-pointer transition-colors ${
                    payMode === 'partial'
                      ? 'border-2 border-sky-action bg-sky-tint'
                      : 'border border-sky-border bg-surface hover:bg-sky-tint'
                  }`}
                >
                  <input
                    type="radio"
                    name="pay-opt"
                    checked={payMode === 'partial'}
                    onChange={() => setPayMode('partial')}
                    className="mt-1 w-5 h-5 text-sky-action focus:ring-sky-primary"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    <span className="font-headline text-title-md text-on-surface tabular-nums">
                      Pay ₹{nowOnlyAmount.toFixed(2)} now, ₹{doctor.fee} at clinic
                    </span>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      ₹{convFee} convenience fee + ₹{gstAmount.toFixed(2)} GST now · ₹{doctor.fee} consultation fee at clinic
                    </span>
                  </div>
                </label>
              </div>

              <footer className="pt-4 border-t border-sky-tint flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="min-h-[44px] px-6 rounded border border-sky-action text-sky-action font-label text-label-lg hover:bg-sky-tint cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleCompletePayment}
                  className="inline-flex items-center gap-2 min-h-[48px] px-8 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                >
                  <MaterialIcon name="lock" className="text-[18px]" />
                  <span>
                    Pay ₹{(payMode === 'full' ? totalPayable : nowOnlyAmount).toFixed(2)} & Confirm
                  </span>
                </button>
              </footer>
            </section>
          )}

          {/* STEP 5: RECEIPT */}
          {step === 5 && confirmedAppt && (
            <section className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6">
              <div className="bg-status-available-bg text-status-available-fg rounded-md p-4 flex items-center gap-4">
                <MaterialIcon name="check_circle" className="text-[28px] shrink-0" />
                <div className="flex flex-col">
                  <h2 className="font-headline text-headline-md">Appointment Confirmed!</h2>
                  <span className="font-body text-body-md tabular-nums">
                    Booking ID: {confirmedAppt.id} · Confirmation sent via SMS & WhatsApp
                  </span>
                </div>
              </div>

              {/* Printable Receipt Card */}
              <div className="border border-sky-border rounded-md p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-sky-tint">
                  <span className="font-headline text-title-md text-on-surface">
                    Appointment Receipt
                  </span>
                  <span className="font-label text-label-sm bg-sky-tint text-sky-action px-4 py-1 rounded-full tabular-nums">
                    {confirmedAppt.id}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-sky-action">Doctor</span>
                    <span className="font-body text-body-md text-on-surface">
                      {confirmedAppt.doctorName} ({confirmedAppt.doctorId})
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-sky-action">Patient</span>
                    <span className="font-body text-body-md text-on-surface">
                      {confirmedAppt.patientName} ({confirmedAppt.patientRelation},{' '}
                      {confirmedAppt.patientAge} yrs)
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-sky-action">Date & Time</span>
                    <span className="font-body text-body-md text-on-surface tabular-nums">
                      {confirmedAppt.dateLabel} · {confirmedAppt.slot}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-sky-action">Clinic</span>
                    <span className="font-body text-body-md text-on-surface">
                      {confirmedAppt.clinicName}, {doctor.area}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-sky-tint flex flex-col gap-1.5">
                  <div className="flex justify-between font-label text-label-lg text-on-surface">
                    <span>Amount Paid Online</span>
                    <span className="tabular-nums text-status-available-fg">
                      ₹{confirmedAppt.paidOnline.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-label text-label-lg text-on-surface">
                    <span>Amount Due at Clinic</span>
                    <span className="tabular-nums">₹{confirmedAppt.dueAtClinic.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <footer className="flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadReceipt}
                    className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 cursor-pointer"
                  >
                    <MaterialIcon name="download" className="text-[20px]" />
                    <span>Download Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded border border-sky-action text-sky-action font-label text-label-lg hover:bg-sky-tint cursor-pointer"
                  >
                    <MaterialIcon name="print" className="text-[20px]" />
                    <span>Print</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded bg-sky-tint text-sky-action font-label text-label-sm hover:bg-sky-border/60 cursor-pointer"
                >
                  <span>View in My Account</span>
                  <MaterialIcon name="arrow_forward" className="text-[16px]" />
                </button>
              </footer>

              {receiptDownloaded && (
                <span className="self-start font-label text-label-sm bg-sky-tint text-sky-action px-4 py-1.5 rounded-full no-print">
                  Receipt {confirmedAppt.id} downloaded
                </span>
              )}
            </section>
          )}
        </div>

        {/* Right Sticky Doctor Summary (4 cols) */}
        <aside className="lg:col-span-4 bg-surface border border-sky-border rounded-md p-6 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-center gap-4 pb-4 border-b border-sky-tint">
            <SmartImage
              src={doctor.photos[0]?.url || ''}
              alt={doctor.name}
              className="w-16 h-16 rounded-md object-cover object-top border border-sky-border shrink-0"
              fallbackIcon="person"
            />
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-sky-action tabular-nums">
                {doctor.id}
              </span>
              <h3 className="font-headline text-title-md text-on-surface">{doctor.name}</h3>
              <span className="font-body text-body-md text-on-surface">{doctor.specialty}</span>
            </div>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-sky-action">Selected Patient</span>
            <span className="font-body text-body-md text-on-surface">{patientDisplayLabel}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-sky-action">Appointment Slot</span>
            <span className="font-body text-body-md text-on-surface tabular-nums">
              {selectedDate.fullLabel} · {selectedSlot}
            </span>
          </div>
          <div className="pt-3 border-t border-sky-tint flex items-center justify-between">
            <span className="font-label text-label-lg text-on-surface">Consultation Fee</span>
            <span className="font-headline text-title-md text-on-surface tabular-nums">
              ₹{doctor.fee.toLocaleString('en-IN')}
            </span>
          </div>
        </aside>
      </main>
    </div>
  );
}
