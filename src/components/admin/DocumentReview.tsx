import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, 
  MessageSquare, 
  Users, 
  CheckCircle, 
  AlertTriangle, 
  Clock,
  Eye,
  Edit3,
  Highlighter,
  Square,
  Circle,
  ArrowRight,
  Ruler,
  Download,
  Share2,
  AtSign,
  Tag,
  Paperclip
} from 'lucide-react';

interface DocumentReviewProps {
  document: any;
  onStatusChange: (status: string) => void;
  onCommentAdd: (comment: string, mentions: string[]) => void;
  onMarkupAdd: (markup: any) => void;
}

export const DocumentReview: React.FC<DocumentReviewProps> = ({
  document,
  onStatusChange,
  onCommentAdd,
  onMarkupAdd
}) => {
  const [activeMarkupTool, setActiveMarkupTool] = useState<string | null>(null);
  const [reviewStatus, setReviewStatus] = useState(document.reviewStatus || 'not-reviewed');
  const [comment, setComment] = useState('');
  const [mentionedUsers, setMentionedUsers] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const markupTools = [
    { id: 'highlight', label: 'Highlight', icon: Highlighter, color: 'yellow' },
    { id: 'rectangle', label: 'Rectangle', icon: Square, color: 'red' },
    { id: 'circle', label: 'Circle', icon: Circle, color: 'blue' },
    { id: 'arrow', label: 'Arrow', icon: ArrowRight, color: 'green' },
    { id: 'measure', label: 'Measure', icon: Ruler, color: 'purple' },
    { id: 'text', label: 'Text', icon: Edit3, color: 'black' }
  ];

  const reviewStatuses = [
    { value: 'not-reviewed', label: 'Not Reviewed', color: 'bg-gray-100 text-gray-800' },
    { value: 'in-progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
    { value: 'needs-revision', label: 'Needs Revision', color: 'bg-amber-100 text-amber-800' },
    { value: 'approved', label: 'Approved', color: 'bg-green-100 text-green-800' },
    { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' }
  ];

  const teamMembers = [
    { id: 'john', name: 'John Edwards', role: 'Lead Engineer', expertise: 'Electrical' },
    { id: 'sarah', name: 'Sarah Chen', role: 'Design Review', expertise: 'Structural' },
    { id: 'mike', name: 'Mike Johnson', role: 'Code Compliance', expertise: 'Safety' },
    { id: 'amanda', name: 'Amanda Lee', role: 'Senior Engineer', expertise: 'Systems' }
  ];

  const availableTags = [
    'High Priority', 'Code Issue', 'Safety Concern', 'Design Flaw', 
    'Documentation Missing', 'Calculation Error', 'Permit Required',
    'Client Approval Needed', 'Field Verification', 'Cost Impact'
  ];

  const handleMarkupToolSelect = (toolId: string) => {
    setActiveMarkupTool(activeMarkupTool === toolId ? null : toolId);
  };

  const handleStatusChange = (newStatus: string) => {
    setReviewStatus(newStatus);
    onStatusChange(newStatus);
  };

  const handleCommentSubmit = () => {
    if (comment.trim()) {
      onCommentAdd(comment, mentionedUsers);
      setComment('');
      setMentionedUsers([]);
    }
  };

  const handleMentionUser = (userId: string) => {
    if (!mentionedUsers.includes(userId)) {
      setMentionedUsers([...mentionedUsers, userId]);
      setComment(comment + `@${teamMembers.find(m => m.id === userId)?.name} `);
    }
  };

  const getStatusColor = (status: string) => {
    return reviewStatuses.find(s => s.value === status)?.color || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[800px]">
      {/* Document Viewer */}
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {document.name}
                </CardTitle>
                <CardDescription>v{document.version} • Last updated {document.lastUpdated}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(reviewStatus)}>
                  {reviewStatuses.find(s => s.value === reviewStatus)?.label}
                </Badge>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button size="sm" variant="outline">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0 flex-1">
            {/* Markup Toolbar */}
            <div className="border-b p-3 bg-gray-50">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium mr-2">Markup Tools:</span>
                {markupTools.map((tool) => (
                  <Button
                    key={tool.id}
                    size="sm"
                    variant={activeMarkupTool === tool.id ? "default" : "outline"}
                    onClick={() => handleMarkupToolSelect(tool.id)}
                    className="h-8"
                  >
                    <tool.icon className="h-4 w-4 mr-1" />
                    {tool.label}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Document Canvas */}
            <div className="relative flex-1 bg-white">
              <canvas
                ref={canvasRef}
                className="w-full h-[600px] border-2 border-dashed border-gray-200"
                style={{ cursor: activeMarkupTool ? 'crosshair' : 'default' }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">Document Viewer</p>
                  <p className="text-sm">PDF/CAD viewer with markup tools would be rendered here</p>
                  {activeMarkupTool && (
                    <p className="text-sm text-blue-600 mt-2">
                      Active tool: {markupTools.find(t => t.id === activeMarkupTool)?.label}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Review Panel */}
      <div className="space-y-6">
        {/* Status & Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Review Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Change Status</label>
              <Select value={reviewStatus} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reviewStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Button className="w-full" onClick={handleCommentSubmit}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Save Review
              </Button>
              <Button variant="outline" className="w-full">
                <Users className="h-4 w-4 mr-2" />
                Request Peer Review
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Comments & Mentions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Comments & Mentions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Add Comment</label>
              <Textarea
                placeholder="Type your review comments... Use @name to mention team members"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Mention Team Members</label>
              <div className="grid grid-cols-2 gap-2">
                {teamMembers.map((member) => (
                  <Button
                    key={member.id}
                    size="sm"
                    variant="outline"
                    onClick={() => handleMentionUser(member.id)}
                    className="justify-start h-auto p-2"
                  >
                    <AtSign className="h-3 w-3 mr-1" />
                    <div className="text-left">
                      <div className="font-medium text-xs">{member.name}</div>
                      <div className="text-xs text-gray-500">{member.expertise}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Add Tags</label>
              <div className="flex flex-wrap gap-1">
                {availableTags.map((tag) => (
                  <Button
                    key={tag}
                    size="sm"
                    variant={selectedTags.includes(tag) ? "default" : "outline"}
                    onClick={() => {
                      if (selectedTags.includes(tag)) {
                        setSelectedTags(selectedTags.filter(t => t !== tag));
                      } else {
                        setSelectedTags([...selectedTags, tag]);
                      }
                    }}
                    className="h-6 text-xs"
                  >
                    <Tag className="h-3 w-3 mr-1" />
                    {tag}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Document Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Type:</span>
              <span className="font-medium">{document.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Size:</span>
              <span className="font-medium">{document.size || '2.4 MB'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Uploaded:</span>
              <span className="font-medium">{document.uploaded}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Reviews:</span>
              <span className="font-medium">3 of 5 complete</span>
            </div>
            <div className="mt-2">
              <div className="flex justify-between text-xs mb-1">
                <span>Review Progress</span>
                <span>60%</span>
              </div>
              <Progress value={60} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
