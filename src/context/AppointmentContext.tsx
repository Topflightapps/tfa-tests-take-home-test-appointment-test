'use client';

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
  useCallback,
} from 'react';
import type { Appointment, AppointmentState, AppointmentAction } from '@/types';
import { appointmentReducer, initialState } from '@/reducers/appointmentReducer';
import { appointmentApi } from '@/services/appointmentApi';

interface AppointmentContextValue {
  state: AppointmentState;
  dispatch: React.Dispatch<AppointmentAction>;
  addAppointment: (
    appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<Appointment>;
  updateAppointment: (appointment: Appointment) => Promise<Appointment>;
  deleteAppointment: (id: string) => Promise<void>;
  getAppointmentById: (id: string) => Appointment | undefined;
  refetch: () => Promise<void>;
}

const AppointmentContext = createContext<AppointmentContextValue | null>(null);

export function AppointmentProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appointmentReducer, initialState);

  const fetchAppointments = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const appointments = await appointmentApi.getAll();
      dispatch({ type: 'LOAD_APPOINTMENTS', payload: appointments });
      dispatch({ type: 'SET_INITIALIZED', payload: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch appointments';
      dispatch({ type: 'SET_ERROR', payload: message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Initial fetch on mount - useEffect is the correct pattern for data fetching
  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const addAppointment = useCallback(
    async (
      appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>
    ): Promise<Appointment> => {
      // Optimistic update with temporary ID
      const tempId = crypto.randomUUID();
      const now = new Date().toISOString();
      const optimisticAppointment: Appointment = {
        ...appointmentData,
        id: tempId,
        createdAt: now,
        updatedAt: now,
      };

      dispatch({ type: 'ADD_APPOINTMENT', payload: optimisticAppointment });

      try {
        const created = await appointmentApi.create(appointmentData);
        // Replace optimistic entry with real one
        dispatch({ type: 'ROLLBACK_ADD', payload: tempId });
        dispatch({ type: 'ADD_APPOINTMENT', payload: created });
        return created;
      } catch (error) {
        // Rollback on error
        dispatch({ type: 'ROLLBACK_ADD', payload: tempId });
        throw error;
      }
    },
    []
  );

  const updateAppointment = useCallback(
    async (appointment: Appointment): Promise<Appointment> => {
      // Store original for rollback
      const original = state.appointments.find((apt) => apt.id === appointment.id);
      if (!original) {
        throw new Error('Appointment not found');
      }

      // Optimistic update
      const optimisticUpdate = {
        ...appointment,
        updatedAt: new Date().toISOString(),
      };
      dispatch({ type: 'UPDATE_APPOINTMENT', payload: optimisticUpdate });

      try {
        const updated = await appointmentApi.update(appointment);
        dispatch({ type: 'UPDATE_APPOINTMENT', payload: updated });
        return updated;
      } catch (error) {
        // Rollback on error
        dispatch({ type: 'ROLLBACK_UPDATE', payload: original });
        throw error;
      }
    },
    [state.appointments]
  );

  const deleteAppointment = useCallback(
    async (id: string): Promise<void> => {
      // Store original for rollback
      const original = state.appointments.find((apt) => apt.id === id);
      if (!original) {
        throw new Error('Appointment not found');
      }

      // Optimistic delete
      dispatch({ type: 'DELETE_APPOINTMENT', payload: id });

      try {
        await appointmentApi.delete(id);
      } catch (error) {
        // Rollback on error
        dispatch({ type: 'ROLLBACK_DELETE', payload: original });
        throw error;
      }
    },
    [state.appointments]
  );

  const getAppointmentById = useCallback(
    (id: string) => {
      return state.appointments.find((apt) => apt.id === id);
    },
    [state.appointments]
  );

  const refetch = useCallback(async () => {
    await fetchAppointments();
  }, [fetchAppointments]);

  return (
    <AppointmentContext.Provider
      value={{
        state,
        dispatch,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        getAppointmentById,
        refetch,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}

export function useAppointmentContext() {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error('useAppointmentContext must be used within an AppointmentProvider');
  }
  return context;
}
