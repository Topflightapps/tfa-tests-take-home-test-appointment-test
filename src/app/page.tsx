'use client';

import Link from 'next/link';
import { StatCard } from '@/components/dashboard/StatCard';
import { TodaysList } from '@/components/dashboard/TodaysList';
import { Button } from '@/components/ui/button';
import { useAppointmentStats } from '@/hooks/useAppointments';
import { formatDate, getTodayString } from '@/utils/dateUtils';
import { CalendarDays, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function DashboardPage() {
  const stats = useAppointmentStats();
  const today = getTodayString();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">{formatDate(today)}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/calendar">
            <Button variant="outline">
              <CalendarDays className="h-4 w-4 mr-2" />
              View Calendar
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Appointments"
          value={stats.total}
          icon={CalendarDays}
          description="All time"
        />
        <StatCard
          title="Today's Schedule"
          value={stats.todayTotal}
          icon={Clock}
          description={`${stats.upcomingToday} upcoming`}
        />
        <StatCard
          title="Completed Today"
          value={stats.completedToday}
          icon={CheckCircle}
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          icon={XCircle}
          description="All time"
        />
      </div>

      <TodaysList />
    </div>
  );
}
