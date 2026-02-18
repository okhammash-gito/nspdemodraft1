import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Clock,
  AlertTriangle,
  FileText,
  Calendar,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Upload,
  Eye,
  ExternalLink
} from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNavigate } from 'react-router-dom';

interface BuilderDashboardSummaryProps {
  projectStats: {
    total: number;
    actionNeeded: number;
    onTrack: number;
    delayed: number;
    completed: number;
  };
  upcomingInspections: number;
  pendingDocuments: number;
}

// Sample data for expandable sections
const pendingDocumentsList = [
  { id: 'PRJ-2024-007', project: 'Westlake Apartments', document: 'Electrical Plans', dueDate: 'Today', urgent: true },
  { id: 'PRJ-2024-003', project: 'Harbor View', document: 'Permit Documents', dueDate: 'Tomorrow', urgent: true },
  { id: 'PRJ-2024-012', project: 'Maple Ridge', document: 'Site Survey', dueDate: 'Dec 18', urgent: false },
  { id: 'PRJ-2024-015', project: 'Oak Street Solar', document: 'Interconnection Agreement', dueDate: 'Dec 19', urgent: false },
];

const upcomingInspectionsList = [
  { id: 'PRJ-2024-001', project: 'Riverside Commons', type: 'Foundation Inspection', date: 'Dec 16', time: '8:00 AM' },
  { id: 'PRJ-2024-002', project: 'Summit Heights', type: 'Final Electrical', date: 'Dec 18', time: '9:00 AM' },
  { id: 'PRJ-2024-005', project: 'Greenfield EV Station', type: 'Equipment Inspection', date: 'Dec 19', time: '10:30 AM' },
];

const actionItemsList = [
  { id: 'PRJ-2024-007', project: 'Westlake Apartments', action: 'Submit revised load calculations', priority: 'high' },
  { id: 'PRJ-2024-003', project: 'Harbor View', action: 'Schedule pre-construction meeting', priority: 'medium' },
  { id: 'PRJ-2024-009', project: 'Downtown Solar Array', action: 'Complete interconnection application', priority: 'high' },
];

