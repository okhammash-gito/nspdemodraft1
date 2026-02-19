import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  ChevronRight,
  Building,
  Calendar,
  ArrowUpDown,
} from 'lucide-react';
import {
  NspCard,
  NspButton,
  NspBadge,
  NspStatusPill,
  NspTable,
  NspTableHeader,
  NspTableBody,
  NspTableRow,
  NspTableHeaderCell,
  NspTableCell,
  ProjectPhase,
  PHASE_CONFIG,
} from '@/components/ui/nsp-components';
import { AppShell } from '@/components/layout/AppShell';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface KAMProject {
  id: string;
  project_name: string;
  building_developer_name: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  municipality: string;
  target_completion_date: string;
  pm_name: string | null;
  open_tasks_count: number;
  updated_at: string;
}

export default function AccountManagerDashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<KAMProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<KAMProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<any>(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [developerFilter, setDeveloperFilter] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortField, setSortField] = useState<'project_name' | 'building_developer_name' | 'phase' | 'target_completion_date'>('project_name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Unique developers for filter dropdown
  const [developers, setDevelopers] = useState<string[]>([]);

  useEffect(() => {
    loadKAMProjects();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [projects, searchTerm, developerFilter, phaseFilter, statusFilter, sortField, sortDirection]);

  const loadKAMProjects = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Get user profile
      const { data: profile } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      setUserInfo(profile);

      // Get projects where user is KAM
      const { data: projectData, error } = await supabase
        .from('projects')
        .select(`
          *,
          project_manager:assigned_pm_id(
            full_name
          )
        `)
        .eq('assigned_kam_id', session.user.id);

      if (error) throw error;

      // Get task counts
      const projectIds = projectData?.map(p => p.id) || [];
      const { data: taskCounts } = await supabase
        .from('tasks')
        .select('project_id, status')
        .in('project_id', projectIds)
        .neq('status', 'complete');

      const taskCountsByProject = taskCounts?.reduce((acc, task) => {
        acc[task.project_id] = (acc[task.project_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const formattedProjects: KAMProject[] = projectData?.map(p => ({
        id: p.id,
        project_name: p.project_name,
        building_developer_name: p.building_developer_name,
        phase: p.phase,
        status: p.status,
        municipality: p.municipality,
        target_completion_date: p.target_completion_date,
        pm_name: p.project_manager?.full_name || null,
        open_tasks_count: taskCountsByProject[p.id] || 0,
        updated_at: p.updated_at,
      })) || [];

      setProjects(formattedProjects);
      
      // Extract unique developers
      const uniqueDevelopers = [...new Set(formattedProjects.map(p => p.building_developer_name))].filter(Boolean);
      setDevelopers(uniqueDevelopers);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...projects];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.building_developer_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Developer filter
    if (developerFilter) {
      filtered = filtered.filter(p => p.building_developer_name === developerFilter);
    }

    // Phase filter
    if (phaseFilter) {
      filtered = filtered.filter(p => p.phase === phaseFilter);
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      const aValue = a[sortField] || '';
      const bValue = b[sortField] || '';
      const comparison = aValue > bValue ? 1 : -1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    setFilteredProjects(filtered);
  };

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getPhaseColor = (phase: ProjectPhase) => {
    return PHASE_CONFIG[phase]?.color || 'bg-gray-100';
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
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-interstate font-bold text-nsp-gray-dark mb-2">
            Key Account Management
          </h1>
          <p className="text-nsp-gray-medium font-calibri">
            {userInfo?.full_name} • Managing {projects.length} projects
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">Total Projects</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{projects.length}</p>
              </div>
              <Building className="h-8 w-8 text-nsp-blue opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">Active Projects</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">
                  {projects.filter(p => p.status === 'active').length}
                </p>
              </div>
              <Building className="h-8 w-8 text-green-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">In Construction</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">
                  {projects.filter(p => p.phase === 'construction').length}
                </p>
              </div>
              <Building className="h-8 w-8 text-orange-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">Developers</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{developers.length}</p>
              </div>
              <Building className="h-8 w-8 text-purple-600 opacity-20" />
            </div>
          </NspCard>
        </div>

        {/* Filters */}
        <NspCard className="mb-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-nsp-gray-medium" />
              <Input
                className="pl-10"
                placeholder="Search projects or developers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={developerFilter} onValueChange={setDeveloperFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Developers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Developers</SelectItem>
                {developers.map(dev => (
                  <SelectItem key={dev} value={dev}>{dev}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={phaseFilter} onValueChange={setPhaseFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Phases" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Phases</SelectItem>
                {Object.entries(PHASE_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>{config.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            {(searchTerm || developerFilter || phaseFilter || statusFilter) && (
              <NspButton
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setDeveloperFilter('');
                  setPhaseFilter('');
                  setStatusFilter('');
                }}
              >
                Clear Filters
              </NspButton>
            )}
          </div>
        </NspCard>

        {/* Projects Table */}
        <NspCard>
          <NspTable>
            <NspTableHeader>
              <NspTableRow>
                <NspTableHeaderCell 
                  onClick={() => handleSort('project_name')}
                  className="cursor-pointer hover:bg-nsp-gray-lightest"
                >
                  <div className="flex items-center gap-2">
                    Project Name
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </NspTableHeaderCell>
                <NspTableHeaderCell 
                  onClick={() => handleSort('building_developer_name')}
                  className="cursor-pointer hover:bg-nsp-gray-lightest"
                >
                  <div className="flex items-center gap-2">
                    Developer
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </NspTableHeaderCell>
                <NspTableHeaderCell 
                  onClick={() => handleSort('phase')}
                  className="cursor-pointer hover:bg-nsp-gray-lightest"
                >
                  <div className="flex items-center gap-2">
                    Phase
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </NspTableHeaderCell>
                <NspTableHeaderCell>Status</NspTableHeaderCell>
                <NspTableHeaderCell>PM</NspTableHeaderCell>
                <NspTableHeaderCell>Municipality</NspTableHeaderCell>
                <NspTableHeaderCell 
                  onClick={() => handleSort('target_completion_date')}
                  className="cursor-pointer hover:bg-nsp-gray-lightest"
                >
                  <div className="flex items-center gap-2">
                    Target Date
                    <ArrowUpDown className="h-4 w-4" />
                  </div>
                </NspTableHeaderCell>
                <NspTableHeaderCell>Tasks</NspTableHeaderCell>
                <NspTableHeaderCell></NspTableHeaderCell>
              </NspTableRow>
            </NspTableHeader>
            <NspTableBody>
              {filteredProjects.map((project) => (
                <NspTableRow key={project.id}>
                  <NspTableCell className="font-medium">{project.project_name}</NspTableCell>
                  <NspTableCell>{project.building_developer_name}</NspTableCell>
                  <NspTableCell>
                    <NspBadge variant="secondary" className={getPhaseColor(project.phase)}>
                      {PHASE_CONFIG[project.phase]?.name}
                    </NspBadge>
                  </NspTableCell>
                  <NspTableCell>
                    <NspStatusPill status={project.status} />
                  </NspTableCell>
                  <NspTableCell>{project.pm_name || '-'}</NspTableCell>
                  <NspTableCell>{project.municipality}</NspTableCell>
                  <NspTableCell>{formatDate(project.target_completion_date)}</NspTableCell>
                  <NspTableCell>
                    {project.open_tasks_count > 0 && (
                      <NspBadge variant="warning" size="sm">
                        {project.open_tasks_count}
                      </NspBadge>
                    )}
                  </NspTableCell>
                  <NspTableCell>
                    <NspButton
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/projects/${project.id}`)}
                      icon={ChevronRight}
                    >
                      View
                    </NspButton>
                  </NspTableCell>
                </NspTableRow>
              ))}
            </NspTableBody>
          </NspTable>
          
          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <p className="text-nsp-gray-medium">No projects found matching your filters</p>
            </div>
          )}
        </NspCard>
      </div>
    </AppShell>
  );
}