import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Search,
  Download,
  ArrowLeft,
  Calendar,
  User,
  FileText,
  Filter,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface AuditLogEntry {
  id: string;
  action_type: string;
  entity_type: string;
  entity_id: string;
  user_name?: string;
  user_email?: string;
  project_name?: string;
  old_value?: any;
  new_value?: any;
  created_at: string;
}

interface FilterState {
  user_id: string;
  project_id: string;
  action_type: string;
  start_date: string;
  end_date: string;
  search_text: string;
}

export default function AuditLog() {
  const navigate = useNavigate();
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurr\u0435ntPage] = useState(1);
  const [pageSize] = useState(50);
  
  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    user_id: '',
    project_id: '',
    action_type: '',
    start_date: '',
    end_date: '',
    search_text: ''
  });

  // Options for dropdowns
  const [users, setUsers] = useState<Array<{id: string, full_name: string, email: string}>>([]);
  const [projects, setProjects] = useState<Array<{id: string, project_name: string}>>([]);

  const actionTypes = [
    'user_registered', 'user_login', 'user_role_changed', 'user_deactivated',
    'project_created', 'project_phase_changed', 'project_status_changed',
    'task_created', 'task_assigned', 'task_completed',
    'document_uploaded', 'document_version_created', 'document_archived',
    'message_sent', 'user_added_to_project', 'user_removed_from_project'
  ];

  useEffect(() => {
    checkPermissions();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadUsers();
      loadProjects();
      loadAuditLogs();
    }
  }, [currentUser, filters, currentPage]);

  const checkPermissions = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

      const { data: profile, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;

      // Only allow system admins to access audit logs
      if (profile.user_type !== 'internal' || profile.portal_role !== 'system_admin') {
        toast.error('Access denied. Only System Administrators can view audit logs.');
        navigate('/dashboard');
        return;
      }

      setCurrentUser(profile);
    } catch (error) {
      console.error('Error checking permissions:', error);
      navigate('/login');
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('nsp_user_profiles')
        .select('id, full_name, email')
        .order('full_name');

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, project_name')
        .order('project_name');

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.rpc('search_audit_logs', {
        p_user_id: filters.user_id || null,
        p_project_id: filters.project_id || null,
        p_action_type: filters.action_type || null,
        p_start_date: filters.start_date ? new Date(filters.start_date).toISOString() : null,
        p_end_date: filters.end_date ? new Date(filters.end_date + 'T23:59:59').toISOString() : null,
        p_search_text: filters.search_text || null,
        p_limit: pageSize,
        p_offset: (currentPage - 1) * pageSize
      });

      if (error) throw error;
      
      setAuditLogs(data || []);
      
      // For simplicity, we'll estimate total count. In production, you'd want a separate count query
      setTotalCount(data?.length === pageSize ? (currentPage * pageSize) + 1 : (currentPage - 1) * pageSize + (data?.length || 0));
    } catch (error) {
      console.error('Error loading audit logs:', error);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurr\u0435ntPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      user_id: '',
      project_id: '',
      action_type: '',
      start_date: '',
      end_date: '',
      search_text: ''
    });
    setCurr\u0435ntPage(1);
  };

  const exportToCSV = async () => {
    try {
      toast.info('Preparing CSV export...');
      
      // Get all matching records (without pagination)
      const { data, error } = await supabase.rpc('search_audit_logs', {
        p_user_id: filters.user_id || null,
        p_project_id: filters.project_id || null,
        p_action_type: filters.action_type || null,
        p_start_date: filters.start_date ? new Date(filters.start_date).toISOString() : null,
        p_end_date: filters.end_date ? new Date(filters.end_date + 'T23:59:59').toISOString() : null,
        p_search_text: filters.search_text || null,
        p_limit: 10000, // Large limit for export
        p_offset: 0
      });

      if (error) throw error;

      if (!data || data.length === 0) {
        toast.warning('No data to export');
        return;
      }

      // Convert to CSV
      const headers = ['Timestamp', 'User Name', 'User Email', 'Action', 'Entity Type', 'Project', 'Old Value', 'New Value'];
      const csvRows = [headers.join(',')];

      data.forEach((log: AuditLogEntry) => {
        const row = [
          new Date(log.created_at).toLocaleString(),
          log.user_name || '',
          log.user_email || '',
          log.action_type,
          log.entity_type,
          log.project_name || '',
          log.old_value ? JSON.stringify(log.old_value).replace(/"/g, '""') : '',
          log.new_value ? JSON.stringify(log.new_value).replace(/"/g, '""') : ''
        ];
        csvRows.push(row.map(field => `"${field}"`).join(','));
      });

      // Download CSV
      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit_log_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success(`Exported ${data.length} audit log entries to CSV`);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Failed to export CSV');
    }
  };

  const getActionTypeColor = (actionType: string) => {
    if (actionType.includes('created') || actionType.includes('registered') || actionType.includes('added')) {
      return 'bg-green-100 text-green-800';
    }
    if (actionType.includes('changed') || actionType.includes('assigned') || actionType.includes('updated') || actionType.includes('completed')) {
      return 'bg-blue-100 text-blue-800';
    }
    if (actionType.includes('deleted') || actionType.includes('removed') || actionType.includes('deactivated') || actionType.includes('archived')) {
      return 'bg-red-100 text-red-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const formatValue = (value: any) => {
    if (!value) return '-';
    if (typeof value === 'object') {
      return Object.entries(value).map(([key, val]) => `${key}: ${val}`).join(', ');
    }
    return String(value);
  };

  const formatDetails = (oldValue: any, newValue: any) => {
    if (oldValue && newValue) {
      return `${formatValue(oldValue)} → ${formatValue(newValue)}`;
    }
    if (newValue) {
      return formatValue(newValue);
    }
    if (oldValue) {
      return `Removed: ${formatValue(oldValue)}`;
    }
    return '-';
  };

  if (loading && auditLogs.length === 0) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Audit Log
            </h1>
            <p className="text-gray-600">
              System-wide activity and change tracking
            </p>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
            <CardDescription>
              Filter audit logs by user, project, action type, date range, or search text
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <div>
                <Label htmlFor="search-text">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="search-text"
                    placeholder="Search users, projects, values..."
                    value={filters.search_text}
                    onChange={(e) => handleFilterChange('search_text', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="user-filter">User</Label>
                <Select value={filters.user_id} onValueChange={(value) => handleFilterChange('user_id', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All users" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All users</SelectItem>
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="project-filter">Project</Label>
                <Select value={filters.project_id} onValueChange={(value) => handleFilterChange('project_id', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All projects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All projects</SelectItem>
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.project_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="action-filter">Action Type</Label>
                <Select value={filters.action_type} onValueChange={(value) => handleFilterChange('action_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All actions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All actions</SelectItem>
                    {actionTypes.map(action => (
                      <SelectItem key={action} value={action}>
                        {action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="start-date">Start Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="start-date"
                    type="date"
                    value={filters.start_date}
                    onChange={(e) => handleFilterChange('start_date', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="end-date">End Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="end-date"
                    type="date"
                    value={filters.end_date}
                    onChange={(e) => handleFilterChange('end_date', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={clearFilters} variant="outline" size="sm">
                Clear Filters
              </Button>
              <Button onClick={loadAuditLogs} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button onClick={exportToCSV} size="sm" className="ml-auto">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log Table */}
        <Card>
          <CardHeader>
            <CardTitle>Audit Log Entries</CardTitle>
            <CardDescription>
              Showing {auditLogs.length} entries
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-8 w-8 text-gray-400" />
                          <p className="text-gray-600">No audit log entries found</p>
                          <p className="text-sm text-gray-500">Try adjusting your filters or date range</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    auditLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-sm">
                          {new Date(log.created_at).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3 text-gray-400" />
                            <div>
                              <div className="font-medium text-sm">
                                {log.user_name || 'System'}
                              </div>
                              {log.user_email && (
                                <div className="text-xs text-gray-500">
                                  {log.user_email}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getActionTypeColor(log.action_type)}>
                            {log.action_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm font-medium">
                            {log.entity_type}
                          </span>
                        </TableCell>
                        <TableCell>
                          {log.project_name && (
                            <span className="text-sm text-blue-600">
                              {log.project_name}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-md">
                          <div className="text-sm text-gray-600 truncate" title={formatDetails(log.old_value, log.new_value)}>
                            {formatDetails(log.old_value, log.new_value)}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {auditLogs.length === pageSize && (
              <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-gray-600">
                  Page {currentPage} - Showing {auditLogs.length} entries
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurr\u0435ntPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setCurr\u0435ntPage(currentPage + 1)}
                    disabled={auditLogs.length < pageSize}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}