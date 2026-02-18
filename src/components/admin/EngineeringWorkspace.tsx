import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DocumentReview } from '@/components/admin/DocumentReview';
import { 
  FileText, 
  Upload, 
  Download, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  MessageSquare,
  Calculator,
  MapPin,
  Zap,
  Users,
  Brain,
  TrendingUp,
  Video,
  Globe,
  Shield,
  Smartphone,
  BarChart3,
  GitBranch,
  Eye,
  Calendar,
  Target,
  Layers,
  Settings,
  Camera
} from 'lucide-react';

interface EngineeringWorkspaceProps {
  project: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EngineeringWorkspace: React.FC<EngineeringWorkspaceProps> = ({
  project,
  open,
  onOpenChange
}) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [reviewNotes, setReviewNotes] = useState("");
  const [selectedDecision, setSelectedDecision] = useState("");
  const [aiAssistanceEnabled, setAiAssistanceEnabled] = useState(true);
  const [collaborationMode, setCollaborationMode] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [documentReviewOpen, setDocumentReviewOpen] = useState(false);

  if (!project) return null;

  // Enhanced engineering data with cross-system integration
  const engineeringData = {
    dashboard: {
      projectHealth: 85,
      timelineStatus: "On Track",
      riskLevel: "Low",
      completionPrediction: "2025-05-28",
      qualityScore: 92,
      collaborators: ["John Edwards", "Sarah Chen", "Mike Johnson"],
      recentActivity: [
        { time: "2 hours ago", action: "Load calculation validated", user: "AI Assistant" },
        { time: "4 hours ago", action: "Site plan reviewed", user: "John Edwards" },
        { time: "1 day ago", action: "Permit status updated", user: "System" }
      ]
    },
    aiInsights: {
      suggestions: [
        "Consider 320A service based on high BTU load",
        "Meter placement may require easement review",
        "Standard underground design template recommended"
      ],
      riskFactors: [
        { risk: "High voltage drop potential", severity: "Medium", mitigation: "Increase cable size to 4/0" },
        { risk: "Meter placement near property line", severity: "Low", mitigation: "Verify setback requirements" }
      ],
      designValidation: {
        codeCompliance: "Passed",
        loadCalculation: "Validated",
        voltageDropCheck: "Warning",
        safetyRequirements: "Passed"
      }
    },
    collaboration: {
      activeUsers: [
        { name: "John Edwards", role: "Lead Engineer", status: "online", lastSeen: "now" },
        { name: "Sarah Chen", role: "Design Review", status: "away", lastSeen: "15 min ago" }
      ],
      recentChanges: [
        { user: "John Edwards", timestamp: "14:30", change: "Updated load calculation", file: "electrical-design.pdf" },
        { user: "Sarah Chen", timestamp: "13:45", change: "Added design notes", file: "site-plan.dwg" }
      ],
      pendingApprovals: [
        { item: "Meter base specification", approver: "Mike Johnson", dueDate: "2025-05-24" },
        { item: "Underground routing", approver: "Sarah Chen", dueDate: "2025-05-25" }
      ]
    },
    predictiveAnalytics: {
      timelineAccuracy: 94,
      resourceUtilization: 78,
      similarProjects: [
        { name: "Pine Ridge Phase 2", similarity: 92, outcome: "Completed on time", lessons: "Extra trenching coordination needed" },
        { name: "Maple Heights", similarity: 87, outcome: "Delayed 3 days", lessons: "Permit delays common in this area" }
      ],
      bottleneckPrediction: {
        current: "Document Review",
        likelihood: 35,
        impact: "2-3 day delay",
        mitigation: "Expedite permit processing"
      }
    },
    dependencies: {
      permitStatus: { status: "Approved", lastUpdate: "2025-05-21", nextAction: "None" },
      trenchingCoordination: { status: "Pending", lastUpdate: "2025-05-20", nextAction: "Schedule site meeting" },
      meteringApproval: { status: "In Review", lastUpdate: "2025-05-21", nextAction: "Design approval needed" },
      utilityCoordination: { status: "Complete", lastUpdate: "2025-05-19", nextAction: "None" }
    },
    qualityAssurance: {
      peerReviewStatus: "Pending",
      reviewerAssigned: "Mike Johnson",
      checklistComplete: 85,
      complianceScore: 96,
      previousIssues: []
    }
  };

