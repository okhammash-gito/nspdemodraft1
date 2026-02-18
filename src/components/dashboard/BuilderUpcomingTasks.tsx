
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, AlertTriangle, FileCheck, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Task {
  id: string;
  projectId: string;
  projectName: string;
  type: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  status: string;
}

interface BuilderUpcomingTasksProps {
  tasks: Task[];
}

export const BuilderUpcomingTasks: React.FC<BuilderUpcomingTasksProps> = ({ tasks }) => {
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-100 text-red-800">High</Badge>;
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-800">Medium</Badge>;
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Low</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'Document Required':
        return <FileCheck className="h-4 w-4 text-blue-500" />;
      case 'Inspection':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'Deadline':
        return <Clock className="h-4 w-4 text-amber-500" />;
      case 'Alert':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold">Upcoming Tasks</CardTitle>
        <Button variant="outline" size="sm">
          View All Tasks
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">Project</TableHead>
              <TableHead>Task Type</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell className="font-medium">
                  <Link to={`/project/${task.projectId}`} className="text-blue-600 hover:underline">
                    {task.projectName}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {getTaskIcon(task.type)}
                    <span>{task.type}</span>
                  </div>
                </TableCell>
                <TableCell>{task.dueDate}</TableCell>
                <TableCell>{getPriorityBadge(task.priority)}</TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="ghost">
                    <Link to={`/project/${task.projectId}`}>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
