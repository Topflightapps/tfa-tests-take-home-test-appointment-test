import type { AppointmentState, AppointmentAction } from '@/types';

export const initialState: AppointmentState = {
  appointments: [],
  isLoading: false,
  error: null,
  isInitialized: false,
};

export function appointmentReducer(
  state: AppointmentState,
  action: AppointmentAction
): AppointmentState {
  switch (action.type) {
    case 'ADD_APPOINTMENT':
      return {
        ...state,
        appointments: [...state.appointments, action.payload],
      };

    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map((apt) =>
          apt.id === action.payload.id ? action.payload : apt
        ),
      };

    case 'DELETE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.filter((apt) => apt.id !== action.payload),
      };

    case 'LOAD_APPOINTMENTS':
      return {
        ...state,
        appointments: action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    case 'SET_INITIALIZED':
      return {
        ...state,
        isInitialized: action.payload,
      };

    case 'ROLLBACK_ADD':
      return {
        ...state,
        appointments: state.appointments.filter((apt) => apt.id !== action.payload),
      };

    case 'ROLLBACK_UPDATE':
      return {
        ...state,
        appointments: state.appointments.map((apt) =>
          apt.id === action.payload.id ? action.payload : apt
        ),
      };

    case 'ROLLBACK_DELETE':
      return {
        ...state,
        appointments: [...state.appointments, action.payload],
      };

    default:
      return state;
  }
}
