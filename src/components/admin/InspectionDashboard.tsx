
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, MapPin, User, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { InspectionScheduler } from './InspectionScheduler';
import { InspectionDetailDialog } from './InspectionDetailDialog';

export const InspectionDashboard = () => {
  const [inspections, setInspections] = useState([
    {
      id: "INS-001",
      project: "Cascade View Homes",
      projectId: "PRJ-2025-003",
      builder: "Mountain View Developers",
      type: "Trenching Inspection",
      date: "2025-05-24",
      time: "10:00 AM",
      inspector: "David Wilson",
      inspectorId: "david-wilson",
      status: "Scheduled",
      location: "1234 Pine Ridge Dr, Bellevue, WA",
      estimatedDuration: "1 hour",
      specialRequirements: "Bring gas detector equipment"
    },
    {
      id: "INS-002",
      project: "Westlake Residences",
      projectId: "PRJ-2025-002",
      builder: "Northwest Homes",
      type: "Final Service Inspection",
      date: "2025-05-26",
      time: "1:30 PM",
      inspector: "Amanda Lee",
      inspectorId: "amanda-lee",
      status: "Scheduled",
      location: "5678 Westlake Ave, Seattle, WA",
      estimatedDuration: "1.5 hours",
      specialRequirements: ""
    },
    {
      id: "INS-003",
      project: "Riverfront Condos",
      projectId: "PRJ-2025-004",
      builder: "Puget Construction",
      type: "Meter Set Inspection",
      date: "2025-05-27",
      time: "9:00 AM",
      inspector: "Robert Chen",
      inspectorId: "robert-chen",
      status: "Scheduled",
      location: "9012 Riverfront Blvd, Tacoma, WA",
      estimatedDuration: "1 hour",
      specialRequirements: "Customer must be present for meter access"
    }
  ]);

  const [selectedInspection, setSelectedInspection] = useState<any>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const inspectors = [
    { id: "david-wilson", name: "David Wilson", todayInspections: 3, thisWeekInspections: 12, workload: 75 },
    { id: "amanda-lee", name: "Amanda Lee", todayInspections: 2, thisWeekInspections: 10, workload: 60 },
    { id: "robert-chen", name: "Robert Chen", todayInspections: 4, thisWeekInspections: 15, workload: 90 },
    { id: "sarah-davis", name: "Sarah Davis", todayInspections: 1, thisWeekInspections: 8, workload: 45 },
  ];

  const handleScheduleInspection = (newInspection: any) => {
    setInspections([...inspections, newInspection]);
  };

  const handleViewDetails = (inspection: any) => {
    setSelectedInspection(inspection);
    setDetailDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Scheduled': return 'bg-blue-100 text-blue-800';
      case 'In Progress': return 'bg-amber-100 text-amber-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Failed': return 'bg-red-100 text-red-800';
      case 'Cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const todayInspections = inspections.filter(i => i.date === "2025-05-24").length;
  const thisWeekInspections = inspections.length;
  const overdueInspections = 0; // Mock data
  const completedToday = 0; // Mock data

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Inspection Management</h2>
          <p className="text-gray-600">Schedule, track, and manage all field inspections</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Export Schedule</Button>
          <InspectionScheduler onSchedule={handleScheduleInspection} />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Today's Inspections</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{todayInspections}</div>
            <p className="text-xs text-muted-foreground">3 scheduled, 0 completed</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{thisWeekInspections}</div>
            <p className="text-xs text-muted-foreground">All scheduled inspections</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Pending Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">2</div>
            <p className="text-xs text-muted-foreground">Need inspector assignment</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Overdue Follow-ups</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueInspections}</div>
            <p className="text-xs text-muted-foreground">Failed inspections pending</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schedule">Inspection Schedule</TabsTrigger>
          <TabsTrigger value="workload">Inspector Workload</TabsTrigger>
          <TabsTrigger value="history">Recent History</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Inspections</CardTitle>
              <CardDescription>Next 7 days scheduled inspections</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {inspections.map((inspection) => (
                  <div key={inspection.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{inspection.project}</h3>
                          <Badge className={getStatusColor(inspection.status)}>
                            {inspection.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {inspection.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {inspection.time}
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {inspection.inspector}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {inspection.type}
                          </div>
                        </div>
                        
                        {inspection.specialRequirements && (
                          <div className="flex items-start gap-1 text-sm">
                            <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
                            <span className="text-amber-700">{inspection.specialRequirements}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleViewDetails(inspection)}
                        >
                          Details
                        </Button>
                        <Button size="sm">Reschedule</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workload">
          <Card>
            <CardHeader>
              <CardTitle>Inspector Workload</CardTitle>
              <CardDescription>Current workload distribution across inspection team</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {inspectors.map((inspector) => (
                  <div key={inspector.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{inspector.name}</h3>
                      <Badge variant={inspector.workload > 80 ? "destructive" : inspector.workload > 60 ? "default" : "secondary"}>
                        {inspector.workload}% capacity
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{inspector.todayInspections}</div>
                        <div className="text-sm text-gray-500">Today</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{inspector.thisWeekInspections}</div>
                        <div className="text-sm text-gray-500">This Week</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-600">{inspector.workload}%</div>
                        <div className="text-sm text-gray-500">Capacity</div>
                      </div>
                    </div>
                    
                    <Progress value={inspector.workload} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Recent Inspection History</CardTitle>
              <CardDescription>Last 30 days inspection results and outcomes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-2" />
                <p>Recent inspection history will be displayed here</p>
                <p className="text-sm">Including pass/fail rates, common issues, and trends</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Inspection Detail Dialog */}
      <InspectionDetailDialog 
        inspection={selectedInspection}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
      />
    </div>
  );
};
