import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Plus, Bell, Filter, GitBranch } from 'lucide-react';
import { BuilderCalendarView } from './BuilderCalendarView';
import { BuilderEventsList } from './BuilderEventsList';
import { RequestInspectionDialog } from './RequestInspectionDialog';
import { RequestMeetingDialog } from './RequestMeetingDialog';
import { ProjectTimelineView } from './ProjectTimelineView';
import { ScheduleNotifications } from './ScheduleNotifications';

export interface ScheduleEvent {
  id: string;
  projectId: string;
  projectName: string;
  type: 'inspection' | 'meeting' | 'deadline';
  title: string;
  date: string;
  time: string;
  duration?: string;
  location?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  inspector?: string;
  notes?: string;
}

// Mock data for demonstration
const mockEvents: ScheduleEvent[] = [
  {
    id: '1',
    projectId: 'PRJ-001',
    projectName: 'Riverside Commons Phase 2',
    type: 'inspection',
    title: 'Final Electrical Inspection',
    date: '2025-12-18',
    time: '9:00 AM',
    duration: '2 hours',
    location: '123 Riverside Dr, Building A',
    status: 'confirmed',
    inspector: 'Mike Johnson',
  },
  {
    id: '2',
    projectId: 'PRJ-002',
    projectName: 'Harbor View Residences',
    type: 'meeting',
    title: 'Technical Review Meeting',
    date: '2025-12-20',
    time: '2:00 PM',
    duration: '1 hour',
    location: 'PSE Office - Conference Room B',
    status: 'confirmed',
  },
  {
    id: '3',
    projectId: 'PRJ-001',
    projectName: 'Riverside Commons Phase 2',
    type: 'deadline',
    title: 'Permit Renewal Deadline',
    date: '2025-12-22',
    time: '5:00 PM',
    status: 'pending',
  },
  {
    id: '4',
    projectId: 'PRJ-003',
    projectName: 'Tech Park Development',
    type: 'inspection',
    title: 'Rough-In Inspection',
    date: '2025-12-23',
    time: '10:00 AM',
    duration: '3 hours',
    location: '456 Tech Blvd',
    status: 'pending',
    inspector: 'Sarah Williams',
  },
  {
    id: '5',
    projectId: 'PRJ-002',
    projectName: 'Harbor View Residences',
    type: 'inspection',
    title: 'Foundation Inspection',
    date: '2025-12-16',
    time: '8:00 AM',
    duration: '2 hours',
    location: '789 Harbor Way',
    status: 'completed',
    inspector: 'Tom Davis',
  },
];

export const BuilderScheduleDashboard: React.FC = () => {
  const [isInspectionDialogOpen, setIsInspectionDialogOpen] = useState(false);
  const [isMeetingDialogOpen, setIsMeetingDialogOpen] = useState(false);
  const [activeView, setActiveView] = useState<'calendar' | 'list'>('calendar');

  const upcomingInspections = mockEvents.filter(
    (e) => e.type === 'inspection' && e.status !== 'completed'
  ).length;
  const scheduledMeetings = mockEvents.filter(
    (e) => e.type === 'meeting' && e.status !== 'completed'
  ).length;
  const thisWeekEvents = mockEvents.filter((e) => {
    const eventDate = new Date(e.date);
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return eventDate >= now && eventDate <= weekFromNow;
  }).length;
  const pendingRequests = mockEvents.filter((e) => e.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Upcoming Inspections
                </p>
                <p className="text-2xl font-bold">{upcomingInspections}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Scheduled Meetings
                </p>
                <p className="text-2xl font-bold">{scheduledMeetings}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  This Week's Events
                </p>
                <p className="text-2xl font-bold">{thisWeekEvents}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <MapPin className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Pending Requests
                </p>
                <p className="text-2xl font-bold">{pendingRequests}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Bell className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setIsInspectionDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Request Inspection
        </Button>
        <Button variant="outline" onClick={() => setIsMeetingDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Request Meeting with PSE
        </Button>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Calendar/List and Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'calendar' | 'list')}>
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="calendar">
                  <Calendar className="h-4 w-4 mr-2" />
                  Calendar
                </TabsTrigger>
                <TabsTrigger value="list">
                  <Filter className="h-4 w-4 mr-2" />
                  List View
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="calendar" className="mt-4">
              <BuilderCalendarView events={mockEvents} />
            </TabsContent>

            <TabsContent value="list" className="mt-4">
              <BuilderEventsList events={mockEvents} />
            </TabsContent>
          </Tabs>

          {/* Project Timeline */}
          <ProjectTimelineView />
        </div>

        {/* Right Column - Notifications */}
        <div className="lg:col-span-1">
          <ScheduleNotifications />
        </div>
      </div>

      {/* Dialogs */}
      <RequestInspectionDialog
        open={isInspectionDialogOpen}
        onOpenChange={setIsInspectionDialogOpen}
      />
      <RequestMeetingDialog
        open={isMeetingDialogOpen}
        onOpenChange={setIsMeetingDialogOpen}
      />
    </div>
  );
};
