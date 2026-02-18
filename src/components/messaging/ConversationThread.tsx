
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { 
  Send, 
  Archive, 
  Star,
  MoreVertical,
  Paperclip,
  Reply,
  Forward,
  AlertCircle,
  Clock,
  CheckCircle,
  MessageSquare
} from 'lucide-react';
import { Conversation, Message } from '@/types/message';

interface ConversationThreadProps {
  conversation: Conversation;
  onArchive: (conversationId: string) => void;
}

const mockMessages: Message[] = [
  {
    id: 'msg-001',
    senderId: 'pm-001',
    senderName: 'Sarah Chen',
    senderRole: 'Senior Project Manager',
    senderCompany: 'Puget Sound Energy',
    recipientIds: ['bpm-001'],
    subject: 'Site Inspection Scheduled',
    content: 'Hi David, I wanted to let you know that the site inspection for Westlake Residences has been scheduled for tomorrow (May 21st) at 10:00 AM. Please ensure that all safety protocols are in place and that the site is ready for inspection.',
    timestamp: '2 hours ago',
    category: 'project-update',
    priority: 'high',
    isRead: true,
    status: 'read',
    projectId: 'PRJ-2025-001'
  },
  {
    id: 'msg-002',
    senderId: 'bpm-001',
    senderName: 'David Park',
    senderRole: 'Construction Manager',
    senderCompany: 'Westlake Development',
    recipientIds: ['pm-001'],
    subject: 'Re: Site Inspection Scheduled',
    content: 'Thanks for the heads up, Sarah. The site will be ready. I\'ve coordinated with our safety officer and all materials are properly secured. Should we have the structural engineer present as well?',
    timestamp: '1 hour ago',
    category: 'question',
    priority: 'medium',
    isRead: true,
    status: 'read',
    projectId: 'PRJ-2025-001',
    parentMessageId: 'msg-001'
  },
  {
    id: 'msg-003',
    senderId: 'pm-001',
    senderName: 'Sarah Chen',
    senderRole: 'Senior Project Manager',
    senderCompany: 'Puget Sound Energy',
    recipientIds: ['bpm-001'],
    subject: 'Re: Site Inspection Scheduled',
    content: 'Yes, that would be helpful. I\'ll coordinate with our engineering team to have someone available. Also, please make sure the electrical panels are accessible.',
    timestamp: '30 minutes ago',
    category: 'project-update',
    priority: 'medium',
    isRead: false,
    status: 'delivered',
    projectId: 'PRJ-2025-001',
    parentMessageId: 'msg-002'
  }
];

export const ConversationThread: React.FC<ConversationThreadProps> = ({ 
  conversation, 
  onArchive 
}) => {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [isStarred, setIsStarred] = useState(false);
  const { toast } = useToast();

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      senderId: 'current-user',
      senderName: 'Current User',
      senderRole: 'PSE Admin',
      senderCompany: 'Puget Sound Energy',
      recipientIds: conversation.participants,
      subject: `Re: ${conversation.title}`,
      content: newMessage,
      timestamp: 'Just now',
      category: 'general',
      priority: 'medium',
      isRead: false,
      status: 'sent',
      projectId: conversation.projectId,
      conversationId: conversation.id
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');

    toast({
      title: "Message Sent",
      description: "Your message has been delivered to the team",
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'urgent': return AlertCircle;
      case 'project-update': return Clock;
      case 'approval': return CheckCircle;
      default: return MessageSquare;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500';
      case 'high': return 'border-l-orange-500';
      case 'medium': return 'border-l-yellow-500';
      default: return 'border-l-gray-300';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">{conversation.title}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {conversation.participants.length} participants • Project: {conversation.projectId}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsStarred(!isStarred)}
              className={isStarred ? "text-yellow-500" : ""}
            >
              <Star className={`h-4 w-4 ${isStarred ? "fill-current" : ""}`} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onArchive(conversation.id)}
            >
              <Archive className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message) => {
          const CategoryIcon = getCategoryIcon(message.category);
          
          return (
            <div
              key={message.id}
              className={`border-l-4 p-4 rounded-r-lg bg-white shadow-sm ${getPriorityColor(message.priority)}`}
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={message.senderAvatar} />
                  <AvatarFallback className="text-sm">
                    {getInitials(message.senderName)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-medium text-sm">{message.senderName}</span>
                      <span className="text-xs text-gray-500 ml-2">
                        {message.senderRole} • {message.senderCompany}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <CategoryIcon className="h-3 w-3" />
                        {message.category}
                      </Badge>
                      <span className="text-xs text-gray-500">{message.timestamp}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700 leading-relaxed mb-3">
                    {message.content}
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-8 px-2">
                      <Reply className="h-3 w-3 mr-1" />
                      Reply
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 px-2">
                      <Forward className="h-3 w-3 mr-1" />
                      Forward
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="space-y-3">
          <Textarea
            placeholder="Type your reply..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="min-h-[80px] resize-none"
          />
          
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm">
              <Paperclip className="h-4 w-4 mr-2" />
              Attach File
            </Button>
            
            <Button onClick={handleSendMessage} className="bg-blue-600 hover:bg-blue-700">
              <Send className="h-4 w-4 mr-2" />
              Send Reply
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
