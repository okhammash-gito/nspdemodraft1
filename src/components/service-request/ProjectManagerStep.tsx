
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Building, ArrowLeft, ArrowRight, Users } from 'lucide-react';
import { ProjectManager, Contact } from '@/types/contact';
import { TeamMember } from '@/types/teamMember';
import { TeamMemberSelector } from './TeamMemberSelector';
import { QuickAddTeamMemberDialog } from './QuickAddTeamMemberDialog';
import { FloatingActionBar } from './FloatingActionBar';

interface ProjectManagerStepProps {
  builderProjectManager: ProjectManager | null;
  pseProjectManager: ProjectManager | null;
  contacts: Contact[];
  onBuilderPMChange: (pm: ProjectManager) => void;
  onContactAdd: (contact: Contact) => void;
  onContactUpdate: (contactId: string, contact: Contact) => void;
  onNext: () => void;
  onBack: () => void;
}

// Mock team members data - in a real app, this would come from props or context
const mockTeamMembers: TeamMember[] = [
  {
    id: 'tm1',
    name: 'John Mitchell',
    role: 'Project Manager',
    company: 'ABC Construction',
    email: 'john.mitchell@abcconstruction.com',
    phone: '(555) 123-4567',
    status: 'online',
    workingHours: '7:00 AM - 5:00 PM',
    projects: ['Project A', 'Project B'],
    expertise: ['Project Management', 'Construction', 'Safety'],
    territory: 'North Seattle'
  },
  {
    id: 'tm2',
    name: 'Sarah Johnson',
    role: 'Construction Manager',
    company: 'ABC Construction',
    email: 'sarah.johnson@abcconstruction.com',
    phone: '(555) 234-5678',
    status: 'busy',
    workingHours: '6:00 AM - 4:00 PM',
    projects: ['Project C'],
    expertise: ['Construction Management', 'Quality Control'],
    territory: 'South Seattle'
  },
  {
    id: 'tm3',
    name: 'Mike Rodriguez',
    role: 'Site Supervisor',
    company: 'ABC Construction',
    email: 'mike.rodriguez@abcconstruction.com',
    phone: '(555) 345-6789',
    status: 'offline',
    workingHours: '7:00 AM - 5:00 PM',
    projects: ['Project A'],
    expertise: ['Site Supervision', 'Safety Management'],
    territory: 'East Seattle'
  }
];

