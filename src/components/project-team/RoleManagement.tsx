
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Shield, Plus, Edit, Trash2, Users } from 'lucide-react';

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  memberCount: number;
  isDefault: boolean;
}

const permissions: Permission[] = [
  { id: 'view_projects', name: 'View Projects', description: 'View project details and status', category: 'Projects' },
  { id: 'edit_projects', name: 'Edit Projects', description: 'Modify project information', category: 'Projects' },
  { id: 'create_projects', name: 'Create Projects', description: 'Create new projects', category: 'Projects' },
  { id: 'delete_projects', name: 'Delete Projects', description: 'Remove projects', category: 'Projects' },
  { id: 'view_documents', name: 'View Documents', description: 'Access project documents', category: 'Documents' },
  { id: 'upload_documents', name: 'Upload Documents', description: 'Upload new documents', category: 'Documents' },
  { id: 'approve_documents', name: 'Approve Documents', description: 'Approve document submissions', category: 'Documents' },
  { id: 'view_team', name: 'View Team', description: 'See team member information', category: 'Team' },
  { id: 'manage_team', name: 'Manage Team', description: 'Add, edit, or remove team members', category: 'Team' },
  { id: 'view_communications', name: 'View Communications', description: 'Access team communications', category: 'Communications' },
  { id: 'send_messages', name: 'Send Messages', description: 'Send messages to team members', category: 'Communications' },
  { id: 'schedule_meetings', name: 'Schedule Meetings', description: 'Schedule team meetings', category: 'Communications' },
  { id: 'view_billing', name: 'View Billing', description: 'Access billing information', category: 'Billing' },
  { id: 'manage_billing', name: 'Manage Billing', description: 'Modify billing settings', category: 'Billing' }
];

const defaultRoles: Role[] = [
  {
    id: 'admin',
    name: 'Administrator',
    description: 'Full access to all features and settings',
    permissions: permissions.map(p => p.id),
    memberCount: 2,
    isDefault: true
  },
  {
    id: 'project_manager',
    name: 'Project Manager',
    description: 'Manage projects and team coordination',
    permissions: ['view_projects', 'edit_projects', 'create_projects', 'view_documents', 'upload_documents', 'view_team', 'view_communications', 'send_messages', 'schedule_meetings'],
    memberCount: 5,
    isDefault: true
  },
  {
    id: 'site_supervisor',
    name: 'Site Supervisor',
    description: 'On-site management and coordination',
    permissions: ['view_projects', 'edit_projects', 'view_documents', 'upload_documents', 'view_team', 'view_communications', 'send_messages'],
    memberCount: 3,
    isDefault: true
  },
  {
    id: 'field_worker',
    name: 'Field Worker',
    description: 'Basic access for field operations',
    permissions: ['view_projects', 'view_documents', 'view_team', 'view_communications'],
    memberCount: 8,
    isDefault: true
  }
];

