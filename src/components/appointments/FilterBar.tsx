"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import type { FilterState, AppointmentStatus } from "@/types";
import { Search, X } from "lucide-react";

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

export function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  const [searchValue, setSearchValue] = useState(filters.search);
  const debouncedSearch = useDebounce(searchValue, 300);

  // Notify parent when debounced search changes
  const notifySearchChange = useCallback(
    (search: string) => {
      onFilterChange({ ...filters, search });
    },
    [filters, onFilterChange],
  );

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      notifySearchChange(debouncedSearch);
    }
  }, [debouncedSearch, filters.search, notifySearchChange]);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };

  const handleStatusChange = (value: string) => {
    onFilterChange({ ...filters, status: value as AppointmentStatus | "all" });
  };

  const handleDateFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, dateFrom: e.target.value });
  };

  const handleDateToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, dateTo: e.target.value });
  };

  const handleSortChange = (value: string) => {
    onFilterChange({ ...filters, sortBy: value as FilterState["sortBy"] });
  };

  const handleClearFilters = () => {
    setSearchValue("");
    onFilterChange({
      search: "",
      status: "all",
      dateFrom: "",
      dateTo: "",
      sortBy: "date",
      sortOrder: "asc",
    });
  };

  const hasActiveFilters =
    searchValue ||
    filters.status !== "all" ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="bg-white p-4 rounded-lg border space-y-4">
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-50">
          <Label htmlFor="search" className="text-sm text-gray-600">
            Search
          </Label>
          <div className="relative mt-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              placeholder="Search by title or description..."
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="w-37.5">
          <Label htmlFor="status" className="text-sm text-gray-600">
            Status
          </Label>
          <Select value={filters.status} onValueChange={handleStatusChange}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-37.5">
          <Label htmlFor="dateFrom" className="text-sm text-gray-600">
            From Date
          </Label>
          <Input
            id="dateFrom"
            type="date"
            value={filters.dateFrom}
            onChange={handleDateFromChange}
            className="mt-1"
          />
        </div>

        <div className="w-37.5">
          <Label htmlFor="dateTo" className="text-sm text-gray-600">
            To Date
          </Label>
          <Input
            id="dateTo"
            type="date"
            value={filters.dateTo}
            onChange={handleDateToChange}
            className="mt-1"
          />
        </div>

        <div className="w-37.5">
          <Label htmlFor="sortBy" className="text-sm text-gray-600">
            Sort By
          </Label>
          <Select value={filters.sortBy} onValueChange={handleSortChange}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="status">Status</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="text-gray-500"
          >
            <X className="h-4 w-4 mr-1" />
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
