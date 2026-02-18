import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserCircle, FileText, MessageSquare, Clock, DollarSign, PenTool, Check, Eye, AlertTriangle } from 'lucide-react';
import { DocumentManager } from './DocumentManager';
import { DocumentReview } from './DocumentReview';

interface ApplicationDetailDialogProps {
  application: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssign?: (application: any, assignedTo: string) => void;
  onStatusUpdate?: (application: any, newStatus: string) => void;
}

export const ApplicationDetailDialog: React.FC<ApplicationDetailDialogProps> = ({
  application,
  open,
  onOpenChange,
  onAssign,
  onStatusUpdate
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [assigneeValue, setAssigneeValue] = useState(application?.assignedTo || "");
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [documentReviewOpen, setDocumentReviewOpen] = useState(false);

  // Mock PSE staff for assignment dropdown
  const pseStaff = [
    { id: "john-smith", name: "John Smith" },
    { id: "sarah-johnson", name: "Sarah Johnson" },
    { id: "michael-chen", name: "Michael Chen" },
    { id: "jessica-williams", name: "Jessica Williams" },
    { id: "david-wilson", name: "David Wilson" }
  ];

  // Mock statuses for the status dropdown
  const availableStatuses = [
    "New Application",
    "Engineering Review",
    "Ready for Construction",
    "Inspection Scheduled",
    "Construction Complete",
    "Final Approval"
  ];

  // Enhanced application-specific document data
  const applicationDocuments = [
    {
      id: "doc-001",
      name: "Site Plan Drawing",
      type: "Site Plan",
      uploaded: application?.submittedDate || "2025-05-15",
      lastUpdated: "2025-05-20",
      reviewStatus: "approved",
      version: "1.2",
      assignedReviewer: "John Edwards",
      tags: ["High Priority", "Site Planning"],
      comments: [
        { id: 1, author: "John Edwards", text: "Site plan looks good, minor revisions needed for setbacks", timestamp: "2025-05-19" }
      ],
      markups: [],
      size: "2.4 MB",
      applicationPhase: application?.currentPhase || 1,
      required: true,
      criticalForNextPhase: false
    },
    {
      id: "doc-002", 
      name: "Load Calculation Sheet",
      type: application?.serviceType === 'gas' ? "BTU Load Calculation" : "Electrical Load Calculation",
      uploaded: application?.submittedDate || "2025-05-15",
      lastUpdated: "2025-05-18",
      reviewStatus: "in-progress",
      version: "1.0",
      assignedReviewer: "Sarah Chen",
      tags: ["Engineering Review", application?.serviceType === 'gas' ? "Gas Load" : "Electrical Load"],
      comments: [
        { id: 1, author: "Sarah Chen", text: "Need verification of calculation methodology", timestamp: "2025-05-18" }
      ],
      markups: [],
      size: "1.8 MB", 
      applicationPhase: application?.currentPhase || 1,
      required: true,
      criticalForNextPhase: true
    },
    {
      id: "doc-003",
      name: application?.serviceType === 'gas' ? "Gas Permit Application" : "Electrical Permit",
      type: "Permit Application",
      uploaded: application?.submittedDate || "2025-05-15",
      lastUpdated: "2025-05-17",
      reviewStatus: "needs-revision",
      version: "1.1",
      assignedReviewer: "Mike Johnson",
      tags: ["Permit Required", "Code Compliance"],
      comments: [
        { id: 1, author: "Mike Johnson", text: "Missing signature on page 3", timestamp: "2025-05-17" }
      ],
      markups: [],
      size: "950 KB",
      applicationPhase: application?.currentPhase || 1,
      required: true,
      criticalForNextPhase: true
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New Application': return 'bg-pse-blue text-white';
      case 'Engineering Review': return 'bg-amber-100 text-amber-800 hover:bg-amber-200';
      case 'Ready for Construction': return 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200';
      case 'Inspection Scheduled': return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'Construction Complete': return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'Final Approval': return 'bg-green-600 text-white';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDocumentStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'needs-revision': return 'bg-amber-100 text-amber-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAssign = () => {
    if (onAssign && assigneeValue) {
      onAssign(application, assigneeValue);
    }
  };

  const handleStatusUpdate = (newStatus: string) => {
    if (onStatusUpdate) {
      onStatusUpdate(application, newStatus);
    }
  };

  const handleDocumentSelect = (document: any) => {
    setSelectedDocument(document);
    setDocumentReviewOpen(true);
  };

  const handleDocumentReview = (document: any) => {
    setSelectedDocument(document);
    setDocumentReviewOpen(true);
  };

  const handleBulkAction = (action: string, documentIds: string[]) => {
    console.log(`Bulk action ${action} on documents:`, documentIds);
  };

  const handleStatusChange = (status: string) => {
    console.log(`Document status changed to ${status}`);
  };

  const handleCommentAdd = (comment: string, mentions: string[]) => {
    console.log(`Comment added:`, { comment, mentions });
  };

  const handleMarkupAdd = (markup: any) => {
    console.log(`Markup added:`, markup);
  };

  // Get documents that are critical for next phase progression
  const criticalDocuments = applicationDocuments.filter(doc => doc.criticalForNextPhase && doc.reviewStatus !== 'approved');
  const documentReviewProgress = applicationDocuments.filter(doc => doc.reviewStatus === 'approved').length / applicationDocuments.length * 100;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[1200px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-start">
              <div>
                <DialogTitle className="text-xl">{application?.projectName}</DialogTitle>
                <p className="text-gray-500">{application?.id} • {application?.builderName}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(application?.status)}>
                  {application?.status}
                </Badge>
                {criticalDocuments.length > 0 && (
                  <Badge variant="destructive">
                    {criticalDocuments.length} docs need review
                  </Badge>
                )}
              </div>
            </div>
          </DialogHeader>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-4 w-full justify-start">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="documents" className="relative">
                Documents
                {criticalDocuments.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {criticalDocuments.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="communications">Communications</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>
            
            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              {/* Document Review Progress Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    <span>Document Review Progress</span>
                    <Badge className={documentReviewProgress === 100 ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>
                      {Math.round(documentReviewProgress)}% Complete
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Progress value={documentReviewProgress} className="h-3 mb-3" />
                  <div className="text-sm text-gray-600">
                    {applicationDocuments.filter(doc => doc.reviewStatus === 'approved').length} of {applicationDocuments.length} documents approved
                  </div>
                  {criticalDocuments.length > 0 && (
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-md">
                      <div className="flex items-start">
                        <AlertTriangle className="w-5 h-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-medium text-amber-800">Critical Documents Pending</h4>
                          <p className="mt-1 text-xs text-amber-700">
                            {criticalDocuments.length} document(s) require review before advancing to the next phase.
                          </p>
                          <Button 
                            size="sm" 
                            className="mt-2"
                            onClick={() => setActiveTab("documents")}
                          >
                            Review Documents
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* ... keep existing code (project details, contacts, assignment, status update sections) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-700">Project Details</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500">Service Type</p>
                      <p className="font-medium">{application?.serviceType}, {application?.specificServiceType}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Submitted Date</p>
                      <p className="font-medium">{application?.submittedDate}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Last Updated</p>
                      <p className="font-medium">{application?.lastUpdated}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Priority</p>
                      <p className={`font-medium ${
                        application?.priority === 'High' ? 'text-red-600' : 
                        application?.priority === 'Medium' ? 'text-amber-600' : 'text-green-600'
                      }`}>
                        {application?.priority}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-700">Progress</h3>
                  <div className="mb-2">
                    <div className="flex justify-between items-center text-sm mb-1">
                      <span>{application?.status}</span>
                      <span className="font-medium">{application?.progress}%</span>
                    </div>
                    <Progress value={application?.progress} className="h-2" />
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <h3 className="font-medium text-gray-700">Contacts</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <UserCircle className="h-10 w-10 text-gray-400" />
                    <div>
                      <p className="font-medium">Builder Project Manager</p>
                      <p className="text-sm text-gray-500">{application?.contactInfo?.name || "Not assigned"}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <UserCircle className="h-10 w-10 text-gray-400" />
                    <div>
                      <p className="font-medium">PSE Project Manager</p>
                      <p className="text-sm text-gray-500">{application?.assignedTo || "Not assigned"}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              {/* Assignment Section */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-700">Assign Application</h3>
                <div className="flex items-end space-x-3">
                  <div className="flex-1">
                    <label htmlFor="assignee" className="block text-sm font-medium text-gray-700 mb-1">
                      Assign to PSE Staff Member
                    </label>
                    <select 
                      id="assignee"
                      className="w-full rounded-md border border-input bg-background px-3 py-2"
                      value={assigneeValue}
                      onChange={(e) => setAssigneeValue(e.target.value)}
                    >
                      <option value="">Select Staff Member</option>
                      {pseStaff.map(staff => (
                        <option key={staff.id} value={staff.name}>{staff.name}</option>
                      ))}
                    </select>
                  </div>
                  <Button onClick={handleAssign} disabled={!assigneeValue}>
                    Assign Application
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              {/* Status Update Section */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-700">Update Status</h3>
                <div className="flex flex-wrap gap-2">
                  {availableStatuses.map((status) => (
                    <Button
                      key={status}
                      variant={status === application?.status ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleStatusUpdate(status)}
                      className={status === application?.status ? "bg-pse-blue" : ""}
                    >
                      {status}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
            
            {/* Enhanced Documents Tab */}
            <TabsContent value="documents" className="space-y-4">
              <DocumentManager
                documents={applicationDocuments}
                onDocumentSelect={handleDocumentSelect}
                onBulkAction={handleBulkAction}
              />
            </TabsContent>
            
            {/* ... keep existing code (communications, timeline, billing tabs) */}
            <TabsContent value="communications">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Communications History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex space-x-3">
                      <div className="flex-shrink-0">
                        <UserCircle className="h-8 w-8 text-gray-400" />
                      </div>
                      <div className="flex-1 bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between">
                          <p className="font-medium">{application?.builderName}</p>
                          <p className="text-sm text-gray-500">{application?.submittedDate}</p>
                        </div>
                        <p className="text-sm mt-1">We've submitted all the required documents for our {application?.projectName} project. Please let us know if you need any additional information.</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <div className="flex-shrink-0">
                        <UserCircle className="h-8 w-8 text-pse-green" />
                      </div>
                      <div className="flex-1 bg-pse-green bg-opacity-5 p-3 rounded-lg">
                        <div className="flex justify-between">
                          <p className="font-medium">PSE Admin</p>
                          <p className="text-sm text-gray-500">{application?.lastUpdated}</p>
                        </div>
                        <p className="text-sm mt-1">Thank you for your submission. We're reviewing your application and will get back to you shortly with any questions or updates.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex">
                    <input 
                      type="text" 
                      placeholder="Type your message..."
                      className="flex-1 rounded-l-md border border-input bg-background px-3 py-2"
                    />
                    <Button className="rounded-l-none">Send</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="timeline">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Application Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative border-l-2 border-gray-200 pl-6 ml-3 space-y-6">
                    <div className="relative">
                      <div className="absolute -left-[1.9rem] p-1 bg-pse-blue rounded-full border-4 border-white">
                        <PenTool className="h-3 w-3 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">{application?.submittedDate}, 10:30 AM</p>
                        <p className="font-medium mt-0.5">Application Submitted</p>
                        <p className="text-sm mt-0.5">Builder submitted new service request for {application?.projectName}</p>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute -left-[1.9rem] p-1 bg-amber-500 rounded-full border-4 border-white">
                        <MessageSquare className="h-3 w-3 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">{application?.lastUpdated}, 2:15 PM</p>
                        <p className="font-medium mt-0.5">Initial Review</p>
                        <p className="text-sm mt-0.5">PSE Admin began review of submitted documents</p>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute -left-[1.9rem] p-1 bg-gray-300 rounded-full border-4 border-white">
                        <Clock className="h-3 w-3 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Pending</p>
                        <p className="font-medium mt-0.5">Engineering Review</p>
                        <p className="text-sm mt-0.5">Awaiting engineering department assessment</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="billing">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Billing Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Billing Contact</h3>
                        <p className="mt-1">Finance Department, {application?.builderName}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-500">Construction Contact</h3>
                        <p className="mt-1">Site Manager, {application?.builderName}</p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Cost Estimate Status</h3>
                      <div className="flex items-center space-x-2">
                        <Badge className="bg-amber-100 text-amber-800">Pending</Badge>
                        <span className="text-sm">Estimate will be generated after engineering review</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">Required Signatures</h3>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Check className="h-4 w-4 text-gray-400" />
                          <span className="text-sm">Terms and Conditions</span>
                          <Badge className="ml-auto bg-gray-100 text-gray-800">Not Signed</Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Check className="h-4 w-4 text-gray-400" />
                          <span className="text-sm">Cost Agreement</span>
                          <Badge className="ml-auto bg-gray-100 text-gray-800">Not Signed</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Document Review Dialog */}
      <Dialog open={documentReviewOpen} onOpenChange={setDocumentReviewOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh]">
          <DialogHeader>
            <DialogTitle>Document Review - {selectedDocument?.name}</DialogTitle>
          </DialogHeader>
          {selectedDocument && (
            <DocumentReview
              document={selectedDocument}
              onStatusChange={handleStatusChange}
              onCommentAdd={handleCommentAdd}
              onMarkupAdd={handleMarkupAdd}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