export const RoleManagement: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>(defaultRoles);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();

  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const handleCreateRole = () => {
    if (!newRole.name.trim()) {
      toast({
        title: "Error",
        description: "Role name is required",
        variant: "destructive"
      });
      return;
    }

    const role: Role = {
      id: `role-${Date.now()}`,
      name: newRole.name,
      description: newRole.description,
      permissions: newRole.permissions,
      memberCount: 0,
      isDefault: false
    };

    setRoles(prev => [...prev, role]);
    setNewRole({ name: '', description: '', permissions: [] });
    setIsCreateDialogOpen(false);

    toast({
      title: "Role Created",
      description: `${role.name} role has been created`,
    });
  };

  const handleEditRole = () => {
    if (!editingRole) return;

    const updatedRoles = roles.map(role => 
      role.id === editingRole.id ? editingRole : role
    );
    setRoles(updatedRoles);
    setIsEditDialogOpen(false);
    setEditingRole(null);

    toast({
      title: "Role Updated",
      description: `${editingRole.name} role has been updated`,
    });
  };

  const handleDeleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (!role) return;

    if (role.isDefault) {
      toast({
        title: "Cannot Delete",
        description: "Default roles cannot be deleted",
        variant: "destructive"
      });
      return;
    }

    if (role.memberCount > 0) {
      toast({
        title: "Cannot Delete",
        description: "Cannot delete roles that are assigned to team members",
        variant: "destructive"
      });
      return;
    }

    setRoles(prev => prev.filter(r => r.id !== roleId));
    
    toast({
      title: "Role Deleted",
      description: `${role.name} role has been deleted`,
    });
  };

  const togglePermission = (permissionId: string, roleData: typeof newRole, setRoleData: (data: typeof newRole) => void) => {
    const hasPermission = roleData.permissions.includes(permissionId);
    const updatedPermissions = hasPermission
      ? roleData.permissions.filter(p => p !== permissionId)
      : [...roleData.permissions, permissionId];
    
    setRoleData({ ...roleData, permissions: updatedPermissions });
  };

  const permissionsByCategory = permissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-semibold">Role Management</h3>
          <p className="text-gray-600">Define roles and permissions for team members</p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Role
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Role</DialogTitle>
              <DialogDescription>
                Define a new role with specific permissions
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="role-name">Role Name</Label>
                <Input
                  id="role-name"
                  value={newRole.name}
                  onChange={(e) => setNewRole(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter role name"
                />
              </div>
              
              <div>
                <Label htmlFor="role-description">Description</Label>
                <Input
                  id="role-description"
                  value={newRole.description}
                  onChange={(e) => setNewRole(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter role description"
                />
              </div>
              
              <div>
                <Label>Permissions</Label>
                <div className="mt-2 space-y-4">
                  {Object.entries(permissionsByCategory).map(([category, categoryPermissions]) => (
                    <Card key={category}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">{category}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {categoryPermissions.map((permission) => (
                          <div key={permission.id} className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{permission.name}</div>
                              <div className="text-sm text-gray-500">{permission.description}</div>
                            </div>
                            <Switch
                              checked={newRole.permissions.includes(permission.id)}
                              onCheckedChange={() => togglePermission(permission.id, newRole, setNewRole)}
                            />
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateRole}>
                Create Role
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Roles & Permissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {role.name}
                        {role.isDefault && (
                          <Badge variant="secondary">Default</Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">{role.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      {role.memberCount}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {role.permissions.length} permissions
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingRole(role);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      {!role.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRole(role.id)}
                          className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Role Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
            <DialogDescription>
              Modify role permissions and settings
            </DialogDescription>
          </DialogHeader>
          
          {editingRole && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-role-name">Role Name</Label>
                <Input
                  id="edit-role-name"
                  value={editingRole.name}
                  onChange={(e) => setEditingRole(prev => prev ? { ...prev, name: e.target.value } : null)}
                  disabled={editingRole.isDefault}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-role-description">Description</Label>
                <Input
                  id="edit-role-description"
                  value={editingRole.description}
                  onChange={(e) => setEditingRole(prev => prev ? { ...prev, description: e.target.value } : null)}
                />
              </div>
              
              <div>
                <Label>Permissions</Label>
                <div className="mt-2 space-y-4">
                  {Object.entries(permissionsByCategory).map(([category, categoryPermissions]) => (
                    <Card key={category}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">{category}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {categoryPermissions.map((permission) => (
                          <div key={permission.id} className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{permission.name}</div>
                              <div className="text-sm text-gray-500">{permission.description}</div>
                            </div>
                            <Switch
                              checked={editingRole.permissions.includes(permission.id)}
                              onCheckedChange={() => {
                                const hasPermission = editingRole.permissions.includes(permission.id);
                                const updatedPermissions = hasPermission
                                  ? editingRole.permissions.filter(p => p !== permission.id)
                                  : [...editingRole.permissions, permission.id];
                                setEditingRole(prev => prev ? { ...prev, permissions: updatedPermissions } : null);
                              }}
                            />
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditRole}>
              Update Role
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
