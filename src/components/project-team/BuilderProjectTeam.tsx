
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { TeamMemberCard } from './TeamMemberCard';
import { TeamManagement } from './TeamManagement';
import { TeamMemberActions } from './TeamMemberActions';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Users, 
  Building, 
  UserCog,
  Filter,
  Share
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';

const mockTeamData: { [key: string]: TeamMember[] } = {
  pse: [
    {
      id: 'pm-001',
      name: 'Sarah Chen',
      role: 'Senior Project Manager',
      company: 'Puget Sound Energy',
      email: 'sarah.chen@pse.com',
      phone: '(206) 555-0123',
      status: 'online',
      workingHours: '8:00 AM - 5:00 PM',
      projects: ['PRJ-2025-001', 'PRJ-2025-003'],
      expertise: ['Project Management', 'Electrical Systems', 'Permit Coordination'],
      responsibilities: ['Project oversight', 'Client communication', 'Timeline management'],
      territory: 'North Seattle',
      preferredContactMethod: 'email'
    },
    {
      id: 'eng-001',
      name: 'Michael Rodriguez',
      role: 'Gas Engineer',
      company: 'Puget Sound Energy',
      email: 'michael.rodriguez@pse.com',
      phone: '(206) 555-0124',
      status: 'busy',
      workingHours: '7:00 AM - 4:00 PM',
      projects: ['PRJ-2025-001', 'PRJ-2025-002'],
      expertise: ['Gas Systems', 'Safety Protocols', 'Load Calculations'],
      responsibilities: ['Technical review', 'Safety inspections', 'Engineering approval'],
      territory: 'King County',
      preferredContactMethod: 'phone'
    },
    {
      id: 'insp-001',
      name: 'Lisa Thompson',
      role: 'Field Inspector',
      company: 'Puget Sound Energy',
      email: 'lisa.thompson@pse.com',
      phone: '(206) 555-0125',
      status: 'offline',
      workingHours: '6:00 AM - 3:00 PM',
      projects: ['PRJ-2025-001'],
      expertise: ['Field Inspection', 'Safety Compliance', 'Quality Assurance'],
      responsibilities: ['Site inspections', 'Compliance verification', 'Progress reporting'],
      territory: 'Eastside',
      lastSeen: '2 hours ago',
      emergencyContact: true,
      preferredContactMethod: 'phone'
    }
  ],
  builder: [
    {
      id: 'bpm-001',
      name: 'David Park',
      role: 'Construction Manager',
      company: 'Westlake Development',
      email: 'david.park@westlakedev.com',
      phone: '(425) 555-0201',
      status: 'online',
      workingHours: '7:00 AM - 6:00 PM',
      projects: ['PRJ-2025-001'],
      expertise: ['Construction Management', 'Scheduling', 'Team Coordination'],
      responsibilities: ['Site management', 'Crew coordination', 'Progress tracking'],
      preferredContactMethod: 'phone'
    },
    {
      id: 'cont-001',
      name: 'Jennifer Walsh',
      role: 'Site Supervisor',
      company: 'Walsh Construction',
      email: 'jennifer@walshconst.com',
      phone: '(425) 555-0202',
      status: 'online',
      workingHours: '6:30 AM - 5:30 PM',
      projects: ['PRJ-2025-001', 'PRJ-2025-003'],
      expertise: ['Site Safety', 'Quality Control', 'Team Leadership'],
      responsibilities: ['Daily oversight', 'Safety enforcement', 'Quality checks'],
      emergencyContact: true,
      preferredContactMethod: 'phone'
    }
  ],
  external: [
    {
      id: 'permit-001',
      name: 'Robert Kim',
      role: 'Permit Coordinator',
      company: 'City of Seattle',
      email: 'robert.kim@seattle.gov',
      phone: '(206) 555-0301',
      status: 'offline',
      workingHours: '8:00 AM - 4:30 PM',
      projects: ['PRJ-2025-001'],
      expertise: ['Permit Processing', 'Code Compliance', 'Municipal Relations'],
      responsibilities: ['Permit review', 'Code verification', 'Approval processing'],
      territory: 'Seattle Municipal',
      lastSeen: '1 day ago',
      preferredContactMethod: 'email'
    },
    {
      id: 'util-001',
      name: 'Amanda Foster',
      role: 'Utility Coordinator',
      company: 'Seattle Public Utilities',
      email: 'amanda.foster@seattle.gov',
      phone: '(206) 555-0302',
      status: 'online',
      workingHours: '8:30 AM - 5:00 PM',
      projects: ['PRJ-2025-001'],
      expertise: ['Utility Coordination', 'Infrastructure Planning', 'Scheduling'],
      responsibilities: ['Utility scheduling', 'Resource coordination', 'Timeline management'],
      territory: 'Seattle Metro',
      preferredContactMethod: 'email'
    }
  ]
};

