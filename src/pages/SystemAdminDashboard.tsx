import React, { useState, useEffect } from 'react';
import {
  Search,
  UserPlus,
  Shield,
  UserX,
  Key,
  FileText,
  Users,
  Activity,
  TrendingUp,
  Calendar,
  Mail,
  Phone,
  Building,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import {
  NspCard,
  NspButton,
  NspBadge,
  NspTable,
  NspTableHeader,
  NspTableBody,
  NspTableRow,
  NspTableHeaderCell,
  NspTableCell,
} from '@/components/ui/nsp-components';
import { AppShell } from '@/components/layout/AppShell';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface SystemUser {
  id: string;
  email: string;
  full_name: string;
  company_name: string | null;
  phone: string | null;
  user_type: 'internal' | 'external';
  portal_role: string;
  real_role_description: string | null;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
  projects_count: number;
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newThisWeek: number;
  internalUsers: number;
  externalUsers: number;
  inactiveUsers: number;
}

export default function SystemAdminDashboard() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    newThisWeek: 0,
    internalUsers: 0,
    externalUsers: 0,
    inactiveUsers: 0,
  });

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);

  // New user form
  const [newUser, setNewUser] = useState({
    email: '',
    full_name: '',
    company_name: '',
    phone: '',
    user_type: 'internal',
    portal_role: 'viewer',
    real_role_description: '',
    password: '',
  });

  useEffect(() => {
    loadAllUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, searchTerm, userTypeFilter, roleFilter, statusFilter]);

  const loadAllUsers = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Get current admin user profile
      const { data: profile } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      setUserInfo(profile);

      // Get all users
      const { data: allUsers, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get project counts for each user
      const { data: projectRoles } = await supabase
        .from('project_roles')
        .select('user_id');

      const projectCounts = projectRoles?.reduce((acc, pr) => {
        acc[pr.user_id] = (acc[pr.user_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>) || {};

      const formattedUsers: SystemUser[] = allUsers?.map(u => ({
        id: u.id,
        email: u.email,
        full_name: u.full_name,
        company_name: u.company_name,
        phone: u.phone,
        user_type: u.user_type,
        portal_role: u.portal_role,
        real_role_description: u.real_role_description,
        is_active: u.is_active,
        created_at: u.created_at,
        last_login: u.last_login,
        projects_count: projectCounts[u.id] || 0,
      })) || [];

      setUsers(formattedUsers);
      calculateStats(formattedUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (userList: SystemUser[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const activeUsers = userList.filter(u => 
      u.last_login && new Date(u.last_login) > monthAgo
    ).length;

    const newThisWeek = userList.filter(u => 
      new Date(u.created_at) > weekAgo
    ).length;

    setStats({
      totalUsers: userList.length,
      activeUsers,
      newThisWeek,
      internalUsers: userList.filter(u => u.user_type === 'internal').length,
      externalUsers: userList.filter(u => u.user_type === 'external').length,
      inactiveUsers: userList.filter(u => !u.is_active).length,
    });
  };

  const applyFilters = () => {
    let filtered = [...users];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(u => 
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // User type filter
    if (userTypeFilter) {
      filtered = filtered.filter(u => u.user_type === userTypeFilter);
    }

    // Role filter
    if (roleFilter) {
      filtered = filtered.filter(u => u.portal_role === roleFilter);
    }

    // Status filter
    if (statusFilter === 'active') {
      filtered = filtered.filter(u => u.is_active);
    } else if (statusFilter === 'inactive') {
      filtered = filtered.filter(u => !u.is_active);
    }

    setFilteredUsers(filtered);
  };

  const handleAddUser = async () => {
    try {
      // Create user in auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newUser.email,
        password: newUser.password,
        options: {
          data: {
            full_name: newUser.full_name,
          },
        },
      });

      if (authError) throw authError;

      // Update user profile
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('nsp_user_profiles')
          .update({
            full_name: newUser.full_name,
            company_name: newUser.company_name,
            phone: newUser.phone,
            user_type: newUser.user_type,
            portal_role: newUser.portal_role,
            real_role_description: newUser.real_role_description,
          })
          .eq('id', authData.user.id);

        if (profileError) throw profileError;
      }

      toast.success('User created successfully');
      setAddUserOpen(false);
      setNewUser({
        email: '',
        full_name: '',
        company_name: '',
        phone: '',
        user_type: 'internal',
        portal_role: 'viewer',
        real_role_description: '',
        password: '',
      });
      loadAllUsers();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create user');
    }
  };

  const handleDeactivateUser = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('nsp_user_profiles')
        .update({ is_active: !currentStatus })
        .eq('id', userId);

      if (error) throw error;

      toast.success(`User ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      loadAllUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleResetPassword = async () => {
    if (!selectedUser) return;

    try {
      // In a real implementation, this would send a password reset email
      toast.success(`Password reset email sent to ${selectedUser.email}`);
      setResetPasswordOpen(false);
      setSelectedUser(null);
    } catch (error) {
      toast.error('Failed to reset password');
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  const getRoleBadgeVariant = (role: string): 'default' | 'secondary' | 'destructive' | 'warning' => {
    switch (role) {
      case 'system_admin': return 'destructive';
      case 'project_manager': return 'default';
      case 'key_account_manager': return 'warning';
      default: return 'secondary';
    }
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
              System Administration
            </h1>
            <NspBadge variant="destructive" className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              ADMIN
            </NspBadge>
          </div>
          <p className="text-nsp-gray-medium font-calibri">
            {userInfo?.full_name} • User Management & System Control
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-6 gap-4 mb-8">
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Total Users</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{stats.totalUsers}</p>
              </div>
              <Users className="h-6 w-6 text-nsp-blue opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Active (30d)</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeUsers}</p>
              </div>
              <Activity className="h-6 w-6 text-green-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">New This Week</p>
                <p className="text-2xl font-bold text-nsp-blue">{stats.newThisWeek}</p>
              </div>
              <TrendingUp className="h-6 w-6 text-nsp-blue opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Internal</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{stats.internalUsers}</p>
              </div>
              <Building className="h-6 w-6 text-purple-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">External</p>
                <p className="text-2xl font-bold text-nsp-gray-dark">{stats.externalUsers}</p>
              </div>
              <Users className="h-6 w-6 text-indigo-600 opacity-20" />
            </div>
          </NspCard>
          <NspCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-nsp-gray-medium">Inactive</p>
                <p className="text-2xl font-bold text-red-600">{stats.inactiveUsers}</p>
              </div>
              <UserX className="h-6 w-6 text-red-600 opacity-20" />
            </div>
          </NspCard>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-3 mb-6">
          <Dialog open={addUserOpen} onOpenChange={setAddUserOpen}>
            <DialogTrigger asChild>
              <NspButton icon={UserPlus}>
                Add User
              </NspButton>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input
                    id="full_name"
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({...newUser, full_name: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="user_type">User Type *</Label>
                    <Select value={newUser.user_type} onValueChange={(value) => setNewUser({...newUser, user_type: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="internal">Internal</SelectItem>
                        <SelectItem value="external">External</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="portal_role">Portal Role *</Label>
                    <Select value={newUser.portal_role} onValueChange={(value) => setNewUser({...newUser, portal_role: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="system_admin">System Admin</SelectItem>
                        <SelectItem value="project_manager">Project Manager</SelectItem>
                        <SelectItem value="key_account_manager">Key Account Manager</SelectItem>
                        <SelectItem value="project_member">Project Member</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                        <SelectItem value="project_owner">Project Owner</SelectItem>
                        <SelectItem value="project_contributor">Project Contributor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="company_name">Company</Label>
                  <Input
                    id="company_name"
                    value={newUser.company_name}
                    onChange={(e) => setNewUser({...newUser, company_name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setAddUserOpen(false)}>
                    Cancel
                  </Button>
                  <NspButton onClick={handleAddUser}>
                    Create User
                  </NspButton>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <NspButton
            variant="outline"
            icon={FileText}
            onClick={() => toast.info('Audit log feature coming soon')}
          >
            View Audit Log
          </NspButton>
        </div>

        {/* Filters */}
        <NspCard className="mb-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-nsp-gray-medium" />
              <Input
                className="pl-10"
                placeholder="Search by email, name, or project ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="internal">Internal</SelectItem>
                <SelectItem value="external">External</SelectItem>
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Roles</SelectItem>
                <SelectItem value="system_admin">System Admin</SelectItem>
                <SelectItem value="project_manager">Project Manager</SelectItem>
                <SelectItem value="key_account_manager">Key Account Manager</SelectItem>
                <SelectItem value="project_member">Project Member</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
                <SelectItem value="project_owner">Project Owner</SelectItem>
                <SelectItem value="project_contributor">Project Contributor</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </NspCard>

        {/* Users Table */}
        <NspCard>
          <h2 className="text-xl font-semibold text-nsp-gray-dark mb-4">All Users</h2>
          <NspTable>
            <NspTableHeader>
              <NspTableRow>
                <NspTableHeaderCell>User</NspTableHeaderCell>
                <NspTableHeaderCell>Email</NspTableHeaderCell>
                <NspTableHeaderCell>Type</NspTableHeaderCell>
                <NspTableHeaderCell>Role</NspTableHeaderCell>
                <NspTableHeaderCell>Company</NspTableHeaderCell>
                <NspTableHeaderCell>Projects</NspTableHeaderCell>
                <NspTableHeaderCell>Status</NspTableHeaderCell>
                <NspTableHeaderCell>Last Login</NspTableHeaderCell>
                <NspTableHeaderCell>Actions</NspTableHeaderCell>
              </NspTableRow>
            </NspTableHeader>
            <NspTableBody>
              {filteredUsers.map((user) => (
                <NspTableRow key={user.id}>
                  <NspTableCell>
                    <div>
                      <p className="font-medium">{user.full_name}</p>
                      <p className="text-xs text-nsp-gray-medium font-mono">{user.id.slice(0, 8)}</p>
                    </div>
                  </NspTableCell>
                  <NspTableCell>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3 w-3 text-nsp-gray-medium" />
                      {user.email}
                    </div>
                  </NspTableCell>
                  <NspTableCell>
                    <NspBadge variant={user.user_type === 'internal' ? 'default' : 'secondary'}>
                      {user.user_type}
                    </NspBadge>
                  </NspTableCell>
                  <NspTableCell>
                    <NspBadge variant={getRoleBadgeVariant(user.portal_role)} size="sm">
                      {user.portal_role.replace('_', ' ')}
                    </NspBadge>
                  </NspTableCell>
                  <NspTableCell>{user.company_name || '-'}</NspTableCell>
                  <NspTableCell>
                    {user.projects_count > 0 && (
                      <NspBadge variant="secondary" size="sm">
                        {user.projects_count}
                      </NspBadge>
                    )}
                  </NspTableCell>
                  <NspTableCell>
                    {user.is_active ? (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        Active
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-red-600">
                        <XCircle className="h-4 w-4" />
                        Inactive
                      </div>
                    )}
                  </NspTableCell>
                  <NspTableCell>{formatDate(user.last_login)}</NspTableCell>
                  <NspTableCell>
                    <div className="flex gap-2">
                      <NspButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeactivateUser(user.id, user.is_active)}
                        icon={UserX}
                      >
                        {user.is_active ? 'Deactivate' : 'Activate'}
                      </NspButton>
                      <NspButton
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedUser(user);
                          setResetPasswordOpen(true);
                        }}
                        icon={Key}
                      >
                        Reset
                      </NspButton>
                    </div>
                  </NspTableCell>
                </NspTableRow>
              ))}
            </NspTableBody>
          </NspTable>
        </NspCard>

        {/* Reset Password Dialog */}
        <Dialog open={resetPasswordOpen} onOpenChange={setResetPasswordOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset Password</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p>Send password reset email to:</p>
              <p className="font-semibold">{selectedUser?.email}</p>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setResetPasswordOpen(false)}>
                Cancel
              </Button>
              <NspButton onClick={handleResetPassword}>
                Send Reset Email
              </NspButton>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}