const ProjectManagerStep: React.FC<ProjectManagerStepProps> = ({
  builderProjectManager,
  pseProjectManager,
  contacts,
  onBuilderPMChange,
  onContactAdd,
  onContactUpdate,
  onNext,
  onBack
}) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(mockTeamMembers);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Ensure contacts is always an array with proper typing and safe rendering
  console.log('Raw contacts received:', contacts);
  console.log('Type of contacts:', typeof contacts);
  console.log('Is contacts an array?', Array.isArray(contacts));
  
  const contactsArray: Contact[] = Array.isArray(contacts) 
    ? contacts.filter(contact => contact && typeof contact === 'object' && 'id' in contact && contact.id)
    : (contacts && typeof contacts === 'object' ? Object.values(contacts).filter((contact): contact is Contact => contact && typeof contact === 'object' && 'id' in contact && typeof (contact as any).id === 'string') : []);
    
  console.log('Processed contactsArray:', contactsArray);
  console.log('contactsArray length:', contactsArray.length);

  const handleAddTeamMember = (newMember: TeamMember) => {
    setTeamMembers(prev => [...prev, newMember]);
    
    // Also add to contacts if not already there
    const newContact: Contact = {
      id: newMember.id,
      name: newMember.name,
      email: newMember.email,
      phone: newMember.phone,
      role: newMember.role,
      company: newMember.company,
      isEmergencyContact: false
    };
    onContactAdd(newContact);
  };

  // Helper function to safely render text values
  const safeRender = (value: any): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value.toString();
    return '';
  };

  const isFormValid = builderProjectManager?.name && 
                     builderProjectManager?.email && 
                     builderProjectManager?.company;

  return (
    <div className="pb-24 w-full max-w-full overflow-hidden">
      <div className="space-y-6 max-w-full">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Project Management & Contacts</h2>
          <p className="text-gray-600">
            Assign project managers and key contacts for this service request
          </p>
        </div>

        {/* PSE Project Manager (Auto-assigned) */}
        <Card className="w-full max-w-full overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              PSE Project Manager
            </CardTitle>
            <CardDescription>
              Automatically assigned based on service area and project type
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pseProjectManager ? (
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50 w-full overflow-hidden">
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{safeRender(pseProjectManager.name)}</p>
                  <p className="text-sm text-muted-foreground truncate">{safeRender(pseProjectManager.email)}</p>
                  <p className="text-sm text-muted-foreground truncate">{safeRender(pseProjectManager.phone)}</p>
                </div>
                <Badge variant="secondary" className="shrink-0 ml-2">Auto-assigned</Badge>
              </div>
            ) : (
              <p className="text-muted-foreground">Will be assigned after submission</p>
            )}
          </CardContent>
        </Card>

        {/* Builder Project Manager */}
        <Card className="w-full max-w-full overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Builder Project Manager
            </CardTitle>
            <CardDescription>
              Select from your team or add a new project manager
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <TeamMemberSelector
              label="Project Manager"
              selectedMember={builderProjectManager}
              teamMembers={teamMembers}
              roleFilter={['Project Manager', 'Construction Manager']}
              onSelect={onBuilderPMChange}
              onAddNew={() => setShowQuickAdd(true)}
              placeholder="Select project manager from team"
              required
            />
          </CardContent>
        </Card>

        {/* Additional Contacts */}
        <Card className="w-full max-w-full overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Additional Project Contacts
            </CardTitle>
            <CardDescription>
              Other key contacts for this project (Site Supervisors, Safety Managers, etc.)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Contacts */}
            {contactsArray && contactsArray.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium">Current Contacts</h4>
                <div className="space-y-2">
                  {contactsArray.map((contact, index) => {
                    console.log(`Rendering contact ${index}:`, contact);
                    if (!contact || typeof contact !== 'object') {
                      console.warn(`Invalid contact at index ${index}:`, contact);
                      return null;
                    }
                    return (
                      <div key={contact.id || `contact-${index}`} className="flex items-center justify-between p-3 border rounded-lg w-full overflow-hidden">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{safeRender(contact.name)}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {safeRender(contact.role)} • {safeRender(contact.email)}
                          </p>
                          {contact.phone && <p className="text-sm text-muted-foreground truncate">{safeRender(contact.phone)}</p>}
                        </div>
                        <Badge variant="outline" className="shrink-0 ml-2">{safeRender(contact.role)}</Badge>
                      </div>
                    );
                  })}
                </div>
                <Separator />
              </div>
            )}

            {/* Add from Team */}
            <div className="space-y-4">
              <TeamMemberSelector
                label="Add Team Member as Contact"
                selectedMember={null}
                teamMembers={teamMembers.filter(tm => !contactsArray.some(c => c.id === tm.id))}
                onSelect={(pm) => {
                  const contact: Contact = {
                    id: pm.id,
                    name: pm.name,
                    email: pm.email,
                    phone: pm.phone,
                    role: teamMembers.find(tm => tm.id === pm.id)?.role || 'Project Contact',
                    company: pm.company,
                    isEmergencyContact: false
                  };
                  onContactAdd(contact);
                }}
                onAddNew={() => setShowQuickAdd(true)}
                placeholder="Select team member to add as contact"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Add Dialog */}
      <QuickAddTeamMemberDialog
        isOpen={showQuickAdd}
        onOpenChange={setShowQuickAdd}
        onAddMember={handleAddTeamMember}
        onSelectAsProjectManager={onBuilderPMChange}
      />

      <FloatingActionBar
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!isFormValid}
      />
    </div>
  );
};

export default ProjectManagerStep;
