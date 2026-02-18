
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InspectionScheduler } from '@/components/admin/InspectionScheduler';
import { BuilderMeetingScheduler } from '@/components/admin/BuilderMeetingScheduler';
import { SmartSchedulingPanel } from '@/components/admin/SmartSchedulingPanel';
import { useToast } from '@/hooks/use-toast';
import { 
  CalendarDays, 
  Users, 
  MapPin, 
  Clock, 
  Filter,
  Brain,
  CheckCircle,
  AlertCircle,
  Calendar as CalendarIcon
} from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';
import { ScheduleEvent, SchedulingSuggestion } from '@/utils/smartScheduling';

export const SchedulingDashboard = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'list' | 'resources' | 'smart'>('calendar');
  const [filterBy, setFilterBy] = useState<'all' | 'inspections' | 'meetings'>('all');
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const { toast } = useToast();

  // Mock events data with coordinates for smart scheduling
  useEffect(() => {
    const mockEvents: ScheduleEvent[] = [
      {
        id: '1',
        title: 'Electrical Inspection - Cascade View',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '09:00',
        duration: '1 hour',
        type: 'inspection',
        location: 'Seattle',
        assignedTo: 'David Wilson',
        priority: 'High',
        coordinates: { lat: 47.6062, lng: -122.3321 }
      },
      {
        id: '2',
        title: 'Builder Meeting - Pacific NW',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: '14:00',
        duration: '2 hours',
        type: 'meeting',
        location: 'Bellevue',
        assignedTo: 'Sarah Davis',
        priority: 'Medium',
        coordinates: { lat: 47.6101, lng: -122.2015 }
      },
      {
        id: '3',
        title: 'Project Review - Westlake',
        date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
        time: '10:30',
        duration: '1.5 hours',
        type: 'meeting',
        location: 'Redmond',
        assignedTo: 'John Smith',
        priority: 'High',
        coordinates: { lat: 47.6740, lng: -122.1215 }
      },
      {
        id: '4',
        title: 'Final Inspection - Pine Ridge',
        date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
        time: '11:00',
        duration: '1 hour',
        type: 'inspection',
        location: 'Kirkland',
        assignedTo: 'David Wilson',
        priority: 'Medium',
        coordinates: { lat: 47.6815, lng: -122.2087 }
      }
    ];
    setEvents(mockEvents);
  }, []);

  const filteredEvents = events.filter(event => {
    if (filterBy === 'all') return true;
    return filterBy === 'inspections' ? event.type === 'inspection' : event.type === 'meeting';
  });

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const handleScheduleInspection = (inspection: any) => {
    const newEvent: ScheduleEvent = {
      id: `inspection-${Date.now()}`,
      title: `${inspection.type} - ${inspection.project}`,
      date: inspection.date,
      time: inspection.time,
      duration: inspection.duration,
      type: 'inspection',
      location: inspection.location || 'TBD',
      assignedTo: inspection.inspector,
      priority: inspection.priority || 'Medium'
    };
    
    setEvents(prev => [...prev, newEvent]);
    toast({
      title: "Inspection Scheduled",
      description: `${inspection.type} scheduled for ${inspection.date} at ${inspection.time}`,
    });
  };

  const handleScheduleMeeting = (meeting: any) => {
    const newEvent: ScheduleEvent = {
      id: `meeting-${Date.now()}`,
      title: meeting.title,
      date: meeting.date,
      time: meeting.time,
      duration: meeting.duration,
      type: 'meeting',
      location: meeting.location || 'Virtual',
      assignedTo: meeting.organizer,
      priority: meeting.priority || 'Medium'
    };
    
    setEvents(prev => [...prev, newEvent]);
    toast({
      title: "Meeting Scheduled",
      description: `${meeting.title} scheduled for ${meeting.date} at ${meeting.time}`,
    });
  };

  const handleOptimizeSchedule = (optimizedEvents: ScheduleEvent[]) => {
    setEvents(optimizedEvents);
    toast({
      title: "Schedule Optimized",
      description: "Routes have been optimized for better efficiency",
    });
  };

  const handleApplySuggestion = (suggestion: SchedulingSuggestion) => {
    toast({
      title: "AI Suggestion",
      description: `${suggestion.reason} - Confidence: ${suggestion.confidence}%`,
    });
  };

  const getEventColor = (type: string, priority: string) => {
    if (type === 'inspection') {
      return priority === 'High' ? 'bg-red-100 border-red-300 text-red-800' :
             priority === 'Medium' ? 'bg-amber-100 border-amber-300 text-amber-800' :
             'bg-blue-100 border-blue-300 text-blue-800';
    } else {
      return priority === 'High' ? 'bg-purple-100 border-purple-300 text-purple-800' :
             'bg-indigo-100 border-indigo-300 text-indigo-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Scheduling Dashboard</h2>
          <p className="text-gray-600">Manage inspections, meetings, and optimize schedules</p>
        </div>
        <div className="flex gap-2">
          <InspectionScheduler onSchedule={handleScheduleInspection} />
          <BuilderMeetingScheduler onSchedule={handleScheduleMeeting} />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Events</p>
                <p className="text-2xl font-bold">
                  {events.filter(e => e.date === format(new Date(), 'yyyy-MM-dd')).length}
                </p>
              </div>
              <CalendarDays className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold">{events.length}</p>
              </div>
              <Clock className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Inspectors</p>
                <p className="text-2xl font-bold">4</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                <p className="text-2xl font-bold">94%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Schedule Overview</CardTitle>
                <div className="flex gap-2">
                  <Select value={filterBy} onValueChange={(value: any) => setFilterBy(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Events</SelectItem>
                      <SelectItem value="inspections">Inspections</SelectItem>
                      <SelectItem value="meetings">Meetings</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
                    <TabsList>
                      <TabsTrigger value="calendar">Calendar</TabsTrigger>
                      <TabsTrigger value="list">List</TabsTrigger>
                      <TabsTrigger value="resources">Resources</TabsTrigger>
                      <TabsTrigger value="smart">
                        <Brain className="h-4 w-4 mr-1" />
                        Smart
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {viewMode === 'calendar' && (
                <div className="space-y-4">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                  />
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">
                      Events for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                    </h4>
                    {filteredEvents
                      .filter(event => event.date === format(selectedDate, 'yyyy-MM-dd'))
                      .map(event => (
                        <div key={event.id} className={`p-3 rounded border ${getEventColor(event.type, event.priority)}`}>
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{event.title}</p>
                              <p className="text-sm opacity-75">
                                {event.time} • {event.duration} • {event.assignedTo}
                              </p>
                              {event.location && (
                                <p className="text-sm opacity-75 flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {event.location}
                                </p>
                              )}
                            </div>
                            <Badge variant="outline">{event.type}</Badge>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              
              {viewMode === 'list' && (
                <div className="space-y-3">
                  {filteredEvents.map(event => (
                    <Card key={event.id} className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="font-medium">{event.title}</p>
                          <p className="text-sm text-gray-600">
                            {format(new Date(event.date), 'MMM d')} at {event.time} • {event.assignedTo}
                          </p>
                          {event.location && (
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={event.priority === 'High' ? 'destructive' : 'secondary'}>
                            {event.priority}
                          </Badge>
                          <Badge variant="outline">{event.type}</Badge>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              
              {viewMode === 'resources' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {['David Wilson', 'Sarah Davis', 'John Smith', 'Amanda Lee'].map(person => {
                      const personEvents = filteredEvents.filter(e => e.assignedTo === person);
                      return (
                        <Card key={person} className="p-4">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="font-medium">{person}</h4>
                            <Badge variant="secondary">{personEvents.length} events</Badge>
                          </div>
                          <div className="space-y-2">
                            {personEvents.slice(0, 3).map(event => (
                              <div key={event.id} className="text-sm p-2 bg-gray-50 rounded">
                                <p className="font-medium">{event.title}</p>
                                <p className="text-gray-600">{format(new Date(event.date), 'MMM d')} • {event.time}</p>
                              </div>
                            ))}
                            {personEvents.length > 3 && (
                              <p className="text-sm text-gray-500">+{personEvents.length - 3} more</p>
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {viewMode === 'smart' && (
                <SmartSchedulingPanel 
                  events={events}
                  onOptimizeSchedule={handleOptimizeSchedule}
                  onApplySuggestion={handleApplySuggestion}
                />
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <CalendarIcon className="mr-2 h-4 w-4" />
                View Full Calendar
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Manage Team
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <MapPin className="mr-2 h-4 w-4" />
                Route Optimizer
              </Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-green-500 mt-1" />
                <div className="text-sm">
                  <p className="font-medium">Inspection completed</p>
                  <p className="text-gray-600">Cascade View - David Wilson</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-1" />
                <div className="text-sm">
                  <p className="font-medium">Schedule conflict detected</p>
                  <p className="text-gray-600">Meeting overlap resolved</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Brain className="h-4 w-4 text-purple-500 mt-1" />
                <div className="text-sm">
                  <p className="font-medium">AI optimization applied</p>
                  <p className="text-gray-600">Routes optimized for efficiency</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
