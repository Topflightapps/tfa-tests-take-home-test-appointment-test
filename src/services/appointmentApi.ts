import type { Appointment } from "@/types";

const API_BASE_URL = "http://localhost:3001";

export interface ApiFilterParams {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public statusText: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new ApiError(
      `API request failed: ${response.statusText}`,
      response.status,
      response.statusText,
    );
  }
  return response.json();
}

function buildFilterQuery(filters: ApiFilterParams): string {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set("q", filters.search);
  }

  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }

  if (filters.dateFrom) {
    params.set("date_gte", filters.dateFrom);
  }

  if (filters.dateTo) {
    params.set("date_lte", filters.dateTo);
  }

  if (filters.sortBy) {
    params.set("_sort", filters.sortBy);
    params.set("_order", filters.sortOrder || "asc");
  }

  if (filters.page !== undefined) {
    params.set("_page", String(filters.page));
  }

  if (filters.limit !== undefined) {
    params.set("_limit", String(filters.limit));
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export const appointmentApi = {
  async getAll(): Promise<Appointment[]> {
    const response = await fetch(`${API_BASE_URL}/appointments`);
    return handleResponse<Appointment[]>(response);
  },

  async getFiltered(filters: ApiFilterParams): Promise<Appointment[]> {
    const query = buildFilterQuery(filters);
    const response = await fetch(`${API_BASE_URL}/appointments${query}`);
    return handleResponse<Appointment[]>(response);
  },

  async getPaginated(
    filters: ApiFilterParams
  ): Promise<PaginatedResponse<Appointment>> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const query = buildFilterQuery({ ...filters, page, limit });
    const response = await fetch(`${API_BASE_URL}/appointments${query}`);

    if (!response.ok) {
      throw new ApiError(
        `API request failed: ${response.statusText}`,
        response.status,
        response.statusText
      );
    }

    const data = await response.json();
    const total = parseInt(response.headers.get("X-Total-Count") || "0", 10);
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  },

  async getById(id: string): Promise<Appointment> {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`);
    return handleResponse<Appointment>(response);
  },

  async create(
    appointment: Omit<Appointment, "id" | "createdAt" | "updatedAt">,
  ): Promise<Appointment> {
    const now = new Date().toISOString();
    const newAppointment = {
      ...appointment,
      createdAt: now,
      updatedAt: now,
    };

    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newAppointment),
    });
    return handleResponse<Appointment>(response);
  },

  async update(appointment: Appointment): Promise<Appointment> {
    const updatedAppointment = {
      ...appointment,
      updatedAt: new Date().toISOString(),
    };

    const response = await fetch(
      `${API_BASE_URL}/appointments/${appointment.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedAppointment),
      },
    );
    return handleResponse<Appointment>(response);
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new ApiError(
        `API request failed: ${response.statusText}`,
        response.status,
        response.statusText,
      );
    }
  },
};
