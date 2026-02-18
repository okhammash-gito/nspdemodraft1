
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { SchedulingDashboard } from '@/components/admin/SchedulingDashboard';
import { InspectionDashboard } from '@/components/admin/InspectionDashboard';
import { Calendar, Users, CheckCircle, Clock } from 'lucide-react';

const Schedule = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Schedule Management</h1>
                <p className="text-gray-600">Manage inspections, meetings, and optimize schedules</p>
              </div>
              
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Today's Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-blue-600">5</div>
                      <Calendar className="h-8 w-8 text-blue-600" />
                    </div>
                    <p className="text-sm text-muted-foreground">3 inspections, 2 meetings</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">This Week</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-green-600">23</div>
                      <Clock className="h-8 w-8 text-green-600" />
                    </div>
                    <p className="text-sm text-muted-foreground">All scheduled events</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Active Team</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-purple-600">8</div>
                      <Users className="h-8 w-8 text-purple-600" />
                    </div>
                    <p className="text-sm text-muted-foreground">Inspectors & Engineers</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Completion Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-bold text-green-500">94%</div>
                      <CheckCircle className="h-8 w-8 text-green-500" />
                    </div>
                    <p className="text-sm text-muted-foreground">Last 30 days</p>
                  </CardContent>
                </Card>
              </div>
              
              {/* Main Content Tabs */}
              <Tabs defaultValue="scheduling" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="scheduling">Scheduling Dashboard</TabsTrigger>
                  <TabsTrigger value="inspections">Inspection Management</TabsTrigger>
                </TabsList>
                
                <TabsContent value="scheduling">
                  <SchedulingDashboard />
                </TabsContent>
                
                <TabsContent value="inspections">
                  <InspectionDashboard />
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Schedule;
