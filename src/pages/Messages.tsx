
import React, { useState } from 'react';
import { BuilderHeader } from '@/components/BuilderHeader';
import { BuilderSidebar } from '@/components/BuilderSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { TeamCommunication } from '@/components/project-team/TeamCommunication';
import { CrossTeamMessaging } from '@/components/messaging/CrossTeamMessaging';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeamMember } from '@/types/teamMember';

const mockTeamData: TeamMember[] = [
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
  },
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
  },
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
];

const Messages: React.FC = () => {
  const [selectedMemberForChat, setSelectedMemberForChat] = useState<TeamMember | null>(null);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <BuilderSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <BuilderHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50">
            <div className="h-full">
              <div className="p-4 md:p-6 border-b bg-white">
                <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
                <p className="text-gray-600">
                  Enhanced cross-team messaging and collaboration
                </p>
              </div>
              
              <div className="h-full">
                <Tabs defaultValue="conversation" className="h-full">
                  <div className="px-4 md:px-6 pt-4 bg-white border-b">
                    <TabsList className="grid w-full max-w-md grid-cols-2">
                      <TabsTrigger value="conversation">Conversation</TabsTrigger>
                      <TabsTrigger value="cross-team">Cross-Team Messaging</TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="conversation" className="h-full mt-0">
                    <div className="p-4 md:p-6">
                      <TeamCommunication 
                        teamMembers={mockTeamData} 
                        selectedMember={selectedMemberForChat}
                      />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="cross-team" className="h-full mt-0">
                    <div className="h-full">
                      <CrossTeamMessaging />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Messages;
