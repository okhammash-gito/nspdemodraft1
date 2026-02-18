
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  Calendar,
  Paperclip,
  Send,
  Video
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';

interface TeamMemberActionsProps {
  member: TeamMember;
  triggerElement: React.ReactElement;
}

export const TeamMemberActions: React.FC<TeamMemberActionsProps> = ({ member, triggerElement }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [actionType, setActionType] = useState<'message' | 'meeting' | 'file'>('message');
  const [messageContent, setMessageContent] = useState('');
  const [meetingSubject, setMeetingSubject] = useState('');
  const [meetingDuration, setMeetingDuration] = useState('30');
  const [fileAttached, setFileAttached] = useState(false);
  const { toast } = useToast();

  const handleQuickCall = () => {
    toast({
      title: "Initiating Call",
      description: `Calling ${member.name} at ${member.phone}`,
    });
    window.open(`tel:${member.phone}`, '_self');
  };

  const handleQuickEmail = () => {
    toast({
      title: "Opening Email",
      description: `Composing email to ${member.name}`,
    });
    window.open(`mailto:${member.email}?subject=Project Communication`, '_self');
  };

  const handleSendMessage = () => {
    if (!messageContent.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Message Sent",
      description: `Direct message sent to ${member.name}`,
    });

    setMessageContent('');
    setFileAttached(false);
    setIsOpen(false);
  };

  const handleMeetingRequest = () => {
    if (!meetingSubject.trim()) {
      toast({
        title: "Error",
        description: "Please enter a meeting subject",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Meeting Request Sent",
      description: `Meeting invitation sent to ${member.name}`,
    });

    setMeetingSubject('');
    setIsOpen(false);
  };

  const handleFileShare = () => {
    toast({
      title: "File Sharing",
      description: `Opening secure file share with ${member.name}`,
    });

    setFileAttached(false);
    setIsOpen(false);
  };

  const renderActionContent = () => {
    switch (actionType) {
      case 'message':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Message</label>
              <Textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder={`Send a direct message to ${member.name}...`}
                className="min-h-[120px]"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFileAttached(!fileAttached)}
                className={fileAttached ? "bg-blue-50" : ""}
              >
                <Paperclip className="h-4 w-4 mr-2" />
                {fileAttached ? "File Attached" : "Attach File"}
              </Button>

              <Button onClick={handleSendMessage}>
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </div>
        );

      case 'meeting':
        return (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Meeting Subject</label>
              <Input
                value={meetingSubject}
                onChange={(e) => setMeetingSubject(e.target.value)}
                placeholder="Enter meeting subject"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Duration</label>
              <Select value={meetingDuration} onValueChange={setMeetingDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="p-3 bg-blue-50 rounded-lg text-sm">
              <p className="font-medium text-blue-800 mb-1">Available Times</p>
              <p className="text-blue-700">{member.workingHours}</p>
              <p className="text-blue-600 text-xs mt-1">
                Preferred contact: {member.preferredContactMethod || 'Any'}
              </p>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleMeetingRequest}>
                <Calendar className="h-4 w-4 mr-2" />
                Send Request
              </Button>
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="space-y-4">
            <div className="text-center py-8">
              <Paperclip className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-4">Share files securely with {member.name}</p>
              <Button onClick={handleFileShare} className="bg-pse-blue hover:bg-blue-700">
                Open File Share
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {React.cloneElement(triggerElement, { onClick: () => setIsOpen(true) })}
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span>Collaborate with {member.name}</span>
              </div>
            </DialogTitle>
            <DialogDescription>
              {member.role} at {member.company}
            </DialogDescription>
          </DialogHeader>

          {/* Quick Actions */}
          <div className="flex gap-2 mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleQuickCall}
              className="flex-1"
            >
              <Phone className="h-4 w-4 mr-2" />
              Call
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleQuickEmail}
              className="flex-1"
            >
              <Mail className="h-4 w-4 mr-2" />
              Email
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toast({
                  title: "Video Call",
                  description: `Starting video call with ${member.name}`,
                });
              }}
              className="flex-1"
            >
              <Video className="h-4 w-4 mr-2" />
              Video
            </Button>
          </div>

          {/* Action Type Selector */}
          <div className="flex gap-1 mb-4">
            <Button
              variant={actionType === 'message' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActionType('message')}
              className="flex-1"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Message
            </Button>
            <Button
              variant={actionType === 'meeting' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActionType('meeting')}
              className="flex-1"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Meeting
            </Button>
            <Button
              variant={actionType === 'file' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActionType('file')}
              className="flex-1"
            >
              <Paperclip className="h-4 w-4 mr-2" />
              Files
            </Button>
          </div>

          {renderActionContent()}
        </DialogContent>
      </Dialog>
    </>
  );
};
