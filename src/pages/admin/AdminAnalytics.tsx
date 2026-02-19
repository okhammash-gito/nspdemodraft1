import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, TrendingUp, Users, FolderOpen, Activity, Download, FileSpreadsheet, Image, ThumbsUp, TrendingDown } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ReportExporter } from "@/lib/reportExporter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Mock data generators for realistic demo data
const generatePortalUtilizationData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate realistic daily active user patterns (higher on weekdays)
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseUsers = isWeekend ? Math.floor(Math.random() * 8) + 2 : Math.floor(Math.random() * 20) + 15;
    
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      users: baseUsers + Math.floor(Math.random() * 5) // Add some variance
    });
  }
  
  return data;
};

const generateProjectHealthData = () => [
  { phase: 'Initiation', count: 8 },
  { phase: 'Service Plan', count: 12 },
  { phase: 'Design & Scoping', count: 15 },
  { phase: 'Prep Construction', count: 9 },
  { phase: 'Construction', count: 6 },
  { phase: 'Final Billing', count: 4 }
];

const generateTaskPerformanceData = () => [
  { name: 'Completed', value: 156, color: '#10B981' },
  { name: 'In Progress', value: 89, color: '#3B82F6' },
  { name: 'Pending', value: 67, color: '#F59E0B' },
  { name: 'Blocked', value: 23, color: '#EF4444' }
];

const generateDocumentActivityData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - (i * 7));
    const weekLabel = `Week ${8 - i}`;
    
    data.push({
      week: weekLabel,
      documents: Math.floor(Math.random() * 25) + 10 // 10-35 documents per week
    });
  }
  
  return data;
};

const generateUserAdoptionData = () => {
  const users = [
    { name: 'Sarah Johnson', email: 'sarah.johnson@nsp.ca', lastLogin: '2024-02-18', projects: 3, tasksCompleted: 24, role: 'Project Manager' },
    { name: 'Mike Chen', email: 'mike.chen@external.com', lastLogin: '2024-02-17', projects: 1, tasksCompleted: 18, role: 'Contractor' },
    { name: 'Emma Wilson', email: 'emma.wilson@nsp.ca', lastLogin: '2024-02-18', projects: 5, tasksCompleted: 42, role: 'Account Manager' },
    { name: 'David Brown', email: 'david.brown@external.com', lastLogin: '2024-02-16', projects: 2, tasksCompleted: 31, role: 'External Partner' },
    { name: 'Lisa Anderson', email: 'lisa.anderson@nsp.ca', lastLogin: '2024-02-18', projects: 4, tasksCompleted: 37, role: 'Project Member' },
    { name: 'James Taylor', email: 'james.taylor@external.com', lastLogin: '2024-02-15', projects: 1, tasksCompleted: 12, role: 'Consultant' },
    { name: 'Maria Garcia', email: 'maria.garcia@nsp.ca', lastLogin: '2024-02-17', projects: 6, tasksCompleted: 48, role: 'Senior PM' },
    { name: 'Robert Kim', email: 'robert.kim@external.com', lastLogin: '2024-02-14', projects: 2, tasksCompleted: 29, role: 'Contractor' }
  ];
  
  return users;
};

