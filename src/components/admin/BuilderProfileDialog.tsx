
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ContactsManagement } from './ContactsManagement';
import { BuilderProjects } from './BuilderProjects';
import { BuilderNotes } from './BuilderNotes';
import { 
  Building2, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  Calendar,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Shield
} from 'lucide-react';

interface BuilderProfileDialogProps {
  builder: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const BuilderProfileDialog = ({ builder, open, onOpenChange }: BuilderProfileDialogProps) => {
  if (!builder) return null;

  const getPerformanceColor = (value: number, metric: string) => {
    if (metric === 'passRate') {
      return value >= 90 ? 'text-green-600' : value >= 80 ? 'text-amber-600' : 'text-red-600';
    }
    if (metric === 'reworkRate' || metric === 'missedRate') {
      return value <= 10 ? 'text-green-600' : value <= 20 ? 'text-amber-600' : 'text-red-600';
    }
    if (metric === 'approvalDays') {
      return value <= 7 ? 'text-green-600' : value <= 10 ? 'text-amber-600' : 'text-red-600';
    }
    return 'text-gray-600';
  };

  const mockProjects = [
    {
      id: "PRJ-2025-001",
      name: "Maple Ridge Development",
      type: "100E",
      status: "In Progress",
      stage: "Inspection Scheduled",
      lastAction: "3 days ago",
      flags: ["No permit"]
    },
    {
      id: "PRJ-2025-015",
      name: "Alder Court Homes",
      type: "400G",
      status: "In Review",
      stage: "Intake",
      lastAction: "Today",
      flags: []
    }
  ];

  const mockContacts = [
    {
      id: "1",
      name: builder.primaryContact,
      role: "Project Manager",
      email: builder.email,
      phone: builder.phone,
      lastLogin: "2 hours ago",
      status: "Active"
    },
    {
      id: "2",
      name: "Emily Davis",
      role: "Admin",
      email: "emily@" + builder.email.split('@')[1],
      phone: "(206) 555-0321",
      lastLogin: "1 day ago",
      status: "Active"
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-pse-blue" />
            {builder.name}
          </DialogTitle>
          <DialogDescription>
            Builder Profile • {builder.id} • {builder.companyType}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Organization Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Organization Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Company Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-gray-400" />
                        <span>{builder.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{builder.region}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{builder.companyType}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Primary Contact</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{builder.primaryContact}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span>{builder.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{builder.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">PSE Account Info</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>Assigned PM: {builder.assignedPM}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>Last Contact: {builder.lastSubmission}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`${
                          builder.status === "Active" ? "bg-green-100 text-green-800" :
                          builder.status === "Flagged" ? "bg-red-100 text-red-800" :
                          "bg-amber-100 text-amber-800"
                        } hover:bg-current`}>
                          {builder.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {builder.flags.length > 0 && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="font-medium text-red-800">Active Flags</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {builder.flags.map((flag: string, index: number) => (
                      <Badge key={index} variant="destructive" className="bg-red-100 text-red-800">
                        {flag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tabs for detailed information */}
          <Tabs defaultValue="contacts" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="contacts">Contacts</TabsTrigger>
              <TabsTrigger value="projects">Projects</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="compliance">Compliance</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="contacts">
              <ContactsManagement contacts={mockContacts} builderId={builder.id} />
            </TabsContent>

            <TabsContent value="projects">
              <BuilderProjects projects={mockProjects} builderId={builder.id} />
            </TabsContent>

            <TabsContent value="performance">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Key performance indicators and trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <Clock className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className={`text-2xl font-bold ${getPerformanceColor(builder.performance.avgApprovalDays, 'approvalDays')}`}>
                        {builder.performance.avgApprovalDays}
                      </div>
                      <div className="text-sm text-gray-500">Avg. Approval Days</div>
                    </div>

                    <div className="text-center p-4 border rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <XCircle className="h-5 w-5 text-amber-600" />
                      </div>
                      <div className={`text-2xl font-bold ${getPerformanceColor(builder.performance.reworkRate, 'reworkRate')}`}>
                        {builder.performance.reworkRate}%
                      </div>
                      <div className="text-sm text-gray-500">Rework Required</div>
                    </div>

                    <div className="text-center p-4 border rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div className={`text-2xl font-bold ${getPerformanceColor(builder.performance.inspectionPassRate, 'passRate')}`}>
                        {builder.performance.inspectionPassRate}%
                      </div>
                      <div className="text-sm text-gray-500">Inspection Pass Rate</div>
                    </div>

                    <div className="text-center p-4 border rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <AlertTriangle className="h-5 w-5 text-orange-600" />
                      </div>
                      <div className={`text-2xl font-bold ${getPerformanceColor(builder.performance.missedReadinessRate, 'missedRate')}`}>
                        {builder.performance.missedReadinessRate}%
                      </div>
                      <div className="text-sm text-gray-500">Missed Site Readiness</div>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4">
                    <h4 className="font-medium">Performance Trends</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Project Completion Rate</span>
                        <div className="flex items-center gap-2">
                          <Progress value={87} className="w-20" />
                          <span className="text-sm font-medium">87%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Documentation Quality</span>
                        <div className="flex items-center gap-2">
                          <Progress value={92} className="w-20" />
                          <span className="text-sm font-medium">92%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Schedule Adherence</span>
                        <div className="flex items-center gap-2">
                          <Progress value={78} className="w-20" />
                          <span className="text-sm font-medium">78%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="compliance">
              <Card>
                <CardHeader>
                  <CardTitle>Compliance & Documents</CardTitle>
                  <CardDescription>Required documentation and compliance status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <div>
                          <div className="font-medium">Construction Agreement</div>
                          <div className="text-sm text-gray-500">Signed: March 15, 2025</div>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Valid</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-blue-600" />
                        <div>
                          <div className="font-medium">Certificate of Insurance</div>
                          <div className="text-sm text-gray-500">Expires: December 31, 2025</div>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Valid</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-amber-600" />
                        <div>
                          <div className="font-medium">Terms & Conditions Agreement</div>
                          <div className="text-sm text-gray-500">Pending signature</div>
                        </div>
                      </div>
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Pending</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <BuilderNotes builderId={builder.id} />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};
