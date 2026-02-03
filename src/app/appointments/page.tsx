"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FilterBar } from "@/components/appointments/FilterBar";
import { AppointmentTable } from "@/components/appointments/AppointmentTable";
import {
  appointmentApi,
  type PaginatedResponse,
} from "@/services/appointmentApi";
import type { Appointment, FilterState } from "@/types";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 10;

function parseSearchParams(
  searchParams: URLSearchParams,
): FilterState & { page: number } {
  return {
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as FilterState["status"]) || "all",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
    sortBy: (searchParams.get("sortBy") as FilterState["sortBy"]) || "date",
    sortOrder:
      (searchParams.get("sortOrder") as FilterState["sortOrder"]) || "asc",
    page: parseInt(searchParams.get("page") || "1", 10),
  };
}

function buildSearchParams(
  filters: FilterState,
  page: number,
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.sortBy !== "date") params.set("sortBy", filters.sortBy);
  if (filters.sortOrder !== "asc") params.set("sortOrder", filters.sortOrder);
  if (page > 1) params.set("page", String(page));
  return params;
}

export default function AppointmentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [paginatedData, setPaginatedData] =
    useState<PaginatedResponse<Appointment> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { page, ...filters } = parseSearchParams(searchParams);

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await appointmentApi.getPaginated({
        search: filters.search,
        status: filters.status,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        page,
        limit: PAGE_SIZE,
      });
      setPaginatedData(data);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.search,
    filters.dateFrom,
    filters.dateTo,
    filters.sortBy,
    filters.sortOrder,
    page,
  ]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const navigateTo = useCallback(
    (newFilters: FilterState, newPage: number) => {
      const params = buildSearchParams(newFilters, newPage);
      const queryString = params.toString();
      router.push(
        queryString ? `/appointments?${queryString}` : "/appointments",
      );
    },
    [router],
  );

  const handleFilterChange = useCallback(
    (newFilters: FilterState) => {
      // Reset to page 1 when filters change
      navigateTo(newFilters, 1);
    },
    [navigateTo],
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      navigateTo(filters, newPage);
    },
    [filters, navigateTo],
  );

  const appointments = paginatedData?.data || [];
  const totalPages = paginatedData?.totalPages || 0;
  const total = paginatedData?.total || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-500 mt-1">
            Manage and filter your appointments
          </p>
        </div>
        <Link href="/appointments/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Appointment
          </Button>
        </Link>
      </div>

      <FilterBar filters={filters} onFilterChange={handleFilterChange} />

      {isLoading ? (
        <div className="bg-white rounded-lg border p-8 text-center">
          <p className="text-gray-500">Loading appointments...</p>
        </div>
      ) : (
        <>
          <AppointmentTable appointments={appointments} />

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-lg border px-4 py-3">
              <p className="text-sm text-gray-600">
                Showing {(page - 1) * PAGE_SIZE + 1} to{" "}
                {Math.min(page * PAGE_SIZE, total)} of {total} appointments
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <span className="text-sm text-gray-600 px-2">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
