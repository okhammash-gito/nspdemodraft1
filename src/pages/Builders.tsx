import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { BuilderProfileDialog } from '@/components/admin/BuilderProfileDialog';
import { AddBuilderDialog } from '@/components/admin/AddBuilderDialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Filter, 
  Eye, 
  AlertTriangle, 
  Building2, 
  Users, 
  Calendar,
  FileText,
  TrendingUp
} from 'lucide-react';

const Builders = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBuilder, setSelectedBuilder] = useState<any>(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const { toast } = useToast();

  // Mock data for builders
  const [builders, setBuilders] = useState([
    {
      id: "BLD-001",
      name: "Cascade Homes",
      companyType: "Single-Family",
      activeProjects: 12,
      lastSubmission: "2025-05-20",
      status: "Active",
      assignedPM: "Jenna T.",
      region: "North Seattle",
      primaryContact: "Mike Johnson",
      email: "mike@cascadehomes.com",
      phone: "(206) 555-0123",
      flags: [],
      performance: {
        avgApprovalDays: 8.5,
        reworkRate: 12,
        inspectionPassRate: 94,
        missedReadinessRate: 5
      }
    },
    {
      id: "BLD-002", 
      name: "Evergreen Development",
      companyType: "Multi-Family",
      activeProjects: 8,
      lastSubmission: "2025-05-18",
      status: "Flagged",
      assignedPM: "Mario S.",
      region: "East Seattle",
      primaryContact: "Sarah Wilson",
      email: "sarah@evergreendev.com",
      phone: "(206) 555-0456",
      flags: ["Missing Documentation", "Repeated Inspection Failures"],
      performance: {
        avgApprovalDays: 12.3,
        reworkRate: 28,
        inspectionPassRate: 78,
        missedReadinessRate: 18
      }
    },
    {
      id: "BLD-003",
      name: "Pacific Northwest Builders",
      companyType: "Single-Family",
      activeProjects: 15,
      lastSubmission: "2025-05-22",
      status: "Active",
      assignedPM: "David Chen",
      region: "South Seattle",
      primaryContact: "Tom Anderson",
      email: "tom@pnwbuilders.com",
      phone: "(206) 555-0789",
      flags: ["High Change Orders"],
      performance: {
        avgApprovalDays: 7.2,
        reworkRate: 8,
        inspectionPassRate: 96,
        missedReadinessRate: 3
      }
    },
    {
      id: "BLD-004",
      name: "Mountain View Developers",
      companyType: "Mixed-Use",
      activeProjects: 5,
      lastSubmission: "2025-05-15",
      status: "Under Review",
      assignedPM: "Lisa Park",
      region: "Bellevue",
      primaryContact: "Jennifer Lee",
      email: "jen@mountainviewdev.com",
      phone: "(425) 555-0234",
      flags: [],
      performance: {
        avgApprovalDays: 9.8,
        reworkRate: 15,
        inspectionPassRate: 89,
        missedReadinessRate: 8
      }
    }
  ]);

  const handleAddBuilder = (newBuilder: any) => {
    setBuilders(prev => [newBuilder, ...prev]);
  };

  const filteredBuilders = builders.filter(builder => {
    const matchesSearch = builder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         builder.primaryContact.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || builder.status.toLowerCase() === statusFilter;
    const matchesType = typeFilter === 'all' || builder.companyType.toLowerCase().includes(typeFilter.toLowerCase());
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleViewBuilder = (builder: any) => {
    setSelectedBuilder(builder);
    setProfileDialogOpen(true);
  };

  const getStatusBadge = (status: string, flags: string[]) => {
    if (status === "Flagged" || flags.length > 0) {
      return <Badge variant="destructive" className="bg-red-100 text-red-800">Flagged</Badge>;
    }
    if (status === "Under Review") {
      return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Under Review</Badge>;
    }
    return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Builder Management</h1>
                  <p className="text-gray-600 mt-1">Manage builder accounts, track performance, and resolve issues</p>
                </div>
                <AddBuilderDialog onAddBuilder={handleAddBuilder} />
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Total Builders
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-pse-blue">{builders.length}</div>
                    <p className="text-sm text-muted-foreground">Active organizations</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Flagged Builders
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-red-600">
                      {builders.filter(b => b.status === "Flagged" || b.flags.length > 0).length}
                    </div>
                    <p className="text-sm text-muted-foreground">Need attention</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Active Projects
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-pse-green">
                      {builders.reduce((sum, b) => sum + b.activeProjects, 0)}
                    </div>
                    <p className="text-sm text-muted-foreground">Across all builders</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Avg Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-700">87%</div>
                    <p className="text-sm text-muted-foreground">Inspection pass rate</p>
                  </CardContent>
                </Card>
              </div>

              {/* Search and Filters */}
              <Card className="mb-6">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search by builder name or contact..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="flagged">Flagged</SelectItem>
                        <SelectItem value="under review">Under Review</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="single">Single-Family</SelectItem>
                        <SelectItem value="multi">Multi-Family</SelectItem>
                        <SelectItem value="mixed">Mixed-Use</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Builders Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Builder Directory</CardTitle>
                  <CardDescription>
                    Showing {filteredBuilders.length} of {builders.length} builders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Builder Name</TableHead>
                        <TableHead>Company Type</TableHead>
                        <TableHead># Active Projects</TableHead>
                        <TableHead>Last Submission</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned PSE PM</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBuilders.map((builder) => (
                        <TableRow key={builder.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div>
                              <div className="font-medium">{builder.name}</div>
                              <div className="text-sm text-gray-500">{builder.primaryContact}</div>
                              {builder.flags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {builder.flags.map((flag, index) => (
                                    <Badge key={index} variant="outline" className="text-xs bg-red-50 text-red-700 border-red-200">
                                      {flag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{builder.companyType}</TableCell>
                          <TableCell className="text-center font-medium">{builder.activeProjects}</TableCell>
                          <TableCell>{builder.lastSubmission}</TableCell>
                          <TableCell>{getStatusBadge(builder.status, builder.flags)}</TableCell>
                          <TableCell>{builder.assignedPM}</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewBuilder(builder)}
                                className="flex items-center gap-1"
                              >
                                <Eye className="h-3 w-3" />
                                View
                              </Button>
                              {(builder.status === "Flagged" || builder.flags.length > 0) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex items-center gap-1 text-amber-600 border-amber-200 hover:bg-amber-50"
                                >
                                  <AlertTriangle className="h-3 w-3" />
                                  Follow Up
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
          </main>
        </div>
      </div>

      {/* Builder Profile Dialog */}
      <BuilderProfileDialog
        builder={selectedBuilder}
        open={profileDialogOpen}
        onOpenChange={setProfileDialogOpen}
      />
    </SidebarProvider>
  );
};

export default Builders;
