
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { 
  UserPlus, 
  RotateCcw, 
  UserX, 
  Mail, 
  Phone, 
  Clock,
  Shield,
  Users,
  Settings
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  lastLogin: string;
  status: string;
}

interface ContactsManagementProps {
  contacts: Contact[];
  builderId: string;
}

export const ContactsManagement = ({ contacts, builderId }: ContactsManagementProps) => {
  const [contactList, setContactList] = useState(contacts);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'user'
  });
  const { toast } = useToast();

  const handleResetPassword = (contact: Contact) => {
    toast({
      title: "Password Reset",
      description: `Password reset email sent to ${contact.email}`,
    });
  };

  const handleDisableUser = (contactId: string) => {
    setContactList(prev => 
      prev.map(contact => 
        contact.id === contactId 
          ? { ...contact, status: 'Disabled' }
          : contact
      )
    );
    toast({
      title: "User Disabled",
      description: "User access has been disabled",
    });
  };

  const handleInviteContact = () => {
    if (!newContact.name || !newContact.email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const invite = {
      id: `contact-${Date.now()}`,
      ...newContact,
      lastLogin: 'Never',
      status: 'Pending'
    };

    setContactList(prev => [...prev, invite]);
    setNewContact({ name: '', email: '', phone: '', role: 'user' });
    setInviteDialogOpen(false);
    
    toast({
      title: "Invitation Sent",
      description: `Invitation sent to ${invite.email}`,
    });
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      'Project Manager': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Admin': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Billing': { bg: 'bg-green-100', text: 'text-green-800' },
      'user': { bg: 'bg-gray-100', text: 'text-gray-800' }
    };
    
    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.user;
    return (
      <Badge className={`${config.bg} ${config.text} hover:${config.bg}`}>
        {role}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Active') {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
    }
    if (status === 'Disabled') {
      return <Badge variant="destructive">Disabled</Badge>;
    }
    return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Pending</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Contact Management
            </CardTitle>
            <CardDescription>Manage user access and permissions for this builder</CardDescription>
          </div>
          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Invite Contact
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite New Contact</DialogTitle>
                <DialogDescription>
                  Send an invitation to a new team member for this builder account
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={newContact.name}
                    onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newContact.email}
                    onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={newContact.phone}
                    onChange={(e) => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="Enter phone number"
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={newContact.role} onValueChange={(value) => setNewContact(prev => ({ ...prev, role: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="Project Manager">Project Manager</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Billing">Billing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleInviteContact}>
                    Send Invitation
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Contact Info</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contactList.map((contact) => (
              <TableRow key={contact.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${contact.name}`} />
                      <AvatarFallback>
                        {contact.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{contact.name}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{getRoleBadge(contact.role)}</TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-3 w-3 text-gray-400" />
                      {contact.email}
                    </div>
                    {contact.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-3 w-3 text-gray-400" />
                        {contact.phone}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-3 w-3 text-gray-400" />
                    {contact.lastLogin}
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(contact.status)}</TableCell>
                <TableCell>
                  <div className="flex space-x-1">
                    {contact.status === 'Active' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleResetPassword(contact)}
                          className="flex items-center gap-1"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset Password
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDisableUser(contact.id)}
                          className="flex items-center gap-1 text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <UserX className="h-3 w-3" />
                          Disable
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-blue-800">Role Permissions</span>
          </div>
          <div className="text-sm text-blue-700 space-y-1">
            <div><strong>Admin:</strong> Full access to all features, can invite/remove users</div>
            <div><strong>Project Manager:</strong> Can create projects, view billing, manage documents</div>
            <div><strong>Billing:</strong> Can view billing information and make payments</div>
            <div><strong>User:</strong> Can view assigned projects and submit basic requests</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
