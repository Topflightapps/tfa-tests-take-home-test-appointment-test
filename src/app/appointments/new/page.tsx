'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppointmentForm } from '@/components/appointments/AppointmentForm';

function NewAppointmentContent() {
  const searchParams = useSearchParams();
  const defaultDate = searchParams.get('date') || undefined;
  const defaultTime = searchParams.get('time') || undefined;

  return <AppointmentForm defaultDate={defaultDate} defaultTime={defaultTime} />;
}

export default function NewAppointmentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Appointment</h1>
        <p className="text-gray-500 mt-1">Create a new appointment</p>
      </div>

      <Suspense fallback={<div className="text-center py-8">Loading...</div>}>
        <NewAppointmentContent />
      </Suspense>
    </div>
  );
}
