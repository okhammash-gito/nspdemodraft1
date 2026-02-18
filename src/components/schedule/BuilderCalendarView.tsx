import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, isSameDay, isSameMonth } from 'date-fns';
import { Clock, MapPin, User, CalendarDays } from 'lucide-react';
import type { ScheduleEvent } from './BuilderScheduleDashboard';

interface BuilderCalendarViewProps {
  events: ScheduleEvent[];
}

export const BuilderCalendarView: React.FC<BuilderCalendarViewProps> = ({ events }) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [displayedMonth, setDisplayedMonth] = useState<Date>(new Date());
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const dateRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'inspection':
        return 'bg-green-500';
      case 'meeting':
        return 'bg-blue-500';
      case 'deadline':
        return 'bg-amber-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Confirmed</Badge>;
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Pending</Badge>;
      case 'completed':
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Cancelled</Badge>;
      case 'rescheduled':
        return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">Rescheduled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Filter events for the displayed month
  const eventsInMonth = events.filter((e) => {
    const eventDate = new Date(e.date);
    return isSameMonth(eventDate, displayedMonth);
  });

  // Group events by date
  const eventsByDate = eventsInMonth.reduce((acc, event) => {
    const dateKey = event.date;
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(event);
    return acc;
  }, {} as Record<string, ScheduleEvent[]>);

  // Sort dates chronologically
  const sortedDates = Object.keys(eventsByDate).sort((a, b) => 
    new Date(a).getTime() - new Date(b).getTime()
  );

  const datesWithEvents = events.map((e) => new Date(e.date));

  // Scroll to selected date when clicked
  useEffect(() => {
    if (selectedDate) {
      const dateKey = format(selectedDate, 'yyyy-MM-dd');
      const element = dateRefs.current[dateKey];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [selectedDate]);

  const handleMonthChange = (month: Date) => {
    setDisplayedMonth(month);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-6 w-full">
      {/* Calendar */}
      <Card className="flex-shrink-0">
        <CardHeader>
          <CardTitle className="text-lg">Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            month={displayedMonth}
            onMonthChange={handleMonthChange}
            className="rounded-md border pointer-events-auto"
            modifiers={{
              hasEvent: datesWithEvents,
            }}
            modifiersStyles={{
              hasEvent: {
                fontWeight: 'bold',
                textDecoration: 'underline',
                textDecorationColor: 'hsl(var(--primary))',
              },
            }}
          />
          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Legend</p>
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span>Inspection</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span>Meeting</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span>Deadline</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Events List */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-lg whitespace-nowrap">
              Events for {format(displayedMonth, 'MMMM yyyy')}
            </CardTitle>
            <Badge variant="secondary" className="text-xs flex-shrink-0">
              {eventsInMonth.length} event{eventsInMonth.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {eventsInMonth.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No events scheduled for this month</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px]" ref={scrollAreaRef}>
              <div className="space-y-6">
                {sortedDates.map((dateKey) => {
                  const dateEvents = eventsByDate[dateKey];
                  const eventDate = new Date(dateKey);
                  const isSelectedDate = selectedDate && isSameDay(eventDate, selectedDate);

                  return (
                    <div
                      key={dateKey}
                      ref={(el) => (dateRefs.current[dateKey] = el)}
                      className={`transition-colors ${isSelectedDate ? 'bg-accent/50 -mx-2 px-2 py-2 rounded-lg' : ''}`}
                    >
                      {/* Date Header */}
                      <div className="flex items-center gap-2 mb-3">
                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                        <h3 className="font-semibold text-sm">
                          {format(eventDate, 'EEEE, MMMM d')}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          {dateEvents.length}
                        </Badge>
                      </div>

                      {/* Events for this date */}
                      <div className="space-y-3 pl-6">
                        {dateEvents.map((event) => (
                          <div
                            key={event.id}
                            className="p-3 rounded-lg border bg-card hover:bg-accent/30 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`w-1 h-full min-h-[50px] rounded-full ${getEventTypeColor(
                                  event.type
                                )}`}
                              />
                              <div className="flex-1 space-y-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h4 className="font-medium text-sm">{event.title}</h4>
                                    <p className="text-xs text-muted-foreground">
                                      {event.projectName}
                                    </p>
                                  </div>
                                  {getStatusBadge(event.status)}
                                </div>
                                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {event.time}
                                    {event.duration && ` (${event.duration})`}
                                  </div>
                                  {event.location && (
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {event.location}
                                    </div>
                                  )}
                                  {event.inspector && (
                                    <div className="flex items-center gap-1">
                                      <User className="h-3 w-3" />
                                      {event.inspector}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
