
import React, { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Plus, Phone, Mail, MessageCircle } from 'lucide-react';
import { TeamMember } from '@/types/teamMember';
import { Contact, ProjectManager } from '@/types/contact';

interface TeamMemberSelectorProps {
  label: string;
  selectedMember?: ProjectManager | null;
  teamMembers: TeamMember[];
  roleFilter?: string[];
  onSelect: (member: ProjectManager) => void;
  onAddNew: () => void;
  placeholder?: string;
  required?: boolean;
}

export const TeamMemberSelector: React.FC<TeamMemberSelectorProps> = ({
  label,
  selectedMember,
  teamMembers,
  roleFilter,
  onSelect,
  onAddNew,
  placeholder = "Select team member",
  required = false
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const filteredMembers = roleFilter 
    ? teamMembers.filter(member => 
        roleFilter.some(role => 
          member.role.toLowerCase().includes(role.toLowerCase()) ||
          member.expertise?.some(exp => exp.toLowerCase().includes(role.toLowerCase()))
        )
      )
    : teamMembers;

  const convertToProjectManager = (teamMember: TeamMember): ProjectManager => ({
    id: teamMember.id,
    name: teamMember.name,
    email: teamMember.email,
    phone: teamMember.phone,
    company: teamMember.company,
    territory: teamMember.territory,
    experience: teamMember.expertise?.join(', ')
  });

  const handleSelect = (memberId: string) => {
    const selectedTeamMember = filteredMembers.find(member => member.id === memberId);
    if (selectedTeamMember) {
      onSelect(convertToProjectManager(selectedTeamMember));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddNew}
          className="text-xs shrink-0"
        >
          <Plus className="w-3 h-3 mr-1" />
          Add New
        </Button>
      </div>

      <Select value={selectedMember?.id || ''} onValueChange={handleSelect}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-white border border-gray-200 shadow-lg z-50 max-w-sm">
          {filteredMembers.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No team members found for this role
            </div>
          ) : (
            filteredMembers.map((member) => (
              <SelectItem key={member.id} value={member.id} className="p-0">
                <div className="flex items-center space-x-3 p-2 w-full hover:bg-gray-50 max-w-full">
                  <div className="relative shrink-0">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback className="text-xs">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(member.status)}`} />
                  </div>
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {member.name}
                      </p>
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {member.role}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{member.company}</p>
                    <p className="text-xs text-gray-400 truncate">{member.email}</p>
                  </div>
                </div>
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>

      {selectedMember && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg w-full overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <Avatar className="w-10 h-10 shrink-0">
                <AvatarFallback>
                  {selectedMember.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900 truncate">{selectedMember.name}</p>
                <p className="text-sm text-gray-600 truncate">{selectedMember.company}</p>
                <div className="flex flex-col gap-1 mt-1">
                  <span className="text-xs text-gray-500 flex items-center truncate">
                    <Mail className="w-3 h-3 mr-1 shrink-0" />
                    <span className="truncate">{selectedMember.email}</span>
                  </span>
                  <span className="text-xs text-gray-500 flex items-center truncate">
                    <Phone className="w-3 h-3 mr-1 shrink-0" />
                    <span className="truncate">{selectedMember.phone}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex space-x-1 shrink-0">
              <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                <Phone className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                <Mail className="w-3 h-3" />
              </Button>
              <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                <MessageCircle className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
