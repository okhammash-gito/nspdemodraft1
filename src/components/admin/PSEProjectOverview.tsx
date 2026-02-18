
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Building, MapPin, Phone, Mail, User, Calendar, CheckCircle, 
  MessageSquare, Flag, AlertTriangle, FileText, Clock 
} from 'lucide-react';

interface PSEProjectOverviewProps {
  project: any;
  criticalDocuments: any[];
}

export const PSEProjectOverview: React.FC<PSEProjectOverviewProps> = ({ 
  project, 
  criticalDocuments 
}) => {
  const documentProgress = project.documents?.length > 0 
    ? (project.documents.filter((doc: any) => doc.reviewStatus === 'approved').length / project.documents.length) * 100 
    : 0;

  return (
    <div className="space-y-6">
      {/* Critical Items Alert */}
      {criticalDocuments.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-red-800">Critical Documents Require Review</h4>
                <p className="mt-1 text-sm text-red-700">
                  {criticalDocuments.length} document(s) must be reviewed before advancing to the next phase.
                </p>
                <Button size="sm" className="mt-3 bg-red-600 hover:bg-red-700">
                  Review Critical Documents
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Project Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Details */}
          <Card>
            <CardHeader>
              <CardTitle>Project Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Service Type</p>
                    <p className="font-medium">{project.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Address</p>
                    <div className="flex items-start">
                      <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-0.5" />
                      <p className="font-medium">{project.address}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Submitted Date</p>
                    <p className="font-medium">{project.submittedDate || project.submissionDate}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Current Phase</p>
                    <Badge variant="outline">Phase {project.currentPhase || 1}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Target Completion</p>
                    <p className="font-medium">{project.targetCompletion || 'TBD'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Project Progress</p>
                    <div className="space-y-2">
                      <Progress value={project.progress} className="h-2" />
                      <p className="text-sm text-gray-600">{project.progress}% Complete</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Review Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Document Review Progress</CardTitle>
              <CardDescription>Track the status of all project documents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-gray-600">{Math.round(documentProgress)}% Complete</span>
                </div>
                <Progress value={documentProgress} className="h-3" />
                
                <div className="grid grid-cols-4 gap-4 mt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {project.documents?.filter((doc: any) => doc.reviewStatus === 'approved').length || 0}
                    </p>
                    <p className="text-xs text-gray-600">Approved</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {project.documents?.filter((doc: any) => doc.reviewStatus === 'in-progress').length || 0}
                    </p>
                    <p className="text-xs text-gray-600">In Review</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-amber-600">
                      {project.documents?.filter((doc: any) => doc.reviewStatus === 'needs-revision').length || 0}
                    </p>
                    <p className="text-xs text-gray-600">Needs Revision</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-600">
                      {project.documents?.filter((doc: any) => !doc.reviewStatus || doc.reviewStatus === 'not-reviewed').length || 0}
                    </p>
                    <p className="text-xs text-gray-600">Pending</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent PSE Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Recent PSE Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Load calculations approved</p>
                    <p className="text-xs text-gray-500">2 hours ago by Sarah Chen</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <MessageSquare className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Internal note added to site plan</p>
                    <p className="text-xs text-gray-500">4 hours ago by John Edwards</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Flag className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Compliance review flagged for follow-up</p>
                    <p className="text-xs text-gray-500">Yesterday by Mike Johnson</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Project Contacts */}
          <Card>
            <CardHeader>
              <CardTitle>Project Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Builder Project Manager</p>
                <div className="mt-1 space-y-1">
                  <div className="flex items-center">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm">{project.builderProjectManager?.name || 'Not assigned'}</span>
                  </div>
                  {project.builderProjectManager?.email && (
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm">{project.builderProjectManager.email}</span>
                    </div>
                  )}
                  {project.builderProjectManager?.phone && (
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm">{project.builderProjectManager.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium text-gray-700">PSE Project Manager</p>
                <div className="mt-1 space-y-1">
                  <div className="flex items-center">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm">{project.pseProjectManager?.name || project.assignedPM?.pse || 'Not assigned'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Priority Items */}
          <Card>
            <CardHeader>
              <CardTitle>Priority Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {criticalDocuments.length > 0 && (
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded">
                    <div className="flex items-center">
                      <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
                      <span className="text-sm">Critical documents pending</span>
                    </div>
                    <Badge variant="destructive">{criticalDocuments.length}</Badge>
                  </div>
                )}
                
                <div className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 text-amber-500 mr-2" />
                    <span className="text-sm">Phase deadline in 5 days</span>
                  </div>
                  <Badge variant="secondary">Medium</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 text-blue-500 mr-2" />
                    <span className="text-sm">Inspection scheduled</span>
                  </div>
                  <Badge variant="outline">Upcoming</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
