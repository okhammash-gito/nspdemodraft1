import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Calendar,
  Clock,
  ExternalLink,
  AlertCircle,
  Activity,
  Building,
  Zap,
  MapPin,
  AlertTriangle,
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

interface ContributorProject {
  id: string;
  project_name: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  user_role: string;
  real_role_description: string;
  outstanding_tasks_count: number;
  my_tasks_count: number;
  last_activity_date: string;
  municipality: string;
  target_completion_date: string;
  project_owner: string;
}

export default function ProjectContributorDashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ContributorProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    loadContributorProjects();
  }, []);

  const loadContributorProjects = async () => {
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

      // Get projects where user has contributor role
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
            target_completion_date,
            updated_at,
            building_developer_name
          )
        `)
        .eq('user_id', session.user.id)
        .eq('role', 'project_contributor');

      if (error) throw error;

      // Get all tasks and my tasks for each project
      const projectIds = projectRoles?.map(pr => pr.project_id) || [];
      
      const { data: allTasks } = await supabase
        .from('tasks')
        .select('project_id, assigned_to, status')
        .in('project_id', projectIds)
        .neq('status', 'complete');

      const tasksByProject = allTasks?.reduce((acc, task) => {
        if (!acc[task.project_id]) {
          acc[task.project_id] = { total: 0, mine: 0 };
        }
        acc[task.project_id].total += 1;
        if (task.assigned_to === session.user.id) {
          acc[task.project_id].mine += 1;
        }
        return acc;
      }, {} as Record<string, { total: number; mine: number }>) || {};

      const formattedProjects: ContributorProject[] = projectRoles?.map(pr => ({
        id: pr.projects.id,
        project_name: pr.projects.project_name,
        phase: pr.projects.phase,
        status: pr.projects.status,
        user_role: pr.role,
        real_role_description: pr.real_role_description,
        outstanding_tasks_count: tasksByProject[pr.project_id]?.total || 0,
        my_tasks_count: tasksByProject[pr.project_id]?.mine || 0,
        last_activity_date: pr.projects.updated_at,
        municipality: pr.projects.municipality,
        target_completion_date: pr.projects.target_completion_date,
        project_owner: pr.projects.building_developer_name,
      })) || [];

      setProjects(formattedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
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
        <div className="mb-8">
          <h1 className="text-3xl font-interstate font-bold text-nsp-gray-dark mb-2">
            My Assigned Projects
          </h1>
          <p className="text-nsp-gray-medium font-calibri">
            {userInfo?.full_name} • {userInfo?.company_name}
          </p>
        </div>

        <div className="flex gap-8">
          {/* Main Content */}
          <div className="flex-1">
            {projects.length === 0 ? (
              <NspCard className="text-center py-12">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-nsp-gray-light mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-nsp-gray-dark mb-2">No projects assigned</h3>
                  <p className="text-nsp-gray-medium">You haven't been assigned to any projects yet</p>
                </div>
              </NspCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((project) => (
                  <NspCard key={project.id} className="relative">
                    {/* Highlight if has tasks assigned to me */}
                    {project.my_tasks_count > 0 && (
                      <div className="absolute -top-2 -right-2">
                        <NspBadge variant="warning" className="animate-pulse">
                          {project.my_tasks_count} task{project.my_tasks_count > 1 ? 's' : ''} for you
                        </NspBadge>
                      </div>
                    )}

                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-nsp-gray-dark mb-1">
                          {project.project_name}
                        </h3>
                        <p className="text-sm text-nsp-gray-medium mb-1">
                          {project.project_owner}
                        </p>
                        <NspBadge variant="secondary" className="text-xs">
                          {project.real_role_description || 'Project Contributor'}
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
                      {project.my_tasks_count > 0 && (
                        <div className="flex items-center gap-2 text-orange-600 font-semibold">
                          <AlertTriangle className="h-4 w-4" />
                          <span>{project.my_tasks_count} task{project.my_tasks_count > 1 ? 's' : ''} assigned to you</span>
                        </div>
                      )}
                      {project.outstanding_tasks_count > 0 && (
                        <div className="flex items-center gap-2 text-nsp-gray-medium">
                          <AlertCircle className="h-4 w-4" />
                          <span>{project.outstanding_tasks_count} total outstanding tasks</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <NspButton
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/projects/${project.id}`)}
                      >
                        View Details
                      </NspButton>
                      {project.my_tasks_count > 0 && (
                        <NspButton
                          variant="primary"
                          size="sm"
                          onClick={() => navigate(`/projects/${project.id}/tasks`)}
                        >
                          View My Tasks
                        </NspButton>
                      )}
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
      </div>
    </AppShell>
  );
}