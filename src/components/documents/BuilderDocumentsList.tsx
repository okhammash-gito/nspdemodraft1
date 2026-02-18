
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText, Search, Download, Eye, MessageSquare, AlertTriangle, Filter } from 'lucide-react';
import { getDocumentStatusColor } from '@/utils/projectHelpers';

interface DocumentItem {
  id: string;
  name: string;
  projectId: string;
  projectName: string;
  type: string;
  uploadDate: string;
  status: 'pending-upload' | 'under-review' | 'approved' | 'needs-revision' | 'critical-pending';
  version: string;
  isCritical: boolean;
  hasComments: boolean;
  dueDate?: string;
  reviewer?: string;
}

const mockDocuments: DocumentItem[] = [
  {
    id: "DOC-001",
    name: "Site Plan - Revised",
    projectId: "PRJ-2025-001",
    projectName: "Westlake Residences",
    type: "Site Plan",
    uploadDate: "2025-05-20",
    status: "under-review",
    version: "2.1",
    isCritical: true,
    hasComments: true,
    dueDate: "2025-05-25",
    reviewer: "John Smith"
  },
  {
    id: "DOC-002",
    name: "Load Calculations",
    projectId: "PRJ-2025-001",
    projectName: "Westlake Residences",
    type: "Engineering",
    uploadDate: "2025-05-18",
    status: "approved",
    version: "1.0",
    isCritical: false,
    hasComments: false,
    reviewer: "Jane Doe"
  },
  {
    id: "DOC-003",
    name: "Electrical Plans",
    projectId: "PRJ-2025-002",
    projectName: "Oakridge Community Center",
    type: "Electrical",
    uploadDate: "2025-05-19",
    status: "needs-revision",
    version: "1.2",
    isCritical: true,
    hasComments: true,
    dueDate: "2025-05-22",
    reviewer: "Mike Johnson"
  },
  {
    id: "DOC-004",
    name: "Foundation Details",
    projectId: "PRJ-2025-003",
    projectName: "Evergreen Condos",
    type: "Structural",
    uploadDate: "2025-05-17",
    status: "critical-pending",
    version: "1.0",
    isCritical: true,
    hasComments: false,
    dueDate: "2025-05-21"
  }
];

interface BuilderDocumentsListProps {
  activeProject: string;
  setActiveProject: (project: string) => void;
}

export const BuilderDocumentsList: React.FC<BuilderDocumentsListProps> = ({ 
  activeProject, 
  setActiveProject 
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);

  const filteredDocuments = mockDocuments.filter(doc => {
    const matchesProject = activeProject === "all" || doc.projectId === activeProject;
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.projectName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter;
    const matchesType = typeFilter === "all" || doc.type === typeFilter;
    
    return matchesProject && matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string, isCritical: boolean) => {
    const baseColor = getDocumentStatusColor(status);
    const criticalModifier = isCritical ? "border-2 border-red-500" : "";
    return (
      <div className="flex items-center gap-1">
        <Badge className={`${baseColor} ${criticalModifier}`}>
          {status.replace('-', ' ')}
        </Badge>
        {isCritical && <AlertTriangle className="h-3 w-3 text-red-500" />}
      </div>
    );
  };

  const handleSelectDocument = (docId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDocuments.length === filteredDocuments.length) {
      setSelectedDocuments([]);
    } else {
      setSelectedDocuments(filteredDocuments.map(doc => doc.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents and projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={activeProject} onValueChange={setActiveProject}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="All Projects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                <SelectItem value="PRJ-2025-001">Westlake Residences</SelectItem>
                <SelectItem value="PRJ-2025-002">Oakridge Community Center</SelectItem>
                <SelectItem value="PRJ-2025-003">Evergreen Condos</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending-upload">Pending Upload</SelectItem>
                <SelectItem value="under-review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="needs-revision">Needs Revision</SelectItem>
                <SelectItem value="critical-pending">Critical Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Site Plan">Site Plan</SelectItem>
                <SelectItem value="Engineering">Engineering</SelectItem>
                <SelectItem value="Electrical">Electrical</SelectItem>
                <SelectItem value="Structural">Structural</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedDocuments.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                {selectedDocuments.length} document(s) selected
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download Selected
                </Button>
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Package
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedDocuments.length === filteredDocuments.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedDocuments.includes(doc.id)}
                      onCheckedChange={() => handleSelectDocument(doc.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <p className="text-xs text-gray-500">v{doc.version}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    <button 
                      onClick={() => setActiveProject(doc.projectId)}
                      className="text-blue-600 hover:underline"
                    >
                      {doc.projectName}
                    </button>
                  </TableCell>
                  <TableCell>{doc.type}</TableCell>
                  <TableCell>{doc.uploadDate}</TableCell>
                  <TableCell>{getStatusBadge(doc.status, doc.isCritical)}</TableCell>
                  <TableCell>
                    {doc.dueDate && (
                      <span className={`text-sm ${
                        new Date(doc.dueDate) < new Date() ? 'text-red-600 font-medium' : 'text-gray-600'
                      }`}>
                        {doc.dueDate}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                      {doc.hasComments && (
                        <Button size="sm" variant="outline">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Comments
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
