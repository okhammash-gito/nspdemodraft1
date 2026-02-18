import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentReview } from './DocumentReview';
import { DocumentManager } from './DocumentManager';
import { 
  FileText, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Tag,
  Users,
  MessageSquare
} from 'lucide-react';

interface PSEDocumentReviewProps {
  project: any;
}

export const PSEDocumentReview: React.FC<PSEDocumentReviewProps> = ({ project }) => {
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'review'>('list');

  const enhancedDocuments = project?.documents?.map((doc: any) => ({
    ...doc,
    reviewStatus: doc.reviewStatus || 'not-reviewed',
    version: doc.version || '1.0',
    assignedReviewer: doc.assignedReviewer,
    tags: doc.tags || [],
    comments: doc.comments || [],
    markups: doc.markups || [],
    criticalForNextPhase: doc.criticalForNextPhase || false,
    internalNotes: doc.internalNotes || [],
    complianceChecked: doc.complianceChecked || false,
    riskLevel: doc.riskLevel || 'medium'
  })) || [];

  const handleDocumentSelect = (document: any) => {
    setSelectedDocument(document);
    setActiveTab('review');
  };

  const handleBulkAction = (action: string, documentIds: string[]) => {
    console.log(`Bulk action ${action} on documents:`, documentIds);
  };

  const handleStatusChange = (status: string) => {
    if (selectedDocument) {
      setSelectedDocument({
        ...selectedDocument,
        reviewStatus: status
      });
    }
  };

  const handleCommentAdd = (comment: string, mentions: string[]) => {
    if (selectedDocument) {
      const newComment = {
        id: Date.now().toString(),
        text: comment,
        mentions,
        author: 'Current User',
        timestamp: new Date().toISOString()
      };
      setSelectedDocument({
        ...selectedDocument,
        comments: [...(selectedDocument.comments || []), newComment]
      });
    }
  };

  const handleMarkupAdd = (markup: any) => {
    if (selectedDocument) {
      setSelectedDocument({
        ...selectedDocument,
        markups: [...(selectedDocument.markups || []), markup]
      });
    }
  };

  const handleTabChange = (value: string) => {
    if (value === 'list' || value === 'review') {
      setActiveTab(value);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'needs-revision':
        return 'bg-amber-100 text-amber-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'needs-revision':
        return <AlertTriangle className="h-4 w-4" />;
      case 'rejected':
        return <AlertTriangle className="h-4 w-4" />;
      case 'in-progress':
        return <Clock className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="list">Document List</TabsTrigger>
            <TabsTrigger value="review" disabled={!selectedDocument}>
              Advanced Review
              {selectedDocument && (
                <span className="ml-2 text-xs bg-blue-500 text-white px-1 rounded">
                  {selectedDocument.name?.substring(0, 10)}...
                </span>
              )}
            </TabsTrigger>
          </TabsList>
          
          {selectedDocument && (
            <Button 
              variant="outline" 
              onClick={() => setActiveTab('list')}
              className="text-sm"
            >
              Back to List
            </Button>
          )}
        </div>

        <TabsContent value="list" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Document Overview Cards */}
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Project Documents</CardTitle>
                      <CardDescription>
                        Click on any document to open the advanced review interface
                      </CardDescription>
                    </div>
                    <Badge variant="outline">
                      {enhancedDocuments.length} Documents
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enhancedDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => handleDocumentSelect(doc)}
                      >
                        <div className="flex items-center space-x-3">
                          <FileText className="h-5 w-5 text-gray-500" />
                          <div>
                            <h4 className="font-medium">{doc.name}</h4>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <span>v{doc.version}</span>
                              <span>•</span>
                              <span>{doc.uploaded}</span>
                              <span>•</span>
                              <span>{doc.type}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          {doc.criticalForNextPhase && (
                            <Badge variant="destructive" className="text-xs">
                              Critical
                            </Badge>
                          )}
                          
                          {doc.tags && doc.tags.length > 0 && (
                            <div className="flex items-center space-x-1">
                              <Tag className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {doc.tags.length}
                              </span>
                            </div>
                          )}
                          
                          {doc.comments && doc.comments.length > 0 && (
                            <div className="flex items-center space-x-1">
                              <MessageSquare className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {doc.comments.length}
                              </span>
                            </div>
                          )}
                          
                          <Badge className={getStatusColor(doc.reviewStatus)}>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(doc.reviewStatus)}
                              <span>{doc.reviewStatus?.replace('-', ' ') || 'Not Reviewed'}</span>
                            </div>
                          </Badge>
                          
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3 mr-1" />
                            Review
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Review Summary Sidebar */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Review Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                      <span className="text-sm">Approved</span>
                      <Badge className="bg-green-100 text-green-800">
                        {enhancedDocuments.filter(d => d.reviewStatus === 'approved').length}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                      <span className="text-sm">In Progress</span>
                      <Badge className="bg-blue-100 text-blue-800">
                        {enhancedDocuments.filter(d => d.reviewStatus === 'in-progress').length}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-amber-50 rounded">
                      <span className="text-sm">Needs Revision</span>
                      <Badge className="bg-amber-100 text-amber-800">
                        {enhancedDocuments.filter(d => d.reviewStatus === 'needs-revision').length}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">Not Reviewed</span>
                      <Badge className="bg-gray-100 text-gray-800">
                        {enhancedDocuments.filter(d => !d.reviewStatus || d.reviewStatus === 'not-reviewed').length}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Critical Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {enhancedDocuments.filter(d => d.criticalForNextPhase).map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-2 bg-red-50 rounded">
                        <span className="text-sm font-medium">{doc.name}</span>
                        <Badge variant="destructive" className="text-xs">
                          Critical
                        </Badge>
                      </div>
                    ))}
                    {enhancedDocuments.filter(d => d.criticalForNextPhase).length === 0 && (
                      <p className="text-sm text-gray-500">No critical documents pending</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Legacy Document Manager for Bulk Operations */}
          <Card>
            <CardHeader>
              <CardTitle>Bulk Operations</CardTitle>
              <CardDescription>Select multiple documents for batch operations</CardDescription>
            </CardHeader>
            <CardContent>
              <DocumentManager
                documents={enhancedDocuments}
                onDocumentSelect={handleDocumentSelect}
                onBulkAction={handleBulkAction}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="review">
          {selectedDocument ? (
            <DocumentReview
              document={selectedDocument}
              onStatusChange={handleStatusChange}
              onCommentAdd={handleCommentAdd}
              onMarkupAdd={handleMarkupAdd}
            />
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">No Document Selected</p>
                  <p className="text-sm text-gray-500">
                    Select a document from the list to start reviewing
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
