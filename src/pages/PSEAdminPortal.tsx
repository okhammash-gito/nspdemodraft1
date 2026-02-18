
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

const PSEAdminPortal = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          
          <main className="flex-1 overflow-auto bg-background p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-6">PSE Admin Dashboard</h1>
              
              {/* High-Level Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Total Applications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-pse-teal">24</div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      +15% from last month
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Active Projects</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-amber-600">18</div>
                    <p className="text-sm text-muted-foreground">3 high priority</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Team Utilization</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-pse-teal">87%</div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      12 active members
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium text-gray-500">Avg. Cycle Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-700">45</div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      days (target: 42)
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <Card className="border-l-4 border-l-pse-teal rounded-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-pse-teal" />
                      Applications Queue
                    </CardTitle>
                    <CardDescription>Manage electric service applications through lifecycle</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">New Applications</span>
                        <span className="font-semibold">4</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">In Engineering</span>
                        <span className="font-semibold">8</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">In Construction</span>
                        <span className="font-semibold">6</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full">
                      <Link to="/applications">
                        Manage Applications
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-green-500" />
                      Schedule Management
                    </CardTitle>
                    <CardDescription>Inspections, meetings, and resource planning</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Today's Events</span>
                        <span className="font-semibold">5</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">This Week</span>
                        <span className="font-semibold">23</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Completion Rate</span>
                        <span className="font-semibold">94%</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full" variant="outline">
                      <Link to="/schedule">
                        View Schedule
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>

                <Card className="border-l-4 border-l-purple-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-purple-500" />
                      Builder Management
                    </CardTitle>
                    <CardDescription>Builder relationships and project oversight</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Active Builders</span>
                        <span className="font-semibold">15</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">New This Month</span>
                        <span className="font-semibold">3</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Satisfaction Score</span>
                        <span className="font-semibold">4.8/5</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full" variant="outline">
                      <Link to="/builders">
                        Manage Builders
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </div>

              {/* Alerts and Notifications */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Alerts & Attention Required
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-md">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <div>
                          <p className="font-medium text-red-800">Overdue Inspection</p>
                          <p className="text-sm text-red-600">Cascade View Homes - Due 2 days ago</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">Review</Button>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-md">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                        <div>
                          <p className="font-medium text-amber-800">Resource Constraint</p>
                          <p className="text-sm text-amber-600">Engineering team at 110% capacity next week</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">Plan</Button>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <div>
                          <p className="font-medium text-blue-800">New High Priority Application</p>
                          <p className="text-sm text-blue-600">Lakeside Heights Development requires immediate review</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        <Link to="/applications">Assign</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Analytics Tab */}
              <Tabs defaultValue="performance">
                <TabsList className="mb-4">
                  <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
                  <TabsTrigger value="trends">Trends & Forecasts</TabsTrigger>
                </TabsList>
                
                <TabsContent value="performance">
                  <Card>
                    <CardHeader>
                      <CardTitle>System Performance Dashboard</CardTitle>
                      <CardDescription>Key performance indicators and operational metrics</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] flex items-center justify-center border border-dashed border-gray-300 rounded-md">
                        <div className="text-center p-4">
                          <h3 className="font-medium text-gray-700 mb-2">Performance Analytics</h3>
                          <p className="text-gray-500">
                            Charts showing cycle times, completion rates, customer satisfaction,
                            and resource utilization metrics would be displayed here.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="trends">
                  <Card>
                    <CardHeader>
                      <CardTitle>Trends & Forecasting</CardTitle>
                      <CardDescription>Historical trends and predictive analytics</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] flex items-center justify-center border border-dashed border-gray-300 rounded-md">
                        <div className="text-center p-4">
                          <h3 className="font-medium text-gray-700 mb-2">Trend Analysis</h3>
                          <p className="text-gray-500">
                            Historical data trends, seasonal patterns, and forecasting models
                            for demand planning and resource allocation.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default PSEAdminPortal;
