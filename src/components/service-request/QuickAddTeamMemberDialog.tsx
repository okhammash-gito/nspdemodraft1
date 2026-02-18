
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, UserPlus } from 'lucide-react';
import { TeamMember } from '@/types/teamMember';
import { ProjectManager } from '@/types/contact';

interface QuickAddTeamMemberDialogProps {
  trigger?: React.ReactNode;
  onAddMember: (member: TeamMember) => void;
  onSelectAsProjectManager?: (pm: ProjectManager) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const QuickAddTeamMemberDialog: React.FC<QuickAddTeamMemberDialogProps> = ({
  trigger,
  onAddMember,
  onSelectAsProjectManager,
  isOpen,
  onOpenChange
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    company: '',
    expertise: [] as string[],
    territory: ''
  });

  const [useAsProjectManager, setUseAsProjectManager] = useState(false);

  const roleOptions = [
    'Project Manager',
    'Construction Manager', 
    'Site Supervisor',
    'Safety Manager',
    'Billing Contact',
    'Project Coordinator',
    'Emergency Contact',
    'Other'
  ];

  const expertiseOptions = [
    'Project Management',
    'Construction',
    'Safety',
    'Quality Control',
    'Scheduling',
    'Budget Management',
    'Permit Coordination',
    'Inspection Management'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newTeamMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      company: formData.company,
      status: 'offline',
      workingHours: '8:00 AM - 5:00 PM',
      projects: [],
      expertise: formData.expertise,
      territory: formData.territory
    };

    onAddMember(newTeamMember);

    if (useAsProjectManager && onSelectAsProjectManager) {
      const projectManager: ProjectManager = {
        id: newTeamMember.id,
        name: newTeamMember.name,
        email: newTeamMember.email,
        phone: newTeamMember.phone,
        company: newTeamMember.company,
        territory: newTeamMember.territory,
        experience: newTeamMember.expertise?.join(', ')
      };
      onSelectAsProjectManager(projectManager);
    }

    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: '',
      company: '',
      expertise: [],
      territory: ''
    });
    setUseAsProjectManager(false);
    
    if (onOpenChange) {
      onOpenChange(false);
    }
  };

  const handleExpertiseToggle = (expertise: string) => {
    setFormData(prev => ({
      ...prev,
      expertise: prev.expertise.includes(expertise)
        ? prev.expertise.filter(e => e !== expertise)
        : [...prev.expertise, expertise]
    }));
  };

  const isFormValid = formData.name && formData.email && formData.role && formData.company;

  const dialogContent = (
    <DialogContent className="max-w-2xl bg-white">
      <DialogHeader>
        <DialogTitle className="flex items-center">
          <UserPlus className="w-5 h-5 mr-2" />
          Add New Team Member
        </DialogTitle>
        <DialogDescription>
          Add a new team member to your project team
        </DialogDescription>
      </DialogHeader>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter full name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="company">Company *</Label>
            <Input
              id="company"
              value={formData.company}
              onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
              placeholder="Enter company name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="Enter email address"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="Enter phone number"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="role">Role *</Label>
            <Select value={formData.role} onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 shadow-lg z-50">
                {roleOptions.map((role) => (
                  <SelectItem key={role} value={role}>{role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="territory">Territory/Area</Label>
            <Input
              id="territory"
              value={formData.territory}
              onChange={(e) => setFormData(prev => ({ ...prev, territory: e.target.value }))}
              placeholder="Enter territory or area"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label>Expertise Areas</Label>
          <div className="flex flex-wrap gap-2">
            {expertiseOptions.map((expertise) => (
              <Badge
                key={expertise}
                variant={formData.expertise.includes(expertise) ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => handleExpertiseToggle(expertise)}
              >
                {expertise}
              </Badge>
            ))}
          </div>
        </div>

        {onSelectAsProjectManager && (
          <div className="flex items-center space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <input
              type="checkbox"
              id="useAsProjectManager"
              checked={useAsProjectManager}
              onChange={(e) => setUseAsProjectManager(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="useAsProjectManager" className="text-sm">
              Use this person as the Project Manager for this service request
            </Label>
          </div>
        )}
        
        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange?.(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isFormValid}>
            Add Team Member
          </Button>
        </div>
      </form>
    </DialogContent>
  );

  if (trigger) {
    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {dialogContent}
    </Dialog>
  );
};
