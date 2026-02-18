
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Clock, AlertTriangle, Users } from 'lucide-react';

interface PSEInternalWorkflowProps {
  project: any;
}

export const PSEInternalWorkflow: React.FC<PSEInternalWorkflowProps> = ({ project }) => {
  const adminStatuses = [
    "Initial Review",
    "Engineering Assessment", 
    "Design Approval",
    "Permit Processing",
    "Construction Ready",
    "Field Inspection",
    "Final Approval",
    "Project Complete"
  ];

  const internalApprovals = [
    { name: "Engineering Sign-off", status: "approved", assignee: "Sarah Chen" },
    { name: "Safety Compliance Check", status: "pending", assignee: "Mike Johnson" },
    { name: "Field Operations Approval", status: "not-started", assignee: "Unassigned" },
    { name: "Management Sign-off", status: "not-started", assignee: "Unassigned" }
  ];

  const getApprovalStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'not-started': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-amber-500" />;
      case 'not-started': return <AlertTriangle className="h-4 w-4 text-gray-400" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Internal PSE Workflow</CardTitle>
          <CardDescription>Manage internal approvals and phase transitions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Phase Progress */}
            <div>
              <h3 className="font-medium mb-4">Phase Progress</h3>
              <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                {adminStatuses.map((status, index) => (
                  <div key={status} className="flex items-center flex-shrink-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-medium ${
                      index < (project.currentPhase || 1) ? 'bg-green-500 text-white' :
                      index === (project.currentPhase || 1) ? 'bg-blue-500 text-white' :
                      'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="ml-2 mr-4 min-w-0">
                      <p className="text-xs font-medium truncate">{status}</p>
                    </div>
                    {index < adminStatuses.length - 1 && (
                      <div className={`w-8 h-0.5 flex-shrink-0 ${
                        index < (project.currentPhase || 1) ? 'bg-green-500' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <Separator />
            
            {/* Internal Approvals */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium">Internal Approvals Required</h3>
                <Button size="sm" variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Assign Reviewers
                </Button>
              </div>
              <div className="space-y-3">
                {internalApprovals.map((approval, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center">
                      {getApprovalIcon(approval.status)}
                      <div className="ml-3">
                        <p className="font-medium">{approval.name}</p>
                        <p className="text-sm text-gray-600">Assigned to: {approval.assignee}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getApprovalStatusColor(approval.status)}>
                        {approval.status.replace('-', ' ')}
                      </Badge>
                      {approval.status === 'pending' && (
                        <Button size="sm">Review</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Phase Advancement */}
            <div>
              <h3 className="font-medium mb-4">Phase Advancement</h3>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-blue-900">Ready to Advance?</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Complete all internal approvals to advance to the next phase.
                    </p>
                    <ul className="text-xs text-blue-600 mt-2 space-y-1">
                      <li>• Engineering approval: ✓ Complete</li>
                      <li>• Safety compliance: ⏱ Pending</li>
                      <li>• Field operations: ⏱ Not started</li>
                    </ul>
                  </div>
                  <Button 
                    disabled={internalApprovals.some(a => a.status !== 'approved')}
                    className="ml-4"
                  >
                    Advance to Next Phase
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
