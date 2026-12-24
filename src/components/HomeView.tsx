import { useMemo, useState } from 'react';
import type { AppView, Category, Doctor, UserProfile } from '../types';
import { MaterialIcon } from './MaterialIcon';
import { SmartImage } from './SmartImage';

interface HomeViewProps {
  doctors: Doctor[];
  categories: Category[];
  selectedCity: string;
  user: UserProfile | null;
  onOpenCityModal: () => void;
  onSelectDoctor: (doctorId: string) => void;
  onBookDoctor: (doctorId: string) => void;
  onNavigate: (view: AppView) => void;
}

function DoctorCard({
  doctor,
  selectedCity,
  onSelectDoctor,
  onBookDoctor,
}: {
  doctor: Doctor;
  selectedCity: string;
  onSelectDoctor: (doctorId: string) => void;
  onBookDoctor: (doctorId: string) => void;
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const totalSlides = doctor.photos.length;

  const moveSlide = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIndex((prev) => ((prev + delta) % totalSlides + totalSlides) % totalSlides);
  };

  const goToSlide = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIndex(idx);
  };

  const statusClasses =
    doctor.status === 'Available'
      ? 'bg-status-available-bg text-status-available-fg'
      : doctor.status === 'Few Slots'
        ? 'bg-status-pending-bg text-status-pending-fg'
        : 'bg-status-cancelled-bg text-status-cancelled-fg';

  return (
    <article
      onClick={() => onSelectDoctor(doctor.id)}
      className="flex flex-col h-full bg-surface border border-sky-border rounded-md overflow-hidden shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08),0_2px_6px_-1px_rgba(15,23,42,0.05)] cursor-pointer transition-shadow hover:shadow-[0_10px_24px_-4px_rgba(14,165,233,0.16)]"
    >
      {/* Top 4-Image Slider */}
      <div className="relative w-full h-48 bg-sky-tint overflow-hidden shrink-0">
        <div
          className="flex h-full transition-transform duration-200 ease-out"
          style={{ transform: `translateX(-${slideIndex * 100}%)` }}
        >
          {doctor.photos.map((photo, idx) => (
            <div key={idx} className="w-full h-full shrink-0">
              <SmartImage
                src={photo.url}
                alt={photo.alt}
                className={`w-full h-full object-cover ${idx === 0 ? 'object-top' : ''}`}
                fallbackIcon={idx === 0 ? 'person' : 'local_hospital'}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={(e) => moveSlide(-1, e)}
          aria-label="Previous photo"
          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface/90 text-sky-action flex items-center justify-center shadow-sm hover:bg-surface cursor-pointer"
        >
          <MaterialIcon name="chevron_left" className="text-[18px]" />
        </button>
        <button
          type="button"
          onClick={(e) => moveSlide(1, e)}
          aria-label="Next photo"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface/90 text-sky-action flex items-center justify-center shadow-sm hover:bg-surface cursor-pointer"
        >
          <MaterialIcon name="chevron_right" className="text-[18px]" />
        </button>

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-surface/90 px-2 py-1 rounded-full">
          {doctor.photos.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => goToSlide(idx, e)}
              aria-label={`Photo ${idx + 1}`}
              className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                idx === slideIndex ? 'bg-sky-action' : 'bg-sky-border'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col justify-between flex-1 p-6 gap-4">
        <div className="flex flex-col gap-4">
          <header className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-sky-action bg-sky-tint px-2 py-1 rounded-full tabular-nums">
                {doctor.id}
              </span>
              <span className={`font-label text-label-sm px-2 py-1 rounded-full ${statusClasses}`}>
                {doctor.status}
              </span>
            </div>
            <h3 className="font-headline text-title-md text-on-surface mt-1 hover:text-sky-action transition-colors">
              {doctor.name}
            </h3>
            <p className="font-body text-body-md text-on-surface">
              {doctor.specialty} · {doctor.experienceYears} yrs exp.
            </p>
          </header>

          <div className="flex flex-col gap-2 pt-2 border-t border-sky-tint">
            <div className="flex items-center gap-2">
              <MaterialIcon name="location_on" className="text-[18px] text-sky-primary shrink-0" />
              <span className="font-body text-body-md text-on-surface">
                {doctor.area}, {selectedCity}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="schedule" className="text-[18px] text-sky-primary shrink-0" />
                <span className="font-body text-body-md text-on-surface tabular-nums">
                  {doctor.nextSlot}
                </span>
              </div>
              <span className="font-headline text-title-md text-on-surface tabular-nums">
                ₹{doctor.fee.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        <footer className="pt-4 border-t border-sky-tint flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onBookDoctor(doctor.id);
            }}
            className="w-full inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded bg-sky-action text-on-sky-action font-label text-label-lg transition-opacity hover:opacity-90 cursor-pointer"
          >
            Book Now
          </button>
        </footer>
      </div>
    </article>
  );
}

export function HomeView({
  doctors,
  categories,
  selectedCity,
  user,
  onOpenCityModal,
  onSelectDoctor,
  onBookDoctor,
  onNavigate,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSpecialty, setActiveSpecialty] = useState<string>('All');
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q);
      const matchesSpec = activeSpecialty === 'All' || doc.specialty === activeSpecialty;
      return matchesQuery && matchesSpec;
    });
  }, [doctors, searchQuery, activeSpecialty]);

  const hasActiveFilters = Boolean(searchQuery.trim() || activeSpecialty !== 'All');

  const clearFilters = () => {
    setSearchQuery('');
    setActiveSpecialty('All');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface border-b border-sky-border">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6">
          <div className="flex items-center justify-between gap-3">
            {/* Logo */}
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-2 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-primary rounded cursor-pointer"
            >
              <span className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-sky-primary text-surface flex items-center justify-center">
                <MaterialIcon name="medical_services" className="text-[20px] md:text-[24px]" />
              </span>
              <span className="font-headline text-title-md md:text-headline-md text-on-surface tracking-tight whitespace-nowrap">
                BookADoctor
              </span>
            </button>

            {/* Mobile right actions */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={onOpenCityModal}
                className="flex items-center gap-1 bg-sky-tint border border-sky-border rounded px-2.5 min-h-[40px] font-label text-label-sm text-on-surface shrink-0 cursor-pointer"
              >
                <MaterialIcon name="location_on" className="text-[16px] text-sky-primary" />
                <span className="max-w-[84px] truncate">{selectedCity}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(user ? 'account' : 'login')}
                className="inline-flex items-center justify-center min-h-[40px] px-3 rounded bg-surface border border-sky-action text-sky-action font-label text-label-sm whitespace-nowrap cursor-pointer"
              >
                {user ? 'Account' : 'Login'}
              </button>
            </div>
          </div>

          {/* City Selector + Search Bar */}
          <div className="flex-1 md:max-w-2xl flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCityModal}
              className="hidden md:flex items-center gap-1.5 bg-sky-tint border border-sky-border rounded-md px-4 min-h-[48px] shrink-0 font-label text-label-lg text-on-surface hover:bg-sky-border/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="location_on" className="text-[20px] text-sky-primary" />
              <span>{selectedCity}</span>
              <MaterialIcon name="expand_more" className="text-[18px] text-on-surface/70" />
            </button>

            <form
              onSubmit={(e) => e.preventDefault()}
              role="search"
              className="flex items-center flex-1 min-h-[46px] md:min-h-[48px] bg-surface border border-sky-border rounded-md px-3 md:px-4 gap-2 shadow-[0_2px_8px_rgba(14,165,233,0.06)] focus-within:border-sky-primary focus-within:ring-2 focus-within:ring-sky-tint"
            >
              <MaterialIcon name="search" className="text-[20px] text-sky-primary shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search by doctor name or doctor ID"
                placeholder="Search by doctor name or ID (e.g. DOC-1042)"
                className="flex-1 min-w-0 bg-transparent border-0 p-0 font-body text-body-md text-on-surface placeholder:text-on-surface/60 focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                className="hidden sm:inline-flex items-center justify-center min-h-[36px] px-4 rounded bg-sky-action text-on-sky-action font-label text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>

          {/* Desktop Right Account / Portal Switcher */}
          <div className="hidden md:flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 rounded bg-surface border border-sky-action text-sky-action font-label text-label-lg hover:bg-sky-tint transition-colors whitespace-nowrap cursor-pointer"
            >
              <MaterialIcon name={user ? 'account_circle' : 'person'} className="text-[18px]" />
              <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
              <MaterialIcon name="expand_more" className="text-[16px]" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-12 z-20 w-56 bg-surface border border-sky-border rounded-md shadow-[0_12px_28px_-6px_rgba(15,23,42,0.16)] py-1.5 flex flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('account');
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-left font-label text-label-sm text-on-surface hover:bg-sky-tint cursor-pointer"
                  >
                    <MaterialIcon name="account_circle" className="text-[18px] text-sky-primary" />
                    <span>My Account & Bookings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('login');
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-left font-label text-label-sm text-on-surface hover:bg-sky-tint cursor-pointer"
                  >
                    <MaterialIcon name="login" className="text-[18px] text-sky-primary" />
                    <span>Login / Register</span>
                  </button>
                  <div className="my-1 border-t border-sky-tint" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('doctor-admin');
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-left font-label text-label-sm text-on-surface hover:bg-sky-tint cursor-pointer"
                  >
                    <MaterialIcon name="stethoscope" className="text-[18px] text-sky-action" />
                    <span>Doctor Admin Panel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('super-admin');
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-left font-label text-label-sm text-on-surface hover:bg-sky-tint cursor-pointer"
                  >
                    <MaterialIcon
                      name="admin_panel_settings"
                      className="text-[18px] text-sky-action"
                    />
                    <span>Super Admin Panel</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero / Discovery Section */}
        <section className="bg-sky-tint border-b border-sky-border">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-6">
              <div className="max-w-2xl flex flex-col gap-2">
                <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                  Book verified doctors near you in seconds
                </h1>
                <p className="font-body text-body-md md:text-body-lg text-on-surface max-w-prose">
                  Find specialists in your neighborhood, check upfront consultation fees, and reserve your clinic slot with zero waiting.
                </p>
              </div>
              <div className="hidden lg:flex items-center gap-4 bg-surface border border-sky-border rounded-md px-6 py-4 shadow-[0_4px_16px_-2px_rgba(14,165,233,0.08)] shrink-0">
                <MaterialIcon name="verified_user" className="text-[28px] text-sky-primary" />
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-on-surface">
                    100% Verified Doctors
                  </span>
                  <span className="font-body text-body-md text-on-surface">
                    Instant slot confirmation
                  </span>
                </div>
              </div>
            </div>

            {/* Category Chips */}
            <div className="pt-2 flex flex-col gap-2">
              <span className="font-label text-label-sm text-on-surface">Browse by Specialty</span>
              <div
                className="flex items-center md:flex-wrap gap-2 overflow-x-auto md:overflow-visible no-scrollbar pb-1"
                role="group"
                aria-label="Doctor specialties"
              >
                <button
                  type="button"
                  aria-pressed={activeSpecialty === 'All'}
                  onClick={() => setActiveSpecialty('All')}
                  className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full font-label text-label-lg transition-colors whitespace-nowrap cursor-pointer ${
                    activeSpecialty === 'All'
                      ? 'bg-sky-action text-on-sky-action'
                      : 'bg-surface text-on-sky-tint border border-sky-border hover:bg-sky-border'
                  }`}
                >
                  <MaterialIcon
                    name="apps"
                    className={`text-[18px] ${
                      activeSpecialty === 'All' ? '' : 'text-sky-primary'
                    }`}
                  />
                  <span>All Specialties</span>
                </button>

                {categories.map((cat) => {
                  const selected = activeSpecialty === cat.name;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveSpecialty(cat.name)}
                      className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full font-label text-label-lg transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-sky-action text-on-sky-action'
                          : 'bg-surface text-on-sky-tint border border-sky-border hover:bg-sky-border'
                      }`}
                    >
                      <MaterialIcon
                        name={cat.icon}
                        className={`text-[18px] ${selected ? '' : 'text-sky-primary'}`}
                      />
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Doctor Grid Section */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Doctors in {selectedCity}
              </h2>
              <p className="font-body text-body-md text-on-surface mt-1">
                Showing {filteredDoctors.length} verified specialist
                {filteredDoctors.length === 1 ? '' : 's'} available for clinic visits
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded bg-sky-tint text-sky-action font-label text-label-lg hover:bg-sky-border transition-colors cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[18px]" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          {filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredDoctors.map((doc) => (
                <DoctorCard
                  key={doc.id}
                  doctor={doc}
                  selectedCity={selectedCity}
                  onSelectDoctor={onSelectDoctor}
                  onBookDoctor={onBookDoctor}
                />
              ))}
            </div>
          ) : (
            <div className="bg-sky-tint border border-sky-border rounded-md p-8 text-center flex flex-col items-center gap-4">
              <MaterialIcon name="search_off" className="text-[40px] text-sky-primary" />
              <h3 className="font-headline text-headline-md text-on-surface">
                No matching doctors found
              </h3>
              <p className="font-body text-body-md text-on-surface max-w-md">
                Try searching with a different doctor name, Doctor ID (such as DOC-1042), or switch to All Specialties.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded bg-sky-action text-on-sky-action font-label text-label-lg cursor-pointer"
              >
                Show All Doctors
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-sky-tint border-t border-sky-border mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded bg-sky-primary text-surface flex items-center justify-center">
                <MaterialIcon name="medical_services" className="text-[18px]" />
              </span>
              <span className="font-headline text-title-md text-on-surface">BookADoctor</span>
            </div>
            <p className="font-body text-body-md text-on-surface">
              Fast, transparent clinic appointment booking across India.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-lg text-on-surface">Specialties</h3>
            <button
              type="button"
              onClick={() => {
                setActiveSpecialty('General Physician');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              General Physician
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSpecialty('Cardiologist');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Dentist & Cardiologist
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSpecialty('Dermatologist');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Dermatologist & Pediatrician
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-lg text-on-surface">Top Cities</h3>
            <button
              type="button"
              onClick={onOpenCityModal}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Bengaluru & Mumbai
            </button>
            <button
              type="button"
              onClick={onOpenCityModal}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Delhi NCR & Hyderabad
            </button>
            <button
              type="button"
              onClick={onOpenCityModal}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Chennai & Pune
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-lg text-on-surface">Portals & Account</h3>
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              My Account & Bookings
            </button>
            <button
              type="button"
              onClick={() => onNavigate('doctor-admin')}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Doctor Admin Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('super-admin')}
              className="text-left font-body text-body-md text-sky-action hover:underline cursor-pointer"
            >
              Super Admin Panel
            </button>
          </div>
        </div>
        <div className="border-t border-sky-border">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-body-md text-on-surface">
              © 2026 BookADoctor India. All rights reserved.
            </span>
            <span className="font-label text-label-sm text-on-surface">
              24/7 Patient Helpline: 1800-102-8800
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
