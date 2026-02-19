import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { 
  Bell, 
  Check, 
  FileText, 
  ArrowRightLeft, 
  UserPlus, 
  UserMinus, 
  AlertCircle,
  X 
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Notification {
  id: string;
  type: 'task_assigned' | 'phase_changed' | 'doc_uploaded' | 'user_added' | 'user_removed' | 'system';
  title: string;
  body: string;
  project_id?: string;
  project_name?: string;
  task_id?: string;
  task_title?: string;
  is_read: boolean;
  created_at: string;
  metadata?: any;
}

export const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    loadNotifications();
    loadUnreadCount();
    
    // Set up real-time subscription for new notifications
    const subscription = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `recipient_id=eq.${supabase.auth.getUser().then(u => u.data.user?.id)}`
      }, () => {
        loadNotifications();
        loadUnreadCount();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setNotifications(data || []);
    } catch (error) {
      console.error('Error loading notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.rpc('get_unread_notification_count', {
        user_id: user.id
      });

      if (error) throw error;
      setUnreadCount(data || 0);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ 
          is_read: true, 
          read_at: new Date().toISOString() 
        })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
      );
      
      loadUnreadCount();
      toast.success('Notification marked as read');
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.rpc('mark_all_notifications_read', {
        user_id: user.id
      });

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true }))
      );
      
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    const iconProps = { className: "h-4 w-4" };
    
    switch (type) {
      case 'task_assigned':
        return <Check {...iconProps} className="h-4 w-4 text-green-600" />;
      case 'phase_changed':
        return <ArrowRightLeft {...iconProps} className="h-4 w-4 text-blue-600" />;
      case 'doc_uploaded':
        return <FileText {...iconProps} className="h-4 w-4 text-orange-600" />;
      case 'user_added':
        return <UserPlus {...iconProps} className="h-4 w-4 text-green-600" />;
      case 'user_removed':
        return <UserMinus {...iconProps} className="h-4 w-4 text-red-600" />;
      case 'system':
        return <AlertCircle {...iconProps} className="h-4 w-4 text-purple-600" />;
      default:
        return <Bell {...iconProps} />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const filteredNotifications = activeTab === 'unread' 
    ? notifications.filter(n => !n.is_read)
    : notifications;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="relative p-2">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      
      <SheetContent className="w-96 p-0">
        <SheetHeader className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </SheetTitle>
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 m-4 mb-2">
              <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
              <TabsTrigger value="unread">
                Unread ({notifications.filter(n => !n.is_read).length})
              </TabsTrigger>
            </TabsList>

            {/* Mark all as read button */}
            {unreadCount > 0 && (
              <div className="px-4 pb-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={markAllAsRead}
                  className="w-full"
                >
                  Mark all as read
                </Button>
              </div>
            )}

            <TabsContent value="all" className="flex-1 overflow-hidden m-0">
              <NotificationList 
                notifications={filteredNotifications}
                loading={loading}
                onMarkAsRead={markAsRead}
                formatTimeAgo={formatTimeAgo}
                getNotificationIcon={getNotificationIcon}
              />
            </TabsContent>

            <TabsContent value="unread" className="flex-1 overflow-hidden m-0">
              <NotificationList 
                notifications={filteredNotifications}
                loading={loading}
                onMarkAsRead={markAsRead}
                formatTimeAgo={formatTimeAgo}
                getNotificationIcon={getNotificationIcon}
              />
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
};

interface NotificationListProps {
  notifications: Notification[];
  loading: boolean;
  onMarkAsRead: (id: string) => void;
  formatTimeAgo: (date: string) => string;
  getNotificationIcon: (type: Notification['type']) => JSX.Element;
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  loading,
  onMarkAsRead,
  formatTimeAgo,
  getNotificationIcon
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <Bell className="h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
        <p className="text-sm text-gray-500">You're all caught up!</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto flex-1">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`border-b border-gray-200 p-4 hover:bg-gray-50 transition-colors ${
            !notification.is_read ? 'bg-blue-50' : ''
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              {getNotificationIcon(notification.type)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-medium text-gray-900 truncate">
                  {notification.title}
                </h4>
                
                {!notification.is_read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMarkAsRead(notification.id)}
                    className="flex-shrink-0 p-1 h-6 w-6 text-gray-400 hover:text-gray-600"
                  >
                    <Check className="h-3 w-3" />
                  </Button>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {notification.body}
              </p>
              
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  {notification.project_name && (
                    <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                      {notification.project_name}
                    </span>
                  )}
                </div>
                
                <span className="text-xs text-gray-500">
                  {formatTimeAgo(notification.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};