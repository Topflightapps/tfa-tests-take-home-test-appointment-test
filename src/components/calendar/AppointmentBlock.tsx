'use client';

import Link from 'next/link';
import type { Appointment } from '@/types';
import { formatTime, calculateEndTime, timeToMinutes } from '@/utils/timeUtils';
import { cn } from '@/lib/utils';

interface AppointmentBlockProps {
  appointment: Appointment;
  startHour: number;
}

const statusColors = {
  scheduled: 'bg-blue-500 hover:bg-blue-600',
  completed: 'bg-green-500 hover:bg-green-600',
  cancelled: 'bg-gray-400 hover:bg-gray-500',
};

export function AppointmentBlock({ appointment, startHour }: AppointmentBlockProps) {
  const startMinutes = timeToMinutes(appointment.startTime);
  const calendarStartMinutes = startHour * 60;

  // Calculate position: each hour is 60px, each minute is 1px
  const topOffset = startMinutes - calendarStartMinutes;
  const height = appointment.duration;

  const endTime = calculateEndTime(appointment.startTime, appointment.duration);

  return (
    <Link
      href={`/appointments/${appointment.id}/edit`}
      className={cn(
        'absolute left-1 right-1 rounded px-2 py-1 text-white text-xs overflow-hidden cursor-pointer transition-colors',
        statusColors[appointment.status]
      )}
      style={{
        top: `${topOffset}px`,
        height: `${height}px`,
        minHeight: '20px',
      }}
    >
      <div className="font-medium truncate">{appointment.title}</div>
      {height >= 40 && (
        <div className="text-white/80 text-[10px]">
          {formatTime(appointment.startTime)} - {formatTime(endTime)}
        </div>
      )}
    </Link>
  );
}
