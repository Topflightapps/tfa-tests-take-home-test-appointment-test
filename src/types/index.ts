export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';
export type AppointmentDuration = 30 | 60 | 120;

export interface Appointment {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24hr format)
  duration: AppointmentDuration;
  status: AppointmentStatus;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

export interface AppointmentState {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
}

export type AppointmentAction =
  | { type: 'ADD_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT'; payload: Appointment }
  | { type: 'DELETE_APPOINTMENT'; payload: string }
  | { type: 'LOAD_APPOINTMENTS'; payload: Appointment[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_INITIALIZED'; payload: boolean }
  | { type: 'ROLLBACK_ADD'; payload: string }
  | { type: 'ROLLBACK_UPDATE'; payload: Appointment }
  | { type: 'ROLLBACK_DELETE'; payload: Appointment };

export interface FilterState {
  search: string;
  status: AppointmentStatus | 'all';
  dateFrom: string;
  dateTo: string;
  sortBy: 'date' | 'title' | 'status';
  sortOrder: 'asc' | 'desc';
}
