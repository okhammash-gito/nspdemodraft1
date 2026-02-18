
export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderCompany: string;
  senderAvatar?: string;
  recipientIds: string[];
  subject: string;
  content: string;
  timestamp: string;
  category: 'urgent' | 'project-update' | 'question' | 'approval' | 'safety' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  attachments?: string[];
  isRead: boolean;
  conversationId?: string;
  parentMessageId?: string;
  projectId?: string;
  department?: string;
  status: 'sent' | 'delivered' | 'read' | 'archived';
  mentions?: string[];
  tags?: string[];
}

export interface Conversation {
  id: string;
  title: string;
  participants: string[];
  projectId?: string;
  department?: string;
  lastMessage: Message;
  unreadCount: number;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  category: string;
  subject: string;
  content: string;
  variables?: string[];
  department?: string;
  isDefault: boolean;
}
