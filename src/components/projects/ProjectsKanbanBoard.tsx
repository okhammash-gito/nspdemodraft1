
import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Link } from 'react-router-dom';
import { MoreHorizontal, ArrowRight } from 'lucide-react';

interface ProjectsKanbanBoardProps {
  projects: any[];
}

export const ProjectsKanbanBoard: React.FC<ProjectsKanbanBoardProps> = ({ projects }) => {
  const columns = [
    { id: 'action', title: 'Action Needed', color: 'border-red-500' },
    { id: 'review', title: 'In Review', color: 'border-blue-500' },
    { id: 'onTrack', title: 'On Track', color: 'border-green-500' },
    { id: 'delayed', title: 'Delayed', color: 'border-amber-500' },
  ];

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
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Group projects by status
  const projectsByStatus = {
    'Action Needed': projects.filter(p => p.status === 'Action Needed'),
    'In Review': projects.filter(p => p.status === 'In Review'),
    'On Track': projects.filter(p => p.status === 'On Track'),
    'Delayed': projects.filter(p => p.status === 'Delayed'),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {columns.map(column => (
        <div key={column.id} className="flex flex-col">
          <div className={`px-4 py-2 font-medium border-t-4 rounded-t-md bg-white ${column.color}`}>
            <div className="flex justify-between items-center">
              <span>{column.title}</span>
              <Badge variant="outline">
                {projectsByStatus[column.title as keyof typeof projectsByStatus]?.length || 0}
              </Badge>
            </div>
          </div>
          <div className="bg-gray-50 p-3 rounded-b-md flex-1 min-h-[500px]">
            <div className="space-y-3">
              {projectsByStatus[column.title as keyof typeof projectsByStatus]?.map((project: any) => (
                <Card key={project.id} className="bg-white">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <Link to={`/project/${project.id}`} className="hover:underline text-blue-600">
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                      </Link>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">{project.id}</span>
                        <Badge variant="outline" className={getProjectTypeColor(project.type)}>
                          {project.type}
                        </Badge>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Progress</div>
                        <div className="flex items-center gap-2">
                          <Progress value={project.progress} className="h-2 flex-1" />
                          <span className="text-xs font-medium">{project.progress}%</span>
                        </div>
                      </div>
                      <div className="text-sm">
                        <div className="text-xs text-gray-500 mb-1">Next Action</div>
                        <div className="text-sm truncate">{project.nextAction}</div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-2">
                    <div className="flex justify-between items-center w-full">
                      <div className="text-xs text-gray-500">
                        Updated: {project.lastUpdated}
                      </div>
                      <Button asChild size="sm" variant="ghost">
                        <Link to={`/project/${project.id}`}>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
              {!projectsByStatus[column.title as keyof typeof projectsByStatus]?.length && (
                <div className="p-4 text-center text-sm text-gray-500 border border-dashed rounded-md">
                  No projects in this category
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
