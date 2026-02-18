
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shield, CheckCircle, AlertTriangle, FileText, Clock } from 'lucide-react';

interface PSEComplianceSafetyProps {
  project: any;
}

export const PSEComplianceSafety: React.FC<PSEComplianceSafetyProps> = ({ project }) => {
  const complianceChecks = [
    { name: "Safety Assessment", status: "completed", progress: 100, assignee: "Safety Team" },
    { name: "Environmental Impact", status: "in-progress", progress: 75, assignee: "Environmental Team" },
    { name: "Code Compliance", status: "completed", progress: 100, assignee: "Engineering Team" },
    { name: "Permit Requirements", status: "pending", progress: 0, assignee: "Permit Team" }
  ];

  const riskAssessment = {
    level: 'medium',
    factors: ['Construction complexity', 'Environmental concerns', 'Timeline constraints'],
    mitigationPlan: 'Enhanced oversight and regular check-ins scheduled'
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-amber-100 text-amber-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in-progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'pending': return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      case 'high': return 'bg-red-100 text-red-800';
      case 'critical': return 'bg-red-600 text-white';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Compliance & Safety Overview
          </CardTitle>
          <CardDescription>Track compliance requirements and safety assessments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceChecks.map((check, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {getStatusIcon(check.status)}
                    <div className="ml-3">
                      <p className="font-medium">{check.name}</p>
                      <p className="text-sm text-gray-600">Assigned to: {check.assignee}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(check.status)}>
                    {check.status.replace('-', ' ')}
                  </Badge>
                </div>
                <Progress value={check.progress} className="h-2" />
                <p className="text-xs text-gray-600 text-right">{check.progress}% Complete</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Assessment</CardTitle>
          <CardDescription>Current project risk level and mitigation strategies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Risk Level</span>
              <Badge className={getRiskLevelColor(riskAssessment.level)}>
                {riskAssessment.level.toUpperCase()}
              </Badge>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Risk Factors</h4>
              <ul className="space-y-1">
                {riskAssessment.factors.map((factor, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-center">
                    <AlertTriangle className="h-3 w-3 mr-2 text-amber-500" />
                    {factor}
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Mitigation Plan</h4>
              <p className="text-sm text-gray-600">{riskAssessment.mitigationPlan}</p>
            </div>
            
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                View Full Assessment
              </Button>
              <Button size="sm" variant="outline">
                Update Risk Level
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Safety Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Safety Alerts & Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 border-l-4 border-amber-400 bg-amber-50">
              <div className="flex items-start">
                <AlertTriangle className="h-4 w-4 text-amber-500 mr-2 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Environmental Review Required</p>
                  <p className="text-xs text-gray-600">Due to proximity to protected wetlands</p>
                </div>
              </div>
            </div>
            
            <div className="p-3 border-l-4 border-blue-400 bg-blue-50">
              <div className="flex items-start">
                <FileText className="h-4 w-4 text-blue-500 mr-2 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Updated Safety Protocols</p>
                  <p className="text-xs text-gray-600">New construction guidelines effective this month</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
