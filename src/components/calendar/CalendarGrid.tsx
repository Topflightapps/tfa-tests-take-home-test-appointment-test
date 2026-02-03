'use client';

import { DayColumn } from './DayColumn';
import { getWeekDays } from '@/utils/dateUtils';
import { formatTime } from '@/utils/timeUtils';
import type { Appointment } from '@/types';

interface CalendarGridProps {
  currentDate: string;
  appointments: Appointment[];
  startHour?: number;
  endHour?: number;
}

export function CalendarGrid({
  currentDate,
  appointments,
  startHour = 6,
  endHour = 21,
}: CalendarGridProps) {
  const weekDays = getWeekDays(currentDate);

  const totalHours = endHour - startHour;
  const hours = Array.from({ length: totalHours }, (_, i) => startHour + i);

  // Group appointments by date
  const appointmentsByDate = weekDays.reduce(
    (acc, date) => {
      acc[date] = appointments.filter((apt) => apt.date === date);
      return acc;
    },
    {} as Record<string, typeof appointments>
  );

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <div className="flex">
        {/* Time column */}
        <div className="w-16 flex-shrink-0 border-r">
          <div className="h-[52px] border-b" /> {/* Header spacer */}
          <div className="relative" style={{ height: `${totalHours * 60}px` }}>
            {hours.map((hour) => (
              <div
                key={hour}
                className="absolute w-full text-right pr-2 text-xs text-gray-500"
                style={{ top: `${(hour - startHour) * 60 - 6}px` }}
              >
                {formatTime(`${hour.toString().padStart(2, '0')}:00`)}
              </div>
            ))}
          </div>
        </div>

        {/* Day columns */}
        {weekDays.map((date) => (
          <DayColumn
            key={date}
            date={date}
            appointments={appointmentsByDate[date]}
            startHour={startHour}
            endHour={endHour}
          />
        ))}
      </div>
    </div>
  );
}