export const BuilderDashboardSummary: React.FC<BuilderDashboardSummaryProps> = ({
  projectStats,
  upcomingInspections,
  pendingDocuments,
}) => {
  const navigate = useNavigate();
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const [inspectionsOpen, setInspectionsOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);

  const totalProjects = projectStats.total;
  const percentActionNeeded = Math.round((projectStats.actionNeeded / totalProjects) * 100) || 0;
  const percentOnTrack = Math.round((projectStats.onTrack / totalProjects) * 100) || 0;
  const percentDelayed = Math.round((projectStats.delayed / totalProjects) * 100) || 0;
  const percentCompleted = Math.round((projectStats.completed / totalProjects) * 100) || 0;

  const healthyPercent = percentOnTrack + percentCompleted;

  const statusRows = [
    { label: 'Action Needed', count: projectStats.actionNeeded, percent: percentActionNeeded, color: 'bg-amber-500', hoverBg: 'hover:bg-amber-50', filter: 'action-needed' },
    { label: 'On Track', count: projectStats.onTrack, percent: percentOnTrack, color: 'bg-emerald-500', hoverBg: 'hover:bg-emerald-50', filter: 'on-track' },
    { label: 'Delayed', count: projectStats.delayed, percent: percentDelayed, color: 'bg-red-500', hoverBg: 'hover:bg-red-50', filter: 'delayed' },
    { label: 'Completed', count: projectStats.completed, percent: percentCompleted, color: 'bg-blue-500', hoverBg: 'hover:bg-blue-50', filter: 'completed' },
  ];

  const urgentCount = pendingDocumentsList.filter(d => d.urgent).length + 
                      actionItemsList.filter(a => a.priority === 'high').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
      {/* Projects Overview - Interactive */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Projects Overview</CardTitle>
            <Badge variant="outline" className="font-normal">{totalProjects} total</Badge>
          </div>
          <CardDescription>Click any status to filter projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {statusRows.map((status) => (
              <div
                key={status.label}
                onClick={() => navigate(`/projects?status=${status.filter}`)}
                className={`flex justify-between items-center p-2 -mx-2 rounded-lg cursor-pointer ${status.hoverBg} transition-all duration-200 group`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 ${status.color} rounded-full`}></div>
                  <span className="text-sm font-medium">{status.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{status.count}</span>
                  <Badge variant="secondary" className="text-xs">{status.percent}%</Badge>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Project Health</span>
              <span className="flex items-center gap-1">
                {healthyPercent >= 70 ? (
                  <TrendingUp className="h-3 w-3 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                {healthyPercent}% healthy
              </span>
            </div>
            <Progress value={healthyPercent} className="h-2" />
          </div>

          <Button 
            variant="outline" 
            className="w-full mt-4 group"
            onClick={() => navigate('/projects')}
          >
            View All Projects
            <ExternalLink className="h-4 w-4 ml-2 opacity-50 group-hover:opacity-100 transition-opacity" />
          </Button>
        </CardContent>
      </Card>

      {/* Action Items - Expandable */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Action Items</CardTitle>
            {urgentCount > 0 && (
              <Badge variant="destructive" className="animate-pulse">{urgentCount} urgent</Badge>
            )}
          </div>
          <CardDescription>Expand sections for details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {/* Documents Pending */}
          <Collapsible open={documentsOpen} onOpenChange={setDocumentsOpen}>
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <FileText className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-left">
                    <span className="font-medium">{pendingDocuments} Documents Pending</span>
                    {pendingDocumentsList.filter(d => d.urgent).length > 0 && (
                      <p className="text-xs text-red-500">{pendingDocumentsList.filter(d => d.urgent).length} due soon</p>
                    )}
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${documentsOpen ? 'rotate-180' : ''}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-12 pr-3 pb-2 space-y-1">
              {pendingDocumentsList.slice(0, 3).map((doc, idx) => (
                <div 
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/project/${doc.id}`);
                  }}
                  className="flex items-center justify-between p-2 text-sm hover:bg-muted/30 rounded cursor-pointer group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{doc.project}</p>
                    <p className="text-muted-foreground text-xs truncate">{doc.document}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={doc.urgent ? "destructive" : "secondary"} className="text-xs shrink-0">{doc.dueDate}</Badge>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/project/${doc.id}?tab=documents`);
                      }}
                    >
                      <Upload className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {pendingDocumentsList.length > 3 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-xs" 
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/builder-portal?tab=documents');
                  }}
                >
                  + {pendingDocumentsList.length - 3} more documents
                </Button>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Upcoming Inspections */}
          <Collapsible open={inspectionsOpen} onOpenChange={setInspectionsOpen}>
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Calendar className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <span className="font-medium">{upcomingInspections} Upcoming Inspections</span>
                    <p className="text-xs text-muted-foreground">Next: {upcomingInspectionsList[0]?.date}</p>
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${inspectionsOpen ? 'rotate-180' : ''}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-12 pr-3 pb-2 space-y-1">
              {upcomingInspectionsList.slice(0, 3).map((insp, idx) => (
                <div 
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/project/${insp.id}`);
                  }}
                  className="flex items-center justify-between p-2 text-sm hover:bg-muted/30 rounded cursor-pointer group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{insp.project}</p>
                    <p className="text-muted-foreground text-xs truncate">{insp.type}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium">{insp.date}</p>
                      <p className="text-xs text-muted-foreground">{insp.time}</p>
                    </div>
                    <Eye className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
              ))}
              {upcomingInspections > 3 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-xs" 
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/builder-portal?tab=schedule');
                  }}
                >
                  + {upcomingInspections - 3} more inspections
                </Button>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Items Need Action */}
          <Collapsible open={actionsOpen} onOpenChange={setActionsOpen}>
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  <div className="text-left">
                    <span className="font-medium">{projectStats.actionNeeded} Items Need Action</span>
                    <p className="text-xs text-red-500">{actionItemsList.filter(a => a.priority === 'high').length} high priority</p>
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${actionsOpen ? 'rotate-180' : ''}`} />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-12 pr-3 pb-2 space-y-1">
              {actionItemsList.slice(0, 3).map((action, idx) => (
                <div 
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/project/${action.id}`);
                  }}
                  className="flex items-center justify-between p-2 text-sm hover:bg-muted/30 rounded cursor-pointer group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{action.project}</p>
                    <p className="text-muted-foreground text-xs truncate">{action.action}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={action.priority === 'high' ? "destructive" : "secondary"} className="text-xs shrink-0">{action.priority}</Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                  </div>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>

      {/* Quick Insights - Enhanced with Trends */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Quick Insights</CardTitle>
          <CardDescription>Performance vs. last month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <div 
              className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
              onClick={() => navigate('/projects')}
            >
              <div className="flex items-center justify-between mb-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center text-emerald-500 text-xs">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  3d
                </div>
              </div>
              <p className="text-2xl font-bold">32d</p>
              <p className="text-xs text-muted-foreground">Avg. Completion</p>
            </div>

            <div 
              className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
              onClick={() => navigate('/projects?status=on-track')}
            >
              <div className="flex items-center justify-between mb-1">
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center text-emerald-500 text-xs">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  2%
                </div>
              </div>
              <p className="text-2xl font-bold">94%</p>
              <p className="text-xs text-muted-foreground">On-Time Rate</p>
            </div>

            <div 
              className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
              onClick={() => navigate('/builder-portal?tab=documents')}
            >
              <div className="flex items-center justify-between mb-1">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center text-emerald-500 text-xs">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  5%
                </div>
              </div>
              <p className="text-2xl font-bold">87%</p>
              <p className="text-xs text-muted-foreground">1st Pass Approval</p>
            </div>

            <div 
              className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
              onClick={() => navigate('/projects?status=on-track')}
            >
              <div className="flex items-center justify-between mb-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center text-emerald-500 text-xs">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  3
                </div>
              </div>
              <p className="text-2xl font-bold">{projectStats.onTrack + projectStats.actionNeeded}</p>
              <p className="text-xs text-muted-foreground">Active Projects</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
