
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
  FileText,
  AlertCircle,
  Clock,
  CheckCircle,
  MessageSquare
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';
import { MessageTemplate } from '@/types/message';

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
    projects: ['PRJ-2025-001']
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
    projects: ['PRJ-2025-001']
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
    projects: ['PRJ-2025-001']
  }
];

const messageTemplates: MessageTemplate[] = [
  {
    id: 'template-001',
    name: 'Inspection Request',
    category: 'Inspection',
    subject: 'Inspection Request for {projectName}',
    content: 'Hi {recipientName},\n\nI would like to request an inspection for {projectName}. The work is ready for review and all safety protocols are in place.\n\nProposed inspection date: {inspectionDate}\nContact person: {contactPerson}\n\nPlease let me know if this works for your schedule.\n\nBest regards,',
    variables: ['projectName', 'recipientName', 'inspectionDate', 'contactPerson'],
    department: 'Inspection',
    isDefault: true
  },
  {
    id: 'template-002',
    name: 'Permit Status Update',
    category: 'Permits',
    subject: 'Permit Status Update - {projectName}',
    content: 'Hello {recipientName},\n\nI wanted to provide an update on the permit status for {projectName}:\n\nCurrent Status: {permitStatus}\nNext Steps: {nextSteps}\nExpected completion: {expectedDate}\n\nPlease let me know if you have any questions.\n\nRegards,',
    variables: ['projectName', 'recipientName', 'permitStatus', 'nextSteps', 'expectedDate'],
    department: 'Permits',
    isDefault: true
  }
];

