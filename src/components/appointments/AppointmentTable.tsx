'use client';

import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Appointment } from '@/types';
import { formatDateShort } from '@/utils/dateUtils';
import { formatTime, calculateEndTime, formatDuration } from '@/utils/timeUtils';
import { useAppointments } from '@/hooks/useAppointments';
import { MoreHorizontal, Pencil, Trash2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface AppointmentTableProps {
  appointments: Appointment[];
}

const statusColors = {
  scheduled: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export function AppointmentTable({ appointments }: AppointmentTableProps) {
  const { deleteAppointment, updateAppointment } = useAppointments();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);

  const handleDelete = (appointment: Appointment) => {
    setAppointmentToDelete(appointment);
    setDeleteDialogOpen(true);
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (appointmentToDelete) {
      setIsDeleting(true);
      try {
        await deleteAppointment(appointmentToDelete.id);
        toast.success('Appointment deleted');
        setDeleteDialogOpen(false);
        setAppointmentToDelete(null);
      } catch {
        toast.error('Failed to delete appointment');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleCancelAppointment = async (appointment: Appointment) => {
    try {
      await updateAppointment({ ...appointment, status: 'cancelled' });
      toast.success('Appointment cancelled');
    } catch {
      toast.error('Failed to cancel appointment');
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-lg border p-8 text-center">
        <p className="text-gray-500">No appointments found</p>
        <Link href="/appointments/new">
          <Button className="mt-4">Create your first appointment</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{appointment.title}</div>
                    {appointment.description && (
                      <div className="text-sm text-gray-500 truncate max-w-[200px]">
                        {appointment.description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>{formatDateShort(appointment.date)}</TableCell>
                <TableCell>
                  {formatTime(appointment.startTime)} -{' '}
                  {formatTime(calculateEndTime(appointment.startTime, appointment.duration))}
                </TableCell>
                <TableCell>{formatDuration(appointment.duration)}</TableCell>
                <TableCell>
                  <Badge className={statusColors[appointment.status]}>
                    {appointment.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/appointments/${appointment.id}/edit`}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      {appointment.status === 'scheduled' && (
                        <DropdownMenuItem onClick={() => handleCancelAppointment(appointment)}>
                          <XCircle className="h-4 w-4 mr-2" />
                          Cancel
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => handleDelete(appointment)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Appointment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{appointmentToDelete?.title}&quot;? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
