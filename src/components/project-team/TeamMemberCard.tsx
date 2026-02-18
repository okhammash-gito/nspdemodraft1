
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Clock,
  MapPin,
  User,
  AlertCircle
} from 'lucide-react';
import { TeamMember } from '@/types/teamMember';

interface TeamMemberCardProps {
  member: TeamMember;
  onCall?: (member: TeamMember) => void;
  onEmail?: (member: TeamMember) => void;
  onMessage?: (member: TeamMember) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'online': return 'bg-green-500';
    case 'busy': return 'bg-yellow-500';
    case 'offline': return 'bg-gray-400';
    default: return 'bg-gray-400';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'online': return 'Online';
    case 'busy': return 'Busy';
    case 'offline': return 'Offline';
    default: return 'Unknown';
  }
};

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
};

export const TeamMemberCard: React.FC<TeamMemberCardProps> = ({ 
  member, 
  onCall, 
  onEmail, 
  onMessage 
}) => {
  const handleCall = () => {
    if (onCall) {
      onCall(member);
    } else {
      window.open(`tel:${member.phone}`, '_self');
    }
  };

  const handleEmail = () => {
    if (onEmail) {
      onEmail(member);
    } else {
      window.open(`mailto:${member.email}`, '_self');
    }
  };

  const handleMessage = () => {
    if (onMessage) {
      onMessage(member);
    } else {
      // Trigger a custom event that the parent can listen to
      const event = new CustomEvent('startConversation', { 
        detail: { member }
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <TooltipProvider>
      <Card className="group hover:shadow-md transition-shadow border-l-4 border-l-blue-500 relative overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="relative flex-shrink-0">
              <Avatar className="h-14 w-14">
                <AvatarImage src={member.avatar} alt={member.name} />
                <AvatarFallback className="bg-blue-100 text-blue-800 font-semibold">
                  {getInitials(member.name)}
                </AvatarFallback>
              </Avatar>
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(member.status)}`} />
              {member.emergencyContact && (
                <div className="absolute -top-1 -left-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-2 w-2 text-white" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0 overflow-hidden">
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 truncate text-lg">
                    {member.name}
                  </h3>
                  <p className="text-sm font-medium text-blue-600 truncate">{member.role}</p>
                  <p className="text-xs text-gray-500 truncate">{member.company}</p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0 ml-2">
                  <Badge 
                    variant={member.status === 'online' ? 'default' : 'secondary'}
                    className={`text-xs ${
                      member.status === 'online' 
                        ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                        : member.status === 'busy'
                        ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    {getStatusText(member.status)}
                  </Badge>
                  {member.emergencyContact && (
                    <Badge variant="destructive" className="text-xs">
                      Emergency
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Contact Information */}
              <div className="space-y-1 mb-3">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Mail className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Phone className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{member.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Clock className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{member.workingHours}</span>
                </div>
                {member.territory && (
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <MapPin className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{member.territory}</span>
                  </div>
                )}
              </div>

              {/* Expertise & Responsibilities */}
              {member.expertise && member.expertise.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium text-gray-700 mb-1">Expertise:</p>
                  <div className="flex flex-wrap gap-1">
                    {member.expertise.slice(0, 3).map((skill, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {member.expertise.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{member.expertise.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Project Information */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">
                    Active Projects: <span className="font-medium">{member.projects.length}</span>
                  </span>
                  {member.lastSeen && member.status === 'offline' && (
                    <span className="text-gray-500 truncate ml-2">
                      Last seen: {member.lastSeen}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Quick Actions - Fixed Layout */}
              <div className="grid grid-cols-3 gap-2 w-full">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8 text-xs flex items-center justify-center min-w-0"
                      onClick={handleCall}
                    >
                      <Phone className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Call</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Call {member.name}</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8 text-xs flex items-center justify-center min-w-0"
                      onClick={handleEmail}
                    >
                      <Mail className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Email</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Email {member.name}</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8 text-xs flex items-center justify-center min-w-0"
                      onClick={handleMessage}
                    >
                      <MessageSquare className="h-3 w-3 mr-1 flex-shrink-0" />
                      <span className="truncate">Message</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Send message to {member.name}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};
