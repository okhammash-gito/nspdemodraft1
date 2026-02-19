import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/layout/AppShell';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Bell,
  Check, 
  FileText, 
  ArrowRightLeft, 
  UserPlus, 
  UserMinus, 
  AlertCircle,
  ArrowLeft,
  Save
} from 'lucide-react';
import { toast } from 'sonner';

interface NotificationPreferences {
  id?: string;
  user_id: string;
  email_enabled: boolean;
  sms_enabled: boolean;
  frequency: 'instant' | 'daily_digest' | 'weekly_digest';
  task_assigned_enabled: boolean;
  phase_changed_enabled: boolean;
  doc_uploaded_enabled: boolean;
  user_added_enabled: boolean;
  user_removed_enabled: boolean;
  system_enabled: boolean;
  phone_number?: string;
}

interface NotificationType {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const notificationTypes: NotificationType[] = [
  {
    key: 'task_assigned_enabled',
    label: 'Task Assignments',
    description: 'When you are assigned a new task',
    icon: Check
  },
  {
    key: 'phase_changed_enabled',
    label: 'Phase Changes',
    description: 'When a project moves to a new phase',
    icon: ArrowRightLeft
  },
  {
    key: 'doc_uploaded_enabled',
    label: 'Document Uploads',
    description: 'When new documents are uploaded to projects',
    icon: FileText
  },
  {
    key: 'user_added_enabled',
    label: 'Project Access',
    description: 'When you are added to a project',
    icon: UserPlus
  },
  {
    key: 'user_removed_enabled',
    label: 'Access Removal',
    description: 'When your access to a project is removed',
    icon: UserMinus
  },
  {
    key: 'system_enabled',
    label: 'System Notifications',
    description: 'Important system announcements and updates',
    icon: AlertCircle
  }
];

export default function NotificationPreferences() {
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    user_id: '',
    email_enabled: true,
    sms_enabled: false,
    frequency: 'instant',
    task_assigned_enabled: true,
    phase_changed_enabled: true,
    doc_uploaded_enabled: true,
    user_added_enabled: true,
    user_removed_enabled: true,
    system_enabled: true,
    phone_number: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadPreferences();
    }
  }, [currentUser]);

  const loadCurrentUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

      const { data: profile, error } = await supabase
        .from('nsp_user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;
      setCurrentUser(profile);
    } catch (error) {
      console.error('Error loading user:', error);
      navigate('/login');
    }
  };

  const loadPreferences = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_notification_preferences')
        .select('*')
        .eq('user_id', currentUser.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      if (data) {
        setPreferences(data);
      } else {
        // Create default preferences if none exist
        setPreferences(prev => ({
          ...prev,
          user_id: currentUser.id
        }));
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
      toast.error('Failed to load notification preferences');
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async () => {
    try {
      setSaving(true);
      
      const { data, error } = await supabase
        .from('user_notification_preferences')
        .upsert(preferences, { onConflict: 'user_id' })
        .select();

      if (error) throw error;

      toast.success('Notification preferences saved successfully');
      
      // Demo email/SMS functionality
      if (preferences.email_enabled) {
        console.log(`DEMO EMAIL: Preferences updated for ${currentUser.email}`);
        toast.success(`Email confirmation sent to ${currentUser.email} (Demo - Production would integrate with SendGrid)`);
      }
      
      if (preferences.sms_enabled && preferences.phone_number) {
        console.log(`DEMO SMS: Preferences updated for ${preferences.phone_number}`);
        toast.success(`SMS confirmation sent to ${preferences.phone_number} (Demo - Production would integrate with Twilio)`);
      }
      
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save notification preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (key: keyof NotificationPreferences, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleFrequencyChange = (value: string) => {
    setPreferences(prev => ({
      ...prev,
      frequency: value as 'instant' | 'daily_digest' | 'weekly_digest'
    }));
  };

  const handlePhoneNumberChange = (value: string) => {
    setPreferences(prev => ({
      ...prev,
      phone_number: value
    }));
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bell className="h-6 w-6" />
              Notification Preferences
            </h1>
            <p className="text-gray-600">
              Manage how and when you receive notifications
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Delivery Methods */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Methods</CardTitle>
              <CardDescription>
                Choose how you want to receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications" className="text-base font-medium">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-gray-500">
                    Receive notifications via email
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={preferences.email_enabled}
                  onCheckedChange={(checked) => handleToggle('email_enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sms-notifications" className="text-base font-medium">
                    SMS Notifications
                  </Label>
                  <p className="text-sm text-gray-500">
                    Receive notifications via SMS
                  </p>
                </div>
                <Switch
                  id="sms-notifications"
                  checked={preferences.sms_enabled}
                  onCheckedChange={(checked) => handleToggle('sms_enabled', checked)}
                />
              </div>

              {preferences.sms_enabled && (
                <div>
                  <Label htmlFor="phone-number" className="text-base font-medium">
                    Phone Number
                  </Label>
                  <Input
                    id="phone-number"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={preferences.phone_number || ''}
                    onChange={(e) => handlePhoneNumberChange(e.target.value)}
                    className="mt-1"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notification Frequency */}
          <Card>
            <CardHeader>
              <CardTitle>Notification Frequency</CardTitle>
              <CardDescription>
                Control when notifications are sent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="frequency" className="text-base font-medium">
                  Delivery Frequency
                </Label>
                <Select value={preferences.frequency} onValueChange={handleFrequencyChange}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="instant">Instant</SelectItem>
                    <SelectItem value="daily_digest">Daily Digest</SelectItem>
                    <SelectItem value="weekly_digest">Weekly Digest</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-500 mt-1">
                  {preferences.frequency === 'instant' && 'Receive notifications immediately when events occur'}
                  {preferences.frequency === 'daily_digest' && 'Receive a daily summary of all notifications'}
                  {preferences.frequency === 'weekly_digest' && 'Receive a weekly summary of all notifications'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Notification Types */}
          <Card>
            <CardHeader>
              <CardTitle>Notification Types</CardTitle>
              <CardDescription>
                Choose which types of notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {notificationTypes.map((type) => {
                const IconComponent = type.icon;
                const isEnabled = preferences[type.key] as boolean;
                
                return (
                  <div key={type.key} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <IconComponent className="h-5 w-5 text-gray-600" />
                      <div>
                        <Label htmlFor={type.key} className="text-base font-medium cursor-pointer">
                          {type.label}
                        </Label>
                        <p className="text-sm text-gray-500">
                          {type.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      id={type.key}
                      checked={isEnabled}
                      onCheckedChange={(checked) => handleToggle(type.key, checked)}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              onClick={savePreferences} 
              disabled={saving}
              className="w-full sm:w-auto"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}