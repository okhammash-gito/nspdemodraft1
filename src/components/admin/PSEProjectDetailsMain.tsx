
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, MessageSquare, Clock, Users, Calendar, BarChart3, 
  Shield, Zap, Flag, Target, CheckCircle, AlertTriangle, 
  Building, MapPin, Phone, Mail
} from 'lucide-react';
import { PSEProjectOverview } from './PSEProjectOverview';
import { PSEDocumentReview } from './PSEDocumentReview';
import { PSEInternalWorkflow } from './PSEInternalWorkflow';
import { PSEComplianceSafety } from './PSEComplianceSafety';
import { PSEProjectTimeline } from './PSEProjectTimeline';
import { PSETeamManagement } from './PSETeamManagement';
import { PSEProjectAnalytics } from './PSEProjectAnalytics';
import { PSEBuilderCommunication } from './PSEBuilderCommunication';
import { getProjectDetails } from '@/services/projectService';

export const PSEProjectDetailsMain: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [activeTab, setActiveTab] = useState("overview");
  
  const project = getProjectDetails(projectId || '');

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Project Not Found</h2>
          <p className="text-gray-500 mt-2">The requested project could not be found.</p>
        </div>
      </div>
    );
  }

  // Calculate document review progress
  const documents = project.documents || [];
  const documentProgress = documents.length > 0 
    ? (documents.filter(doc => doc.reviewStatus === 'approved').length / documents.length) * 100 
    : 0;

  // Critical documents that block phase progression
  const criticalDocuments = documents.filter(doc => doc.criticalForNextPhase && doc.reviewStatus !== 'approved');

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Project Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            <div className="flex items-center gap-4 mt-2 text-gray-600">
              <span>{project.id}</span>
              <span>•</span>
              <span>{project.type}</span>
              <span>•</span>
              <span>Builder: {project.builder || 'Unknown'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={
              project.status === 'On Track' ? 'bg-green-100 text-green-800' : 
              project.status === 'Delayed' ? 'bg-red-100 text-red-800' : 
              'bg-amber-100 text-amber-800'
            }>
              {project.status}
            </Badge>
            <Badge variant="outline">Phase {project.currentPhase || 1}</Badge>
            {criticalDocuments.length > 0 && (
              <Badge variant="destructive">
                <AlertTriangle className="h-3 w-3 mr-1" />
                {criticalDocuments.length} Critical Review{criticalDocuments.length > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Target className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Progress</p>
                  <p className="text-2xl font-bold">{project.progress}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <FileText className="h-5 w-5 text-green-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Document Review</p>
                  <p className="text-2xl font-bold">{Math.round(documentProgress)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-amber-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Days in Phase</p>
                  <p className="text-2xl font-bold">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-purple-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-600">Team Members</p>
                  <p className="text-2xl font-bold">4</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-3 mt-6">
          <Button onClick={() => setActiveTab("workflow")}>
            <Zap className="h-4 w-4 mr-2" />
            Advance Phase
          </Button>
          <Button variant="outline" onClick={() => setActiveTab("documents")}>
            <FileText className="h-4 w-4 mr-2" />
            Review Documents
          </Button>
          <Button variant="outline" onClick={() => setActiveTab("communication")}>
            <MessageSquare className="h-4 w-4 mr-2" />
            Contact Builder
          </Button>
          <Button variant="outline" onClick={() => setActiveTab("timeline")}>
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Inspection
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6 w-full justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="documents" className="relative">
            Document Review
            {criticalDocuments.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {criticalDocuments.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="workflow">Internal Workflow</TabsTrigger>
          <TabsTrigger value="compliance">Compliance & Safety</TabsTrigger>
          <TabsTrigger value="timeline">Timeline & Milestones</TabsTrigger>
          <TabsTrigger value="team">Team & Assignments</TabsTrigger>
          <TabsTrigger value="analytics">Analytics & Reports</TabsTrigger>
          <TabsTrigger value="communication">Builder Communication</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <PSEProjectOverview project={project} criticalDocuments={criticalDocuments} />
        </TabsContent>

        <TabsContent value="documents">
          <PSEDocumentReview project={project} />
        </TabsContent>

        <TabsContent value="workflow">
          <PSEInternalWorkflow project={project} />
        </TabsContent>

        <TabsContent value="compliance">
          <PSEComplianceSafety project={project} />
        </TabsContent>

        <TabsContent value="timeline">
          <PSEProjectTimeline project={project} />
        </TabsContent>

        <TabsContent value="team">
          <PSETeamManagement project={project} />
        </TabsContent>

        <TabsContent value="analytics">
          <PSEProjectAnalytics project={project} />
        </TabsContent>

        <TabsContent value="communication">
          <PSEBuilderCommunication project={project} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
