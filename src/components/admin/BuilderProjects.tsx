
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Search, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Calendar
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  type: string;
  status: string;
  stage: string;
  lastAction: string;
  flags: string[];
}

interface BuilderProjectsProps {
  projects: Project[];
  builderId: string;
}

export const BuilderProjects = ({ projects, builderId }: BuilderProjectsProps) => {
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'In Progress': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'In Review': { bg: 'bg-amber-100', text: 'text-amber-800' },
      'Completed': { bg: 'bg-green-100', text: 'text-green-800' },
      'On Hold': { bg: 'bg-gray-100', text: 'text-gray-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig['In Progress'];
    return (
      <Badge className={`${config.bg} ${config.text} hover:${config.bg}`}>
        {status}
      </Badge>
    );
  };

  const getStageBadge = (stage: string) => {
    return <Badge variant="outline">{stage}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Project Summary
            </CardTitle>
            <CardDescription>All projects associated with this builder</CardDescription>
          </div>
          <Button variant="outline" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Advanced Search
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search projects..."
              className="pl-10"
            />
          </div>
          <Select defaultValue="all">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="100E">100E</SelectItem>
              <SelectItem value="400G">400G</SelectItem>
              <SelectItem value="overhead">Overhead</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="in-review">In Review</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Last Action</TableHead>
              <TableHead>Flags</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{project.name}</div>
                    <div className="text-sm text-gray-500">{project.id}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {project.type}
                  </Badge>
                </TableCell>
                <TableCell>{getStatusBadge(project.status)}</TableCell>
                <TableCell>{getStageBadge(project.stage)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-3 w-3 text-gray-400" />
                    {project.lastAction}
                  </div>
                </TableCell>
                <TableCell>
                  {project.flags.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {project.flags.map((flag, index) => (
                        <Badge key={index} variant="destructive" className="text-xs bg-red-50 text-red-700 border-red-200">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          {flag}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <CheckCircle className="h-3 w-3" />
                      No issues
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1"
                    onClick={() => window.open(`/project/${project.id}`, '_blank')}
                  >
                    <ExternalLink className="h-3 w-3" />
                    View Project
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Project Statistics */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 border rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600">{projects.length}</div>
            <div className="text-sm text-gray-500">Total Projects</div>
          </div>
          <div className="p-4 border rounded-lg text-center">
            <div className="text-2xl font-bold text-amber-600">
              {projects.filter(p => p.status === 'In Progress').length}
            </div>
            <div className="text-sm text-gray-500">In Progress</div>
          </div>
          <div className="p-4 border rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">
              {projects.filter(p => p.status === 'Completed').length}
            </div>
            <div className="text-sm text-gray-500">Completed</div>
          </div>
          <div className="p-4 border rounded-lg text-center">
            <div className="text-2xl font-bold text-red-600">
              {projects.filter(p => p.flags.length > 0).length}
            </div>
            <div className="text-sm text-gray-500">With Flags</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