  const handleEngineereingDecision = (decision: string) => {
    setSelectedDecision(decision);
    console.log(`Engineering decision: ${decision} for project ${project.id}`);
  };

  const handleAIAssistance = () => {
    setAiAssistanceEnabled(!aiAssistanceEnabled);
    console.log(`AI assistance ${aiAssistanceEnabled ? 'disabled' : 'enabled'}`);
  };

  const handleCollaboration = () => {
    setCollaborationMode(!collaborationMode);
    console.log(`Collaboration mode ${collaborationMode ? 'disabled' : 'enabled'}`);
  };

  const handleDocumentReview = (document: any) => {
    setSelectedDocument(document);
    setDocumentReviewOpen(true);
  };

  const handleDocumentStatusChange = (status: string) => {
    console.log(`Document ${selectedDocument?.id} status changed to ${status}`);
  };

  const handleDocumentCommentAdd = (comment: string, mentions: string[]) => {
    console.log(`Comment added to ${selectedDocument?.id}:`, { comment, mentions });
  };

  const handleDocumentMarkupAdd = (markup: any) => {
    console.log(`Markup added to ${selectedDocument?.id}:`, markup);
  };

  const engineeringDecisions = [
    { id: "approved", label: "✅ Approved – Ready for Construction", color: "bg-green-600 hover:bg-green-700" },
    { id: "revision", label: "🔁 Needs Builder Revision", color: "bg-amber-600 hover:bg-amber-700" },
    { id: "hold", label: "⏳ Hold – Awaiting Updates", color: "bg-gray-600 hover:bg-gray-700" },
    { id: "escalate", label: "🔺 Escalate – Senior Review Required", color: "bg-purple-600 hover:bg-purple-700" },
    { id: "reject", label: "❌ Reject – Technical Issues", color: "bg-red-600 hover:bg-red-700" }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[98vw] max-h-[98vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-xl">Engineering Command Center</DialogTitle>
              <p className="text-gray-500">{project.name} • {project.id}</p>
            </div>
            <div className="flex gap-2">
              <Badge className="bg-pse-blue">{project.type}</Badge>
              <Badge variant="outline">{project.serviceType}</Badge>
              <Badge className={`${
                engineeringData.dashboard.riskLevel === 'Low' ? 'bg-green-100 text-green-800' :
                engineeringData.dashboard.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-800' :
                'bg-red-100 text-red-800'
              }`}>
                Risk: {engineeringData.dashboard.riskLevel}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4 w-full justify-start grid grid-cols-8 gap-1">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="design">Design & AI</TabsTrigger>
            <TabsTrigger value="collaboration">Collaboration</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
            <TabsTrigger value="mobile">Mobile Tools</TabsTrigger>
            <TabsTrigger value="quality">QA & Approval</TabsTrigger>
          </TabsList>

          {/* Enhanced Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-500" />
                    Project Health
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Overall Score</span>
                        <span className="font-medium">{engineeringData.dashboard.projectHealth}%</span>
                      </div>
                      <Progress value={engineeringData.dashboard.projectHealth} className="h-2" />
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span>Timeline</span>
                        <span className="text-green-600">{engineeringData.dashboard.timelineStatus}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Quality Score</span>
                        <span className="text-green-600">{engineeringData.dashboard.qualityScore}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Predicted Completion</span>
                        <span className="font-medium">{engineeringData.dashboard.completionPrediction}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-500" />
                    Active Collaboration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Team Members Online</span>
                      <span className="font-medium">{engineeringData.collaboration.activeUsers.length}</span>
                    </div>
                    <div className="space-y-2">
                      {engineeringData.collaboration.activeUsers.map((user, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <div className={`w-2 h-2 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-amber-500'}`} />
                          <span>{user.name}</span>
                          <Badge variant="outline" className="text-xs">{user.role}</Badge>
                        </div>
                      ))}
                    </div>
                    <Button size="sm" onClick={handleCollaboration} className="w-full">
                      <Video className="h-4 w-4 mr-2" />
                      Start Team Meeting
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-500" />
                    AI Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">AI Analysis</span>
                      <Button size="sm" variant="outline" onClick={handleAIAssistance}>
                        {aiAssistanceEnabled ? 'Enabled' : 'Disabled'}
                      </Button>
                    </div>
                    {aiAssistanceEnabled && (
                      <div className="space-y-2">
                        {engineeringData.aiInsights.suggestions.slice(0, 2).map((suggestion, idx) => (
                          <div key={idx} className="p-2 bg-purple-50 rounded text-xs">
                            💡 {suggestion}
                          </div>
                        ))}
                        <Button size="sm" variant="outline" className="w-full">
                          View All Insights
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Project Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {engineeringData.dashboard.recentActivity.map((activity, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                      <Clock className="h-4 w-4 text-gray-400 mt-1" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.action}</p>
                        <p className="text-xs text-gray-500">{activity.time} • {activity.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Design & AI Tab */}
          <TabsContent value="design" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    AI-Powered Design Assistant
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" size="sm">
                      <Calculator className="h-4 w-4 mr-2" />
                      Auto Load Calc
                    </Button>
                    <Button variant="outline" size="sm">
                      <Layers className="h-4 w-4 mr-2" />
                      3D Site Model
                    </Button>
                    <Button variant="outline" size="sm">
                      <Shield className="h-4 w-4 mr-2" />
                      Code Check
                    </Button>
                    <Button variant="outline" size="sm">
                      <Target className="h-4 w-4 mr-2" />
                      Optimize Design
                    </Button>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-2">Design Validation Results</h4>
                    <div className="space-y-2 text-sm">
                      {Object.entries(engineeringData.aiInsights.designValidation).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center">
                          <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                          <Badge className={value === 'Passed' ? 'bg-green-100 text-green-800' : 
                                         value === 'Warning' ? 'bg-amber-100 text-amber-800' : 
                                         'bg-red-100 text-red-800'}>
                            {value}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Risk Assessment & Mitigation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {engineeringData.aiInsights.riskFactors.map((risk, idx) => (
                      <div key={idx} className="border rounded p-3">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-medium text-sm">{risk.risk}</p>
                          <Badge className={risk.severity === 'High' ? 'bg-red-100 text-red-800' :
                                          risk.severity === 'Medium' ? 'bg-amber-100 text-amber-800' :
                                          'bg-green-100 text-green-800'}>
                            {risk.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">{risk.mitigation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Engineering Decision Panel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3">Select Engineering Decision</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {engineeringDecisions.map((decision) => (
                      <Button
                        key={decision.id}
                        variant={selectedDecision === decision.id ? "default" : "outline"}
                        className={selectedDecision === decision.id ? decision.color : ""}
                        onClick={() => handleEngineereingDecision(decision.id)}
                        size="sm"
                      >
                        {decision.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="engineering-notes">Engineering Review Notes</Label>
                  <Textarea
                    id="engineering-notes"
                    placeholder="Detailed engineering analysis, design requirements, code compliance notes..."
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>

                <div className="flex justify-between">
                  <Button variant="outline">Save Draft</Button>
                  <div className="flex gap-2">
                    <Button variant="outline">Request Peer Review</Button>
                    <Button className="bg-pse-green hover:bg-green-700">
                      Complete Engineering Review
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Collaboration Tab */}
          <TabsContent value="collaboration" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Live Collaboration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                      <Video className="h-4 w-4 mr-2" />
                      Start Video Call
                    </Button>
                    <Button size="sm" variant="outline">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Team Chat
                    </Button>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Active Collaborators</h4>
                    <div className="space-y-2">
                      {engineeringData.collaboration.activeUsers.map((user, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-amber-500'}`} />
                            <span className="text-sm font-medium">{user.name}</span>
                            <Badge variant="outline" className="text-xs">{user.role}</Badge>
                          </div>
                          <span className="text-xs text-gray-500">{user.lastSeen}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Changes & Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {engineeringData.collaboration.recentChanges.map((change, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <GitBranch className="h-4 w-4 text-blue-500 mt-1" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{change.change}</p>
                          <p className="text-xs text-gray-500">{change.user} • {change.timestamp} • {change.file}</p>
                        </div>
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Pending Approvals & Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {engineeringData.collaboration.pendingApprovals.map((approval, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium text-sm">{approval.item}</p>
                        <p className="text-xs text-gray-500">Assigned to: {approval.approver} • Due: {approval.dueDate}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Remind</Button>
                        <Button size="sm">Review</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Predictive Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Timeline Accuracy</span>
                      <span className="font-medium">{engineeringData.predictiveAnalytics.timelineAccuracy}%</span>
                    </div>
                    <Progress value={engineeringData.predictiveAnalytics.timelineAccuracy} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Resource Utilization</span>
                      <span className="font-medium">{engineeringData.predictiveAnalytics.resourceUtilization}%</span>
                    </div>
                    <Progress value={engineeringData.predictiveAnalytics.resourceUtilization} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Bottleneck Prediction</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded">
                      <p className="font-medium text-amber-800">{engineeringData.predictiveAnalytics.bottleneckPrediction.current}</p>
                      <p className="text-sm text-amber-700">
                        {engineeringData.predictiveAnalytics.bottleneckPrediction.likelihood}% likelihood of {engineeringData.predictiveAnalytics.bottleneckPrediction.impact}
                      </p>
                      <p className="text-xs text-amber-600 mt-1">
                        Mitigation: {engineeringData.predictiveAnalytics.bottleneckPrediction.mitigation}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Similar Projects</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {engineeringData.predictiveAnalytics.similarProjects.slice(0, 2).map((project, idx) => (
                      <div key={idx} className="p-2 border rounded">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-medium text-sm">{project.name}</p>
                          <Badge variant="outline">{project.similarity}% match</Badge>
                        </div>
                        <p className="text-xs text-gray-600">{project.outcome}</p>
                        <p className="text-xs text-blue-600 mt-1">💡 {project.lessons}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Enhanced Documents Tab with Review Integration */}
          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Enhanced Document Review System
                </CardTitle>
                <CardDescription>
                  Advanced document management with markup, tagging, and collaboration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-20 flex-col" onClick={() => handleDocumentReview({ id: 'doc1', name: 'Site Plan v2.1', type: 'Site Plan', reviewStatus: 'in-progress' })}>
                    <FileText className="h-6 w-6 mb-2" />
                    Review Site Plan
                    <Badge className="mt-1 bg-blue-100 text-blue-800">In Progress</Badge>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col" onClick={() => handleDocumentReview({ id: 'doc2', name: 'Load Calculation', type: 'Calculation', reviewStatus: 'not-reviewed' })}>
                    <FileText className="h-6 w-6 mb-2" />
                    Load Calculations
                    <Badge className="mt-1 bg-gray-100 text-gray-800">Not Reviewed</Badge>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col" onClick={() => handleDocumentReview({ id: 'doc3', name: 'Electrical Design', type: 'Design', reviewStatus: 'needs-revision' })}>
                    <FileText className="h-6 w-6 mb-2" />
                    Electrical Design
                    <Badge className="mt-1 bg-amber-100 text-amber-800">Needs Revision</Badge>
                  </Button>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-medium mb-3">Recent Review Activity</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                      <MessageSquare className="h-4 w-4 text-blue-500 mt-1" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Site plan reviewed with 3 markup annotations</p>
                        <p className="text-xs text-gray-500">Sarah Chen • 2 hours ago • @john @mike</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-1" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Load calculation approved</p>
                        <p className="text-xs text-gray-500">John Edwards • 4 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-1" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Electrical design needs revision - cable sizing issue</p>
                        <p className="text-xs text-gray-500">Mike Johnson • 1 day ago • #safety-concern #high-priority</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Dependencies Tab */}
          <TabsContent value="dependencies" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(engineeringData.dependencies).map(([key, dep]) => (
                <Card key={key}>
                  <CardHeader>
                    <CardTitle className="capitalize text-lg">{key.replace(/([A-Z])/g, ' $1')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Status</span>
                        <Badge className={
                          dep.status === 'Complete' || dep.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          dep.status === 'Pending' || dep.status === 'In Review' ? 'bg-amber-100 text-amber-800' :
                          'bg-gray-100 text-gray-800'
                        }>
                          {dep.status}
                        </Badge>
                      </div>
                      <div className="text-sm">
                        <p className="text-gray-500">Last Update: {dep.lastUpdate}</p>
                        <p className="text-gray-500">Next Action: {dep.nextAction}</p>
                      </div>
                      {dep.nextAction !== 'None' && (
                        <Button size="sm" className="w-full">
                          Take Action
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Mobile Tools Tab */}
          <TabsContent value="mobile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Mobile Engineering Tools
                </CardTitle>
                <CardDescription>
                  Field-ready tools for site visits and remote engineering work
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Button variant="outline" className="h-20 flex-col">
                    <MapPin className="h-6 w-6 mb-2" />
                    GPS Site Tagging
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Camera className="h-6 w-6 mb-2" />
                    Photo Documentation
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Globe className="h-6 w-6 mb-2" />
                    Offline Sync
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Calculator className="h-6 w-6 mb-2" />
                    Field Calculator
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <MessageSquare className="h-6 w-6 mb-2" />
                    Voice Notes
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Settings className="h-6 w-6 mb-2" />
                    Quick Config
                  </Button>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-medium mb-3">Mobile App Features</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Real-time sync with desktop workspace
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Offline capability for field work
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      GPS-tagged photo documentation
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Voice-to-text engineering notes
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quality Assurance Tab */}
          <TabsContent value="quality" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Quality Assurance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Peer Review Status</span>
                      <Badge variant="outline">{engineeringData.qualityAssurance.peerReviewStatus}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Assigned Reviewer</span>
                      <span className="font-medium">{engineeringData.qualityAssurance.reviewerAssigned}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Checklist Complete</span>
                        <span className="font-medium">{engineeringData.qualityAssurance.checklistComplete}%</span>
                      </div>
                      <Progress value={engineeringData.qualityAssurance.checklistComplete} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Compliance Score</span>
                        <span className="font-medium">{engineeringData.qualityAssurance.complianceScore}%</span>
                      </div>
                      <Progress value={engineeringData.qualityAssurance.complianceScore} className="h-2" />
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      Request Review
                    </Button>
                    <Button size="sm" variant="outline">
                      View Checklist
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Final Approval Workflow</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                      <span className="text-sm">Engineering Review Complete</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                        <Clock className="h-4 w-4 text-white" />
                      </div>
                      <span className="text-sm">Peer Review Pending</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                        <Clock className="h-4 w-4 text-white" />
                      </div>
                      <span className="text-sm text-gray-500">Final Approval</span>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <Button className="w-full bg-pse-green hover:bg-green-700">
                    Submit for Final Approval
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Document Review Dialog */}
        <Dialog open={documentReviewOpen} onOpenChange={setDocumentReviewOpen}>
          <DialogContent className="max-w-[95vw] max-h-[95vh]">
            <DialogHeader>
              <DialogTitle>Advanced Document Review</DialogTitle>
            </DialogHeader>
            {selectedDocument && (
              <DocumentReview
                document={selectedDocument}
                onStatusChange={handleDocumentStatusChange}
                onCommentAdd={handleDocumentCommentAdd}
                onMarkupAdd={handleDocumentMarkupAdd}
              />
            )}
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};
