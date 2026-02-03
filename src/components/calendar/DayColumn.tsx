'use client';

import { useRouter } from 'next/navigation';
import type { Appointment } from '@/types';
import { AppointmentBlock } from './AppointmentBlock';
import { getDayName, getDayNumber, isToday } from '@/utils/dateUtils';
import { generateTimeSlots } from '@/utils/timeUtils';
import { cn } from '@/lib/utils';

interface DayColumnProps {
  date: string;
  appointments: Appointment[];
  startHour: number;
  endHour: number;
}

export function DayColumn({ date, appointments, startHour, endHour }: DayColumnProps) {
  const router = useRouter();
  const timeSlots = generateTimeSlots(startHour, endHour);
  const totalHours = endHour - startHour;
  const isCurrentDay = isToday(date);

  const handleSlotClick = (time: string) => {
    router.push(`/appointments/new?date=${date}&time=${time}`);
  };

  return (
    <div className="w-[180px] flex-shrink-0">
      {/* Day header */}
      <div
        className={cn(
          'text-center py-2 border-b sticky top-0 bg-white z-10',
          isCurrentDay && 'bg-blue-50'
        )}
      >
        <div className="text-sm text-gray-500">{getDayName(date)}</div>
        <div
          className={cn(
            'text-lg font-semibold',
            isCurrentDay && 'bg-blue-500 text-white w-8 h-8 rounded-full mx-auto flex items-center justify-center'
          )}
        >
          {getDayNumber(date)}
        </div>
      </div>

      {/* Time slots */}
      <div className="relative" style={{ height: `${totalHours * 60}px` }}>
        {/* Hour lines */}
        {Array.from({ length: totalHours }).map((_, i) => (
          <div
            key={i}
            className="absolute w-full border-b border-gray-100"
            style={{ top: `${i * 60}px`, height: '60px' }}
          >
            {/* Half-hour line */}
            <div className="absolute w-full border-b border-gray-50" style={{ top: '30px' }} />
          </div>
        ))}

        {/* Clickable slots */}
        {timeSlots.map((time) => (
          <div
            key={time}
            className="absolute w-full h-[30px] hover:bg-blue-50 cursor-pointer transition-colors"
            style={{
              top: `${(parseInt(time.split(':')[0]) - startHour) * 60 + (time.endsWith(':30') ? 30 : 0)}px`,
            }}
            onClick={() => handleSlotClick(time)}
          />
        ))}

        {/* Appointments */}
        {appointments.map((appointment) => (
          <AppointmentBlock
            key={appointment.id}
            appointment={appointment}
            startHour={startHour}
          />
        ))}
      </div>
    </div>
  );
}
