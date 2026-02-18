import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';

interface TimelineMilestone {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  date: string;
  status: 'completed' | 'current' | 'upcoming' | 'overdue';
  type: 'inspection' | 'deadline' | 'milestone';
}

const mockMilestones: TimelineMilestone[] = [
  {
    id: '1',
    projectId: 'PRJ-001',
    projectName: 'Riverside Commons Phase 2',
    title: 'Foundation Inspection',
    date: '2025-12-10',
    status: 'completed',
    type: 'inspection',
  },
  {
    id: '2',
    projectId: 'PRJ-001',
    projectName: 'Riverside Commons Phase 2',
    title: 'Rough-In Inspection',
    date: '2025-12-15',
    status: 'completed',
    type: 'inspection',
  },
  {
    id: '3',
    projectId: 'PRJ-001',
    projectName: 'Riverside Commons Phase 2',
    title: 'Final Electrical Inspection',
    date: '2025-12-18',
    status: 'current',
    type: 'inspection',
  },
  {
    id: '4',
    projectId: 'PRJ-001',
    projectName: 'Riverside Commons Phase 2',
    title: 'Permit Renewal Deadline',
    date: '2025-12-22',
    status: 'upcoming',
    type: 'deadline',
  },
  {
    id: '5',
    projectId: 'PRJ-002',
    projectName: 'Harbor View Residences',
    title: 'Pre-Construction Review',
    date: '2025-12-08',
    status: 'completed',
    type: 'milestone',
  },
  {
    id: '6',
    projectId: 'PRJ-002',
    projectName: 'Harbor View Residences',
    title: 'Technical Review Meeting',
    date: '2025-12-20',
    status: 'upcoming',
    type: 'milestone',
  },
];

const getStatusIcon = (status: TimelineMilestone['status']) => {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case 'current':
      return <Clock className="h-5 w-5 text-blue-500 animate-pulse" />;
    case 'upcoming':
      return <Circle className="h-5 w-5 text-muted-foreground" />;
    case 'overdue':
      return <AlertTriangle className="h-5 w-5 text-destructive" />;
  }
};

const getStatusColor = (status: TimelineMilestone['status']) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500';
    case 'current':
      return 'bg-blue-500';
    case 'upcoming':
      return 'bg-muted';
    case 'overdue':
      return 'bg-destructive';
  }
};

export const ProjectTimelineView: React.FC = () => {
  // Group milestones by project
  const projectGroups = mockMilestones.reduce((acc, milestone) => {
    if (!acc[milestone.projectId]) {
      acc[milestone.projectId] = {
        projectName: milestone.projectName,
        milestones: [],
      };
    }
    acc[milestone.projectId].milestones.push(milestone);
    return acc;
  }, {} as Record<string, { projectName: string; milestones: TimelineMilestone[] }>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Project Timelines</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(projectGroups).map(([projectId, { projectName, milestones }]) => (
          <div key={projectId} className="space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground">{projectName}</h4>
            <div className="relative pl-6">
              {/* Timeline line */}
              <div className="absolute left-[9px] top-2 bottom-2 w-0.5 bg-border" />
              
              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div key={milestone.id} className="relative flex items-start gap-3">
                    {/* Status icon */}
                    <div className="absolute -left-6 mt-0.5">
                      {getStatusIcon(milestone.status)}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{milestone.title}</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            milestone.type === 'inspection'
                              ? 'border-green-500 text-green-600'
                              : milestone.type === 'deadline'
                              ? 'border-amber-500 text-amber-600'
                              : 'border-blue-500 text-blue-600'
                          }`}
                        >
                          {milestone.type}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(milestone.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
