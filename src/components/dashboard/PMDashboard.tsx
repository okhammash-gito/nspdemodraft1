import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  MoreVertical,
  AlertTriangle,
  Clock,
  CheckCircle,
  Calendar,
  Building,
  MapPin,
  DollarSign,
  Activity,
  TrendingUp,
  FileText,
  Users,
  AlertCircle,
  Zap,
  FileDown
} from 'lucide-react';
import {
  NspCard,
  NspButton,
  NspBadge,
  NspStatusPill,
  ProjectPhase,
  PHASE_CONFIG,
} from '@/components/ui/nsp-components';
import { AppShell } from '@/components/layout/AppShell';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ReportExporter } from '@/lib/reportExporter';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  user_type: 'internal' | 'external';
  portal_role: string;
}

interface PMProject {
  id: string;
  project_name: string;
  project_id: string;
  client_name: string;
  municipality: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  priority: 'critical' | 'high' | 'normal';
  requested_energization_date: string;
  nsp_project_manager: string;
  estimated_value: number;
  progress_percentage: number;
  days_until_energization: number;
  outstanding_tasks: number;
  last_activity_date: string;
  intake_date: string;
  project_type: string;
}

interface PMDashboardProps {
  user: UserProfile;
}

export default function PMDashboard({ user }: PMDashboardProps) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<PMProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<ProjectPhase | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'critical' | 'high' | 'normal'>('all');
  const [municipalityFilter, setMunicipalityFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'all' | 'intake' | 'active' | 'completed'>('all');
  const [exportLoading, setExportLoading] = useState(false);

  const stats = {
    newIntakeRequests: 8,
    activeProjects: 24,
    upcomingEnergizations: 12,
    criticalIssues: 3,
    pendingApprovals: 15,
    resourceUtilization: 87
  };

  const intakeProjects: PMProject[] = [
    {
      id: 'intake-1',
      project_name: 'Bedford West Subdivision Phase 3',
      project_id: 'INT-2024-001',
      client_name: 'Atlantic Developments Inc.',
      municipality: 'Halifax',
      phase: 'initiation',
      status: 'active',
      priority: 'high',
      requested_energization_date: '2024-05-15',
      nsp_project_manager: 'Unassigned',
      estimated_value: 2500000,
      progress_percentage: 0,
      days_until_energization: 120,
      outstanding_tasks: 5,
      last_activity_date: '2024-01-14',
      intake_date: '2024-01-10',
      project_type: 'Subdivision'
    },
    {
      id: 'intake-2',
      project_name: 'Dartmouth Crossing Retail Expansion',
      project_id: 'INT-2024-002',
      client_name: 'Crombie REIT',
      municipality: 'Dartmouth',
      phase: 'initiation',
      status: 'active',
      priority: 'critical',
      requested_energization_date: '2024-04-01',
      nsp_project_manager: 'Unassigned',
      estimated_value: 1800000,
      progress_percentage: 0,
      days_until_energization: 75,
      outstanding_tasks: 7,
      last_activity_date: '2024-01-14',
      intake_date: '2024-01-12',
      project_type: 'Commercial'
    }
  ];

  const activeProjects: PMProject[] = [
    {
      id: 'proj-1',
      project_name: 'Halifax Tower Development',
      project_id: 'NSP-2023-045',
      client_name: 'Westwood Developments',
      municipality: 'Halifax',
      phase: 'construction',
      status: 'active',
      priority: 'critical',
      requested_energization_date: '2024-02-15',
      nsp_project_manager: user.full_name,
      estimated_value: 3200000,
      progress_percentage: 75,
      days_until_energization: 30,
      outstanding_tasks: 12,
      last_activity_date: '2024-01-14',
      intake_date: '2023-08-15',
      project_type: 'High-Rise Residential'
    },
    {
      id: 'proj-2',
      project_name: 'Burnside Industrial Park Extension',
      project_id: 'NSP-2023-078',
      client_name: 'Halifax Regional Municipality',
      municipality: 'Dartmouth',
      phase: 'design_scoping',
      status: 'active',
      priority: 'high',
      requested_energization_date: '2024-06-01',
      nsp_project_manager: user.full_name,
      estimated_value: 4500000,
      progress_percentage: 35,
      days_until_energization: 140,
      outstanding_tasks: 8,
      last_activity_date: '2024-01-13',
      intake_date: '2023-10-20',
      project_type: 'Industrial'
    }
  ];

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setProjects([...intakeProjects, ...activeProjects]);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredProjects = () => {
    let filtered = projects;

    if (viewMode === 'intake') {
      filtered = projects.filter(p => p.phase === 'initiation' && p.nsp_project_manager === 'Unassigned');
    } else if (viewMode === 'active') {
      filtered = projects.filter(p => p.status === 'active' && p.phase !== 'initiation');
    } else if (viewMode === 'completed') {
      filtered = projects.filter(p => p.status === 'completed');
    }

    if (phaseFilter !== 'all') {
      filtered = filtered.filter(p => p.phase === phaseFilter);
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(p => p.priority === priorityFilter);
    }

    if (municipalityFilter !== 'all') {
      filtered = filtered.filter(p => p.municipality === municipalityFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.project_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.project_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  // Export handlers
  const handleExportPDF = async () => {
    try {
      setExportLoading(true);
      await ReportExporter.generatePortfolioReport(user.id);
      toast.success('Portfolio report exported successfully');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Failed to export portfolio report');
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setExportLoading(true);
      await ReportExporter.exportPortfolioData(user.id);
      toast.success('Portfolio data exported successfully');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast.error('Failed to export portfolio data');
    } finally {
      setExportLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const handleAssignProject = (projectId: string) => {
    toast.success('Project assigned successfully');
    loadProjects();
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nsp-blue"></div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Project Manager Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {user.full_name}</p>
          </div>
          <div className="flex gap-2">
            {/* Export Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <NspButton 
                  variant="outline" 
                  disabled={exportLoading}
                >
                  <FileDown className="w-4 h-4 mr-2" />
                  {exportLoading ? 'Exporting...' : 'Export'}
                </NspButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleExportPDF}>
                  <FileDown className="h-4 w-4 mr-2" />
                  Export as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportExcel}>
                  <FileDown className="h-4 w-4 mr-2" />
                  Export as Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <NspButton onClick={() => navigate('/projects/new')}>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </NspButton>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">New Intake</p>
                <p className="text-2xl font-bold text-nsp-blue mt-1">{stats.newIntakeRequests}</p>
                <p className="text-xs text-gray-500 mt-1">This week</p>
              </div>
              <AlertCircle className="w-5 h-5 text-orange-500" />
            </div>
          </NspCard>

          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Projects</p>
                <p className="text-2xl font-bold text-nsp-blue mt-1">{stats.activeProjects}</p>
                <p className="text-xs text-green-600 mt-1">+3 from last month</p>
              </div>
              <Activity className="w-5 h-5 text-nsp-blue" />
            </div>
          </NspCard>

          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Upcoming Energizations</p>
                <p className="text-2xl font-bold text-nsp-blue mt-1">{stats.upcomingEnergizations}</p>
                <p className="text-xs text-gray-500 mt-1">Next 30 days</p>
              </div>
              <Zap className="w-5 h-5 text-yellow-500" />
            </div>
          </NspCard>

          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Critical Issues</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.criticalIssues}</p>
                <p className="text-xs text-red-500 mt-1">Requires attention</p>
              </div>
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
          </NspCard>

          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-nsp-blue mt-1">{stats.pendingApprovals}</p>
                <p className="text-xs text-gray-500 mt-1">Awaiting review</p>
              </div>
              <FileText className="w-5 h-5 text-gray-500" />
            </div>
          </NspCard>

          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Resource Utilization</p>
                <p className="text-2xl font-bold text-nsp-blue mt-1">{stats.resourceUtilization}%</p>
                <p className="text-xs text-gray-500 mt-1">Team capacity</p>
              </div>
              <Users className="w-5 h-5 text-purple-500" />
            </div>
          </NspCard>
        </div>

        {/* Intake Queue Alert */}
        {stats.newIntakeRequests > 0 && (
          <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-lg">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-orange-400" />
              <div className="ml-3">
                <p className="text-sm text-orange-700">
                  <strong>{stats.newIntakeRequests} new intake requests</strong> require review and assignment. 
                  Priority assignments needed for critical timeline projects.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Project Tabs and Filters */}
        <NspCard className="p-6">
          <Tabs value={viewMode} onValueChange={(v: any) => setViewMode(v)} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <TabsList>
                <TabsTrigger value="all">All Projects</TabsTrigger>
                <TabsTrigger value="intake">
                  Intake Queue
                  {stats.newIntakeRequests > 0 && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full">
                      {stats.newIntakeRequests}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>

              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Select value={phaseFilter} onValueChange={(v: any) => setPhaseFilter(v)}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Phases" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Phases</SelectItem>
                    {Object.entries(PHASE_CONFIG).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={priorityFilter} onValueChange={(v: any) => setPriorityFilter(v)}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Project Table */}
            <TabsContent value={viewMode} className="mt-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Client
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phase
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Timeline
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {getFilteredProjects().map((project) => (
                      <tr key={project.id} className="hover:bg-gray-50 cursor-pointer">
                        <td className="px-4 py-4">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{project.project_name}</div>
                            <div className="text-sm text-gray-500">{project.project_id}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-900">{project.client_name}</div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center text-sm text-gray-500">
                            <MapPin className="w-4 h-4 mr-1" />
                            {project.municipality}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <NspStatusPill phase={project.phase} />
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full font-medium ${getPriorityColor(project.priority)}`}>
                            {project.priority.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm">
                            <div className="flex items-center text-gray-900">
                              <Calendar className="w-4 h-4 mr-1" />
                              {new Date(project.requested_energization_date).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {project.days_until_energization} days
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-nsp-blue h-2 rounded-full"
                              style={{ width: `${project.progress_percentage}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {project.progress_percentage}%
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          {project.nsp_project_manager === 'Unassigned' ? (
                            <NspButton
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAssignProject(project.id);
                              }}
                            >
                              Assign to Me
                            </NspButton>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/projects/${project.id}`);
                              }}
                            >
                              View Details
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </NspCard>
      </div>
    </AppShell>
  );
}