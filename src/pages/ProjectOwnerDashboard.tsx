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

export default function ProjectOwnerDashboard() {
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
    existing_service: '',
    
    // Section 5: Attachments (will handle file uploads separately)
    description: '',
  });

  // Add team member form state
  const [newTeamMember, setNewTeamMember] = useState({
    email: '',
    role: 'project_contributor',
    real_role_description: '',
    has_financial_access: false,
  });

  useEffect(() => {
    loadProjectOwnerProjects();
  }, []);

  const loadProjectOwnerProjects = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Get projects where user has a role
      const { data: projectRoles, error } = await supabase
        .from('project_roles')
        .select(`
          project_id,
          role,
          real_role_description,
          projects (
            id,
            project_name,
            phase,
            status,
            municipality,
            estimated_value,
            target_completion_date,
            updated_at
          )
        `)
        .eq('user_id', session.user.id)
        .in('role', ['project_owner', 'project_contributor']);

      if (error) throw error;

      // Get task counts for each project
      const projectIds = projectRoles?.map(pr => pr.project_id) || [];
      const { data: taskCounts } = await supabase
        .from('tasks')
        .select('project_id, status')
        .in('project_id', projectIds)
        .neq('status', 'complete');

      const taskCountsByProject = taskCounts?.reduce((acc, task) => {
        acc[task.project_id] = (acc[task.project_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const formattedProjects: ProjectOwnerProject[] = projectRoles?.map(pr => ({
        id: pr.projects.id,
        project_name: pr.projects.project_name,
        phase: pr.projects.phase,
        status: pr.projects.status,
        user_role: pr.role,
        real_role_description: pr.real_role_description,
        outstanding_tasks_count: taskCountsByProject[pr.project_id] || 0,
        last_activity_date: pr.projects.updated_at,
        municipality: pr.projects.municipality,
        estimated_value: pr.projects.estimated_value,
        target_completion_date: pr.projects.target_completion_date,
      })) || [];

      setProjects(formattedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const loadTeamMembers = async (projectId: string) => {
    try {
      const { data, error } = await supabase
        .from('project_roles')
        .select(`
          id,
          role,
          real_role_description,
          has_financial_access,
          nsp_user_profiles (
            id,
            full_name,
            email
          )
        `)
        .eq('project_id', projectId)
        .in('role', ['project_owner', 'project_contributor']);

      if (error) throw error;

      const members: ProjectTeamMember[] = data.map(member => ({
        id: member.id,
        full_name: member.nsp_user_profiles?.full_name || 'Unknown',
        email: member.nsp_user_profiles?.email || '',
        role: member.role,
        real_role_description: member.real_role_description,
        has_financial_access: member.has_financial_access,
        is_registered: !!member.nsp_user_profiles,
      }));

      setTeamMembers(members);
    } catch (error) {
      console.error('Error loading team members:', error);
      toast.error('Failed to load team members');
    }
  };

  const handleManageTeam = (projectId: string) => {
    setSelectedProject(projectId);
    loadTeamMembers(projectId);
    setManageTeamOpen(true);
  };

  const handleAddTeamMember = async () => {
    if (!selectedProject) return;

    try {
      // Check if user exists
      const { data: existingUser } = await supabase
        .from('nsp_user_profiles')
        .select('id')
        .eq('email', newTeamMember.email)
        .single();

      if (existingUser) {
        // Add existing user to project
        const { error } = await supabase
          .from('project_roles')
          .insert({
            project_id: selectedProject,
            user_id: existingUser.id,
            role: newTeamMember.role,
            real_role_description: newTeamMember.real_role_description,
            has_financial_access: newTeamMember.has_financial_access,
          });

        if (error) throw error;
        toast.success('Team member added successfully');
      } else {
        // TODO: Send invitation to unregistered user
        toast.info('An invitation will be sent to this email');
      }

      loadTeamMembers(selectedProject);
      setNewTeamMember({
        email: '',
        role: 'project_contributor',
        real_role_description: '',
        has_financial_access: false,
      });
    } catch (error) {
      console.error('Error adding team member:', error);
      toast.error('Failed to add team member');
    }
  };

  const handleSubmitNewProject = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Create intake form entry
      const { data: intakeData, error: intakeError } = await supabase
        .from('intake_forms')
        .insert({
          project_name: newProjectData.project_name,
          building_developer_name: newProjectData.company_name,
          project_type: newProjectData.project_type,
          estimated_load: parseFloat(newProjectData.estimated_load) || 0,
          municipality: newProjectData.municipality,
          description: newProjectData.description,
          contact_name: newProjectData.contact_name,
          contact_email: newProjectData.contact_email,
          contact_phone: newProjectData.contact_phone,
          estimated_value: 0, // Will be calculated later
          proposed_start_date: newProjectData.target_energization_date,
          status: 'submitted',
          submitted_date: new Date().toISOString(),
        })
        .select()
        .single();

      if (intakeError) throw intakeError;

      toast.success('Project submitted successfully! It will appear in the PM intake queue for review.');
      setNewProjectOpen(false);
      setNewProjectData({
        project_name: '',
        project_address: '',
        project_type: '',
        estimated_load: '',
        target_energization_date: '',
        company_name: '',
        contact_name: '',
        contact_phone: '',
        contact_email: '',
        licence_numbers: '',
        electrical_contractor: '',
        consultant: '',
        other_team_members: '',
        civic_address: '',
        municipality: '',
        site_developed: false,
        existing_service: '',
        description: '',
      });
    } catch (error) {
      console.error('Error submitting project:', error);
      toast.error('Failed to submit project');
    }
  };

  const getPhaseProgress = (phase: ProjectPhase) => {
    const phases: ProjectPhase[] = ['initiation', 'service_plan', 'design_scoping', 'prep_construction', 'construction', 'final_billing'];
    const currentIndex = phases.indexOf(phase);
    return ((currentIndex + 1) / phases.length) * 100;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const importantLinks = [
    { name: 'Wiring Permit', url: 'https://novascotia.ca/sns/access/land/wiring-permit.asp', icon: FileText },
    { name: 'Cable Locate', url: 'https://ns1call.com/', icon: MapPin },
    { name: 'Electrical Inspections', url: 'https://novascotia.ca/sns/access/land/electrical-inspection.asp', icon: Zap },
    { name: 'Building Hub', url: 'https://novascotia.ca/sns/access/land/', icon: Building },
  ];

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
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-interstate font-bold text-nsp-gray-dark mb-2">
              My Projects
            </h1>
            <p className="text-nsp-gray-medium font-calibri">
              Track your LCD projects and submissions
            </p>
          </div>
          
          <Dialog open={newProjectOpen} onOpenChange={setNewProjectOpen}>
            <DialogTrigger asChild>
              <NspButton icon={Plus} size="lg">
                Submit New Project
              </NspButton>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Submit New Project</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-8">
                {/* Section 1: Project Information */}
                <div>
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">1. Project Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="project_name">Project Name *</Label>
                      <Input
                        id="project_name"
                        value={newProjectData.project_name}
                        onChange={(e) => setNewProjectData({...newProjectData, project_name: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="project_address">Project Address *</Label>
                      <Input
                        id="project_address"
                        value={newProjectData.project_address}
                        onChange={(e) => setNewProjectData({...newProjectData, project_address: e.target.value})}
                        placeholder="Address in Nova Scotia"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="project_type">Project Type *</Label>
                      <Select value={newProjectData.project_type} onValueChange={(value) => setNewProjectData({...newProjectData, project_type: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select project type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="residential">Residential</SelectItem>
                          <SelectItem value="commercial">Commercial</SelectItem>
                          <SelectItem value="industrial">Industrial</SelectItem>
                          <SelectItem value="institutional">Institutional</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="estimated_load">Estimated Power Load (kW) *</Label>
                      <Input
                        id="estimated_load"
                        type="number"
                        value={newProjectData.estimated_load}
                        onChange={(e) => setNewProjectData({...newProjectData, estimated_load: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="target_energization_date">Target Energization Date *</Label>
                      <Input
                        id="target_energization_date"
                        type="date"
                        value={newProjectData.target_energization_date}
                        onChange={(e) => setNewProjectData({...newProjectData, target_energization_date: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Building Developer/Owner Information */}
                <div>
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">2. Building Developer/Owner Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="company_name">Company Name *</Label>
                      <Input
                        id="company_name"
                        value={newProjectData.company_name}
                        onChange={(e) => setNewProjectData({...newProjectData, company_name: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_name">Contact Name *</Label>
                      <Input
                        id="contact_name"
                        value={newProjectData.contact_name}
                        onChange={(e) => setNewProjectData({...newProjectData, contact_name: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_phone">Phone *</Label>
                      <Input
                        id="contact_phone"
                        type="tel"
                        value={newProjectData.contact_phone}
                        onChange={(e) => setNewProjectData({...newProjectData, contact_phone: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_email">Email *</Label>
                      <Input
                        id="contact_email"
                        type="email"
                        value={newProjectData.contact_email}
                        onChange={(e) => setNewProjectData({...newProjectData, contact_email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="licence_numbers">Licence/Permit Numbers</Label>
                      <Input
                        id="licence_numbers"
                        value={newProjectData.licence_numbers}
                        onChange={(e) => setNewProjectData({...newProjectData, licence_numbers: e.target.value})}
                        placeholder="Building permits, electrical licences, etc."
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Project Team */}
                <div>
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">3. Project Team</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="electrical_contractor">Electrical Contractor</Label>
                      <Input
                        id="electrical_contractor"
                        value={newProjectData.electrical_contractor}
                        onChange={(e) => setNewProjectData({...newProjectData, electrical_contractor: e.target.value})}
                        placeholder="Company name and contact"
                      />
                    </div>
                    <div>
                      <Label htmlFor="consultant">Consultant</Label>
                      <Input
                        id="consultant"
                        value={newProjectData.consultant}
                        onChange={(e) => setNewProjectData({...newProjectData, consultant: e.target.value})}
                        placeholder="Engineering consultant"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="other_team_members">Other Team Members</Label>
                      <Textarea
                        id="other_team_members"
                        value={newProjectData.other_team_members}
                        onChange={(e) => setNewProjectData({...newProjectData, other_team_members: e.target.value})}
                        placeholder="Additional team members and their roles"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Site Information */}
                <div>
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">4. Site Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="civic_address">Civic Address *</Label>
                      <Input
                        id="civic_address"
                        value={newProjectData.civic_address}
                        onChange={(e) => setNewProjectData({...newProjectData, civic_address: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="municipality">Municipality *</Label>
                      <Select value={newProjectData.municipality} onValueChange={(value) => setNewProjectData({...newProjectData, municipality: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select municipality" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Halifax">Halifax</SelectItem>
                          <SelectItem value="Dartmouth">Dartmouth</SelectItem>
                          <SelectItem value="Bedford">Bedford</SelectItem>
                          <SelectItem value="Sydney">Sydney</SelectItem>
                          <SelectItem value="Kentville">Kentville</SelectItem>
                          <SelectItem value="Truro">Truro</SelectItem>
                          <SelectItem value="New Glasgow">New Glasgow</SelectItem>
                          <SelectItem value="Bridgewater">Bridgewater</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="existing_service">Existing Service</Label>
                      <Textarea
                        id="existing_service"
                        value={newProjectData.existing_service}
                        onChange={(e) => setNewProjectData({...newProjectData, existing_service: e.target.value})}
                        placeholder="Describe any existing electrical service"
                        rows={2}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 5: Additional Information */}
                <div>
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">5. Additional Information</h3>
                  <div>
                    <Label htmlFor="description">Project Description</Label>
                    <Textarea
                      id="description"
                      value={newProjectData.description}
                      onChange={(e) => setNewProjectData({...newProjectData, description: e.target.value})}
                      placeholder="Additional details about the project"
                      rows={4}
                    />
                  </div>
                  <p className="text-sm text-nsp-gray-medium mt-2">
                    Note: Site plans and architectural drawings can be uploaded after initial submission.
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button variant="outline" onClick={() => setNewProjectOpen(false)}>
                    Cancel
                  </Button>
                  <NspButton onClick={handleSubmitNewProject}>
                    Submit Project
                  </NspButton>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-8">
          {/* Main Content */}
          <div className="flex-1">
            {projects.length === 0 ? (
              <NspCard className="text-center py-12">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-nsp-gray-light mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-2">No projects yet</h3>
                  <p className="text-nsp-gray-medium mb-6">Submit your first project to get started</p>
                  <NspButton onClick={() => setNewProjectOpen(true)} icon={Plus}>
                    Submit New Project
                  </NspButton>
                </div>
              </NspCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((project) => (
                  <NspCard key={project.id} className="relative">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-nsp-gray-dark mb-1">
                          {project.project_name}
                        </h3>
                        <NspBadge variant="secondary" className="text-xs">
                          {project.real_role_description || project.user_role}
                        </NspBadge>
                      </div>
                      <NspStatusPill status={project.status} />
                    </div>

                    {/* Phase Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-nsp-gray-dark">
                          {PHASE_CONFIG[project.phase]?.name}
                        </span>
                        <span className="text-sm text-nsp-gray-medium">
                          {Math.round(getPhaseProgress(project.phase))}%
                        </span>
                      </div>
                      <div className="w-full bg-nsp-gray-light rounded-full h-2">
                        <div
                          className="bg-nsp-blue h-2 rounded-full transition-all duration-300"
                          style={{ width: `${getPhaseProgress(project.phase)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Project Details */}
                    <div className="space-y-2 text-sm text-nsp-gray-medium mb-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{project.municipality}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Target: {formatDate(project.target_completion_date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        <span>Last activity: {formatDate(project.last_activity_date)}</span>
                      </div>
                      {project.outstanding_tasks_count > 0 && (
                        <div className="flex items-center gap-2 text-orange-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>{project.outstanding_tasks_count} outstanding tasks</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <NspButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleManageTeam(project.id)}
                        icon={Users}
                      >
                        Manage Team
                      </NspButton>
                    </div>
                  </NspCard>
                ))}
              </div>
            )}
          </div>

          {/* Important Links Sidebar */}
          <div className="w-80">
            <NspCard>
              <h3 className="text-lg font-semibold text-nsp-gray-dark mb-4">Important Links</h3>
              <div className="space-y-3">
                {importantLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg border border-nsp-gray-light hover:bg-nsp-gray-lightest transition-colors group"
                  >
                    <link.icon className="h-5 w-5 text-nsp-blue" />
                    <span className="text-sm font-medium text-nsp-gray-dark group-hover:text-nsp-blue">
                      {link.name}
                    </span>
                    <ExternalLink className="h-4 w-4 text-nsp-gray-medium ml-auto" />
                  </a>
                ))}
              </div>
            </NspCard>
          </div>
        </div>

        {/* Manage Team Drawer */}
        <Drawer open={manageTeamOpen} onOpenChange={setManageTeamOpen}>
          <DrawerContent className="max-h-[90vh]">
            <DrawerHeader>
              <DrawerTitle>Manage Team</DrawerTitle>
            </DrawerHeader>
            <div className="p-6 overflow-y-auto">
              <div className="max-w-2xl mx-auto space-y-6">
                {/* Current Team Members */}
                <div>
                  <h4 className="text-lg font-semibold text-nsp-gray-dark mb-4">Current Team Members</h4>
                  <div className="space-y-3">
                    {teamMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-4 border border-nsp-gray-light rounded-lg">
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="font-medium text-nsp-gray-dark">{member.full_name}</p>
                            <p className="text-sm text-nsp-gray-medium">{member.email}</p>
                            <p className="text-sm text-nsp-blue">{member.real_role_description || member.role}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {member.has_financial_access && (
                            <NspBadge variant="secondary" size="sm">
                              <DollarSign className="h-3 w-3 mr-1" />
                              Financial Access
                            </NspBadge>
                          )}
                          {!member.is_registered && (
                            <NspBadge variant="warning" size="sm">
                              Invited
                            </NspBadge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Team Member */}
                <div>
                  <h4 className="text-lg font-semibold text-nsp-gray-dark mb-4">Add Team Member</h4>
                  <div className="space-y-4 p-4 border border-nsp-gray-light rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="member_email">Email *</Label>
                        <Input
                          id="member_email"
                          type="email"
                          value={newTeamMember.email}
                          onChange={(e) => setNewTeamMember({...newTeamMember, email: e.target.value})}
                          placeholder="user@company.com"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="member_role">Role *</Label>
                        <Select value={newTeamMember.role} onValueChange={(value) => setNewTeamMember({...newTeamMember, role: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="project_owner">Project Owner</SelectItem>
                            <SelectItem value="project_contributor">Project Contributor</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="real_role">Real Role Description *</Label>
                      <Input
                        id="real_role"
                        value={newTeamMember.real_role_description}
                        onChange={(e) => setNewTeamMember({...newTeamMember, real_role_description: e.target.value})}
                        placeholder="e.g., Lead Architect, Project Manager, Electrical Engineer"
                        required
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="financial_access"
                        checked={newTeamMember.has_financial_access}
                        onCheckedChange={(checked) => setNewTeamMember({...newTeamMember, has_financial_access: checked})}
                      />
                      <Label htmlFor="financial_access" className="text-sm">
                        Grant access to financial data
                      </Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setNewTeamMember({
                        email: '',
                        role: 'project_contributor',
                        real_role_description: '',
                        has_financial_access: false,
                      })}>
                        Clear
                      </Button>
                      <NspButton onClick={handleAddTeamMember} icon={UserPlus}>
                        Add Member
                      </NspButton>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </AppShell>
  );
}