import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  Calendar,
  User,
  ChevronRight,
  FileText,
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

interface MemberTask {
  id: string;
  title: string;
  description: string;
  project_name: string;
  project_id: string;
  status: 'pending' | 'in_progress' | 'complete' | 'blocked';
  due_date: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

interface MemberProject {
  id: string;
  project_name: string;
  building_developer_name: string;
  phase: ProjectPhase;
  status: 'active' | 'on_hold' | 'completed' | 'cancelled';
  municipality: string;
  my_tasks_count: number;
  total_tasks_count: number;
  pm_name: string | null;
  kam_name: string | null;
}

export default function ProjectMemberDashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<MemberProject[]>([]);
  const [myTasks, setMyTasks] = useState<MemberTask[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<MemberProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'tasks' | 'projects'>('tasks');

  useEffect(() => {
    loadMemberData();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = projects.filter(p => 
        p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.building_developer_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProjects(filtered);
    } else {
      setFilteredProjects(projects);
    }
  }, [projects, searchTerm]);

  const loadMemberData = async () => {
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

      // Get projects where user is a member
      const { data: projectRoles } = await supabase
        .from('project_roles')
        .select(`
          project_id,
          projects (
            id,
            project_name,
            building_developer_name,
            phase,
            status,
            municipality,
            assigned_pm_id,
            assigned_kam_id
          )
        `)
        .eq('user_id', session.user.id)
        .eq('role', 'project_member');

      const projectIds = projectRoles?.map(pr => pr.project_id) || [];

      // Get all tasks for these projects
      const { data: allTasks } = await supabase
        .from('tasks')
        .select(`
          *,
          projects (
            project_name
          )
        `)
        .in('project_id', projectIds);

      // Filter my tasks
      const myTaskList = allTasks?.filter(t => t.assigned_to === session.user.id) || [];
      
      // Count tasks per project
      const taskCounts = allTasks?.reduce((acc, task) => {
        if (!acc[task.project_id]) {
          acc[task.project_id] = { total: 0, mine: 0 };
        }
        acc[task.project_id].total += 1;
        if (task.assigned_to === session.user.id) {
          acc[task.project_id].mine += 1;
        }
        return acc;
      }, {} as Record<string, { total: number; mine: number }>) || {};

      // Get PM and KAM names
      const userIds = [...new Set([
        ...projectRoles?.map(pr => pr.projects.assigned_pm_id).filter(Boolean) || [],
        ...projectRoles?.map(pr => pr.projects.assigned_kam_id).filter(Boolean) || []
      ])];

      const { data: users } = await supabase
        .from('nsp_user_profiles')
        .select('id, full_name')
        .in('id', userIds);

      const userMap = users?.reduce((acc, user) => {
        acc[user.id] = user.full_name;
        return acc;
      }, {} as Record<string, string>) || {};

      const formattedProjects: MemberProject[] = projectRoles?.map(pr => ({
        id: pr.projects.id,
        project_name: pr.projects.project_name,
        building_developer_name: pr.projects.building_developer_name,
        phase: pr.projects.phase,
        status: pr.projects.status,
        municipality: pr.projects.municipality,
        my_tasks_count: taskCounts[pr.project_id]?.mine || 0,
        total_tasks_count: taskCounts[pr.project_id]?.total || 0,
        pm_name: pr.projects.assigned_pm_id ? userMap[pr.projects.assigned_pm_id] : null,
        kam_name: pr.projects.assigned_kam_id ? userMap[pr.projects.assigned_kam_id] : null,
      })) || [];

      const formattedTasks: MemberTask[] = myTaskList.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        project_name: t.projects?.project_name || '',
        project_id: t.project_id,
        status: t.status,
        due_date: t.due_date,
        priority: t.priority || 'medium',
        created_at: t.created_at,
      }));

      setProjects(formattedProjects);
      setMyTasks(formattedTasks);
      setFilteredProjects(formattedProjects);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'text-green-600';
      case 'in_progress': return 'text-blue-600';
      case 'blocked': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getPriorityBadgeVariant = (priority: string): 'destructive' | 'warning' | 'secondary' | 'default' => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'warning';
      case 'medium': return 'default';
      default: return 'secondary';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dateString: string) => {
    return new Date(dateString) < new Date();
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

  const pendingTasks = myTasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const overdueTasks = myTasks.filter(t => t.status !== 'complete' && isOverdue(t.due_date));

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-interstate font-bold text-nsp-gray-dark mb-2">
            Project Member Dashboard
          </h1>
          <p className="text-nsp-gray-medium font-calibri">
            {userInfo?.full_name} • {userInfo?.real_role_description || userInfo?.portal_role}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">My Tasks</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{myTasks.length}</p>
              </div>
              <FileText className="h-8 w-8 text-nsp-blue opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">Pending</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{pendingTasks.length}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{overdueTasks.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-nsp-gray-medium">Projects</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{projects.length}</p>
              </div>
              <User className="h-8 w-8 text-purple-600 opacity-20" />
            </div>
          </NspCard>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <NspButton
            variant={activeTab === 'tasks' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('tasks')}
          >
            My Tasks ({myTasks.length})
          </NspButton>
          <NspButton
            variant={activeTab === 'projects' ? 'primary' : 'outline'}
            onClick={() => setActiveTab('projects')}
          >
            My Projects ({projects.length})
          </NspButton>
        </div>

        {activeTab === 'tasks' ? (
          /* My Tasks View */
          <NspCard>
            <h2 className="text-xl font-semibold text-nsp-gray-dark mb-4">Tasks Assigned to Me</h2>
            {myTasks.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-nsp-gray-light mx-auto mb-4" />
                <p className="text-nsp-gray-medium">No tasks assigned to you</p>
              </div>
            ) : (
              <NspTable>
                <NspTableHeader>
                  <NspTableRow>
                    <NspTableHeaderCell>Task</NspTableHeaderCell>
                    <NspTableHeaderCell>Project</NspTableHeaderCell>
                    <NspTableHeaderCell>Status</NspTableHeaderCell>
                    <NspTableHeaderCell>Priority</NspTableHeaderCell>
                    <NspTableHeaderCell>Due Date</NspTableHeaderCell>
                    <NspTableHeaderCell></NspTableHeaderCell>
                  </NspTableRow>
                </NspTableHeader>
                <NspTableBody>
                  {myTasks.map((task) => (
                    <NspTableRow key={task.id} className={isOverdue(task.due_date) && task.status !== 'complete' ? 'bg-red-50' : ''}>
                      <NspTableCell>
                        <div>
                          <p className="font-medium">{task.title}</p>
                          <p className="text-sm text-nsp-gray-medium">{task.description}</p>
                        </div>
                      </NspTableCell>
                      <NspTableCell>{task.project_name}</NspTableCell>
                      <NspTableCell>
                        <span className={`font-medium ${getTaskStatusColor(task.status)}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </NspTableCell>
                      <NspTableCell>
                        <NspBadge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                          {task.priority}
                        </NspBadge>
                      </NspTableCell>
                      <NspTableCell>
                        <div className="flex items-center gap-2">
                          {isOverdue(task.due_date) && task.status !== 'complete' && (
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                          )}
                          <span className={isOverdue(task.due_date) && task.status !== 'complete' ? 'text-red-600 font-semibold' : ''}>
                            {formatDate(task.due_date)}
                          </span>
                        </div>
                      </NspTableCell>
                      <NspTableCell>
                        <NspButton
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/projects/${task.project_id}/tasks`)}
                        >
                          View
                        </NspButton>
                      </NspTableCell>
                    </NspTableRow>
                  ))}
                </NspTableBody>
              </NspTable>
            )}
          </NspCard>
        ) : (
          /* My Projects View */
          <>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-nsp-gray-medium" />
                <Input
                  className="pl-10"
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <NspCard>
              <h2 className="text-xl font-semibold text-nsp-gray-dark mb-4">Projects I'm Assigned To</h2>
              <NspTable>
                <NspTableHeader>
                  <NspTableRow>
                    <NspTableHeaderCell>Project Name</NspTableHeaderCell>
                    <NspTableHeaderCell>Developer</NspTableHeaderCell>
                    <NspTableHeaderCell>Phase</NspTableHeaderCell>
                    <NspTableHeaderCell>Status</NspTableHeaderCell>
                    <NspTableHeaderCell>PM</NspTableHeaderCell>
                    <NspTableHeaderCell>My Tasks</NspTableHeaderCell>
                    <NspTableHeaderCell></NspTableHeaderCell>
                  </NspTableRow>
                </NspTableHeader>
                <NspTableBody>
                  {filteredProjects.map((project) => (
                    <NspTableRow key={project.id}>
                      <NspTableCell className="font-medium">{project.project_name}</NspTableCell>
                      <NspTableCell>{project.building_developer_name}</NspTableCell>
                      <NspTableCell>
                        <NspBadge variant="secondary">
                          {PHASE_CONFIG[project.phase]?.name}
                        </NspBadge>
                      </NspTableCell>
                      <NspTableCell>
                        <NspStatusPill status={project.status} />
                      </NspTableCell>
                      <NspTableCell>{project.pm_name || '-'}</NspTableCell>
                      <NspTableCell>
                        {project.my_tasks_count > 0 ? (
                          <NspBadge variant="warning" size="sm">
                            {project.my_tasks_count} / {project.total_tasks_count}
                          </NspBadge>
                        ) : (
                          <span className="text-nsp-gray-medium">-</span>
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
            </NspCard>
          </>
        )}
      </div>
    </AppShell>
  );
}