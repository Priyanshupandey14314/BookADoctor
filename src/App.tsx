import { useEffect, useState } from 'react';
import { BookingFlowView } from './components/BookingFlowView';
import { CitySelectorModal } from './components/CitySelectorModal';
import { CustomerAccountView } from './components/CustomerAccountView';
import { DoctorAdminView } from './components/DoctorAdminView';
import { DoctorProfileView } from './components/DoctorProfileView';
import { HomeView } from './components/HomeView';
import { LoginView } from './components/LoginView';
import { SuperAdminView } from './components/SuperAdminView';
import { INITIAL_USER } from './data/seed';
import { useAppStore } from './store/useAppStore';
import type { AppView } from './types';

export default function App() {
  const store = useAppStore();
  const [view, setView] = useState<AppView>('home');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('DOC-1042');
  const [preferredSlot, setPreferredSlot] = useState<string | undefined>(undefined);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const selectedDoctor =
    store.doctors.find((d) => d.id === selectedDoctorId) || store.doctors[0];

  const primaryAdminDoctor =
    store.doctors.find((d) => d.id === 'DOC-1042') || store.doctors[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view]);

  const navigate = (next: AppView) => {
    setView(next);
  };

  const handleSelectDoctor = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    setView('doctor-profile');
  };

  const handleBookDoctor = (doctorId: string, slot?: string) => {
    setSelectedDoctorId(doctorId);
    setPreferredSlot(slot);
    setView('booking');
  };

  return (
    <>
      {view === 'home' && (
        <HomeView
          doctors={store.doctors}
          categories={store.categories}
          selectedCity={store.selectedCity}
          user={store.user}
          onOpenCityModal={() => setCityModalOpen(true)}
          onSelectDoctor={handleSelectDoctor}
          onBookDoctor={(id) => handleBookDoctor(id)}
          onNavigate={navigate}
        />
      )}

      {view === 'doctor-profile' && selectedDoctor && (
        <DoctorProfileView
          doctor={selectedDoctor}
          selectedCity={store.selectedCity}
          user={store.user}
          onBack={() => navigate('home')}
          onOpenCityModal={() => setCityModalOpen(true)}
          onNavigate={navigate}
          onStartBooking={(id, slot) => handleBookDoctor(id, slot)}
        />
      )}

      {view === 'booking' && selectedDoctor && (
        <BookingFlowView
          doctor={selectedDoctor}
          savedPatients={store.savedPatients}
          appointments={store.appointments}
          feeSettings={store.feeSettings}
          preferredSlot={preferredSlot}
          onBack={() => navigate('doctor-profile')}
          onNavigate={navigate}
          onCreateAppointment={store.createAppointment}
        />
      )}

      {view === 'login' && (
        <LoginView
          existingUser={store.user}
          onSignIn={store.signInUser}
          onNavigate={navigate}
        />
      )}

      {view === 'account' && (
        <CustomerAccountView
          user={store.user || INITIAL_USER}
          savedPatients={store.savedPatients}
          appointments={store.appointments}
          onUpdateUser={store.updateUser}
          onSavePatient={store.savePatient}
          onDeletePatient={store.deletePatient}
          onNavigate={navigate}
        />
      )}

      {view === 'doctor-admin' && primaryAdminDoctor && (
        <DoctorAdminView
          doctor={primaryAdminDoctor}
          appointments={store.appointments}
          onMarkPaid={store.markAppointmentPaid}
          onUpdateDoctor={store.updateDoctor}
          onNavigate={navigate}
        />
      )}

      {view === 'super-admin' && (
        <SuperAdminView
          doctors={store.doctors}
          categories={store.categories}
          cities={store.cities}
          subAdmins={store.subAdmins}
          customers={store.customers}
          appointments={store.appointments}
          payments={store.payments}
          feeSettings={store.feeSettings}
          onAddDoctor={store.addDoctor}
          onUpdateDoctor={store.updateDoctor}
          onDeleteDoctor={store.deleteDoctor}
          onAddCategory={store.addCategory}
          onUpdateCategory={store.updateCategory}
          onDeleteCategory={store.deleteCategory}
          onAddCity={store.addCity}
          onUpdateCity={store.updateCity}
          onDeleteCity={store.deleteCity}
          onToggleSubAdminPermission={store.toggleSubAdminPermission}
          onSaveSubAdmin={store.saveSubAdmin}
          onDeleteSubAdmin={store.deleteSubAdmin}
          onSaveCustomer={store.saveCustomer}
          onDeleteCustomer={store.deleteCustomer}
          onUpdateAppointment={store.updateAppointment}
          onCancelAppointment={store.cancelAppointment}
          onGenerateSlots={store.generateSlotsForDoctor}
          onClearSlots={store.clearSlotsForDoctor}
          onUpdateFeeSettings={store.updateFeeSettings}
          onNavigate={navigate}
        />
      )}

      <CitySelectorModal
        open={cityModalOpen}
        cities={store.cities}
        selectedCity={store.selectedCity}
        onSelectCity={store.setSelectedCity}
        onClose={() => setCityModalOpen(false)}
      />
    </>
  );
}
