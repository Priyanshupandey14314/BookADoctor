import { useState } from 'react';
import type { AppView, UserProfile } from '../types';
import { MaterialIcon } from './MaterialIcon';

interface LoginViewProps {
  existingUser: UserProfile | null;
  onSignIn: (profile: UserProfile) => void;
  onNavigate: (view: AppView) => void;
}

export function LoginView({ existingUser, onSignIn, onNavigate }: LoginViewProps) {
  const [googleLinked, setGoogleLinked] = useState(existingUser?.googleLinked ?? false);
  const [fullName, setFullName] = useState(existingUser?.name ?? '');
  const [mobile, setMobile] = useState(existingUser?.mobile ?? '');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleClick = () => {
    setGoogleLinked(true);
    setErrorMsg(null);
    if (!fullName.trim()) {
      setFullName('Aarav Mehta');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const cleanedMobile = mobile.replace(/\D/g, '');
    if (!trimmedName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (cleanedMobile.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setErrorMsg(null);
    const initials = trimmedName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    onSignIn({
      name: trimmedName,
      email: existingUser?.email || `${trimmedName.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
      mobile: cleanedMobile,
      city: existingUser?.city || 'Indiranagar, Bengaluru',
      googleLinked: true,
      initials: initials || 'PT',
    });
    setSuccessMsg(`Welcome, ${trimmedName} (+91 ${cleanedMobile})`);
    setTimeout(() => {
      onNavigate('account');
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-tint text-on-surface">
      {/* Minimal Auth Header */}
      <header className="bg-surface border-b border-sky-border">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-4 flex items-center justify-between gap-4">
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
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1 min-h-[44px] px-4 rounded font-label text-label-lg text-sky-action hover:bg-sky-tint transition-colors cursor-pointer"
          >
            <MaterialIcon name="arrow_back" className="text-[18px]" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 md:px-6 py-8 md:py-12 gap-4">
        <section className="w-full max-w-[480px] bg-surface border border-sky-border rounded-md p-6 md:p-8 shadow-[0_8px_24px_-4px_rgba(14,165,233,0.12),0_2px_8px_-2px_rgba(15,23,42,0.06)] flex flex-col gap-6">
          <header className="flex flex-col gap-1.5 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-sky-tint flex items-center justify-center mb-1">
              <MaterialIcon name="verified_user" className="text-[26px] text-sky-primary" />
            </div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              Sign in to BookADoctor
            </h1>
            <p className="font-body text-body-md text-on-surface">
              Book appointments faster and manage your clinic visits in one place.
            </p>
          </header>

          {/* Step 1: Continue with Google */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleGoogleClick}
              className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-2 rounded bg-surface border border-sky-border font-label text-label-lg text-on-surface shadow-[0_2px_8px_rgba(14,165,233,0.06)] hover:bg-sky-tint transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {googleLinked && (
              <div className="flex items-center justify-between gap-2 bg-sky-tint border border-sky-border rounded px-4 py-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MaterialIcon name="check_circle" className="text-[18px] text-sky-primary shrink-0" />
                  <span className="font-body text-body-md text-on-surface truncate">
                    Google verified: {existingUser?.email || 'aarav.mehta@gmail.com'}
                  </span>
                </div>
                <span className="font-label text-label-sm bg-status-available-bg text-status-available-fg px-2.5 py-0.5 rounded-full shrink-0">
                  Linked
                </span>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <span className="flex-1 h-px bg-sky-border" />
            <span className="font-label text-label-sm text-on-surface whitespace-nowrap">
              Required Patient Details
            </span>
            <span className="flex-1 h-px bg-sky-border" />
          </div>

          {/* Step 2: Required Name & Mobile Number */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="patient-name-input"
                className="font-label text-label-lg text-on-surface flex items-center gap-1"
              >
                <span>Full Name</span>
                <span className="text-status-cancelled-fg" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="flex items-center min-h-[48px] bg-surface border border-sky-border rounded px-4 gap-2 focus-within:border-sky-primary focus-within:ring-2 focus-within:ring-sky-tint">
                <MaterialIcon name="person" className="text-[20px] text-sky-primary shrink-0" />
                <input
                  id="patient-name-input"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name (e.g. Aarav Mehta)"
                  className="flex-1 bg-transparent border-0 p-0 font-body text-body-md text-on-surface placeholder:text-on-surface/60 focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="patient-mobile-input"
                className="font-label text-label-lg text-on-surface flex items-center gap-1"
              >
                <span>Mobile Number</span>
                <span className="text-status-cancelled-fg" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="flex items-center min-h-[48px] bg-surface border border-sky-border rounded overflow-hidden focus-within:border-sky-primary focus-within:ring-2 focus-within:ring-sky-tint">
                <span className="bg-sky-tint border-r border-sky-border px-4 py-3 font-label text-label-lg text-on-surface tabular-nums shrink-0">
                  +91
                </span>
                <input
                  id="patient-mobile-input"
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  className="flex-1 bg-transparent border-0 px-4 py-0 font-body text-body-md text-on-surface tabular-nums placeholder:text-on-surface/60 focus:outline-none focus:ring-0"
                />
              </div>
              <span className="font-label text-label-sm text-on-surface/80">
                Clinic booking confirmations and slot reminders are sent via SMS & WhatsApp.
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="bg-status-cancelled-bg text-status-cancelled-fg rounded px-4 py-2 font-label text-label-sm flex items-center gap-2"
              >
                <MaterialIcon name="error" className="text-[18px]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2 rounded bg-sky-action text-on-sky-action font-label text-label-lg hover:opacity-90 transition-opacity mt-1 cursor-pointer"
            >
              <span>Save & Continue</span>
              <MaterialIcon name="arrow_forward" className="text-[18px]" />
            </button>

            {successMsg && (
              <div
                role="status"
                className="flex items-center gap-2 bg-status-available-bg text-status-available-fg rounded px-4 py-2.5"
              >
                <MaterialIcon name="verified" className="text-[20px]" />
                <span className="font-label text-label-lg">{successMsg}</span>
              </div>
            )}
          </form>

          <footer className="pt-3 border-t border-sky-tint text-center flex flex-col gap-2">
            <p className="font-label text-label-sm text-on-surface">
              Are you a doctor or staff member?{' '}
              <button
                type="button"
                onClick={() => onNavigate('doctor-admin')}
                className="text-sky-action hover:underline cursor-pointer"
              >
                Doctor Portal
              </button>{' '}
              ·{' '}
              <button
                type="button"
                onClick={() => onNavigate('super-admin')}
                className="text-sky-action hover:underline cursor-pointer"
              >
                Super Admin
              </button>
            </p>
          </footer>
        </section>
      </main>
    </div>
  );
}
