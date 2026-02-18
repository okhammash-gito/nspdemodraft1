
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Send, 
  Paperclip, 
  Phone,
  Mail,
  X,
  MessageSquare,
  Clock
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';
import { Message } from '@/types/message';

interface DirectConversationProps {
  member: TeamMember;
  onClose: () => void;
}

const mockConversationHistory: Message[] = [
  {
    id: 'direct-msg-001',
    senderId: 'pm-001',
    senderName: 'Sarah Chen',
    senderRole: 'Senior Project Manager',
    senderCompany: 'Puget Sound Energy',
    recipientIds: ['bpm-001'],
    subject: 'Direct Message',
    content: 'Hi David, just wanted to check on the progress of the foundation work. Are we still on track for the inspection next week?',
    timestamp: '2 hours ago',
    category: 'question',
    priority: 'medium',
    isRead: true,
    status: 'read'
  },
  {
    id: 'direct-msg-002',
    senderId: 'bpm-001',
    senderName: 'David Park',
    senderRole: 'Construction Manager',
    senderCompany: 'Westlake Development',
    recipientIds: ['pm-001'],
    subject: 'Re: Direct Message',
    content: 'Yes, we\'re right on schedule. The concrete pour was completed yesterday and we should be ready for inspection by Thursday.',
    timestamp: '1 hour ago',
    category: 'project-update',
    priority: 'medium',
    isRead: true,
    status: 'read',
    parentMessageId: 'direct-msg-001'
  }
];

export const DirectConversation: React.FC<DirectConversationProps> = ({ 
  member, 
  onClose 
}) => {
  const [messages, setMessages] = useState<Message[]>(mockConversationHistory);
  const [newMessage, setNewMessage] = useState('');
  const { toast } = useToast();

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: `direct-msg-${Date.now()}`,
      senderId: 'current-user',
      senderName: 'Current User',
      senderRole: 'Builder',
      senderCompany: 'Current Company',
      recipientIds: [member.id],
      subject: 'Direct Message',
      content: newMessage,
      timestamp: 'Just now',
      category: 'general',
      priority: 'medium',
      isRead: false,
      status: 'sent'
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');

    toast({
      title: "Message Sent",
      description: `Message sent to ${member.name}`,
    });
  };

  const handleCall = () => {
    window.open(`tel:${member.phone}`, '_self');
    toast({
      title: "Initiating Call",
      description: `Calling ${member.name}`,
    });
  };

  const handleEmail = () => {
    window.open(`mailto:${member.email}`, '_self');
    toast({
      title: "Opening Email",
      description: `Composing email to ${member.name}`,
    });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-12 w-12">
                <AvatarImage src={member.avatar} />
                <AvatarFallback className="bg-blue-100 text-blue-800">
                  {getInitials(member.name)}
                </AvatarFallback>
              </Avatar>
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(member.status)}`} />
            </div>
            
            <div>
              <h2 className="text-lg font-semibold">{member.name}</h2>
              <p className="text-sm text-gray-600">
                {member.role} • {member.company}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={member.status === 'online' ? 'default' : 'secondary'} className="text-xs">
                  {member.status}
                </Badge>
                <span className="text-xs text-gray-500">{member.workingHours}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCall}>
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleEmail}>
              <Mail className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquare className="h-16 w-16 mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">No conversation history</h3>
            <p className="text-sm">Start a conversation with {member.name}</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.senderId === 'current-user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.senderId !== 'current-user' && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={message.senderAvatar} />
                  <AvatarFallback className="text-xs">
                    {getInitials(message.senderName)}
                  </AvatarFallback>
                </Avatar>
              )}
              
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.senderId === 'current-user' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-white border shadow-sm'
              }`}>
                <p className="text-sm">{message.content}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="h-3 w-3 opacity-70" />
                  <span className="text-xs opacity-70">{message.timestamp}</span>
                </div>
              </div>
              
              {message.senderId === 'current-user' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-blue-500 text-white text-xs">
                    CU
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))
        )}
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="space-y-3">
          <Textarea
            placeholder={`Message ${member.name}...`}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="min-h-[60px] resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
          />
          
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm">
              <Paperclip className="h-4 w-4 mr-2" />
              Attach
            </Button>
            
            <Button 
              onClick={handleSendMessage} 
              disabled={!newMessage.trim()}
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Send className="h-4 w-4 mr-2" />
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
