
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Upload, File, AlertTriangle, Eye, Download, History, RotateCcw, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { getDocumentStatusColor } from '@/utils/projectHelpers';

interface ProjectDocumentsProps {
  project: any;
}

interface Document {
  id: string;
  project_id: string;
  file_name: string;
  file_type: string;
  file_url: string;
  file_size: number;
  version_number: number;
  is_archived: boolean;
  document_type: 'permit' | 'plan' | 'certificate' | 'quote' | 'report' | 'other';
  metadata: any;
  uploaded_by: string;
  uploader_name?: string;
  created_at: string;
  updated_at: string;
}

interface VersionHistoryItem {
  id: string;
  version_number: number;
  file_name: string;
  uploaded_by: string;
  uploader_name: string;
  created_at: string;
  is_archived: boolean;
}

export const ProjectDocuments: React.FC<ProjectDocumentsProps> = ({ project }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [versionDialogOpen, setVersionDialogOpen] = useState(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [versionHistory, setVersionHistory] = useState<VersionHistoryItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>('');
  const [existingDocument, setExistingDocument] = useState<Document | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadDocuments();
  }, [project.id]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('documents')
        .select(`
          *,
          uploader:uploaded_by(full_name)
        `)
        .eq('project_id', project.id)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedDocuments = data?.map(doc => ({
        ...doc,
        uploader_name: doc.uploader?.full_name || 'Unknown User'
      })) || [];

      setDocuments(formattedDocuments);
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setSelectedFile(file);
      
      // Check if similar document exists
      const similarDoc = await checkForSimilarDocument(file.name, documentType);
      if (similarDoc) {
        setExistingDocument(similarDoc);
        setVersionDialogOpen(true);
      } else {
        await uploadDocument(file, documentType, false, null);
      }
    }
    // Reset so the same file can be selected again
    e.target.value = '';
  };

  const checkForSimilarDocument = async (fileName: string, docType: string): Promise<Document | null> => {
    if (!docType) return null;
    
    try {
      // Look for documents with same type and similar name
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('project_id', project.id)
        .eq('document_type', docType)
        .eq('is_archived', false);

      if (error) throw error;

      // Simple similarity check - same document type
      const similar = data?.find(doc => 
        doc.document_type === docType && 
        (doc.file_name.toLowerCase().includes(fileName.toLowerCase().split('.')[0]) ||
         fileName.toLowerCase().includes(doc.file_name.toLowerCase().split('.')[0]))
      );

      return similar || null;
    } catch (error) {
      console.error('Error checking for similar documents:', error);
      return null;
    }
  };

  const uploadDocument = async (file: File, docType: string, isNewVersion: boolean, originalDocId: string | null) => {
    try {
      setUploadingFile(true);
      
      // Get current user
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error('You must be logged in to upload documents');
        return;
      }

      // Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${project.id}/${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      // Determine version number
      let versionNumber = 1;
      if (isNewVersion && originalDocId) {
        // Archive old version and get next version number
        const { data: oldVersions, error: versionError } = await supabase
          .from('documents')
          .select('version_number')
          .eq('project_id', project.id)
          .eq('document_type', docType)
          .order('version_number', { ascending: false })
          .limit(1);

        if (!versionError && oldVersions?.length > 0) {
          versionNumber = oldVersions[0].version_number + 1;
        }

        // Archive the old document
        await supabase
          .from('documents')
          .update({ is_archived: true })
          .eq('id', originalDocId);
      }

      // Create document record
      const { data: newDoc, error: docError } = await supabase
        .from('documents')
        .insert({
          project_id: project.id,
          file_name: file.name,
          file_type: file.type,
          file_url: publicUrl,
          file_size: file.size,
          version_number: versionNumber,
          document_type: docType,
          uploaded_by: session.user.id,
          metadata: { original_name: file.name }
        })
        .select()
        .single();

      if (docError) throw docError;

      // Check for auto-complete tasks
      if (docType === 'permit' || docType === 'certificate') {
        await autoCompleteDocumentTasks(docType);
      }

      toast.success(`Document uploaded successfully${isNewVersion ? ' as new version' : ''}`);
      await loadDocuments();
      setVersionDialogOpen(false);
      setExistingDocument(null);
      setSelectedFile(null);
      setDocumentType('');
      
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document');
    } finally {
      setUploadingFile(false);
    }
  };

  const autoCompleteDocumentTasks = async (docType: string) => {
    try {
      // Find tasks with doc_upload trigger for this document type
      const { data: tasks, error } = await supabase
        .from('tasks')
        .select(`
          *,
          assigned_user:assigned_to(full_name, email)
        `)
        .eq('project_id', project.id)
        .eq('trigger_type', 'doc_upload')
        .eq('status', 'pending')
        .ilike('metadata->>document_type', docType);

      if (error) throw error;

      for (const task of tasks || []) {
        // Complete the task
        await supabase
          .from('tasks')
          .update({ 
            status: 'complete',
            completed_at: new Date().toISOString()
          })
          .eq('id', task.id);

        // Send notification to task assignee
        if (task.assigned_to) {
          await supabase
            .from('notifications')
            .insert({
              user_id: task.assigned_to,
              project_id: project.id,
              type: 'task_assigned',
              title: 'Task Auto-Completed',
              message: `Task "${task.title}" was automatically completed due to ${docType} upload.`,
              metadata: { task_id: task.id, document_type: docType }
            });
        }
      }

      if (tasks?.length > 0) {
        toast.success(`${tasks.length} task(s) automatically completed`);
      }
    } catch (error) {
      console.error('Error auto-completing tasks:', error);
    }
  };

  const handleDocumentView = (document: Document) => {
    setSelectedDocument(document);
    setViewDialogOpen(true);
  };

  const loadVersionHistory = async (document: Document) => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select(`
          id,
          version_number,
          file_name,
          created_at,
          is_archived,
          uploader:uploaded_by(full_name)
        `)
        .eq('project_id', project.id)
        .eq('document_type', document.document_type)
        .order('version_number', { ascending: false });

      if (error) throw error;

      const history = data?.map(item => ({
        id: item.id,
        version_number: item.version_number,
        file_name: item.file_name,
        uploaded_by: item.uploader?.full_name || 'Unknown User',
        uploader_name: item.uploader?.full_name || 'Unknown User',
        created_at: item.created_at,
        is_archived: item.is_archived
      })) || [];

      setVersionHistory(history);
      setSelectedDocument(document);
      setVersionHistoryOpen(true);
    } catch (error) {
      console.error('Error loading version history:', error);
      toast.error('Failed to load version history');
    }
  };

  const restoreVersion = async (versionId: string, versionNumber: number) => {
    try {
      if (!selectedDocument) return;
      
      // Archive current version
      const currentVersion = documents.find(d => 
        d.document_type === selectedDocument.document_type && !d.is_archived
      );
      
      if (currentVersion) {
        await supabase
          .from('documents')
          .update({ is_archived: true })
          .eq('id', currentVersion.id);
      }

      // Unarchive selected version
      await supabase
        .from('documents')
        .update({ is_archived: false })
        .eq('id', versionId);

      toast.success(`Restored to version ${versionNumber}`);
      await loadDocuments();
      await loadVersionHistory(selectedDocument);
    } catch (error) {
      console.error('Error restoring version:', error);
      toast.error('Failed to restore version');
    }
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
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nsp-blue"></div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document Name</TableHead>
                    <TableHead>Date Uploaded</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Uploaded By</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-gray-500" />
                        <div>
                          <p className="font-medium">{doc.file_name}</p>
                          <p className="text-xs text-gray-500">{(doc.file_size / 1024).toFixed(1)} KB</p>
                        </div>
                      </TableCell>
                      <TableCell>{new Date(doc.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {doc.document_type.charAt(0).toUpperCase() + doc.document_type.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{doc.uploader_name}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadVersionHistory(doc)}
                          className="h-6 px-2 text-xs"
                        >
                          v{doc.version_number}
                        </Button>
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
                            onClick={() => window.open(doc.file_url, '_blank')}
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {documents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        No documents uploaded yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
            
            <div className="mt-6 p-8 border-2 border-dashed border-gray-300 rounded-md text-center">
              <div className="flex flex-col items-center">
                <Upload className="h-8 w-8 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Upload Documents</h3>
                <p className="mt-1 text-xs text-gray-500">PDF, CAD, PNG, or JPG (max 10MB)</p>
                <div className="mt-4 space-y-4 max-w-xs mx-auto">
                  <div>
                    <Label htmlFor="document-type">Document Type</Label>
                    <Select value={documentType} onValueChange={setDocumentType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select document type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="permit">Permit</SelectItem>
                        <SelectItem value="plan">Plan</SelectItem>
                        <SelectItem value="certificate">Certificate</SelectItem>
                        <SelectItem value="quote">Quote</SelectItem>
                        <SelectItem value="report">Report</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.dwg,.png,.jpg,.jpeg,.cad"
                    onChange={handleFileSelected}
                    className="hidden"
                  />
                  <Button 
                    onClick={handleFileUpload}
                    disabled={uploadingFile || !documentType}
                    className="w-full"
                  >
                    {uploadingFile ? 'Uploading...' : 'Select File'}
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

      {/* Document View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Document Viewer - {selectedDocument?.file_name}</DialogTitle>
          </DialogHeader>
          {selectedDocument && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Type: {selectedDocument.document_type}</p>
                  <p className="text-sm text-gray-500">Version: {selectedDocument.version_number}</p>
                  <p className="text-sm text-gray-500">Uploaded: {new Date(selectedDocument.created_at).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-500">By: {selectedDocument.uploader_name}</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => window.open(selectedDocument.file_url, '_blank')}
                  >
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
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Version Confirmation Dialog */}
      <Dialog open={versionDialogOpen} onOpenChange={setVersionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Document Version Confirmation</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600 mb-4">
              A document of this type already exists. Are you uploading a new version of
              <strong> {existingDocument?.file_name}</strong>?
            </p>
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="text-xs text-gray-500">Existing document:</p>
              <p className="font-medium">{existingDocument?.file_name}</p>
              <p className="text-xs text-gray-500">Version {existingDocument?.version_number} • Uploaded {existingDocument ? new Date(existingDocument.created_at).toLocaleDateString() : ''}</p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setVersionDialogOpen(false);
                setExistingDocument(null);
                setSelectedFile(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="outline"
              onClick={() => {
                if (selectedFile && documentType) {
                  uploadDocument(selectedFile, documentType, false, null);
                }
              }}
            >
              No, Upload as Separate Document
            </Button>
            <Button
              onClick={() => {
                if (selectedFile && documentType && existingDocument) {
                  uploadDocument(selectedFile, documentType, true, existingDocument.id);
                }
              }}
            >
              Yes, Upload as New Version
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Version History Drawer */}
      <Drawer open={versionHistoryOpen} onOpenChange={setVersionHistoryOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Version History - {selectedDocument?.file_name}
            </DrawerTitle>
          </DrawerHeader>
          <div className="p-6">
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {versionHistory.map((version) => (
                <div 
                  key={version.id} 
                  className={`p-4 border rounded-lg ${version.is_archived ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant={version.is_archived ? "secondary" : "default"}>
                        v{version.version_number}
                      </Badge>
                      <div>
                        <p className="font-medium text-sm">{version.file_name}</p>
                        <p className="text-xs text-gray-500">
                          Uploaded by {version.uploader_name} on {new Date(version.created_at).toLocaleString()}
                        </p>
                      </div>
                      {!version.is_archived && (
                        <Badge variant="outline" className="text-xs">
                          Current
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {version.is_archived && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => restoreVersion(version.id, version.version_number)}
                          className="text-xs"
                        >
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Restore
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="ghost"
                        className="text-xs"
                      >
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {versionHistory.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-8 w-8 mx-auto mb-2" />
                  <p>No version history available</p>
                </div>
              )}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};
