
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, CheckCircle, AlertTriangle, Flag } from 'lucide-react';

interface PSEProjectTimelineProps {
  project: any;
}

export const PSEProjectTimeline: React.FC<PSEProjectTimelineProps> = ({ project }) => {
  const milestones = [
    { 
      name: "Application Submitted", 
      date: project.submittedDate || "2025-05-15", 
      status: "completed",
      description: "Initial application received from builder"
    },
    { 
      name: "Initial Review Complete", 
      date: "2025-05-18", 
      status: "completed",
      description: "PSE admin completed initial document review"
    },
    { 
      name: "Engineering Assessment", 
      date: "2025-05-22", 
      status: "in-progress",
      description: "Engineering team reviewing technical requirements"
    },
    { 
      name: "Design Approval", 
      date: "2025-05-25", 
      status: "pending",
      description: "Final design approval and sign-off"
    },
    { 
      name: "Construction Ready", 
      date: "2025-05-30", 
      status: "pending",
      description: "All permits and approvals in place"
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in-progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'pending': return <AlertTriangle className="h-4 w-4 text-gray-400" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Timeline Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Project Timeline & Milestones
          </CardTitle>
          <CardDescription>Track internal deadlines and milestone progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Key Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">12</p>
                <p className="text-sm text-gray-600">Days in Current Phase</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">85%</p>
                <p className="text-sm text-gray-600">On-Time Performance</p>
              </div>
              <div className="text-center p-4 bg-amber-50 rounded-lg">
                <p className="text-2xl font-bold text-amber-600">3</p>
                <p className="text-sm text-gray-600">Days Until Next Milestone</p>
              </div>
            </div>

            {/* Timeline */}
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              <div className="space-y-6">
                {milestones.map((milestone, index) => (
                  <div key={index} className="relative flex items-start">
                    <div className="absolute left-4 p-2 bg-white border-2 border-gray-200 rounded-full">
                      {getStatusIcon(milestone.status)}
                    </div>
                    <div className="ml-16">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{milestone.name}</h3>
                          <p className="text-sm text-gray-600">{milestone.description}</p>
                          <p className="text-xs text-gray-500 mt-1">{milestone.date}</p>
                        </div>
                        <Badge className={getStatusColor(milestone.status)}>
                          {milestone.status.replace('-', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Deadlines */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Deadlines</CardTitle>
          <CardDescription>Critical dates and deadlines to track</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border border-red-200 bg-red-50 rounded">
              <div className="flex items-center">
                <Flag className="h-4 w-4 text-red-500 mr-3" />
                <div>
                  <p className="font-medium text-red-800">Engineering Review Deadline</p>
                  <p className="text-sm text-red-600">Due in 2 days</p>
                </div>
              </div>
              <Badge variant="destructive">Critical</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border border-amber-200 bg-amber-50 rounded">
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-amber-500 mr-3" />
                <div>
                  <p className="font-medium text-amber-800">Permit Application Due</p>
                  <p className="text-sm text-amber-600">Due in 5 days</p>
                </div>
              </div>
              <Badge className="bg-amber-100 text-amber-800">Medium</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Schedule Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button>
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Inspection
            </Button>
            <Button variant="outline">
              <Clock className="h-4 w-4 mr-2" />
              Extend Deadline
            </Button>
            <Button variant="outline">
              Update Timeline
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
