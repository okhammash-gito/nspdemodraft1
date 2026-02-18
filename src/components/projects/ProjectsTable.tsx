
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, Check, ArrowRight } from 'lucide-react';

interface ProjectsTableProps {
  projects: any[];
}

export const ProjectsTable: React.FC<ProjectsTableProps> = ({ projects }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'On Track':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'Delayed':
        return <Clock className="h-4 w-4 text-amber-500" />;
      case 'Action Needed':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On Track':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'Delayed':
        return 'bg-amber-100 text-amber-800 hover:bg-amber-200';
      case 'Action Needed':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      case 'In Review':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const getProjectTypeColor = (type: string) => {
    switch (type) {
      case '100E':
        return 'bg-purple-100 text-purple-800';
      case '400E':
        return 'bg-indigo-100 text-indigo-800';
      case '100E+100G':
        return 'bg-teal-100 text-teal-800';
      case '400G':
        return 'bg-blue-100 text-blue-800';
      // Green Energy types
      case 'solar-install':
        return 'bg-amber-100 text-amber-800';
      case 'EV-charger':
        return 'bg-sky-100 text-sky-800';
      case 'battery-storage':
        return 'bg-emerald-100 text-emerald-800';
      case 'solar-battery':
        return 'bg-gradient-to-r from-amber-100 to-emerald-100 text-emerald-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProjectTypeLabel = (type: string) => {
    switch (type) {
      case 'solar-install':
        return 'Solar';
      case 'EV-charger':
        return 'EV Charger';
      case 'battery-storage':
        return 'Battery';
      case 'solar-battery':
        return 'Solar + Battery';
      default:
        return type;
    }
  };

  return (
    <div className="rounded-md border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[200px]">Project Name</TableHead>
            <TableHead>ID</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead className="w-[150px]">Last Updated</TableHead>
            <TableHead className="w-[200px]">Next Action</TableHead>
            <TableHead className="text-right w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
                No projects found.
              </TableCell>
            </TableRow>
          ) : (
            projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell className="font-medium">
                  <Link to={`/project/${project.id}`} className="hover:underline text-blue-600">
                    {project.name}
                  </Link>
                </TableCell>
                <TableCell>{project.id}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`${getProjectTypeColor(project.type)}`}>
                    {getProjectTypeLabel(project.type)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(project.status)}
                    <Badge variant="outline" className={getStatusColor(project.status)}>
                      {project.status}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={project.progress} className="h-2 w-[60px]" />
                    <span className="text-xs text-gray-500">{project.progress}%</span>
                  </div>
                </TableCell>
                <TableCell>{project.lastUpdated}</TableCell>
                <TableCell>
                  <span className="text-sm">{project.nextAction}</span>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="ghost">
                    <Link to={`/project/${project.id}`}>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
