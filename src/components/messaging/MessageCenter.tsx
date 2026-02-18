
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
  Filter, 
  Star,
  Archive,
  Send,
  Paperclip,
  Users,
  AlertCircle,
  Clock,
  CheckCircle
} from 'lucide-react';
import { Message, Conversation } from '@/types/message';
import { ConversationThread } from './ConversationThread';
import { CrossTeamMessaging } from './CrossTeamMessaging';

const mockConversations: Conversation[] = [
  {
    id: 'conv-001',
    title: 'Westlake Residences - Site Inspection',
    participants: ['pm-001', 'bpm-001', 'insp-001'],
    projectId: 'PRJ-2025-001',
    department: 'Inspection',
    lastMessage: {
      id: 'msg-001',
      senderId: 'pm-001',
      senderName: 'Sarah Chen',
      senderRole: 'Senior Project Manager',
      senderCompany: 'Puget Sound Energy',
      recipientIds: ['bpm-001'],
      subject: 'Site Inspection Scheduled',
      content: 'Inspection scheduled for tomorrow at 10 AM. Please ensure all safety requirements are met.',
      timestamp: '2 hours ago',
      category: 'project-update',
      priority: 'high',
      isRead: false,
      status: 'sent',
      projectId: 'PRJ-2025-001'
    },
    unreadCount: 2,
    isArchived: false,
    createdAt: '2025-05-20T08:00:00Z',
    updatedAt: '2025-05-20T14:30:00Z'
  }
];

export const MessageCenter: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'unread' | 'urgent' | 'archived'>('all');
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
      case 'archived':
        return conv.isArchived;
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
      {/* Conversations List */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Messages
            </CardTitle>
            <div className="flex gap-1">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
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
            
            <Tabs value={filterBy} onValueChange={(value: any) => setFilterBy(value)} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                <TabsTrigger value="unread" className="text-xs">Unread</TabsTrigger>
                <TabsTrigger value="urgent" className="text-xs">Urgent</TabsTrigger>
                <TabsTrigger value="archived" className="text-xs">Archive</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="space-y-1 max-h-[400px] overflow-y-auto">
            {filteredConversations.map((conversation) => {
              const CategoryIcon = getCategoryIcon(conversation.lastMessage.category);
              
              return (
                <div
                  key={conversation.id}
                  className={`p-3 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedConversation?.id === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                  onClick={() => setSelectedConversation(conversation)}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={conversation.lastMessage.senderAvatar} />
                      <AvatarFallback className="text-xs">
                        {conversation.lastMessage.senderName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm truncate">{conversation.title}</h4>
                        <div className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(conversation.lastMessage.priority)}`} />
                          {conversation.unreadCount > 0 && (
                            <Badge variant="default" className="bg-blue-500 text-white text-xs h-5 w-5 rounded-full p-0 flex items-center justify-center">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-600 truncate mt-1">
                        {conversation.lastMessage.content}
                      </p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1">
                          <CategoryIcon className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{conversation.lastMessage.category}</span>
                        </div>
                        <span className="text-xs text-gray-500">{conversation.lastMessage.timestamp}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Conversation Detail */}
      <div className="lg:col-span-2">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="inbox">Conversation</TabsTrigger>
            <TabsTrigger value="compose">Cross-Team Messaging</TabsTrigger>
          </TabsList>

          <TabsContent value="inbox">
            {selectedConversation ? (
              <ConversationThread 
                conversation={selectedConversation}
                onArchive={handleArchiveConversation}
              />
            ) : (
              <Card className="h-[500px] flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a conversation to view messages</p>
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="compose">
            <CrossTeamMessaging />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
