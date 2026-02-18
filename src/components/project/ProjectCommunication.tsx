
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Paperclip, Send, AlertCircle, Info, CheckCircle, Clock } from 'lucide-react';
import { getMessageCategoryColor } from '@/utils/projectHelpers';
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProjectCommunicationProps {
  project: any;
}

const messageCategories = [
  { value: 'site-issues', label: 'Site Issues', icon: AlertCircle },
  { value: 'engineering-questions', label: 'Engineering Questions', icon: Info },
  { value: 'billing-queries', label: 'Billing Queries', icon: AlertCircle },
  { value: 'status-update', label: 'Status Update', icon: Clock },
  { value: 'document-review', label: 'Document Review', icon: CheckCircle },
];

export const ProjectCommunication: React.FC<ProjectCommunicationProps> = ({ project }) => {
  const [newMessage, setNewMessage] = useState('');
  const [newMessageCategory, setNewMessageCategory] = useState('site-issues');
  const [fileAttached, setFileAttached] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const { toast } = useToast();

  // Handle message send simulation
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    
    // In a real app, you'd send this to an API and update the state
    setNewMessage('');
    setFileAttached(false);
    
    // Show success toast
    toast({
      title: "Message sent",
      description: "Your message has been sent to the PSE team.",
      variant: "default",
    });
  };

  // Handle file attachment simulation
  const handleFileAttachment = () => {
    setFileAttached(!fileAttached);
    
    if (!fileAttached) {
      toast({
        title: "File attached",
        description: "Your file has been attached to the message.",
        variant: "default",
      });
    }
  };

  // Find the category icon
  const getCategoryIcon = (categoryValue: string) => {
    const category = messageCategories.find(cat => cat.value === categoryValue);
    return category ? category.icon : MessageSquare;
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="bg-gray-50 border-b">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Project Communications</CardTitle>
            <CardDescription>Messages and updates regarding this project</CardDescription>
          </div>
          <Badge variant="outline" className="ml-2">
            {project.communications.length} Messages
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col h-[450px]">
          <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2">
            {project.communications.map((msg) => {
              const CategoryIcon = getCategoryIcon(msg.categoryValue || 'site-issues');
              
              return (
                <div key={msg.id} className="flex flex-col">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={msg.avatar || ""} alt={msg.sender} />
                      <AvatarFallback className="bg-gray-200 text-gray-700">
                        {msg.sender.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="font-medium">{msg.sender} <span className="text-gray-500 font-normal">({msg.role})</span></div>
                        <div className="text-gray-500 flex items-center gap-2">
                          <span>{msg.date} • {msg.time}</span>
                          {msg.isUnread && (
                            <Badge variant="default" className="bg-blue-500 text-white h-2 w-2 rounded-full p-0" />
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-1 p-3 bg-gray-50 rounded-md border">
                        <p className="text-sm">{msg.message}</p>
                        
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <p className="text-xs font-medium text-gray-500 mb-1">Attachments:</p>
                            {msg.attachments.map((attachment, idx) => (
                              <div key={idx} className="flex items-center gap-1 text-xs">
                                <Paperclip className="h-3 w-3 text-gray-400" />
                                <a 
                                  href="#" 
                                  className="text-blue-600 hover:underline"
                                  onClick={(e) => e.preventDefault()}
                                >
                                  {attachment}
                                </a>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-1 flex items-center gap-2">
                        <Badge 
                          className={`flex items-center gap-1 ${getMessageCategoryColor(msg.category)}`}
                        >
                          <CategoryIcon className="h-3 w-3" />
                          <span>{msg.category}</span>
                        </Badge>
                        
                        {msg.mentions && msg.mentions.length > 0 && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <span>Mentioned:</span>
                            {msg.mentions.map((mention, idx) => (
                              <span key={idx} className="font-medium">
                                {idx > 0 ? ', ' : ''}{mention}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="border-t pt-4">
            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="flex gap-2 items-center">
                <span className="text-sm font-medium">Category:</span>
                <Select 
                  value={newMessageCategory}
                  onValueChange={setNewMessageCategory}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {messageCategories.map(category => {
                      const Icon = category.icon;
                      return (
                        <SelectItem key={category.value} value={category.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            <span>{category.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              
              <Textarea
                placeholder="Type your message here..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="min-h-[100px] resize-none"
              />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          type="button" 
                          size="sm" 
                          variant="outline" 
                          onClick={handleFileAttachment}
                          className={fileAttached ? "bg-blue-50" : ""}
                        >
                          <Paperclip className="h-4 w-4 mr-1" />
                          {fileAttached ? "File Attached" : "Attach File"}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Attach document, image or other files</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          type="button" 
                          size="sm" 
                          variant="outline"
                          onClick={() => setShowMentions(!showMentions)}
                          className={showMentions ? "bg-blue-50" : ""}
                        >
                          @ Mention
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Mention a PSE team member</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                
                <Button type="submit" className="bg-pse-blue hover:bg-blue-700">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </div>
              
              {showMentions && (
                <div className="p-3 bg-gray-50 rounded-lg border">
                  <p className="text-sm font-medium mb-2">Mention PSE Team Member:</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {['John Doe (Engineering)', 'Maria Garcia (Project Manager)', 'Alex Smith (Billing)'].map((person, idx) => (
                      <Button 
                        key={idx}
                        type="button"
                        size="sm"
                        variant="outline"
                        className="justify-start"
                        onClick={() => {
                          setNewMessage(prev => prev + ` @${person.split(' ')[0]} `);
                          setShowMentions(false);
                        }}
                      >
                        {person}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
