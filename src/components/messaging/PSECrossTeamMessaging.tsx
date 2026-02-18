
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Send, 
  Users, 
  Building, 
  Paperclip,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';
import { MessageTemplate } from '@/types/message';

interface PSECrossTeamMessagingProps {
  pseTeamMembers: TeamMember[];
  builderTeamMembers: TeamMember[];
}

const pseMessageTemplates: MessageTemplate[] = [
  {
    id: 'pse-template-001',
    name: 'Engineering Review Request',
    category: 'Engineering',
    subject: 'Engineering Review Required - {projectName}',
    content: 'Hi {recipientName},\n\nPlease review the engineering documents for {projectName}. The application is ready for your technical assessment.\n\nProject Details:\n- Project ID: {projectId}\n- Service Type: {serviceType}\n- Priority: {priority}\n\nDocuments are available in the project portal. Please let me know if you need any additional information.\n\nBest regards,',
    variables: ['projectName', 'recipientName', 'projectId', 'serviceType', 'priority'],
    department: 'Engineering',
    isDefault: true
  },
  {
    id: 'pse-template-002',
    name: 'Builder Status Update',
    category: 'Project Management',
    subject: 'Project Status Update - {projectName}',
    content: 'Hello {recipientName},\n\nI wanted to provide you with an update on {projectName}:\n\nCurrent Status: {currentStatus}\nNext Milestone: {nextMilestone}\nScheduled Date: {scheduledDate}\n\nPlease let me know if you have any questions or concerns.\n\nRegards,',
    variables: ['projectName', 'recipientName', 'currentStatus', 'nextMilestone', 'scheduledDate'],
    department: 'Project Management',
    isDefault: true
  },
  {
    id: 'pse-template-003',
    name: 'Inspection Coordination',
    category: 'Inspection',
    subject: 'Inspection Coordination - {projectName}',
    content: 'Hi {recipientName},\n\nWe need to coordinate the inspection for {projectName}.\n\nInspection Type: {inspectionType}\nProposed Date: {proposedDate}\nLocation: {location}\nContact Person: {contactPerson}\n\nPlease confirm your availability and let me know if any adjustments are needed.\n\nBest regards,',
    variables: ['projectName', 'recipientName', 'inspectionType', 'proposedDate', 'location', 'contactPerson'],
    department: 'Inspection',
    isDefault: true
  }
];

// Mock projects data - in real app this would come from API
const mockProjects = [
  {
    id: 'PRJ-2025-001',
    name: 'Westlake Residences',
    builderId: 'bpm-001',
    builderName: 'David Park',
    pseTeamIds: ['pm-001', 'eng-001', 'insp-001'],
    builderTeamIds: ['bpm-001', 'cont-001']
  },
  {
    id: 'PRJ-2025-002',
    name: 'Pine Ridge Estates',
    builderId: 'bpm-001',
    builderName: 'David Park',
    pseTeamIds: ['pm-001', 'eng-001'],
    builderTeamIds: ['bpm-001']
  },
  {
    id: 'PRJ-2025-003',
    name: 'Cascade View Homes',
    builderId: 'cont-001',
    builderName: 'Jennifer Walsh',
    pseTeamIds: ['pm-001', 'insp-001'],
    builderTeamIds: ['cont-001']
  }
];

