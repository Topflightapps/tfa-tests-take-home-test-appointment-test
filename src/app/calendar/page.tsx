"use client";

import { useState, useEffect, useCallback } from "react";
import { CalendarHeader } from "@/components/calendar/CalendarHeader";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { getTodayString, addDays, getWeekDays } from "@/utils/dateUtils";
import { appointmentApi } from "@/services/appointmentApi";
import type { Appointment } from "@/types";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(getTodayString());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const weekDays = getWeekDays(currentDate);
  const startDate = weekDays[0];
  const endDate = weekDays[6];

  const fetchAppointments = useCallback(
    async (dateFrom: string, dateTo: string) => {
      setIsLoading(true);
      try {
        const data = await appointmentApi.getFiltered({
          dateFrom,
          dateTo,
          sortBy: "date",
          sortOrder: "asc",
        });
        setAppointments(data);
      } catch (error) {
        console.error("Failed to fetch appointments:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchAppointments(startDate, endDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchAppointments]);

  const handlePreviousWeek = () => {
    setCurrentDate(addDays(currentDate, -7));
  };

  const handleNextWeek = () => {
    setCurrentDate(addDays(currentDate, 7));
  };

  const handleToday = () => {
    setCurrentDate(getTodayString());
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
        <p className="text-gray-500 mt-1">
          View and manage your weekly schedule
        </p>
      </div>

      <CalendarHeader
        currentDate={currentDate}
        onPreviousWeek={handlePreviousWeek}
        onNextWeek={handleNextWeek}
        onToday={handleToday}
      />

      <div className="overflow-hidden">
        {isLoading ? (
          <div className="bg-white rounded-lg border p-8 text-center">
            <p className="text-gray-500">Loading calendar...</p>
          </div>
        ) : (
          <CalendarGrid currentDate={currentDate} appointments={appointments} />
        )}
      </div>
    </div>
  );
}
