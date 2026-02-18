
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FileText, AlertTriangle, CheckCircle, Clock, Upload } from 'lucide-react';

interface ProjectSummary {
  id: string;
  name: string;
  totalDocuments: number;
  pendingUploads: number;
  underReview: number;
  approved: number;
  needsRevision: number;
  completionPercentage: number;
  criticalPending: number;
}

const mockProjectSummaries: ProjectSummary[] = [
  {
    id: "PRJ-2025-001",
    name: "Westlake Residences",
    totalDocuments: 12,
    pendingUploads: 2,
    underReview: 3,
    approved: 6,
    needsRevision: 1,
    completionPercentage: 75,
    criticalPending: 1
  },
  {
    id: "PRJ-2025-002",
    name: "Oakridge Community Center",
    totalDocuments: 15,
    pendingUploads: 0,
    underReview: 2,
    approved: 12,
    needsRevision: 1,
    completionPercentage: 90,
    criticalPending: 0
  },
  {
    id: "PRJ-2025-003",
    name: "Evergreen Condos",
    totalDocuments: 18,
    pendingUploads: 4,
    underReview: 5,
    approved: 8,
    needsRevision: 1,
    completionPercentage: 60,
    criticalPending: 2
  }
];

interface BuilderDocumentsDashboardProps {
  activeProject: string;
  setActiveProject: (project: string) => void;
}

export const BuilderDocumentsDashboard: React.FC<BuilderDocumentsDashboardProps> = ({ 
  activeProject, 
  setActiveProject 
}) => {
  const selectedProjectData = activeProject === "all" 
    ? null 
    : mockProjectSummaries.find(p => p.id === activeProject);

  const overallStats = {
    totalProjects: mockProjectSummaries.length,
    totalDocuments: mockProjectSummaries.reduce((sum, p) => sum + p.totalDocuments, 0),
    criticalItems: mockProjectSummaries.reduce((sum, p) => sum + p.criticalPending, 0),
    avgCompletion: Math.round(mockProjectSummaries.reduce((sum, p) => sum + p.completionPercentage, 0) / mockProjectSummaries.length)
  };

  return (
    <div className="space-y-6">
      {/* Project Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Document Overview</h2>
        <Select value={activeProject} onValueChange={setActiveProject}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select a project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {mockProjectSummaries.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {selectedProjectData ? selectedProjectData.totalDocuments : overallStats.totalDocuments}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Under Review</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {selectedProjectData 
                ? selectedProjectData.underReview 
                : mockProjectSummaries.reduce((sum, p) => sum + p.underReview, 0)
              }
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {selectedProjectData 
                ? selectedProjectData.approved 
                : mockProjectSummaries.reduce((sum, p) => sum + p.approved, 0)
              }
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {selectedProjectData 
                ? selectedProjectData.criticalPending 
                : overallStats.criticalItems
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Progress or Overall Progress */}
      {selectedProjectData ? (
        <Card>
          <CardHeader>
            <CardTitle>{selectedProjectData.name} - Document Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Overall Completion</span>
              <span className="font-semibold">{selectedProjectData.completionPercentage}%</span>
            </div>
            <Progress value={selectedProjectData.completionPercentage} className="w-full" />
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="text-center">
                <div className="text-sm text-gray-500">Pending Uploads</div>
                <div className="text-lg font-semibold text-amber-600">{selectedProjectData.pendingUploads}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-500">Under Review</div>
                <div className="text-lg font-semibold text-blue-600">{selectedProjectData.underReview}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-500">Approved</div>
                <div className="text-lg font-semibold text-green-600">{selectedProjectData.approved}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-500">Needs Revision</div>
                <div className="text-lg font-semibold text-red-600">{selectedProjectData.needsRevision}</div>
              </div>
            </div>
            
            {selectedProjectData.criticalPending > 0 && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-start">
                  <AlertTriangle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-red-800">Critical Documents Pending</h4>
                    <p className="mt-1 text-xs text-red-700">
                      {selectedProjectData.criticalPending} critical document(s) are blocking project progress.
                    </p>
                    <Button size="sm" className="mt-3 text-xs h-8 bg-red-600 hover:bg-red-700">
                      View Critical Items
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockProjectSummaries.map((project) => (
            <Card key={project.id} className="cursor-pointer hover:shadow-md transition-shadow" 
                  onClick={() => setActiveProject(project.id)}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{project.name}</CardTitle>
                  {project.criticalPending > 0 && (
                    <Badge className="bg-red-100 text-red-800">
                      {project.criticalPending} Critical
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Progress</span>
                    <span className="text-sm font-semibold">{project.completionPercentage}%</span>
                  </div>
                  <Progress value={project.completionPercentage} className="w-full" />
                  
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{project.approved} Approved</span>
                    <span>{project.underReview} In Review</span>
                    <span>{project.pendingUploads} Pending</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button className="bg-pse-blue hover:bg-blue-700">
              <Upload className="mr-2 h-4 w-4" />
              Upload Documents
            </Button>
            <Button variant="outline">
              <FileText className="mr-2 h-4 w-4" />
              View All Documents
            </Button>
            <Button variant="outline">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Review Critical Items
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
