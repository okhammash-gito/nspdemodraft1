import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Users,
  FileText,
  Calendar,
  Clock,
  ExternalLink,
  AlertCircle,
  CheckCircle,
  Activity,
  Building,
  Zap,
  MapPin,
  Phone,
  Mail,
  X,
  UserPlus,
  Shield,
  DollarSign,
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Switch } from '@/components/ui/switch';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  user_type: 'internal' | 'external';
  portal_role: string;
}

interface ProjectOwnerProject {
  id: string;
  project_name: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  user_role: string;
  real_role_description: string;
  outstanding_tasks_count: number;
  last_activity_date: string;
  municipality: string;
  estimated_value: number;
  target_completion_date: string;
}

interface ProjectTeamMember {
  id: string;
  full_name: string;
  email: string;
  role: string;
  real_role_description: string;
  has_financial_access: boolean;
  is_registered: boolean;
}

interface ProjectOwnerDashboardProps {
  user: UserProfile;
}

export default function ProjectOwnerDashboard({ user }: ProjectOwnerDashboardProps) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectOwnerProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<ProjectTeamMember[]>([]);
  const [manageTeamOpen, setManageTeamOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  // New project form state
  const [newProjectData, setNewProjectData] = useState({
    // Section 1: Project Information
    project_name: '',
    project_address: '',
    project_type: '',
    estimated_load: '',
    target_energization_date: '',
    
    // Section 2: Building Developer/Owner Information
    company_name: '',
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    licence_numbers: '',
    
    // Section 3: Project Team
    electrical_contractor: '',
    consultant: '',
    other_team_members: '',
    
    // Section 4: Site Information
    civic_address: '',
    municipality: '',
    site_developed: false,
    environmental_considerations: '',
    
    // Section 5: Technical Requirements
    service_voltage: '',
    connection_type: '',
    special_requirements: '',
    
    // Section 6: Timeline
    construction_start_date: '',
    substantial_completion_date: '',
    target_energization_date_confirm: '',
  });

  useEffect(() => {
    loadProjectOwnerProjects();
  }, []);

  const loadProjectOwnerProjects = async () => {
    try {
      setLoading(true);

      // Get projects where user is project owner
      const { data: projectData, error } = await supabase
        .from('projects')
        .select('*')
        .eq('project_owner_id', user.id);

      if (error) throw error;

      // Get task counts for each project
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

      const formattedProjects: ProjectOwnerProject[] = projectData?.map(p => ({
        id: p.id,
        project_name: p.project_name,
        phase: p.phase,
        status: p.status,
        user_role: 'Project Owner',
        real_role_description: 'Building Developer/Property Owner',
        outstanding_tasks_count: taskCountsByProject[p.id] || 0,
        last_activity_date: p.updated_at,
        municipality: p.municipality,
        estimated_value: p.estimated_value || 0,
        target_completion_date: p.target_completion_date,
      })) || [];

      setProjects(formattedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleNewProject = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert([{
          project_name: newProjectData.project_name,
          project_address: newProjectData.project_address,
          project_type: newProjectData.project_type,
          estimated_load: parseInt(newProjectData.estimated_load) || null,
          target_completion_date: newProjectData.target_energization_date,
          building_developer_name: newProjectData.company_name,
          municipality: newProjectData.municipality,
          phase: 'initiation',
          status: 'active',
          project_owner_id: user.id,
          created_by: user.id,
        }])
        .select()
        .single();

      if (error) throw error;

      toast.success('Project intake submitted successfully');
      setNewProjectOpen(false);
      
      // Reset form
      setNewProjectData({
        project_name: '', project_address: '', project_type: '', estimated_load: '',
        target_energization_date: '', company_name: '', contact_name: '', contact_phone: '',
        contact_email: '', licence_numbers: '', electrical_contractor: '', consultant: '',
        other_team_members: '', civic_address: '', municipality: '', site_developed: false,
        environmental_considerations: '', service_voltage: '', connection_type: '',
        special_requirements: '', construction_start_date: '', substantial_completion_date: '',
        target_energization_date_confirm: '',
      });
      
      loadProjectOwnerProjects();
    } catch (error) {
      console.error('Error creating project:', error);
      toast.error('Failed to submit project intake');
    }
  };

  const loadTeamMembers = async (projectId: string) => {
    try {
      const { data: roles, error } = await supabase
        .from('project_roles')
        .select(`
          *,
          nsp_user_profiles!inner(*)
        `)
        .eq('project_id', projectId);

      if (error) throw error;

      const formattedMembers: ProjectTeamMember[] = roles?.map(r => ({
        id: r.nsp_user_profiles.id,
        full_name: r.nsp_user_profiles.full_name,
        email: r.nsp_user_profiles.email,
        role: r.role,
        real_role_description: r.nsp_user_profiles.real_role_description || r.role,
        has_financial_access: r.has_financial_access || false,
        is_registered: !!r.nsp_user_profiles.id,
      })) || [];

      setTeamMembers(formattedMembers);
    } catch (error) {
      console.error('Error loading team members:', error);
      toast.error('Failed to load team members');
    }
  };

  const getProgressColor = (phase: ProjectPhase) => {
    const phaseOrder: ProjectPhase[] = ['initiation', 'service_plan', 'design_scoping', 'prep_construction', 'construction', 'final_billing'];
    const currentIndex = phaseOrder.indexOf(phase);
    const percentage = ((currentIndex + 1) / phaseOrder.length) * 100;
    
    if (percentage <= 33) return 'bg-red-500';
    if (percentage <= 66) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPhaseProgress = (phase: ProjectPhase) => {
    const phaseOrder: ProjectPhase[] = ['initiation', 'service_plan', 'design_scoping', 'prep_construction', 'construction', 'final_billing'];
    const currentIndex = phaseOrder.indexOf(phase);
    return ((currentIndex + 1) / phaseOrder.length) * 100;
  };

  if (loading) {
    return (
      <AppShell user={user}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nsp-blue"></div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user}>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Project Owner Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {user.full_name}</p>
          </div>
          
          <Dialog open={newProjectOpen} onOpenChange={setNewProjectOpen}>
            <DialogTrigger asChild>
              <NspButton>
                <Plus className="w-4 h-4 mr-2" />
                New Project Intake
              </NspButton>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>New LCD Project Intake</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Section 1: Project Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg border-b pb-2">Project Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="project_name">Project Name *</Label>
                      <Input
                        id="project_name"
                        value={newProjectData.project_name}
                        onChange={(e) => setNewProjectData({...newProjectData, project_name: e.target.value})}
                        placeholder="Halifax Waterfront Tower Phase 2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="project_address">Project Address *</Label>
                      <Input
                        id="project_address"
                        value={newProjectData.project_address}
                        onChange={(e) => setNewProjectData({...newProjectData, project_address: e.target.value})}
                        placeholder="1234 Main Street, Halifax, NS"
                      />
                    </div>
                    <div>
                      <Label htmlFor="project_type">Project Type *</Label>
                      <Select value={newProjectData.project_type} onValueChange={(value) => setNewProjectData({...newProjectData, project_type: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select project type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="residential_multi">Multi-Unit Residential</SelectItem>
                          <SelectItem value="commercial">Commercial</SelectItem>
                          <SelectItem value="industrial">Industrial</SelectItem>
                          <SelectItem value="institutional">Institutional</SelectItem>
                          <SelectItem value="mixed_use">Mixed Use</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="estimated_load">Estimated Load (kW) *</Label>
                      <Input
                        id="estimated_load"
                        type="number"
                        value={newProjectData.estimated_load}
                        onChange={(e) => setNewProjectData({...newProjectData, estimated_load: e.target.value})}
                        placeholder="500"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Developer Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg border-b pb-2">Building Developer/Owner Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="company_name">Company Name *</Label>
                      <Input
                        id="company_name"
                        value={newProjectData.company_name}
                        onChange={(e) => setNewProjectData({...newProjectData, company_name: e.target.value})}
                        placeholder="Atlantic Developments Ltd."
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_name">Primary Contact *</Label>
                      <Input
                        id="contact_name"
                        value={newProjectData.contact_name}
                        onChange={(e) => setNewProjectData({...newProjectData, contact_name: e.target.value})}
                        placeholder="John Smith"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_phone">Contact Phone *</Label>
                      <Input
                        id="contact_phone"
                        value={newProjectData.contact_phone}
                        onChange={(e) => setNewProjectData({...newProjectData, contact_phone: e.target.value})}
                        placeholder="(902) 555-0123"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_email">Contact Email *</Label>
                      <Input
                        id="contact_email"
                        type="email"
                        value={newProjectData.contact_email}
                        onChange={(e) => setNewProjectData({...newProjectData, contact_email: e.target.value})}
                        placeholder="john@atlanticdev.com"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setNewProjectOpen(false)}>Cancel</Button>
                  <NspButton onClick={handleNewProject}>Submit Project Intake</NspButton>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Project Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Projects</p>
                <p className="text-2xl font-bold text-nsp-blue mt-1">{projects.length}</p>
              </div>
              <Building className="w-5 h-5 text-nsp-blue" />
            </div>
          </NspCard>
          
          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Projects</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {projects.filter(p => p.status === 'active').length}
                </p>
              </div>
              <Activity className="w-5 h-5 text-green-600" />
            </div>
          </NspCard>
          
          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">In Construction</p>
                <p className="text-2xl font-bold text-orange-600 mt-1">
                  {projects.filter(p => p.phase === 'construction').length}
                </p>
              </div>
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
          </NspCard>
          
          <NspCard className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">Outstanding Tasks</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  {projects.reduce((sum, p) => sum + p.outstanding_tasks_count, 0)}
                </p>
              </div>
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
          </NspCard>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project) => (
            <NspCard key={project.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900">{project.project_name}</h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {project.municipality}
                    </div>
                  </div>
                  <NspStatusPill phase={project.phase} />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.round(getPhaseProgress(project.phase))}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getProgressColor(project.phase)}`}
                      style={{ width: `${getPhaseProgress(project.phase)}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Target Completion</p>
                    <p className="font-medium flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(project.target_completion_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Outstanding Tasks</p>
                    <p className="font-medium flex items-center">
                      <FileText className="w-4 h-4 mr-1" />
                      {project.outstanding_tasks_count}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t">
                  <div className="text-xs text-gray-500">
                    Last activity: {new Date(project.last_activity_date).toLocaleDateString()}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedProject(project.id);
                        loadTeamMembers(project.id);
                        setManageTeamOpen(true);
                      }}
                    >
                      <Users className="w-4 h-4 mr-1" />
                      Team
                    </Button>
                    <NspButton
                      size="sm"
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      View Details
                    </NspButton>
                  </div>
                </div>
              </div>
            </NspCard>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-12">
            <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
            <p className="text-gray-500 mb-4">Get started by submitting your first LCD project intake.</p>
            <NspButton onClick={() => setNewProjectOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Submit New Project
            </NspButton>
          </div>
        )}

        {/* Team Management Drawer */}
        <Drawer open={manageTeamOpen} onOpenChange={setManageTeamOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Project Team Management</DrawerTitle>
            </DrawerHeader>
            <div className="p-6">
              {teamMembers.length > 0 ? (
                <div className="space-y-4">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{member.full_name}</p>
                        <p className="text-sm text-gray-500">{member.real_role_description}</p>
                        <p className="text-sm text-gray-500">{member.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {member.has_financial_access && (
                          <NspBadge variant="warning" size="sm">
                            <DollarSign className="w-3 h-3 mr-1" />
                            Financial Access
                          </NspBadge>
                        )}
                        {member.is_registered ? (
                          <NspBadge variant="success" size="sm">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Registered
                          </NspBadge>
                        ) : (
                          <NspBadge variant="secondary" size="sm">
                            <Clock className="w-3 h-3 mr-1" />
                            Pending
                          </NspBadge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No team members assigned yet</p>
                </div>
              )}
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </AppShell>
  );
}