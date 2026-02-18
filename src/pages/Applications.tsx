import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Progress } from '@/components/ui/progress';
import { ApplicationDetailDialog } from '@/components/admin/ApplicationDetailDialog';
import { ServiceTypeSelector } from '@/components/admin/ServiceTypeSelector';
import { LifecycleOverview } from '@/components/admin/LifecycleOverview';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { getLifecyclePhasesForService, getPhaseById } from '@/utils/applicationLifecycles';
import { Application } from '@/types/application';
import { Filter, Search, ArrowRight, Clock, User, AlertCircle, Zap, Flame, FileText, MessageSquare } from 'lucide-react';

const Applications = () => {
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<'all' | 'electric' | 'gas'>('all');
  const { toast } = useToast();
  const navigate = useNavigate();

  // Enhanced mock applications with document review data
  const [applications, setApplications] = useState<Application[]>([
    // Electric Applications
    {
      id: "PRJ-2025-001",
      builderName: "Pacific Northwest Builders",
      projectName: "Lakeside Heights Development",
      serviceType: "electric",
      specificServiceType: "Underground Electric",
      currentPhase: 3,
      submittedDate: "2025-05-15",
      lastUpdated: "2025-05-19",
      assignedTo: "John Smith",
      priority: "High",
      estimatedCompletion: "2025-06-15",
      progress: 33,
      address: "123 Lakeside Dr, Seattle, WA",
      serviceSize: "200A",
      voltage: "120/240V",
      temporaryPowerNeeded: true,
      contactInfo: {
        name: "Mike Johnson",
        email: "mike@pnwbuilders.com",
        phone: "(206) 555-0123"
      },
      documentsStatus: {
        total: 3,
        approved: 1,
        pending: 1,
        needsRevision: 1,
        criticalPending: 2
      }
    },
    {
      id: "PRJ-2025-002",
      builderName: "Northwest Homes",
      projectName: "Westlake Residences",
      serviceType: "electric",
      specificServiceType: "Overhead Electric",
      currentPhase: 6,
      submittedDate: "2025-05-10",
      lastUpdated: "2025-05-18",
      assignedTo: "Sarah Johnson",
      priority: "Medium",
      estimatedCompletion: "2025-05-30",
      progress: 67,
      address: "456 Westlake Ave, Bellevue, WA",
      serviceSize: "100A",
      voltage: "120/240V",
      temporaryPowerNeeded: false,
      contactInfo: {
        name: "Lisa Chen",
        email: "lisa@nwhomes.com",
        phone: "(425) 555-0456"
      },
      documentsStatus: {
        total: 4,
        approved: 4,
        pending: 0,
        needsRevision: 0,
        criticalPending: 0
      }
    },
    // Gas Applications
    {
      id: "GAS-2025-001",
      builderName: "Mountain View Developers",
      projectName: "Alpine Village Complex",
      serviceType: "gas",
      specificServiceType: "Multi-Family Residential Gas",
      currentPhase: 12,
      submittedDate: "2025-05-08",
      lastUpdated: "2025-05-17",
      assignedTo: "Michael Chen",
      priority: "High",
      estimatedCompletion: "2025-06-25",
      progress: 30,
      address: "789 Alpine Way, Redmond, WA",
      btuLoad: 850000,
      pressureRequirement: "2 psi",
      meteringType: "Individual meters",
      gasManifoldRequired: true,
      seismicShutoffRequired: true,
      permitNumbers: ["GP-2025-001", "EX-2025-034"],
      contactInfo: {
        name: "David Wilson",
        email: "david@mvdev.com",
        phone: "(425) 555-0789"
      },
      documentsStatus: {
        total: 5,
        approved: 2,
        pending: 2,
        needsRevision: 1,
        criticalPending: 3
      }
    },
    {
      id: "GAS-2025-002",
      builderName: "Evergreen Construction",
      projectName: "Pine Ridge Single Family",
      serviceType: "gas",
      specificServiceType: "Single-Family Residential Gas",
      currentPhase: 15,
      submittedDate: "2025-05-12",
      lastUpdated: "2025-05-20",
      assignedTo: "Emma Rodriguez",
      priority: "Medium",
      estimatedCompletion: "2025-06-10",
      progress: 60,
      address: "321 Pine Ridge Rd, Kirkland, WA",
      btuLoad: 125000,
      pressureRequirement: "0.5 psi",
      meteringType: "Single meter",
      gasManifoldRequired: false,
      seismicShutoffRequired: true,
      permitNumbers: ["GP-2025-002"],
      contactInfo: {
        name: "Jennifer Park",
        email: "jennifer@evergreen.com",
        phone: "(206) 555-0321"
      },
      documentsStatus: {
        total: 3,
        approved: 2,
        pending: 1,
        needsRevision: 0,
        criticalPending: 1
      }
    }
  ]);

  const electricApplications = applications.filter(app => app.serviceType === 'electric' || app.serviceType === 'combined');
  const gasApplications = applications.filter(app => app.serviceType === 'gas' || app.serviceType === 'combined');

  const filteredApplications = selectedServiceType === 'all' ? applications :
    selectedServiceType === 'electric' ? electricApplications : gasApplications;

  const handleViewDetails = (application: Application) => {
    navigate(`/pse-project/${application.id}`);
  };

  const handleQuickReview = (application: Application) => {
    setSelectedApplication(application);
    setDetailDialogOpen(true);
  };

  const handlePhaseUpdate = (application: Application, newPhase: number) => {
    const updatedApplications = applications.map(app => {
      if (app.id === application.id) {
        const phases = getLifecyclePhasesForService(app.serviceType as 'electric' | 'gas');
        const progress = Math.round((newPhase - phases[0].id) / (phases.length - 1) * 100);
        return { 
          ...app, 
          currentPhase: newPhase,
          lastUpdated: new Date().toISOString().split('T')[0],
          progress: Math.max(0, Math.min(100, progress))
        };
      }
      return app;
    });
    
    setApplications(updatedApplications);
    
    if (selectedApplication && selectedApplication.id === application.id) {
      const phases = getLifecyclePhasesForService(application.serviceType as 'electric' | 'gas');
      const progress = Math.round((newPhase - phases[0].id) / (phases.length - 1) * 100);
      setSelectedApplication({
        ...selectedApplication,
        currentPhase: newPhase,
        lastUpdated: new Date().toISOString().split('T')[0],
        progress: Math.max(0, Math.min(100, progress))
      });
    }
    
    const phase = getPhaseById(newPhase);
    toast({
      title: "Phase Updated",
      description: `${application.projectName} moved to ${phase?.name}`,
    });
  };

  const handleAssignApplication = (application: Application, assignedTo: string) => {
    const updatedApplications = applications.map(app => {
      if (app.id === application.id) {
        return { 
          ...app, 
          assignedTo, 
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      }
      return app;
    });
    
    setApplications(updatedApplications);
    
    if (selectedApplication && selectedApplication.id === application.id) {
      setSelectedApplication({
        ...selectedApplication,
        assignedTo,
        lastUpdated: new Date().toISOString().split('T')[0]
      });
    }
    
    toast({
      title: "Application Assigned",
      description: `${application.projectName} has been assigned to ${assignedTo}`,
    });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Service Applications</h1>
                <p className="text-gray-600">Manage electric and gas service requests through their respective lifecycles</p>
              </div>

              {/* Service Type Selector */}
              <ServiceTypeSelector
                selectedType={selectedServiceType}
                onTypeChange={setSelectedServiceType}
                electricCount={electricApplications.length}
                gasCount={gasApplications.length}
                totalCount={applications.length}
              />

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500 flex items-center gap-2">
                      <Zap className="h-4 w-4" />
                      Electric Applications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600">{electricApplications.length}</div>
                    <p className="text-sm text-muted-foreground">Active electric projects</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500 flex items-center gap-2">
                      <Flame className="h-4 w-4" />
                      Gas Applications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-orange-600">{gasApplications.length}</div>
                    <p className="text-sm text-muted-foreground">Active gas projects</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">High Priority</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-red-600">
                      {filteredApplications.filter(app => app.priority === 'High').length}
                    </div>
                    <p className="text-sm text-muted-foreground">Require immediate attention</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Documents Pending</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-amber-600">
                      {filteredApplications.reduce((total, app) => total + (app.documentsStatus?.criticalPending || 0), 0)}
                    </div>
                    <p className="text-sm text-muted-foreground">Critical reviews needed</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Avg. Completion Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-700">42</div>
                    <p className="text-sm text-muted-foreground">days (target: 35)</p>
                  </CardContent>
                </Card>
              </div>

              {/* Lifecycle Overviews */}
              {(selectedServiceType === 'all' || selectedServiceType === 'electric') && (
                <LifecycleOverview serviceType="electric" applications={applications} />
              )}
              
              {(selectedServiceType === 'all' || selectedServiceType === 'gas') && (
                <LifecycleOverview serviceType="gas" applications={applications} />
              )}

              {/* Applications List */}
              <Tabs defaultValue="all" className="space-y-4">
                <div className="flex items-center justify-between">
                  <TabsList>
                    <TabsTrigger value="all">All Applications ({filteredApplications.length})</TabsTrigger>
                    <TabsTrigger value="new">New ({filteredApplications.filter(app => [1, 10].includes(app.currentPhase)).length})</TabsTrigger>
                    <TabsTrigger value="active">Active ({filteredApplications.filter(app => app.currentPhase > 1 && ![9, 19].includes(app.currentPhase)).length})</TabsTrigger>
                    <TabsTrigger value="completed">Completed ({filteredApplications.filter(app => [9, 19].includes(app.currentPhase)).length})</TabsTrigger>
                  </TabsList>
                  
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </Button>
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                  </div>
                </div>

                <TabsContent value="all" className="space-y-4">
                  {filteredApplications.map((application) => {
                    const currentPhase = getPhaseById(application.currentPhase);
                    const isGasApplication = application.serviceType === 'gas';
                    const docStatus = application.documentsStatus;
                    const docProgress = docStatus ? Math.round((docStatus.approved / docStatus.total) * 100) : 0;
                    
                    return (
                      <Card key={application.id} className={`border-l-4 ${isGasApplication ? 'border-l-orange-500' : 'border-l-blue-500'}`}>
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg flex items-center gap-2">
                                {isGasApplication ? <Flame className="h-4 w-4 text-orange-500" /> : <Zap className="h-4 w-4 text-blue-500" />}
                                {application.projectName}
                              </CardTitle>
                              <CardDescription>{application.id} • {application.builderName}</CardDescription>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <div className="flex items-center gap-2">
                                <Badge className={currentPhase?.color}>
                                  Phase {isGasApplication ? application.currentPhase - 9 : application.currentPhase}: {currentPhase?.name}
                                </Badge>
                                {docStatus && docStatus.criticalPending > 0 && (
                                  <Badge variant="destructive" className="flex items-center gap-1">
                                    <FileText className="h-3 w-3" />
                                    {docStatus.criticalPending} docs pending
                                  </Badge>
                                )}
                              </div>
                              <Badge variant={isGasApplication ? "destructive" : "default"}>
                                {application.specificServiceType}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="pb-3">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                            <div>
                              <p className="text-gray-500 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                Address
                              </p>
                              <p className="font-medium">{application.address}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Last Updated
                              </p>
                              <p className="font-medium">{application.lastUpdated}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 flex items-center gap-1">
                                <User className="h-3 w-3" />
                                Assigned To
                              </p>
                              <p className="font-medium">{application.assignedTo || "Unassigned"}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Priority</p>
                              <p className={`font-medium ${
                                application.priority === 'High' ? 'text-red-600' : 
                                application.priority === 'Medium' ? 'text-amber-600' : 'text-green-600'
                              }`}>
                                {application.priority}
                              </p>
                            </div>
                          </div>

                          {/* Document Review Status */}
                          {docStatus && (
                            <div className="mb-4 p-3 bg-gray-50 rounded-md">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium flex items-center gap-2">
                                  <FileText className="h-4 w-4" />
                                  Document Review Progress
                                </span>
                                <span className="text-sm text-gray-600">{docStatus.approved}/{docStatus.total} approved</span>
                              </div>
                              <div className="mb-2">
                                <Progress value={docProgress} className="h-2" />
                              </div>
                              <div className="flex items-center gap-4 text-xs text-gray-600">
                                <span className="flex items-center gap-1">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  {docStatus.approved} Approved
                                </span>
                                <span className="flex items-center gap-1">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  {docStatus.pending} Pending
                                </span>
                                {docStatus.needsRevision > 0 && (
                                  <span className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                    {docStatus.needsRevision} Needs Revision
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Service-specific details */}
                          {isGasApplication && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4 p-3 bg-orange-50 rounded-md">
                              <div>
                                <p className="text-gray-500">BTU Load</p>
                                <p className="font-medium">{application.btuLoad?.toLocaleString()} BTU</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Pressure</p>
                                <p className="font-medium">{application.pressureRequirement}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Metering</p>
                                <p className="font-medium">{application.meteringType}</p>
                              </div>
                            </div>
                          )}

                          {!isGasApplication && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4 p-3 bg-blue-50 rounded-md">
                              <div>
                                <p className="text-gray-500">Service Size</p>
                                <p className="font-medium">{application.serviceSize}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Voltage</p>
                                <p className="font-medium">{application.voltage}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Temp Power</p>
                                <p className="font-medium">{application.temporaryPowerNeeded ? 'Required' : 'Not needed'}</p>
                              </div>
                            </div>
                          )}
                          
                          <div className="mb-3">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{application.progress}% Complete</span>
                            </div>
                            <Progress value={application.progress} className="h-2" />
                          </div>

                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm"
                              onClick={() => handleViewDetails(application)}
                            >
                              Manage Application
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleQuickReview(application)}
                              className="flex items-center gap-1"
                            >
                              <MessageSquare className="h-3 w-3" />
                              Quick Review
                            </Button>
                            {![9, 19].includes(application.currentPhase) && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  const phases = getLifecyclePhasesForService(application.serviceType as 'electric' | 'gas');
                                  const currentIndex = phases.findIndex(p => p.id === application.currentPhase);
                                  if (currentIndex < phases.length - 1) {
                                    handlePhaseUpdate(application, phases[currentIndex + 1].id);
                                  }
                                }}
                              >
                                Advance Phase
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </TabsContent>

                {/* Other tab contents with filtered applications */}
                <TabsContent value="new">
                  {filteredApplications.filter(app => [1, 10].includes(app.currentPhase)).map((application) => (
                    <div key={application.id}>Application card content for new applications</div>
                  ))}
                </TabsContent>

                <TabsContent value="active">
                  {filteredApplications.filter(app => app.currentPhase > 1 && ![9, 19].includes(app.currentPhase)).map((application) => (
                    <div key={application.id}>Application card content for active applications</div>
                  ))}
                </TabsContent>

                <TabsContent value="completed">
                  {filteredApplications.filter(app => [9, 19].includes(app.currentPhase)).map((application) => (
                    <div key={application.id}>Application card content for completed applications</div>
                  ))}
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
      
      <ApplicationDetailDialog 
        application={selectedApplication}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onAssign={handleAssignApplication}
        onStatusUpdate={(app, status) => {
          const phase = getPhaseById(app.currentPhase);
          if (phase) {
            handlePhaseUpdate(app, app.currentPhase);
          }
        }}
      />
    </SidebarProvider>
  );
};

export default Applications;