export const CrossTeamMessaging: React.FC = () => {
  const [messageType, setMessageType] = useState<'individual' | 'department' | 'project'>('individual');
  const [selectedPSEMembers, setSelectedPSEMembers] = useState<string[]>([]);
  const [selectedBuilderMembers, setSelectedBuilderMembers] = useState<string[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [messageSubject, setMessageSubject] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [messagePriority, setMessagePriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [messageCategory, setMessageCategory] = useState<'urgent' | 'project-update' | 'question' | 'approval' | 'safety' | 'general'>('general');
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);
  const [fileAttached, setFileAttached] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = () => {
    const totalRecipients = selectedPSEMembers.length + selectedBuilderMembers.length;
    
    if (!messageSubject.trim() || !messageContent.trim() || totalRecipients === 0) {
      toast({
        title: "Error",
        description: "Please fill in all required fields and select recipients",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Cross-Team Message Sent",
      description: `Message sent to ${totalRecipients} team member${totalRecipients > 1 ? 's' : ''} across teams`,
    });

    // Reset form
    setSelectedPSEMembers([]);
    setSelectedBuilderMembers([]);
    setMessageSubject('');
    setMessageContent('');
    setSelectedTemplate(null);
    setFileAttached(false);
  };

  const handleTemplateSelect = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setMessageSubject(template.subject);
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

  return (
    <div className="w-full max-w-full overflow-hidden">
      <Card className="w-full max-w-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Cross-Team Messaging
          </CardTitle>
          <p className="text-sm text-gray-600">Send messages between Builder and PSE teams</p>
        </CardHeader>

        <CardContent className="space-y-6 max-w-full overflow-hidden">
          {/* Message Type Selection */}
          <div className="w-full">
            <label className="text-sm font-medium mb-2 block">Message Type</label>
            <Select value={messageType} onValueChange={(value: any) => setMessageType(value)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="individual">Individual Recipients</SelectItem>
                <SelectItem value="department">Department Broadcast</SelectItem>
                <SelectItem value="project">Project Team</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Template Selection */}
          <div className="w-full">
            <label className="text-sm font-medium mb-2 block">Message Template (Optional)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
              {messageTemplates.map((template) => (
                <Button
                  key={template.id}
                  variant={selectedTemplate?.id === template.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateSelect(template)}
                  className="justify-start h-auto p-3 text-left w-full"
                >
                  <FileText className="h-3 w-3 mr-2 shrink-0" />
                  <span className="truncate">{template.name}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Recipients Selection */}
          <div className="w-full">
            <label className="text-sm font-medium mb-2 block">Select Recipients</label>
            <Tabs defaultValue="pse" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="pse" className="text-sm">PSE Team</TabsTrigger>
                <TabsTrigger value="builder" className="text-sm">Builder Team</TabsTrigger>
              </TabsList>

              <TabsContent value="pse" className="space-y-3 mt-4">
                <div className="border rounded-lg p-3 max-h-40 overflow-y-auto bg-gray-50 w-full">
                  {mockPSETeam.map((member) => (
                    <div key={member.id} className="flex items-center space-x-2 py-2 w-full">
                      <Checkbox
                        id={`pse-${member.id}`}
                        checked={selectedPSEMembers.includes(member.id)}
                        onCheckedChange={() => togglePSEMember(member.id)}
                      />
                      <Avatar className="h-6 w-6 shrink-0">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback className="text-xs">{getInitials(member.name)}</AvatarFallback>
                      </Avatar>
                      <label htmlFor={`pse-${member.id}`} className="text-sm cursor-pointer flex-1 min-w-0">
                        <div className="truncate">{member.name} ({member.role})</div>
                      </label>
                      <div className={`w-2 h-2 rounded-full shrink-0 ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                    </div>
                  ))}
                </div>
                {selectedPSEMembers.length > 0 && (
                  <p className="text-xs text-gray-500">
                    {selectedPSEMembers.length} PSE team member{selectedPSEMembers.length > 1 ? 's' : ''} selected
                  </p>
                )}
              </TabsContent>

              <TabsContent value="builder" className="space-y-3 mt-4">
                <div className="border rounded-lg p-3 max-h-40 overflow-y-auto bg-gray-50 w-full">
                  {mockBuilderTeam.map((member) => (
                    <div key={member.id} className="flex items-center space-x-2 py-2 w-full">
                      <Checkbox
                        id={`builder-${member.id}`}
                        checked={selectedBuilderMembers.includes(member.id)}
                        onCheckedChange={() => toggleBuilderMember(member.id)}
                      />
                      <Avatar className="h-6 w-6 shrink-0">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback className="text-xs">{getInitials(member.name)}</AvatarFallback>
                      </Avatar>
                      <label htmlFor={`builder-${member.id}`} className="text-sm cursor-pointer flex-1 min-w-0">
                        <div className="truncate">{member.name} ({member.role})</div>
                      </label>
                      <div className={`w-2 h-2 rounded-full shrink-0 ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                    </div>
                  ))}
                </div>
                {selectedBuilderMembers.length > 0 && (
                  <p className="text-xs text-gray-500">
                    {selectedBuilderMembers.length} builder team member{selectedBuilderMembers.length > 1 ? 's' : ''} selected
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Message Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <div className="w-full">
              <label className="text-sm font-medium mb-2 block">Priority</label>
              <Select value={messagePriority} onValueChange={(value: any) => setMessagePriority(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full">
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={messageCategory} onValueChange={(value: any) => setMessageCategory(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="project-update">Project Update</SelectItem>
                  <SelectItem value="question">Question</SelectItem>
                  <SelectItem value="approval">Approval</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Message Content */}
          <div className="w-full">
            <label className="text-sm font-medium mb-2 block">Subject</label>
            <Input
              value={messageSubject}
              onChange={(e) => setMessageSubject(e.target.value)}
              placeholder="Enter message subject"
              className="w-full"
            />
          </div>

          <div className="w-full">
            <label className="text-sm font-medium mb-2 block">Message</label>
            <Textarea
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              placeholder="Type your message here..."
              className="min-h-[120px] w-full resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t w-full">
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFileAttached(!fileAttached)}
                className={fileAttached ? "bg-blue-50" : ""}
              >
                <Paperclip className="h-4 w-4 mr-2" />
                {fileAttached ? "File Attached" : "Attach File"}
              </Button>

              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getPriorityColor(messagePriority)}`} />
                <span className="text-xs text-gray-500 capitalize">{messagePriority} Priority</span>
              </div>
            </div>

            <Button onClick={handleSendMessage} className="bg-pse-blue hover:bg-blue-700 w-full sm:w-auto">
              <Send className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
