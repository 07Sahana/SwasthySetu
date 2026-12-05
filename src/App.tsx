/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ToastBanner } from './components/ui/ToastBanner';
import { AppProvider, useApp } from './context/AppContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { DoctorDashboard } from './pages/dashboards/DoctorDashboard';
import { PatientDashboard } from './pages/dashboards/PatientDashboard';
import { VolunteerDashboard } from './pages/dashboards/VolunteerDashboard';
import { AboutPage } from './pages/public/AboutPage';
import { CampsPage } from './pages/public/CampsPage';
import { ContactPage } from './pages/public/ContactPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ServicesPage } from './pages/public/ServicesPage';

const AppRouter: React.FC = () => {
  const { viewMode, publicPage, activeRole } = useApp();

  if (viewMode === 'dashboard') {
    return (
      <>
        {activeRole === 'admin' && <AdminDashboard />}
        {activeRole === 'doctor' && <DoctorDashboard />}
        {activeRole === 'volunteer' && <VolunteerDashboard />}
        {activeRole === 'patient' && <PatientDashboard />}
        <ToastBanner />
      </>
    );
  }

  return (
    <PublicLayout>
      {publicPage === 'home' && <LandingPage />}
      {publicPage === 'about' && <AboutPage />}
      {publicPage === 'how-it-works' && <HowItWorksPage />}
      {publicPage === 'services' && <ServicesPage />}
      {publicPage === 'camps' && <CampsPage />}
      {publicPage === 'contact' && <ContactPage />}
      {publicPage === 'login' && <LoginPage />}
      {publicPage === 'register' && <RegisterPage />}
      <ToastBanner />
    </PublicLayout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
