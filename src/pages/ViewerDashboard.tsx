import React, { useState, useEffect } from 'react';
import {
  Search,
  Eye,
  Building,
  FileText,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import {
  NspCard,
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

interface ViewerProject {
  id: string;
  project_name: string;
  building_developer_name: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  municipality: string;
  target_completion_date: string;
  pm_name: string | null;
  kam_name: string | null;
  created_at: string;
  estimated_value: number;
  estimated_load: number;
}

export default function ViewerDashboard() {
  const [projects, setProjects] = useState<ViewerProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<ViewerProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<any>(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [municipalityFilter, setMunicipalityFilter] = useState('');
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inConstruction: 0,
    completed: 0,
    totalValue: 0,
    avgLoad: 0,
  });

  // Unique values for filters
  const [municipalities, setMunicipalities] = useState<string[]>([]);

  useEffect(() => {
    loadAllProjects();
  }, []);

  useEffect(() => {
    applyFilters();
    calculateStats();
  }, [projects, searchTerm, phaseFilter, statusFilter, municipalityFilter]);

  const loadAllProjects = async () => {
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

      // Get ALL LCD projects - viewers have read-only access to everything
      const { data: projectData, error } = await supabase
        .from('projects')
        .select(`
          *,
          project_manager:assigned_pm_id(
            full_name
          ),
          key_account_manager:assigned_kam_id(
            full_name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedProjects: ViewerProject[] = projectData?.map(p => ({
        id: p.id,
        project_name: p.project_name,
        building_developer_name: p.building_developer_name,
        phase: p.phase,
        status: p.status,
        municipality: p.municipality,
        target_completion_date: p.target_completion_date,
        pm_name: p.project_manager?.full_name || null,
        kam_name: p.key_account_manager?.full_name || null,
        created_at: p.created_at,
        estimated_value: p.estimated_value || 0,
        estimated_load: p.estimated_load || 0,
      })) || [];

      setProjects(formattedProjects);
      
      // Extract unique municipalities
      const uniqueMunicipalities = [...new Set(formattedProjects.map(p => p.municipality))].filter(Boolean).sort();
      setMunicipalities(uniqueMunicipalities);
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
        p.building_developer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.pm_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.kam_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Phase filter
    if (phaseFilter) {
      filtered = filtered.filter(p => p.phase === phaseFilter);
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    // Municipality filter
    if (municipalityFilter) {
      filtered = filtered.filter(p => p.municipality === municipalityFilter);
    }

    setFilteredProjects(filtered);
  };

  const calculateStats = () => {
    const active = projects.filter(p => p.status === 'active').length;
    const inConstruction = projects.filter(p => p.phase === 'construction').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const totalValue = projects.reduce((sum, p) => sum + (p.estimated_value || 0), 0);
    const avgLoad = projects.length > 0 
      ? projects.reduce((sum, p) => sum + (p.estimated_load || 0), 0) / projects.length 
      : 0;

    setStats({
      total: projects.length,
      active,
      inConstruction,
      completed,
      totalValue,
      avgLoad,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
    }).format(value);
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
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-interstate font-bold text-nsp-gray-dark">
              LCD Project Monitor
            </h1>
            <NspBadge variant="secondary" className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              READ-ONLY
            </NspBadge>
          </div>
          <p className="text-nsp-gray-medium font-calibri">
            {userInfo?.full_name} • Operational Support • Viewing all {stats.total} LCD projects
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-6 gap-4 mb-8">
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Total Projects</p>
                <p className="text-xl font-bold text-nsp-gray-dark">{stats.total}</p>
              </div>
              <Building className="h-6 w-6 text-nsp-blue opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Active</p>
                <p className="text-xl font-bold text-green-600">{stats.active}</p>
              </div>
              <TrendingUp className="h-6 w-6 text-green-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">In Construction</p>
                <p className="text-xl font-bold text-orange-600">{stats.inConstruction}</p>
              </div>
              <Building className="h-6 w-6 text-orange-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Completed</p>
                <p className="text-xl font-bold text-nsp-gray-dark">{stats.completed}</p>
              </div>
              <FileText className="h-6 w-6 text-nsp-gray-dark opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Total Value</p>
                <p className="text-lg font-bold text-nsp-gray-dark">{formatCurrency(stats.totalValue)}</p>
              </div>
              <Calendar className="h-6 w-6 text-purple-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Avg Load (kW)</p>
                <p className="text-xl font-bold text-nsp-gray-dark">{Math.round(stats.avgLoad)}</p>
              </div>
              <Building className="h-6 w-6 text-indigo-600 opacity-20" />
            </div>
          </NspCard>
        </div>

        {/* Filters - Read-only, no action buttons */}
        <NspCard className="mb-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-nsp-gray-medium" />
              <Input
                className="pl-10"
                placeholder="Search projects, developers, PM, or KAM..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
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
            <Select value={municipalityFilter} onValueChange={setMunicipalityFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Municipalities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Municipalities</SelectItem>
                {municipalities.map(mun => (
                  <SelectItem key={mun} value={mun}>{mun}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-sm text-nsp-gray-medium">
              {filteredProjects.length} of {projects.length} projects
            </div>
          </div>
        </NspCard>

        {/* Projects Table - READ ONLY, NO ACTION BUTTONS */}
        <NspCard>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-nsp-gray-dark">All LCD Projects</h2>
            <NspBadge variant="secondary">
              <Eye className="h-3 w-3 mr-1" />
              Read-only View
            </NspBadge>
          </div>
          <NspTable>
            <NspTableHeader>
              <NspTableRow>
                <NspTableHeaderCell>Project ID</NspTableHeaderCell>
                <NspTableHeaderCell>Project Name</NspTableHeaderCell>
                <NspTableHeaderCell>Developer</NspTableHeaderCell>
                <NspTableHeaderCell>Phase</NspTableHeaderCell>
                <NspTableHeaderCell>Status</NspTableHeaderCell>
                <NspTableHeaderCell>Municipality</NspTableHeaderCell>
                <NspTableHeaderCell>PM</NspTableHeaderCell>
                <NspTableHeaderCell>KAM</NspTableHeaderCell>
                <NspTableHeaderCell>Target Date</NspTableHeaderCell>
                <NspTableHeaderCell>Load (kW)</NspTableHeaderCell>
              </NspTableRow>
            </NspTableHeader>
            <NspTableBody>
              {filteredProjects.map((project) => (
                <NspTableRow key={project.id}>
                  <NspTableCell className="font-mono text-xs">{project.id.slice(0, 8)}</NspTableCell>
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
                  <NspTableCell>{project.municipality}</NspTableCell>
                  <NspTableCell>{project.pm_name || '-'}</NspTableCell>
                  <NspTableCell>{project.kam_name || '-'}</NspTableCell>
                  <NspTableCell>{formatDate(project.target_completion_date)}</NspTableCell>
                  <NspTableCell>{project.estimated_load || '-'}</NspTableCell>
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