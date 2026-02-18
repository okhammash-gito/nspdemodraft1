import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  FileText,
  Building2,
  CalendarClock,
} from 'lucide-react';
import { ScheduleEvent } from './BuilderScheduleDashboard';
import { RequestRescheduleDialog } from './RequestRescheduleDialog';

interface EventDetailDialogProps {
  event: ScheduleEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigateToProject?: (projectId: string) => void;
}

const getStatusBadge = (status: ScheduleEvent['status']) => {
  switch (status) {
    case 'confirmed':
      return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Confirmed</Badge>;
    case 'pending':
      return <Badge variant="secondary">Pending</Badge>;
    case 'completed':
      return <Badge variant="outline">Completed</Badge>;
    case 'cancelled':
      return <Badge variant="destructive">Cancelled</Badge>;
    case 'rescheduled':
      return <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">Rescheduled</Badge>;
  }
};

const getTypeBadge = (type: ScheduleEvent['type']) => {
  switch (type) {
    case 'inspection':
      return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Inspection</Badge>;
    case 'meeting':
      return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Meeting</Badge>;
    case 'deadline':
      return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Deadline</Badge>;
  }
};

export const EventDetailDialog: React.FC<EventDetailDialogProps> = ({
  event,
  open,
  onOpenChange,
  onNavigateToProject,
}) => {
  const [isRescheduleDialogOpen, setIsRescheduleDialogOpen] = useState(false);

  if (!event) return null;

  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const canReschedule = event.status !== 'completed' && event.status !== 'cancelled';

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <div className="flex items-center gap-2 flex-wrap">
              {getTypeBadge(event.type)}
              {getStatusBadge(event.status)}
            </div>
            <DialogTitle className="text-xl mt-2">{event.title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Project Info */}
            <div
              className={`flex items-center gap-3 p-3 rounded-lg bg-muted/50 ${
                onNavigateToProject ? 'cursor-pointer hover:bg-muted transition-colors' : ''
              }`}
              onClick={() => onNavigateToProject?.(event.projectId)}
            >
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Project</p>
                <p className="font-medium">{event.projectName}</p>
                <p className="text-xs text-muted-foreground">{event.projectId}</p>
              </div>
            </div>

            <Separator />

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">{formattedDate}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Time</p>
                  <p className="font-medium">{event.time}</p>
                  {event.duration && (
                    <p className="text-xs text-muted-foreground">Duration: {event.duration}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            {event.location && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{event.location}</p>
                </div>
              </div>
            )}

            {/* Inspector */}
            {event.inspector && (
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Inspector</p>
                  <p className="font-medium">{event.inspector}</p>
                </div>
              </div>
            )}

            {/* Notes */}
            {event.notes && (
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="text-sm">{event.notes}</p>
                </div>
              </div>
            )}

            <Separator />

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              {canReschedule && (
                <Button
                  variant="outline"
                  onClick={() => setIsRescheduleDialogOpen(true)}
                >
                  <CalendarClock className="h-4 w-4 mr-2" />
                  Request Reschedule
                </Button>
              )}
              <Button variant="secondary" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <RequestRescheduleDialog
        event={event}
        open={isRescheduleDialogOpen}
        onOpenChange={setIsRescheduleDialogOpen}
      />
    </>
  );
};