export const PSECrossTeamMessaging: React.FC<PSECrossTeamMessagingProps> = ({
  pseTeamMembers,
  builderTeamMembers
}) => {
  const [selectedBuilder, setSelectedBuilder] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedPSEMembers, setSelectedPSEMembers] = useState<string[]>([]);
  const [selectedBuilderMembers, setSelectedBuilderMembers] = useState<string[]>([]);
  const [messageSubject, setMessageSubject] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [messagePriority, setMessagePriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [messageCategory, setMessageCategory] = useState<'urgent' | 'project-update' | 'question' | 'approval' | 'safety' | 'general'>('general');
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);
  const { toast } = useToast();

  // Get unique builders from builderTeamMembers
  const uniqueBuilders = builderTeamMembers.reduce((acc, member) => {
    if (!acc.find(b => b.company === member.company)) {
      acc.push({
        id: member.id,
        name: member.name,
        company: member.company
      });
    }
    return acc;
  }, [] as { id: string; name: string; company: string }[]);

  // Get projects for selected builder
  const availableProjects = selectedBuilder 
    ? mockProjects.filter(project => project.builderId === selectedBuilder)
    : [];

  // Get team members for selected project
  const currentProject = mockProjects.find(p => p.id === selectedProject);
  const availablePSEMembers = currentProject 
    ? pseTeamMembers.filter(member => currentProject.pseTeamIds.includes(member.id))
    : [];
  const availableBuilderMembers = currentProject 
    ? builderTeamMembers.filter(member => currentProject.builderTeamIds.includes(member.id))
    : [];

  const handleSendMessage = () => {
    const totalRecipients = selectedPSEMembers.length + selectedBuilderMembers.length;
    
    if (!messageSubject.trim() || !messageContent.trim() || totalRecipients === 0 || !selectedProject) {
      toast({
        title: "Error",
        description: "Please complete all steps and select recipients",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Message Sent Successfully",
      description: `Message sent to ${totalRecipients} recipient${totalRecipients > 1 ? 's' : ''} for ${currentProject?.name}`,
    });

    // Reset form
    setSelectedBuilder('');
    setSelectedProject('');
    setSelectedPSEMembers([]);
    setSelectedBuilderMembers([]);
    setMessageSubject('');
    setMessageContent('');
    setSelectedTemplate(null);
  };

  const handleTemplateSelect = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setMessageSubject(template.subject.replace('{projectName}', currentProject?.name || ''));
    setMessageContent(template.content);
    setMessageCategory(template.category.toLowerCase() as any);
  };

  const togglePSEMember = (memberId: string) => {
    setSelectedPSEMembers(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const toggleBuilderMember = (memberId: string) => {
    setSelectedBuilderMembers(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  // Reset downstream selections when builder changes
  const handleBuilderChange = (builderId: string) => {
    setSelectedBuilder(builderId);
    setSelectedProject('');
    setSelectedPSEMembers([]);
    setSelectedBuilderMembers([]);
  };

  // Reset team selections when project changes
  const handleProjectChange = (projectId: string) => {
    setSelectedProject(projectId);
    setSelectedPSEMembers([]);
    setSelectedBuilderMembers([]);
  };

  return (
    <div className="h-full p-6 bg-white overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Send className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold">New Message</h2>
            <p className="text-sm text-gray-600">Follow the steps to send messages to project team members</p>
          </div>
        </div>

        {/* Step-by-step flow */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {/* Step 1: Select Builder */}
          <Card className={`${selectedBuilder ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">1</span>
                Select Builder
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedBuilder} onValueChange={handleBuilderChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a builder..." />
                </SelectTrigger>
                <SelectContent>
                  {uniqueBuilders.map((builder) => (
                    <SelectItem key={builder.id} value={builder.id}>
                      <div>
                        <div className="font-medium">{builder.name}</div>
                        <div className="text-xs text-gray-500">{builder.company}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Step 2: Select Project */}
          <Card className={`${selectedProject ? 'border-green-500 bg-green-50' : selectedBuilder ? 'border-blue-200' : 'border-gray-200 opacity-50'}`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full ${selectedBuilder ? 'bg-blue-500' : 'bg-gray-300'} text-white text-xs flex items-center justify-center`}>2</span>
                Select Project
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select 
                value={selectedProject} 
                onValueChange={handleProjectChange}
                disabled={!selectedBuilder}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedBuilder ? "Choose a project..." : "Select builder first"} />
                </SelectTrigger>
                <SelectContent>
                  {availableProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div>
                        <div className="font-medium">{project.name}</div>
                        <div className="text-xs text-gray-500">{project.id}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Step 3: Team Selection Indicator */}
          <Card className={`${selectedPSEMembers.length > 0 || selectedBuilderMembers.length > 0 ? 'border-green-500 bg-green-50' : selectedProject ? 'border-blue-200' : 'border-gray-200 opacity-50'}`}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full ${selectedProject ? 'bg-blue-500' : 'bg-gray-300'} text-white text-xs flex items-center justify-center`}>3</span>
                Select Team Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600">
                {selectedProject 
                  ? `${selectedPSEMembers.length + selectedBuilderMembers.length} member${selectedPSEMembers.length + selectedBuilderMembers.length !== 1 ? 's' : ''} selected`
                  : "Select project first"
                }
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Team Member Selection - Only show if project is selected */}
        {selectedProject && (
          <div>
            <label className="text-sm font-medium mb-3 block">Select Team Members for {currentProject?.name}</label>
            <Tabs defaultValue="pse" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="pse" className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  PSE Team ({availablePSEMembers.length})
                </TabsTrigger>
                <TabsTrigger value="builder" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Builder Team ({availableBuilderMembers.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pse" className="space-y-2">
                <div className="border rounded-lg p-4 max-h-48 overflow-y-auto bg-gray-50">
                  {availablePSEMembers.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No PSE team members assigned to this project</p>
                  ) : (
                    availablePSEMembers.map((member) => (
                      <div key={member.id} className="flex items-center space-x-3 py-2 hover:bg-white rounded px-2">
                        <Checkbox
                          id={`pse-${member.id}`}
                          checked={selectedPSEMembers.includes(member.id)}
                          onCheckedChange={() => togglePSEMember(member.id)}
                        />
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback className="text-xs">{getInitials(member.name)}</AvatarFallback>
                        </Avatar>
                        <label htmlFor={`pse-${member.id}`} className="text-sm cursor-pointer flex-1">
                          <div className="font-medium">{member.name}</div>
                          <div className="text-xs text-gray-500">{member.role}</div>
                        </label>
                        <div className={`w-2 h-2 rounded-full ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                      </div>
                    ))
                  )}
                </div>
                {selectedPSEMembers.length > 0 && (
                  <p className="text-sm text-gray-600">
                    {selectedPSEMembers.length} PSE team member{selectedPSEMembers.length > 1 ? 's' : ''} selected
                  </p>
                )}
              </TabsContent>

              <TabsContent value="builder" className="space-y-2">
                <div className="border rounded-lg p-4 max-h-48 overflow-y-auto bg-gray-50">
                  {availableBuilderMembers.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No builder team members assigned to this project</p>
                  ) : (
                    availableBuilderMembers.map((member) => (
                      <div key={member.id} className="flex items-center space-x-3 py-2 hover:bg-white rounded px-2">
                        <Checkbox
                          id={`builder-${member.id}`}
                          checked={selectedBuilderMembers.includes(member.id)}
                          onCheckedChange={() => toggleBuilderMember(member.id)}
                        />
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback className="text-xs">{getInitials(member.name)}</AvatarFallback>
                        </Avatar>
                        <label htmlFor={`builder-${member.id}`} className="text-sm cursor-pointer flex-1">
                          <div className="font-medium">{member.name}</div>
                          <div className="text-xs text-gray-500">{member.company}</div>
                        </label>
                        <div className={`w-2 h-2 rounded-full ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                      </div>
                    ))
                  )}
                </div>
                {selectedBuilderMembers.length > 0 && (
                  <p className="text-sm text-gray-600">
                    {selectedBuilderMembers.length} builder{selectedBuilderMembers.length > 1 ? 's' : ''} selected
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Quick Templates - Only show if project is selected */}
        {selectedProject && (
          <div>
            <label className="text-sm font-medium mb-3 block">Quick Templates</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {pseMessageTemplates.map((template) => (
                <Button
                  key={template.id}
                  variant={selectedTemplate?.id === template.id ? "default" : "outline"}
                  onClick={() => handleTemplateSelect(template)}
                  className="h-auto p-4 justify-start"
                >
                  <div className="text-left">
                    <div className="font-medium text-sm">{template.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{template.category}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Message Settings - Only show if project is selected */}
        {selectedProject && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Priority</label>
                <Select value={messagePriority} onValueChange={(value: any) => setMessagePriority(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        Urgent
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select value={messageCategory} onValueChange={(value: any) => setMessageCategory(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="project-update">Project Update</SelectItem>
                    <SelectItem value="question">Question</SelectItem>
                    <SelectItem value="approval">Approval Request</SelectItem>
                    <SelectItem value="safety">Safety</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Message Content */}
            <div>
              <label className="text-sm font-medium mb-2 block">Subject</label>
              <Input
                value={messageSubject}
                onChange={(e) => setMessageSubject(e.target.value)}
                placeholder="Enter message subject"
                className="w-full"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Message</label>
              <Textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Type your message here..."
                className="min-h-[120px] w-full"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-6 border-t">
              <div className="flex items-center gap-4">
                <Button type="button" variant="outline" size="sm">
                  <Paperclip className="h-4 w-4 mr-2" />
                  Attach File
                </Button>

                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getPriorityColor(messagePriority)}`} />
                  <span className="text-sm text-gray-600 capitalize">{messagePriority} Priority</span>
                </div>
              </div>

              <Button onClick={handleSendMessage} className="bg-blue-600 hover:bg-blue-700">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