const TeamSection: React.FC<{ 
  title: string; 
  icon: React.ReactNode; 
  members: TeamMember[];
  color: string;
  onContactAction: (action: string, member: TeamMember) => void;
}> = ({ title, icon, members, color, onContactAction }) => {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className={`p-2 rounded-lg ${color}`}>
            {icon}
          </div>
          {title}
          <Badge variant="secondary" className="ml-auto">
            {members.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {members.map((member) => (
          <div key={member.id} className="relative">
            <TeamMemberCard 
              member={member}
              onCall={(member) => onContactAction('call', member)}
              onEmail={(member) => onContactAction('email', member)}
              onMessage={(member) => onContactAction('message', member)}
            />
            
            {/* Enhanced Actions Overlay */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <TeamMemberActions
                member={member}
                triggerElement={
                  <Button variant="outline" size="sm" className="bg-white shadow-md">
                    <Share className="h-3 w-3 mr-1" />
                    Actions
                  </Button>
                }
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export const BuilderProjectTeam: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [teamData, setTeamData] = useState(mockTeamData);
  const [isTeamManagementOpen, setIsTeamManagementOpen] = useState(false);
  const { toast } = useToast();

  const allTeamMembers = [...teamData.pse, ...teamData.builder, ...teamData.external];

  const handleContactAction = (action: string, member: TeamMember) => {
    switch (action) {
      case 'call':
        toast({
          title: "Initiating Call",
          description: `Calling ${member.name} at ${member.phone}`,
        });
        break;
      case 'email':
        toast({
          title: "Opening Email",
          description: `Composing email to ${member.name}`,
        });
        break;
      case 'message':
        // Navigate to Messages page with selected member
        window.location.href = '/messages';
        toast({
          title: "Opening Messages",
          description: `Redirecting to Messages to chat with ${member.name}`,
        });
        break;
    }
  };

  const handleTeamUpdate = (updatedMembers: TeamMember[]) => {
    // Update only builder team members since this is the builder portal
    setTeamData(prev => ({
      ...prev,
      builder: updatedMembers
    }));
  };

  const filterMembers = (members: TeamMember[]) => {
    let filtered = members;
    
    if (searchQuery) {
      filtered = filtered.filter(member => 
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.expertise?.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(member => member.status === statusFilter);
    }
    
    return filtered;
  };

  const getTeamStats = () => {
    return {
      total: allTeamMembers.length,
      online: allTeamMembers.filter(m => m.status === 'online').length,
      emergency: allTeamMembers.filter(m => m.emergencyContact).length
    };
  };

  const stats = getTeamStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Project Team</h2>
          <p className="text-gray-600">
            Manage and communicate with your project team members
          </p>
          <div className="flex gap-4 mt-2">
            <span className="text-sm text-gray-500">
              Total: <span className="font-medium">{stats.total}</span>
            </span>
            <span className="text-sm text-gray-500">
              Online: <span className="font-medium text-green-600">{stats.online}</span>
            </span>
            <span className="text-sm text-gray-500">
              Emergency Contacts: <span className="font-medium text-red-600">{stats.emergency}</span>
            </span>
          </div>
        </div>
        
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name, role, or expertise..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Dialog open={isTeamManagementOpen} onOpenChange={setIsTeamManagementOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <UserCog className="h-4 w-4 mr-2" />
                Manage Team
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
              <DialogHeader>
                <DialogTitle>Team Management</DialogTitle>
              </DialogHeader>
              <div className="overflow-y-auto max-h-[80vh]">
                <TeamManagement 
                  teamMembers={teamData.builder} 
                  onTeamUpdate={handleTeamUpdate}
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          <TeamSection
            title="PSE Team"
            icon={<Building className="h-5 w-5 text-white" />}
            members={filterMembers(teamData.pse)}
            color="bg-pse-blue"
            onContactAction={handleContactAction}
          />
          
          <TeamSection
            title="Builder Team"
            icon={<Users className="h-5 w-5 text-white" />}
            members={filterMembers(teamData.builder)}
            color="bg-orange-500"
            onContactAction={handleContactAction}
          />
          
          <TeamSection
            title="External Contacts"
            icon={<UserCog className="h-5 w-5 text-white" />}
            members={filterMembers(teamData.external)}
            color="bg-purple-500"
            onContactAction={handleContactAction}
          />
        </div>
      </div>
    </div>
  );
};
