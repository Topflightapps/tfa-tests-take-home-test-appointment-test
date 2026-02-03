'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTodaysAppointments } from '@/hooks/useAppointments';
import { formatTime, calculateEndTime } from '@/utils/timeUtils';
import { Clock, ArrowRight } from 'lucide-react';

const statusColors = {
  scheduled: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export function TodaysList() {
  const appointments = useTodaysAppointments();

  if (appointments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Today&apos;s Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-8">
            No appointments scheduled for today
          </p>
          <div className="flex justify-center">
            <Link href="/appointments/new">
              <Button variant="outline">Schedule an appointment</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Today&apos;s Appointments</CardTitle>
        <Link href="/appointments">
          <Button variant="ghost" size="sm">
            View all
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <Link
              key={appointment.id}
              href={`/appointments/${appointment.id}/edit`}
              className="block"
            >
              <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900 truncate">
                      {appointment.title}
                    </h3>
                    <Badge className={statusColors[appointment.status]}>
                      {appointment.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                    <Clock className="h-3 w-3" />
                    <span>
                      {formatTime(appointment.startTime)} -{' '}
                      {formatTime(calculateEndTime(appointment.startTime, appointment.duration))}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
