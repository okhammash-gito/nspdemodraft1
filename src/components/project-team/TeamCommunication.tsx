
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, 
  Users, 
  Calendar,
  Settings,
  Inbox,
  ArrowLeft
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';
import { MessageCenter } from '../messaging/MessageCenter';
import { CrossTeamMessaging } from '../messaging/CrossTeamMessaging';
import { DirectConversation } from '../messaging/DirectConversation';

interface TeamCommunicationProps {
  teamMembers: TeamMember[];
  selectedMember?: TeamMember | null;
  onBackToTeam?: () => void;
}

export const TeamCommunication: React.FC<TeamCommunicationProps> = ({ 
  teamMembers, 
  selectedMember,
  onBackToTeam 
}) => {
  const [activeTab, setActiveTab] = useState('message-center');
  const [directConversationMember, setDirectConversationMember] = useState<TeamMember | null>(selectedMember || null);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedMember) {
      setDirectConversationMember(selectedMember);
      setActiveTab('direct-conversation');
    }
  }, [selectedMember]);

  useEffect(() => {
    const handleStartConversation = (event: CustomEvent) => {
      const { member } = event.detail;
      setDirectConversationMember(member);
      setActiveTab('direct-conversation');
      
      toast({
        title: "Starting Conversation",
        description: `Opening chat with ${member.name}`,
      });
    };

    window.addEventListener('startConversation', handleStartConversation as EventListener);
    
    return () => {
      window.removeEventListener('startConversation', handleStartConversation as EventListener);
    };
  }, [toast]);

  const handleBackToMessageCenter = () => {
    setDirectConversationMember(null);
    setActiveTab('message-center');
    if (onBackToTeam) {
      onBackToTeam();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          {directConversationMember && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleBackToMessageCenter}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          )}
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {directConversationMember 
                ? `Conversation with ${directConversationMember.name}`
                : 'Team Communications'
              }
            </h3>
            <p className="text-gray-600">
              {directConversationMember 
                ? `${directConversationMember.role} • ${directConversationMember.company}`
                : 'Enhanced cross-team messaging and collaboration'
              }
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className={`grid w-full ${directConversationMember ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {!directConversationMember && (
            <TabsTrigger value="message-center" className="flex items-center gap-2">
              <Inbox className="h-4 w-4" />
              Message Center
            </TabsTrigger>
          )}
          {directConversationMember && (
            <TabsTrigger value="direct-conversation" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Direct Chat
            </TabsTrigger>
          )}
          <TabsTrigger value="cross-team" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Cross-Team
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {!directConversationMember && (
          <TabsContent value="message-center">
            <MessageCenter />
          </TabsContent>
        )}

        {directConversationMember && (
          <TabsContent value="direct-conversation">
            <DirectConversation 
              member={directConversationMember}
              onClose={handleBackToMessageCenter}
            />
          </TabsContent>
        )}

        <TabsContent value="cross-team">
          <CrossTeamMessaging />
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Communication Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Notification Preferences</h4>
                    <div className="space-y-2 text-sm">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" defaultChecked />
                        <span>Email notifications for urgent messages</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" defaultChecked />
                        <span>SMS for emergency communications</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" />
                        <span>Daily digest of team communications</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Auto-Reply Settings</h4>
                    <div className="space-y-2 text-sm">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" />
                        <span>Enable auto-reply during off hours</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" />
                        <span>Forward urgent messages to mobile</span>
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <Button>Save Settings</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
