
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, Upload, File, AlertTriangle, Eye, Download } from 'lucide-react';
import { getDocumentStatusColor } from '@/utils/projectHelpers';

interface ProjectDocumentsProps {
  project: any;
}

export const ProjectDocuments: React.FC<ProjectDocumentsProps> = ({ project }) => {
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Simple document data for builder view - no review/markup capabilities
  const documents = project.documents || [];

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setUploadingFile(true);
      // Simulate upload
      setTimeout(() => {
        setUploadingFile(false);
      }, 2000);
    }
    // Reset so the same file can be selected again
    e.target.value = '';
  };

  const handleDocumentView = (document: any) => {
    setSelectedDocument(document);
    setViewDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Project Documents</CardTitle>
            <CardDescription>View and manage documents for this project</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document Name</TableHead>
                  <TableHead>Date Uploaded</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="flex items-center">
                      <FileText className="w-4 h-4 mr-2 text-gray-500" />
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <p className="text-xs text-gray-500">v{doc.version || '1.0'}</p>
                      </div>
                    </TableCell>
                    <TableCell>{doc.uploaded}</TableCell>
                    <TableCell>{doc.type}</TableCell>
                    <TableCell>
                      <Badge className={getDocumentStatusColor(doc.reviewStatus || 'pending')}>
                        {doc.reviewStatus?.replace('-', ' ') || 'Under Review'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDocumentView(doc)}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            <div className="mt-6 p-8 border-2 border-dashed border-gray-300 rounded-md text-center">
              <div className="flex flex-col items-center">
                <Upload className="h-8 w-8 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Upload Documents</h3>
                <p className="mt-1 text-xs text-gray-500">PDF, CAD, PNG, or JPG (max 10MB)</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  accept=".pdf,.dwg,.png,.jpg,.jpeg,.cad"
                  onChange={handleFileSelected}
                  className="hidden"
                />
                <div className="mt-4">
                  <Button 
                    onClick={handleFileUpload}
                    disabled={uploadingFile}
                  >
                    {uploadingFile ? 'Uploading...' : 'Select Files'}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Required Documents</CardTitle>
            <CardDescription>Documents needed for this project</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {project.requiredDocuments?.map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <File className="w-4 h-4 mr-2 text-gray-500" />
                    <span className="text-sm">{doc.name}</span>
                  </div>
                  <Badge className={getDocumentStatusColor(doc.status)}>
                    {doc.status}
                  </Badge>
                </div>
              ))}
            </div>
            
            {project.requiredDocuments?.some(d => d.status === 'Missing') && (
              <div className="mt-6 p-3 bg-amber-50 border border-amber-200 rounded-md">
                <div className="flex items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-amber-800">Missing Documents</h4>
                    <p className="mt-1 text-xs text-amber-700">
                      Please upload all required documents to proceed with your application.
                    </p>
                    <Button className="mt-3 text-xs h-8 bg-pse-blue hover:bg-blue-700">
                      Upload Missing Documents
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Simple Document View Dialog - No Review/Markup Features */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Document Viewer - {selectedDocument?.name}</DialogTitle>
          </DialogHeader>
          {selectedDocument && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Type: {selectedDocument.type}</p>
                  <p className="text-sm text-gray-500">Version: {selectedDocument.version || '1.0'}</p>
                  <p className="text-sm text-gray-500">Uploaded: {selectedDocument.uploaded}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
              
              <div className="border-2 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
                <div className="text-center">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">Document Preview</p>
                  <p className="text-sm text-gray-500">
                    Document viewer would be rendered here
                  </p>
                </div>
              </div>
              
              {selectedDocument.reviewStatus && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="flex items-center">
                    <FileText className="h-5 w-5 text-blue-500 mr-2" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-800">Review Status</h4>
                      <p className="text-xs text-blue-700">
                        This document is currently <strong>{selectedDocument.reviewStatus?.replace('-', ' ')}</strong> by PSE.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
