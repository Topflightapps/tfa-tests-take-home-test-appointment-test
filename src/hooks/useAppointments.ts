"use client";

import { useMemo } from "react";
import { useAppointmentContext } from "@/context/AppointmentContext";
import type { FilterState } from "@/types";
import { getTodayString } from "@/utils/dateUtils";

export function useAppointments() {
  const context = useAppointmentContext();
  return context;
}

export function useAppointmentState() {
  const { state } = useAppointmentContext();
  return {
    isLoading: state.isLoading,
    error: state.error,
    isInitialized: state.isInitialized,
  };
}

export function useTodaysAppointments() {
  const { state } = useAppointmentContext();
  const today = getTodayString();

  return useMemo(() => {
    return state.appointments
      .filter((apt) => apt.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [state.appointments, today]);
}

export function useAppointmentsByDate(date: string) {
  const { state } = useAppointmentContext();

  return useMemo(() => {
    return state.appointments
      .filter((apt) => apt.date === date)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [state.appointments, date]);
}

export function useAppointmentsByDateRange(startDate: string, endDate: string) {
  const { state } = useAppointmentContext();

  return useMemo(() => {
    return state.appointments
      .filter((apt) => apt.date >= startDate && apt.date <= endDate)
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) return dateCompare;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [state.appointments, startDate, endDate]);
}

export function useFilteredAppointments(filters: FilterState) {
  const { state } = useAppointmentContext();

  return useMemo(() => {
    let filtered = [...state.appointments];

    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (apt) =>
          apt.title.toLowerCase().includes(searchLower) ||
          apt.description.toLowerCase().includes(searchLower)
      );
    }

    // Filter by status
    if (filters.status !== "all") {
      filtered = filtered.filter((apt) => apt.status === filters.status);
    }

    // Filter by date range
    if (filters.dateFrom) {
      filtered = filtered.filter((apt) => apt.date >= filters.dateFrom);
    }
    if (filters.dateTo) {
      filtered = filtered.filter((apt) => apt.date <= filters.dateTo);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case "date":
          comparison = a.date.localeCompare(b.date);
          if (comparison === 0) {
            comparison = a.startTime.localeCompare(b.startTime);
          }
          break;
        case "title":
          comparison = a.title.localeCompare(b.title);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
      }

      return filters.sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [state.appointments, filters]);
}

export function useAppointmentStats() {
  const { state } = useAppointmentContext();
  const today = getTodayString();

  return useMemo(() => {
    const total = state.appointments.length;
    const todaysAppointments = state.appointments.filter(
      (apt) => apt.date === today
    );
    const upcomingToday = todaysAppointments.filter(
      (apt) => apt.status === "scheduled"
    ).length;
    const completedToday = todaysAppointments.filter(
      (apt) => apt.status === "completed"
    ).length;
    const cancelled = state.appointments.filter(
      (apt) => apt.status === "cancelled"
    ).length;

    return {
      total,
      upcomingToday,
      completedToday,
      cancelled,
      todayTotal: todaysAppointments.length,
    };
  }, [state.appointments, today]);
}
