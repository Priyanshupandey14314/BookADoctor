import { useMemo, useState } from 'react';
import type { City } from '../types';
import { MaterialIcon } from './MaterialIcon';

interface CitySelectorModalProps {
  open: boolean;
  cities: City[];
  selectedCity: string;
  onSelectCity: (city: string) => void;
  onClose: () => void;
}

export function CitySelectorModal({
  open,
  cities,
  selectedCity,
  onSelectCity,
  onClose,
}: CitySelectorModalProps) {
  const [query, setQuery] = useState('');
  const [detectedText, setDetectedText] = useState<string | null>(null);

  const popularCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cities.filter((c) => c.popular && (!q || c.name.toLowerCase().includes(q)));
  }, [cities, query]);

  const otherCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cities.filter((c) => !c.popular && (!q || c.name.toLowerCase().includes(q)));
  }, [cities, query]);

  if (!open) return null;

  const handleChoose = (cityName: string) => {
    setDetectedText(null);
    onSelectCity(cityName);
    onClose();
  };

  const handleDetectLocation = () => {
    setDetectedText('Detected: Bengaluru (Indiranagar)');
    onSelectCity('Bengaluru');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/45 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="city-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[760px] bg-surface border border-sky-border rounded-md shadow-[0_20px_48px_-12px_rgba(15,23,42,0.22)] overflow-hidden flex flex-col my-auto max-h-[90vh]"
      >
        {/* Modal Header */}
        <header className="px-6 sm:px-8 py-5 sm:py-6 border-b border-sky-border flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col gap-1">
            <h2 id="city-modal-title" className="font-headline text-headline-md text-on-surface">
              Select Your City
            </h2>
            <p className="font-body text-body-md text-on-surface/80">
              Choose a city to view nearby doctors, clinic slots, and consultation fees.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close city selector"
            className="w-11 h-11 rounded-full bg-sky-tint text-sky-action flex items-center justify-center hover:bg-sky-border transition-colors shrink-0 cursor-pointer"
          >
            <MaterialIcon name="close" className="text-[22px]" />
          </button>
        </header>

        {/* Search + Detect Location */}
        <div className="px-6 sm:px-8 py-5 sm:py-6 bg-sky-tint border-b border-sky-border flex flex-col gap-4 shrink-0">
          <div className="flex items-center w-full min-h-[48px] bg-surface border border-sky-border rounded-md px-4 gap-2 shadow-[0_2px_8px_rgba(14,165,233,0.06)] focus-within:border-sky-primary focus-within:ring-2 focus-within:ring-sky-tint">
            <MaterialIcon name="search" className="text-[20px] text-sky-primary shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search for your city"
              placeholder="Search for your city (e.g. Bengaluru, Mumbai, Pune)"
              className="flex-1 bg-transparent border-0 p-0 font-body text-body-md text-on-surface placeholder:text-on-surface/60 focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDetectLocation}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-1 rounded bg-surface border border-sky-border text-sky-action font-label text-label-lg hover:bg-sky-border/40 transition-colors cursor-pointer"
            >
              <MaterialIcon name="my_location" className="text-[20px] text-sky-primary" />
              <span>Use my location</span>
            </button>

            <span className="inline-flex items-center gap-1.5 bg-surface border border-sky-border rounded-full px-4 py-1.5 font-label text-label-sm text-on-surface">
              <MaterialIcon name="location_on" className="text-[16px] text-sky-primary" />
              <span>{detectedText ?? `Selected: ${selectedCity}`}</span>
            </span>
          </div>
        </div>

        {/* Popular & Other Cities */}
        <div className="px-6 sm:px-8 py-6 flex flex-col gap-6 overflow-y-auto">
          <div className="flex flex-col gap-4">
            <h3 className="font-label text-label-lg text-on-surface text-center">Popular Cities</h3>
            {popularCities.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {popularCities.map((city) => {
                  const isSelected = city.name === selectedCity;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleChoose(city.name)}
                      className={`flex flex-col items-center justify-center gap-2 min-h-[104px] p-4 rounded-md transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-2 border-sky-action bg-sky-tint'
                          : 'border border-sky-border bg-surface hover:bg-sky-tint'
                      }`}
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center ${
                          isSelected
                            ? 'bg-surface text-sky-primary border border-sky-border'
                            : 'bg-sky-tint text-sky-primary'
                        }`}
                      >
                        <MaterialIcon name={city.icon} className="text-[24px]" />
                      </span>
                      <span className="font-label text-label-lg text-on-surface">{city.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-center font-body text-body-md text-on-surface/70 py-4">
                No popular cities match “{query}”.
              </p>
            )}
          </div>

          {otherCities.length > 0 && (
            <div className="pt-4 border-t border-sky-tint flex flex-col gap-2">
              <h4 className="font-label text-label-sm text-on-surface text-center">Other Cities</h4>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                {otherCities.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => handleChoose(city.name)}
                    className={`font-body text-body-md hover:underline min-h-[40px] px-2 cursor-pointer ${
                      city.name === selectedCity
                        ? 'text-sky-action font-semibold underline'
                        : 'text-sky-action'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