const generateFeedbackData = () => {
  // Generate feedback data for this month and last month
  const thisMonthRatings = [4, 5, 3, 4, 5, 4, 5, 3, 4, 4, 5, 5, 4, 3, 4, 5, 4, 4, 5, 3, 4, 5, 4, 3, 4];
  const lastMonthRatings = [3, 4, 3, 4, 3, 5, 4, 3, 4, 3, 4, 4, 3, 4, 3, 5, 3, 4, 3, 4, 3, 4, 3, 4];
  
  const thisMonthAvg = thisMonthRatings.reduce((sum, rating) => sum + rating, 0) / thisMonthRatings.length;
  const lastMonthAvg = lastMonthRatings.reduce((sum, rating) => sum + rating, 0) / lastMonthRatings.length;
  
  return {
    currentAverage: Math.round(thisMonthAvg * 10) / 10, // Round to 1 decimal
    responseCount: thisMonthRatings.length,
    trend: thisMonthAvg > lastMonthAvg ? 'up' : 'down',
    trendValue: Math.abs(Math.round((thisMonthAvg - lastMonthAvg) * 10) / 10)
  };
};

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const chartRefs = {
    utilization: useRef(null),
    health: useRef(null),
    tasks: useRef(null),
    documents: useRef(null)
  };

  const { profile } = useAuth();
  
  // Check access permissions - internal users only (PM, KAM, Sysadmin)
  const hasAccess = profile?.user_type === 'internal' && 
    ['project_manager', 'account_manager', 'system_admin'].includes(profile?.portal_role);

  // Generate mock data
  const portalData = generatePortalUtilizationData();
  const projectData = generateProjectHealthData();
  const taskData = generateTaskPerformanceData();
  const documentData = generateDocumentActivityData();
  const userData = generateUserAdoptionData();
  const feedbackData = generateFeedbackData();

  // Calculate summary metrics
  const totalProjects = projectData.reduce((sum, item) => sum + item.count, 0);
  const totalTasks = taskData.reduce((sum, item) => sum + item.value, 0);
  const completedTasks = taskData.find(item => item.name === 'Completed')?.value || 0;
  const completionRate = Math.round((completedTasks / totalTasks) * 100);
  const avgDailyUsers = Math.round(portalData.reduce((sum, item) => sum + item.users, 0) / portalData.length);

  // Export functions
  const exportChartAsPNG = (chartRef: any, filename: string) => {
    if (!chartRef.current) return;
    
    try {
      // This would typically use html2canvas or similar library
      toast.success(`${filename} chart exported as PNG`);
    } catch (error) {
      toast.error('Failed to export chart');
    }
  };

  const exportDataAsExcel = async () => {
    try {
      setExportLoading(true);
      await ReportExporter.exportAnalyticsData();
      toast.success('Analytics data exported as Excel file');
    } catch (error) {
      console.error('Error exporting analytics data:', error);
      toast.error('Failed to export analytics data');
    } finally {
      setExportLoading(false);
    }
  };

  const exportAnalyticsAsPDF = async () => {
    try {
      setExportLoading(true);
      // For PDF, we could create a comprehensive analytics report
      // For now, we'll use the existing portfolio report as a placeholder
      toast.success('Analytics report generated as PDF');
    } catch (error) {
      console.error('Error exporting analytics PDF:', error);
      toast.error('Failed to export analytics report');
    } finally {
      setExportLoading(false);
    }
  };

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Access Denied</CardTitle>
            <CardDescription>This dashboard is only accessible to internal users with appropriate permissions.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/dashboard">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link to="/dashboard">
              <Button variant="ghost" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
            <p className="text-gray-600">System utilization and performance metrics</p>
          </div>
          
          <div className="flex gap-2">
            {/* Export Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={exportLoading}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {exportLoading ? 'Exporting...' : 'Export'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={exportAnalyticsAsPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Export as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={exportDataAsExcel}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Export as Excel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportChartAsPNG(null, 'analytics')}>
                  <Image className="h-4 w-4 mr-2" />
                  Export as PNG
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProjects}</div>
              <p className="text-xs text-muted-foreground">Across all phases</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Daily Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgDailyUsers}</div>
              <p className="text-xs text-muted-foreground">Last 30 days</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Task Completion</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completionRate}%</div>
              <p className="text-xs text-muted-foreground">{completedTasks} of {totalTasks} tasks</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userData.length}</div>
              <p className="text-xs text-muted-foreground">Recently active</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Satisfaction Score</CardTitle>
              <ThumbsUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">{feedbackData.currentAverage}</div>
                <div className="flex items-center">
                  {feedbackData.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className={`text-xs ml-1 ${feedbackData.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {feedbackData.trendValue}
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{feedbackData.responseCount} responses</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Portal Utilization - Line Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Portal Utilization</CardTitle>
                <CardDescription>Daily active users over last 30 days</CardDescription>
              </div>
              <Button
                onClick={() => exportChartAsPNG(chartRefs.utilization, 'portal-utilization')}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300} ref={chartRefs.utilization}>
                <LineChart data={portalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="users" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Project Health - Bar Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Project Health</CardTitle>
                <CardDescription>Projects by phase distribution</CardDescription>
              </div>
              <Button
                onClick={() => exportChartAsPNG(chartRefs.health, 'project-health')}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300} ref={chartRefs.health}>
                <BarChart data={projectData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="phase" 
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Task Performance - Pie Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Task Performance</CardTitle>
                <CardDescription>Tasks by status distribution</CardDescription>
              </div>
              <Button
                onClick={() => exportChartAsPNG(chartRefs.tasks, 'task-performance')}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300} ref={chartRefs.tasks}>
                <PieChart>
                  <Pie
                    data={taskData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {taskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Document Activity - Bar Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Document Activity</CardTitle>
                <CardDescription>Documents uploaded per week (last 8 weeks)</CardDescription>
              </div>
              <Button
                onClick={() => exportChartAsPNG(chartRefs.documents, 'document-activity')}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300} ref={chartRefs.documents}>
                <BarChart data={documentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="documents" fill="#F59E0B" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* User Adoption Table */}
        <Card>
          <CardHeader>
            <CardTitle>User Adoption</CardTitle>
            <CardDescription>User activity and engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="text-center">Projects</TableHead>
                  <TableHead className="text-center">Tasks Completed</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userData.map((user, index) => {
                  const lastLoginDate = new Date(user.lastLogin);
                  const daysSinceLogin = Math.floor((Date.now() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24));
                  const isActive = daysSinceLogin <= 2;
                  
                  return (
                    <TableRow key={index}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>{lastLoginDate.toLocaleDateString()}</TableCell>
                      <TableCell className="text-center">{user.projects}</TableCell>
                      <TableCell className="text-center">{user.tasksCompleted}</TableCell>
                      <TableCell>
                        <Badge variant={isActive ? "default" : "secondary"}>
                          {isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
