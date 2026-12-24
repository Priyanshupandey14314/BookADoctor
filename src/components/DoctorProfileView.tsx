import { useState } from 'react';
import type { AppView, Doctor, UserProfile } from '../types';
import { MaterialIcon } from './MaterialIcon';
import { SmartImage } from './SmartImage';

interface DoctorProfileViewProps {
  doctor: Doctor;
  selectedCity: string;
  user: UserProfile | null;
  onBack: () => void;
  onOpenCityModal: () => void;
  onNavigate: (view: AppView) => void;
  onStartBooking: (doctorId: string, preferredSlot?: string) => void;
}

export function DoctorProfileView({
  doctor,
  selectedCity,
  user,
  onBack,
  onOpenCityModal,
  onNavigate,
  onStartBooking,
}: DoctorProfileViewProps) {
  const [selectedSlot, setSelectedSlot] = useState<string>(doctor.quickSlots[0] || doctor.nextSlot);

  const clinicPhotos = doctor.photos.slice(1, 4);

  const availabilityBadge =
    doctor.status === 'Available'
      ? { cls: 'bg-status-available-bg text-status-available-fg', label: 'Available Today' }
      : doctor.status === 'Few Slots'
        ? { cls: 'bg-status-pending-bg text-status-pending-fg', label: 'Few Slots Left' }
        : { cls: 'bg-status-cancelled-bg text-status-cancelled-fg', label: 'Next Available Soon' };

  return (
    <div className="min-h-screen flex flex-col bg-sky-tint/40 text-on-surface">
      {/* Header (Shell Parity) */}
      <header className="sticky top-0 z-30 bg-surface border-b border-sky-border">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 md:py-4 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-4">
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

          <div className="hidden md:flex flex-1 min-w-0 max-w-2xl items-center gap-2">
            <button
              type="button"
              onClick={onOpenCityModal}
              className="flex items-center gap-1.5 bg-sky-tint border border-sky-border rounded-md px-4 min-h-[48px] shrink-0 font-label text-label-lg text-on-surface cursor-pointer"
            >
              <MaterialIcon name="location_on" className="text-[20px] text-sky-primary" />
              <span>{selectedCity}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center flex-1 min-w-0 min-h-[48px] bg-surface border border-sky-border rounded-md px-4 gap-2 text-left text-on-surface/60 hover:border-sky-primary transition-colors cursor-pointer"
            >
              <MaterialIcon name="search" className="text-[20px] text-sky-primary shrink-0" />
              <span className="font-body text-body-md truncate">
                Search by doctor name or ID (e.g. DOC-1042)
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(user ? 'account' : 'login')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 rounded bg-surface border border-sky-action text-sky-action font-label text-label-lg hover:bg-sky-tint shrink-0 cursor-pointer"
          >
            <MaterialIcon name={user ? 'account_circle' : 'person'} className="text-[18px]" />
            <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Breadcrumb Bar */}
        <div className="bg-sky-tint border-b border-sky-border">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-2 flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 min-h-[40px] font-label text-label-lg text-sky-action hover:underline cursor-pointer"
            >
              <MaterialIcon name="arrow_back" className="text-[18px]" />
              <span>All Doctors in {selectedCity}</span>
            </button>
            <span className="text-on-surface/50" aria-hidden="true">
              /
            </span>
            <span className="font-body text-body-md text-on-surface">{doctor.name}</span>
          </div>
        </div>

        {/* Two-Column Layout */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Column (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Doctor Identity Card */}
            <article className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <SmartImage
                  src={doctor.photos[0]?.url || ''}
                  alt={doctor.name}
                  className="w-32 h-32 sm:w-36 sm:h-36 rounded-md object-cover object-top border border-sky-border shrink-0"
                  fallbackIcon="person"
                />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-sm text-sky-action bg-sky-tint px-3 py-1 rounded-full tabular-nums">
                      {doctor.id}
                    </span>
                    <span
                      className={`font-label text-label-sm px-3 py-1 rounded-full ${availabilityBadge.cls}`}
                    >
                      {availabilityBadge.label}
                    </span>
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface mt-1">
                    {doctor.name}
                  </h1>
                  <p className="font-headline text-title-md text-sky-action">{doctor.specialty}</p>
                  <p className="font-body text-body-md text-on-surface">
                    {doctor.qualifications} · {doctor.experienceYears} years experience
                  </p>
                </div>
              </div>

              {/* Clinic Photos Strip */}
              <div className="pt-4 border-t border-sky-tint flex flex-col gap-2">
                <span className="font-label text-label-sm text-on-surface">Clinic Photos</span>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {clinicPhotos.map((photo, idx) => (
                    <SmartImage
                      key={idx}
                      src={photo.url}
                      alt={photo.alt}
                      className="w-full h-24 sm:h-28 object-cover rounded border border-sky-border"
                      fallbackIcon="local_hospital"
                    />
                  ))}
                </div>
              </div>
            </article>

            {/* About Section */}
            <article className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-2">
              <h2 className="font-headline text-headline-md text-on-surface">About Doctor</h2>
              <p className="font-body text-body-lg text-on-surface max-w-prose">{doctor.about}</p>
            </article>

            {/* Services Offered */}
            <article className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {doctor.services.map((service) => (
                  <div
                    key={service}
                    className="flex items-center gap-2 bg-sky-tint rounded px-4 py-2.5"
                  >
                    <MaterialIcon
                      name="check_circle"
                      className="text-[18px] text-sky-primary shrink-0"
                    />
                    <span className="font-body text-body-md text-on-surface">{service}</span>
                  </div>
                ))}
              </div>
            </article>

            {/* Clinic Address & Timings */}
            <article className="bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                Clinic Address & Timings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start gap-2.5">
                  <MaterialIcon
                    name="location_on"
                    className="text-[22px] text-sky-primary shrink-0 mt-0.5"
                  />
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      {doctor.clinicName}
                    </span>
                    <p className="font-body text-body-md text-on-surface">{doctor.clinicAddress}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MaterialIcon
                    name="schedule"
                    className="text-[22px] text-sky-primary shrink-0 mt-0.5"
                  />
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-on-surface">
                      Consultation Timings
                    </span>
                    <p className="font-body text-body-md text-on-surface tabular-nums">
                      {doctor.timings}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* Right Booking Card (4 cols) */}
          <aside className="lg:col-span-4 bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_8px_24px_-4px_rgba(14,165,233,0.12)] flex flex-col gap-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between pb-4 border-b border-sky-tint">
              <span className="font-label text-label-lg text-on-surface">Consultation Fee</span>
              <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                ₹{doctor.fee.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-label text-label-lg text-on-surface">Select Available Slot</span>
              <div className="grid grid-cols-2 gap-2">
                {doctor.quickSlots.map((slot) => {
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`min-h-[44px] px-2 py-1 rounded font-label text-label-sm text-on-surface tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'border-2 border-sky-action bg-sky-tint'
                          : 'border border-sky-border bg-surface hover:bg-sky-tint'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartBooking(doctor.id, selectedSlot)}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              <MaterialIcon name="event_available" className="text-[20px]" />
              <span>Book Appointment</span>
            </button>

            <p className="font-label text-label-sm text-on-surface text-center">
              Instant clinic confirmation · Pay at clinic or online
            </p>
          </aside>
        </section>
      </main>

      {/* Footer (Shell Parity) */}
      <footer className="bg-sky-tint border-t border-sky-border mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-body text-body-md text-on-surface">
            © 2026 BookADoctor India. All rights reserved.
          </span>
          <span className="font-label text-label-sm text-on-surface">
            24/7 Patient Helpline: 1800-102-8800
          </span>
        </div>
      </footer>
    </div>
  );
}
