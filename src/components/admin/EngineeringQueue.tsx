
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { EngineeringWorkspace } from './EngineeringWorkspace';

interface EngineeringQueueProps {
  onProjectSelect?: (project: any) => void;
}

export const EngineeringQueue: React.FC<EngineeringQueueProps> = ({ onProjectSelect }) => {
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  // Mock engineering queue data
  const engineeringProjects = [
    {
      id: "PRJ-2025-001",
      name: "Maple Ridge Development",
      type: "100E",
      submittedOn: "2025-05-21",
      loadSize: "320A",
      serviceType: "Underground",
      status: "In Review",
      assignedEngineer: "Unassigned",
      priority: "Normal",
      builderName: "Pacific Northwest Builders",
      estimatedBTU: 185000,
      meterLocation: "Front yard pad",
      tempPowerNeeded: true,
      flagged: false
    },
    {
      id: "PRJ-2025-004",
      name: "Pine Grove Estates",
      type: "400G",
      submittedOn: "2025-05-20", 
      loadSize: "BTU >1400",
      serviceType: "Customer Trenching",
      status: "Needs Clarification",
      assignedEngineer: "John Edwards",
      priority: "High",
      builderName: "Evergreen Construction",
      estimatedBTU: 1850000,
      meterLocation: "Building exterior",
      tempPowerNeeded: false,
      flagged: true,
      flagReason: "Meter placement non-standard"
    },
    {
      id: "PRJ-2025-005",
      name: "Cedar Hills Townhomes",
      type: "100E",
      submittedOn: "2025-05-19",
      loadSize: "200A",
      serviceType: "Overhead",
      status: "Design Complete",
      assignedEngineer: "Sarah Mitchell",
      priority: "Normal",
      builderName: "Northwest Homes",
      estimatedBTU: 125000,
      meterLocation: "Side yard",
      tempPowerNeeded: false,
      flagged: false
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Review': return 'bg-amber-100 text-amber-800';
      case 'Needs Clarification': return 'bg-red-100 text-red-800';
      case 'Design Complete': return 'bg-green-100 text-green-800';
      case 'On Hold': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600';
      case 'Medium': return 'text-amber-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const handleReviewProject = (project: any) => {
    setSelectedProject(project);
    setWorkspaceOpen(true);
    onProjectSelect?.(project);
  };

  const engineersStaff = [
    "John Edwards",
    "Sarah Mitchell", 
    "David Chen",
    "Lisa Rodriguez",
    "Mark Thompson"
  ];

  const activeProjects = engineeringProjects.filter(p => ['In Review', 'Needs Clarification'].includes(p.status));
  const completedProjects = engineeringProjects.filter(p => p.status === 'Design Complete');

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Engineering Queue</h2>
            <p className="text-gray-600">Review and approve technical applications</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Filter by Engineer</Button>
            <Button variant="outline">Export Queue</Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Pending Review</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">
                {activeProjects.filter(p => p.status === 'In Review').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Need Clarification</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {activeProjects.filter(p => p.status === 'Needs Clarification').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Flagged Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {engineeringProjects.filter(p => p.flagged).length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Completed Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {completedProjects.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Queue Tabs */}
        <Tabs defaultValue="active" className="space-y-4">
          <TabsList>
            <TabsTrigger value="active">Active Queue ({activeProjects.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedProjects.length})</TabsTrigger>
            <TabsTrigger value="all">All Projects</TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            <Card>
              <CardHeader>
                <CardTitle>Active Engineering Review Queue</CardTitle>
                <CardDescription>Projects requiring engineering review and approval</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Load Size</TableHead>
                      <TableHead>Service Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned Engineer</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeProjects.map((project) => (
                      <TableRow key={project.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {project.flagged && (
                              <AlertTriangle className="h-4 w-4 text-orange-500" />
                            )}
                            <div>
                              <div className="font-medium">{project.name}</div>
                              <div className="text-sm text-gray-500">{project.id}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{project.type}</Badge>
                        </TableCell>
                        <TableCell>{project.submittedOn}</TableCell>
                        <TableCell className="font-medium">{project.loadSize}</TableCell>
                        <TableCell>{project.serviceType}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {project.assignedEngineer === "Unassigned" ? (
                            <span className="text-gray-500">Unassigned</span>
                          ) : (
                            project.assignedEngineer
                          )}
                        </TableCell>
                        <TableCell>
                          <Button 
                            size="sm" 
                            onClick={() => handleReviewProject(project)}
                            className="bg-pse-blue hover:bg-blue-700"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed">
            <Card>
              <CardHeader>
                <CardTitle>Completed Engineering Reviews</CardTitle>
                <CardDescription>Recently completed engineering approvals</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Completed</TableHead>
                      <TableHead>Engineer</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {completedProjects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{project.name}</div>
                            <div className="text-sm text-gray-500">{project.id}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{project.type}</Badge>
                        </TableCell>
                        <TableCell>{project.submittedOn}</TableCell>
                        <TableCell>{project.assignedEngineer}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(project.status)}>
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {project.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleReviewProject(project)}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle>All Engineering Projects</CardTitle>
                <CardDescription>Complete list of engineering projects</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Load Size</TableHead>
                      <TableHead>Service Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned Engineer</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {engineeringProjects.map((project) => (
                      <TableRow key={project.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {project.flagged && (
                              <AlertTriangle className="h-4 w-4 text-orange-500" />
                            )}
                            <div>
                              <div className="font-medium">{project.name}</div>
                              <div className="text-sm text-gray-500">{project.id}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{project.type}</Badge>
                        </TableCell>
                        <TableCell>{project.submittedOn}</TableCell>
                        <TableCell className="font-medium">{project.loadSize}</TableCell>
                        <TableCell>{project.serviceType}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {project.assignedEngineer === "Unassigned" ? (
                            <span className="text-gray-500">Unassigned</span>
                          ) : (
                            project.assignedEngineer
                          )}
                        </TableCell>
                        <TableCell>
                          <Button 
                            size="sm" 
                            onClick={() => handleReviewProject(project)}
                            className="bg-pse-blue hover:bg-blue-700"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            {project.status === 'Design Complete' ? 'View' : 'Review'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Engineering Workspace Modal */}
      <EngineeringWorkspace 
        project={selectedProject}
        open={workspaceOpen}
        onOpenChange={setWorkspaceOpen}
      />
    </>
  );
};
