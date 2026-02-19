import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Send, Users, History, Loader2, MessageSquare, Clock, Eye } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface BroadcastMessage {
  id: string;
  subject: string;
  content: string;
  target_audience: string;
  target_project_id?: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
  is_banner?: boolean;
  banner_expires_at?: string;
  recipient_count: number;
  read_count: number;
}

interface Project {
  id: string;
  project_name: string;
}

export default function AdminMessaging() {
  // Form state
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [showAsBanner, setShowAsBanner] = useState(false);
  const [bannerDays, setBannerDays] = useState(7);
  const [sending, setSending] = useState(false);
  
  // Data state
  const [projects, setProjects] = useState<Project[]>([]);
  const [userCounts, setUserCounts] = useState({ total: 0, internal: 0, external: 0 });
  const [broadcastHistory, setBroadcastHistory] = useState<BroadcastMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  const { profile } = useAuth();
  const isSystemAdmin = profile?.portal_role === 'system_admin';

  useEffect(() => {
    if (isSystemAdmin) {
      loadProjects();
      loadUserCounts();
      loadBroadcastHistory();
    }
  }, [isSystemAdmin]);

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, project_name')
        .order('project_name');

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadUserCounts = async () => {
    try {
      const { data, error } = await supabase
        .from('nsp_user_profiles')
        .select('user_type, is_active')
        .eq('is_active', true);

      if (error) throw error;
      
      const total = data?.length || 0;
      const internal = data?.filter(u => u.user_type === 'internal').length || 0;
      const external = data?.filter(u => u.user_type === 'external').length || 0;
      
      setUserCounts({ total, internal, external });
    } catch (error) {
      console.error('Error loading user counts:', error);
    }
  };

  const loadBroadcastHistory = async () => {
    setLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('broadcast_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setBroadcastHistory(data || []);
    } catch (error) {
      console.error('Error loading broadcast history:', error);
      toast.error('Failed to load broadcast history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const getEstimatedRecipients = () => {
    switch (targetAudience) {
      case 'all':
        return userCounts.total;
      case 'internal':
        return userCounts.internal;
      case 'external':
        return userCounts.external;
      case 'project':
        return selectedProjectId ? '~5-20' : 0; // Estimated project member count
      default:
        return 0;
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject.trim() || !content.trim() || !targetAudience) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (targetAudience === 'project' && !selectedProjectId) {
      toast.error('Please select a project');
      return;
    }

    try {
      setSending(true);

      // Create banner expiration date if applicable
      const bannerExpiresAt = showAsBanner 
        ? new Date(Date.now() + (bannerDays * 24 * 60 * 60 * 1000)).toISOString()
        : null;

      // Insert broadcast message
      const { data: broadcast, error: broadcastError } = await supabase
        .from('broadcast_messages')
        .insert({
          subject: subject.trim(),
          content: content.trim(),
          target_audience: targetAudience,
          target_project_id: targetAudience === 'project' ? selectedProjectId : null,
          sender_id: profile?.id,
          sender_name: profile?.full_name,
          is_banner: showAsBanner,
          banner_expires_at: bannerExpiresAt,
        })
        .select()
        .single();

      if (broadcastError) throw broadcastError;

      // Create notifications for target users
      let targetUserIds: string[] = [];
      
      if (targetAudience === 'all') {
        const { data: users } = await supabase
          .from('nsp_user_profiles')
          .select('id')
          .eq('is_active', true);
        targetUserIds = users?.map(u => u.id) || [];
      } else if (targetAudience === 'internal') {
        const { data: users } = await supabase
          .from('nsp_user_profiles')
          .select('id')
          .eq('is_active', true)
          .eq('user_type', 'internal');
        targetUserIds = users?.map(u => u.id) || [];
      } else if (targetAudience === 'external') {
        const { data: users } = await supabase
          .from('nsp_user_profiles')
          .select('id')
          .eq('is_active', true)
          .eq('user_type', 'external');
        targetUserIds = users?.map(u => u.id) || [];
      } else if (targetAudience === 'project' && selectedProjectId) {
        const { data: members } = await supabase
          .from('project_team_members')
          .select('user_id')
          .eq('project_id', selectedProjectId);
        targetUserIds = members?.map(m => m.user_id) || [];
      }

      // Insert notifications
      if (targetUserIds.length > 0) {
        const notifications = targetUserIds.map(userId => ({
          user_id: userId,
          type: 'system_broadcast',
          title: subject,
          message: content,
          related_table: 'broadcast_messages',
          related_id: broadcast.id,
          data: {
            broadcast_id: broadcast.id,
            sender_name: profile?.full_name,
            is_banner: showAsBanner,
            banner_expires_at: bannerExpiresAt
          }
        }));

        const { error: notificationError } = await supabase
          .from('notifications')
          .insert(notifications);

        if (notificationError) throw notificationError;
      }

      // Log the broadcast
      await supabase.from('audit_logs').insert({
        action: 'broadcast_sent',
        table_name: 'broadcast_messages',
        record_id: broadcast.id,
        old_values: {},
        new_values: {
          subject,
          target_audience: targetAudience,
          recipient_count: targetUserIds.length,
          is_banner: showAsBanner
        },
        user_id: profile?.id,
        additional_info: `System broadcast sent to ${targetUserIds.length} users`
      });

      // Reset form
      setSubject("");
      setContent("");
      setTargetAudience("");
      setSelectedProjectId("");
      setShowAsBanner(false);
      setBannerDays(7);

      // Reload history
      loadBroadcastHistory();

      toast.success(`Broadcast sent successfully to ${targetUserIds.length} users!`);
      
    } catch (error) {
      console.error('Error sending broadcast:', error);
      toast.error('Failed to send broadcast');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getAudienceLabel = (audience: string, projectId?: string) => {
    switch (audience) {
      case 'all':
        return 'All Users';
      case 'internal':
        return 'Internal Only';
      case 'external':
        return 'External Only';
      case 'project':
        const project = projects.find(p => p.id === projectId);
        return `Project: ${project?.project_name || 'Unknown'}`;
      default:
        return audience;
    }
  };

  if (!isSystemAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Access Denied</CardTitle>
            <CardDescription>Only system administrators can access broadcast messaging.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/dashboard">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
        
        <Tabs defaultValue="compose" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="compose" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Compose Broadcast
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Message History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Broadcast Messaging</CardTitle>
                <CardDescription>Send system-wide announcements and notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSendBroadcast} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="audience">Target Audience *</Label>
                    <Select value={targetAudience} onValueChange={setTargetAudience}>
                      <SelectTrigger id="audience">
                        <SelectValue placeholder="Select audience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users ({userCounts.total})</SelectItem>
                        <SelectItem value="internal">Internal Users Only ({userCounts.internal})</SelectItem>
                        <SelectItem value="external">External Users Only ({userCounts.external})</SelectItem>
                        <SelectItem value="project">Specific Project Users</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {targetAudience === 'project' && (
                    <div className="space-y-2">
                      <Label htmlFor="project">Select Project *</Label>
                      <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                        <SelectTrigger id="project">
                          <SelectValue placeholder="Choose a project" />
                        </SelectTrigger>
                        <SelectContent>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.project_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="subject">Message Subject *</Label>
                    <Input 
                      id="subject" 
                      placeholder="Enter message subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      maxLength={200}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="message">Message Content *</Label>
                    <Textarea 
                      id="message" 
                      placeholder="Type your message here..."
                      rows={8}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      maxLength={2000}
                    />
                  </div>

                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="banner"
                        checked={showAsBanner}
                        onCheckedChange={setShowAsBanner}
                      />
                      <Label htmlFor="banner">Show as login banner</Label>
                    </div>

                    {showAsBanner && (
                      <div className="space-y-2 ml-6">
                        <Label htmlFor="bannerDays">Banner duration (days)</Label>
                        <Select value={bannerDays.toString()} onValueChange={(value) => setBannerDays(parseInt(value))}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 day</SelectItem>
                            <SelectItem value="3">3 days</SelectItem>
                            <SelectItem value="7">7 days</SelectItem>
                            <SelectItem value="14">14 days</SelectItem>
                            <SelectItem value="30">30 days</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>This message will reach {getEstimatedRecipients()} users</span>
                    </div>
                    <Button type="submit" disabled={sending}>
                      {sending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 mr-2" />
                      )}
                      {sending ? 'Sending...' : 'Send Broadcast'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Broadcast History</CardTitle>
                <CardDescription>View past system broadcasts and their delivery statistics</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingHistory ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                    Loading broadcast history...
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Audience</TableHead>
                        <TableHead>Sender</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Recipients</TableHead>
                        <TableHead>Read Rate</TableHead>
                        <TableHead>Type</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {broadcastHistory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                            No broadcast messages found
                          </TableCell>
                        </TableRow>
                      ) : (
                        broadcastHistory.map((broadcast) => (
                          <TableRow key={broadcast.id}>
                            <TableCell>
                              <div className="max-w-xs truncate font-medium">
                                {broadcast.subject}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {getAudienceLabel(broadcast.target_audience, broadcast.target_project_id)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {broadcast.sender_name}
                            </TableCell>
                            <TableCell className="text-sm">
                              {formatDate(broadcast.created_at)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Users className="h-4 w-4 text-gray-400" />
                                <span>{broadcast.recipient_count}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Eye className="h-4 w-4 text-gray-400" />
                                <span>
                                  {broadcast.recipient_count > 0 
                                    ? `${Math.round((broadcast.read_count / broadcast.recipient_count) * 100)}%`
                                    : '0%'
                                  }
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {broadcast.is_banner && (
                                <Badge variant="secondary">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Banner
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
