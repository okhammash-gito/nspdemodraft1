
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, 
  Search, 
  Users,
  Building,
  AlertCircle,
  Clock,
  CheckCircle,
  Send
} from 'lucide-react';
import { Message, Conversation } from '@/types/message';
import { TeamMember } from '@/types/teamMember';
import { ConversationThread } from './ConversationThread';
import { PSECrossTeamMessaging } from './PSECrossTeamMessaging';

interface PSEMessageCenterProps {
  pseTeamMembers: TeamMember[];
  builderTeamMembers: TeamMember[];
  selectedMember?: TeamMember | null;
}

const mockPSEConversations: Conversation[] = [
  {
    id: 'pse-conv-001',
    title: 'Engineering Review Status - Westlake Project',
    participants: ['pm-001', 'eng-001'],
    projectId: 'PRJ-2025-001',
    department: 'Engineering',
    lastMessage: {
      id: 'pse-msg-001',
      senderId: 'eng-001',
      senderName: 'Michael Rodriguez',
      senderRole: 'Gas Engineer',
      senderCompany: 'Puget Sound Energy',
      recipientIds: ['pm-001'],
      subject: 'Engineering Review Complete',
      content: 'The engineering review for Westlake Residences is complete. All gas line specifications are approved.',
      timestamp: '1 hour ago',
      category: 'project-update',
      priority: 'high',
      isRead: false,
      status: 'sent',
      projectId: 'PRJ-2025-001'
    },
    unreadCount: 1,
    isArchived: false,
    createdAt: '2025-05-20T08:00:00Z',
    updatedAt: '2025-05-20T14:30:00Z'
  },
  {
    id: 'pse-conv-002',
    title: 'Builder Communication - David Park',
    participants: ['pm-001', 'bpm-001'],
    projectId: 'PRJ-2025-001',
    department: 'Project Management',
    lastMessage: {
      id: 'pse-msg-002',
      senderId: 'bpm-001',
      senderName: 'David Park',
      senderRole: 'Construction Manager',
      senderCompany: 'Westlake Development',
      recipientIds: ['pm-001'],
      subject: 'Construction Schedule Update',
      content: 'We need to adjust the timeline for gas line installation due to weather delays.',
      timestamp: '3 hours ago',
      category: 'project-update',
      priority: 'medium',
      isRead: true,
      status: 'sent',
      projectId: 'PRJ-2025-001'
    },
    unreadCount: 0,
    isArchived: false,
    createdAt: '2025-05-19T10:00:00Z',
    updatedAt: '2025-05-20T11:30:00Z'
  }
];

export const PSEMessageCenter: React.FC<PSEMessageCenterProps> = ({
  pseTeamMembers,
  builderTeamMembers,
  selectedMember
}) => {
  const [conversations, setConversations] = useState<Conversation[]>(mockPSEConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'unread' | 'urgent' | 'pse-internal' | 'builder-comm'>('all');
  const [activeTab, setActiveTab] = useState('inbox');
  const { toast } = useToast();

  const filteredConversations = conversations.filter(conv => {
    if (searchQuery && !conv.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    switch (filterBy) {
      case 'unread':
        return conv.unreadCount > 0;
      case 'urgent':
        return conv.lastMessage.priority === 'urgent';
      case 'pse-internal':
        return conv.participants.every(p => pseTeamMembers.some(m => m.id === p));
      case 'builder-comm':
        return conv.participants.some(p => builderTeamMembers.some(m => m.id === p));
      default:
        return !conv.isArchived;
    }
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'urgent': return AlertCircle;
      case 'project-update': return Clock;
      case 'approval': return CheckCircle;
      default: return MessageSquare;
    }
  };

  const getConversationType = (conversation: Conversation) => {
    const isPSEInternal = conversation.participants.every(p => 
      pseTeamMembers.some(m => m.id === p)
    );
    return isPSEInternal ? 'PSE Internal' : 'Builder Communication';
  };

  const handleArchiveConversation = (conversationId: string) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversationId 
          ? { ...conv, isArchived: !conv.isArchived }
          : conv
      )
    );
    
    toast({
      title: "Conversation Archived",
      description: "The conversation has been moved to archives",
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="flex h-[calc(100vh-200px)] bg-white rounded-lg shadow-sm border">
      {/* Conversations List */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Messages
            </h2>
          </div>
          
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-1">
              <Button
                variant={filterBy === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterBy('all')}
                className="flex-1"
              >
                All
              </Button>
              <Button
                variant={filterBy === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterBy('unread')}
                className="flex-1"
              >
                Unread
              </Button>
            </div>
            
            <div className="flex gap-1">
              <Button
                variant={filterBy === 'pse-internal' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterBy('pse-internal')}
                className="flex-1 text-xs"
              >
                <Building className="h-3 w-3 mr-1" />
                PSE Team
              </Button>
              <Button
                variant={filterBy === 'builder-comm' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterBy('builder-comm')}
                className="flex-1 text-xs"
              >
                <Users className="h-3 w-3 mr-1" />
                Builders
              </Button>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conversation) => {
            const CategoryIcon = getCategoryIcon(conversation.lastMessage.category);
            const conversationType = getConversationType(conversation);
            
            return (
              <div
                key={conversation.id}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedConversation?.id === conversation.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
                onClick={() => setSelectedConversation(conversation)}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conversation.lastMessage.senderAvatar} />
                      <AvatarFallback className="text-sm bg-gray-100">
                        {getInitials(conversation.lastMessage.senderName)}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
                        {conversation.unreadCount}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm truncate">{conversation.title}</h4>
                      <div className={`w-2 h-2 rounded-full ${getPriorityColor(conversation.lastMessage.priority)}`} />
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs px-2 py-0">
                        {conversationType}
                      </Badge>
                      {conversation.projectId && (
                        <Badge variant="secondary" className="text-xs px-2 py-0">
                          {conversation.projectId}
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 truncate mb-2">
                      {conversation.lastMessage.content}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <CategoryIcon className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500 capitalize">{conversation.lastMessage.category}</span>
                      </div>
                      <span className="text-xs text-gray-500">{conversation.lastMessage.timestamp}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-gray-200 bg-gray-50">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b border-gray-200 rounded-none h-12">
              <TabsTrigger value="inbox" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500">
                Conversation
              </TabsTrigger>
              <TabsTrigger value="compose" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500">
                New Message
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsContent value="inbox" className="h-full m-0">
              {selectedConversation ? (
                <ConversationThread 
                  conversation={selectedConversation}
                  onArchive={handleArchiveConversation}
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-gray-50">
                  <div className="text-center text-gray-500">
                    <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">No conversation selected</h3>
                    <p className="text-sm">Choose a conversation from the list to view messages</p>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="compose" className="h-full m-0">
              <PSECrossTeamMessaging 
                pseTeamMembers={pseTeamMembers}
                builderTeamMembers={builderTeamMembers}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
