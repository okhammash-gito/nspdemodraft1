import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, Clock, AlertTriangle, CheckCircle2, X, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ScheduleNotification {
  id: string;
  type: 'reminder' | 'status_change' | 'conflict' | 'confirmation';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  eventId?: string;
  projectName?: string;
}

const mockNotifications: ScheduleNotification[] = [
  {
    id: '1',
    type: 'reminder',
    title: 'Inspection Tomorrow',
    message: 'Final Electrical Inspection at Riverside Commons Phase 2 is scheduled for tomorrow at 9:00 AM.',
    timestamp: '2025-12-14T10:00:00',
    read: false,
    projectName: 'Riverside Commons Phase 2',
  },
  {
    id: '2',
    type: 'confirmation',
    title: 'Meeting Confirmed',
    message: 'Your Technical Review Meeting request has been confirmed for Dec 20 at 2:00 PM.',
    timestamp: '2025-12-14T08:30:00',
    read: false,
    projectName: 'Harbor View Residences',
  },
  {
    id: '3',
    type: 'status_change',
    title: 'Inspection Rescheduled',
    message: 'Rough-In Inspection has been rescheduled from Dec 22 to Dec 23 at 10:00 AM.',
    timestamp: '2025-12-13T16:45:00',
    read: true,
    projectName: 'Tech Park Development',
  },
  {
    id: '4',
    type: 'conflict',
    title: 'Schedule Conflict',
    message: 'Two events are scheduled for the same time on Dec 20. Please review your schedule.',
    timestamp: '2025-12-13T14:00:00',
    read: true,
  },
  {
    id: '5',
    type: 'reminder',
    title: 'Deadline Approaching',
    message: 'Permit Renewal Deadline for Riverside Commons Phase 2 is in 7 days.',
    timestamp: '2025-12-13T09:00:00',
    read: true,
    projectName: 'Riverside Commons Phase 2',
  },
];

const getNotificationIcon = (type: ScheduleNotification['type']) => {
  switch (type) {
    case 'reminder':
      return <Clock className="h-4 w-4 text-blue-500" />;
    case 'status_change':
      return <Calendar className="h-4 w-4 text-purple-500" />;
    case 'conflict':
      return <AlertTriangle className="h-4 w-4 text-destructive" />;
    case 'confirmation':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  }
};

const getNotificationBadge = (type: ScheduleNotification['type']) => {
  switch (type) {
    case 'reminder':
      return <Badge variant="secondary" className="text-xs">Reminder</Badge>;
    case 'status_change':
      return <Badge variant="outline" className="text-xs border-purple-500 text-purple-600">Status Change</Badge>;
    case 'conflict':
      return <Badge variant="destructive" className="text-xs">Conflict</Badge>;
    case 'confirmation':
      return <Badge variant="outline" className="text-xs border-green-500 text-green-600">Confirmed</Badge>;
  }
};

export const ScheduleNotifications: React.FC = () => {
  const [notifications, setNotifications] = React.useState(mockNotifications);
  
  const unreadCount = notifications.filter((n) => !n.read).length;
  
  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };
  
  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };
  
  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-lg">Notifications</CardTitle>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="text-xs">
              {unreadCount} new
            </Badge>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllAsRead}>
            Mark all read
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3 max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`relative p-3 rounded-lg border transition-colors ${
                notification.read
                  ? 'bg-background'
                  : 'bg-accent/50 border-accent'
              }`}
              onClick={() => markAsRead(notification.id)}
            >
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-6 w-6"
                onClick={(e) => {
                  e.stopPropagation();
                  dismissNotification(notification.id);
                }}
              >
                <X className="h-3 w-3" />
              </Button>
              
              <div className="flex items-start gap-3 pr-6">
                <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium text-sm">{notification.title}</span>
                    {getNotificationBadge(notification.type)}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {notification.message}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <span>
                      {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                    </span>
                    {notification.projectName && (
                      <>
                        <span>•</span>
                        <span>{notification.projectName}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
