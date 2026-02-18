
import React, { useState } from 'react';
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { PSEMessageCenter } from '@/components/messaging/PSEMessageCenter';
import { TeamMember } from '@/types/teamMember';

const mockPSETeam: TeamMember[] = [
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
];

const mockBuilderTeam: TeamMember[] = [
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
];

const PSEMessages: React.FC = () => {
  const [selectedMemberForChat, setSelectedMemberForChat] = useState<TeamMember | null>(null);
  
  const allTeamMembers = [...mockPSETeam, ...mockBuilderTeam];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">PSE Messages</h1>
                <p className="text-gray-600">
                  Communicate with PSE team members and external builders
                </p>
              </div>
              
              <PSEMessageCenter 
                pseTeamMembers={mockPSETeam}
                builderTeamMembers={mockBuilderTeam}
                selectedMember={selectedMemberForChat}
              />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default PSEMessages;
