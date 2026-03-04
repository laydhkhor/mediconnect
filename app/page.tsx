'use client';

import { useAppStore } from '@/lib/store';
import Auth from '@/components/Auth';
import PatientDashboard from '@/components/PatientDashboard';
import DoctorDashboard from '@/components/DoctorDashboard';
import Layout from '@/components/Layout';
import AIChat from '@/components/AIChat';
import { useEffect } from 'react';
import { getSocket } from '@/lib/socket';

export default function Home() {
  const { user, appointments, prescriptions } = useAppStore();

  useEffect(() => {
    // Initialize socket connection
    getSocket();
  }, []);

  if (!user) {
    return <Auth />;
  }

  const context = `
    User: ${user.name} (${user.role})
    Appointments: ${JSON.stringify(appointments.filter(a => a.patientId === user.id || user.role === 'doctor'))}
    Prescriptions: ${JSON.stringify(prescriptions.filter(p => p.patientId === user.id || user.role === 'doctor'))}
  `;

  return (
    <Layout>
      {user.role === 'doctor' ? <DoctorDashboard /> : <PatientDashboard />}
      <AIChat context={context} />
    </Layout>
  );
}
