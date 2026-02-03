'use client';

import { use } from 'react';
import { notFound } from 'next/navigation';
import { AppointmentForm } from '@/components/appointments/AppointmentForm';
import { useAppointments } from '@/hooks/useAppointments';

interface EditAppointmentPageProps {
  params: Promise<{ id: string }>;
}

export default function EditAppointmentPage({ params }: EditAppointmentPageProps) {
  const { id } = use(params);
  const { getAppointmentById } = useAppointments();
  const appointment = getAppointmentById(id);

  if (!appointment) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Appointment</h1>
        <p className="text-gray-500 mt-1">Update appointment details</p>
      </div>

      <AppointmentForm appointment={appointment} />
    </div>
  );
}
