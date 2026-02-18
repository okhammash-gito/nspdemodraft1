
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, 
  Plus, 
  Phone, 
  AlertTriangle, 
  FileText, 
  Calendar,
  User
} from 'lucide-react';

interface BuilderNotesProps {
  builderId: string;
}

export const BuilderNotes = ({ builderId }: BuilderNotesProps) => {
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState('general');
  const { toast } = useToast();

  // Mock notes data
  const [notes, setNotes] = useState([
    {
      id: '1',
      type: 'call',
      content: 'Discussed upcoming inspection schedule for Maple Ridge project. Builder confirmed all permits are in place.',
      author: 'Jenna T.',
      timestamp: '2025-05-22 2:30 PM',
      department: 'Project Management'
    },
    {
      id: '2',
      type: 'escalation',
      content: 'Escalated repeated inspection failures for electrical work. Recommended additional training for their electrical contractor.',
      author: 'David Wilson',
      timestamp: '2025-05-20 11:15 AM',
      department: 'Inspection'
    },
    {
      id: '3',
      type: 'support',
      content: 'Provided guidance on new permit application process. Sent detailed documentation via email.',
      author: 'Sarah Chen',
      timestamp: '2025-05-18 3:45 PM',
      department: 'Engineering'
    }
  ]);

  const handleAddNote = () => {
    if (!newNote.trim()) {
      toast({
        title: "Error",
        description: "Please enter a note before submitting",
        variant: "destructive"
      });
      return;
    }

    const note = {
      id: `note-${Date.now()}`,
      type: noteType,
      content: newNote,
      author: 'Current User', // This would come from auth context
      timestamp: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }),
      department: 'Admin' // This would come from user role
    };

    setNotes(prev => [note, ...prev]);
    setNewNote('');
    setNoteType('general');
    
    toast({
      title: "Note Added",
      description: "Your note has been added to the builder's history",
    });
  };

  const getNoteIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="h-4 w-4 text-blue-600" />;
      case 'escalation': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'support': return <FileText className="h-4 w-4 text-green-600" />;
      default: return <MessageSquare className="h-4 w-4 text-gray-600" />;
    }
  };

  const getNoteTypeBadge = (type: string) => {
    const typeConfig = {
      'call': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Call' },
      'escalation': { bg: 'bg-red-100', text: 'text-red-800', label: 'Escalation' },
      'support': { bg: 'bg-green-100', text: 'text-green-800', label: 'Support' },
      'general': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'General' }
    };
    
    const config = typeConfig[type as keyof typeof typeConfig] || typeConfig.general;
    return (
      <Badge className={`${config.bg} ${config.text} hover:${config.bg}`}>
        {config.label}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Notes & History
        </CardTitle>
        <CardDescription>
          Internal log of PSE interactions and important communications
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Add New Note */}
        <div className="space-y-4 mb-6 p-4 border rounded-lg bg-gray-50">
          <div className="flex items-center gap-2 mb-2">
            <Plus className="h-4 w-4" />
            <span className="font-medium">Add New Note</span>
          </div>
          
          <div className="space-y-3">
            <Select value={noteType} onValueChange={setNoteType}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select note type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General Note</SelectItem>
                <SelectItem value="call">Phone Call</SelectItem>
                <SelectItem value="escalation">Escalation</SelectItem>
                <SelectItem value="support">Support Ticket</SelectItem>
              </SelectContent>
            </Select>
            
            <Textarea
              placeholder="Enter your note here..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={3}
            />
            
            <Button onClick={handleAddNote} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Note
            </Button>
          </div>
        </div>

        {/* Notes Timeline */}
        <div className="space-y-4">
          <h4 className="font-medium">Recent Activity</h4>
          
          {notes.map((note) => (
            <div key={note.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {getNoteIcon(note.type)}
                  <div>
                    <div className="flex items-center gap-2">
                      {getNoteTypeBadge(note.type)}
                      <Badge variant="outline" className="text-xs">
                        {note.department}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  {note.timestamp}
                </div>
              </div>
              
              <div className="pl-7">
                <p className="text-gray-700 mb-3">{note.content}</p>
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${note.author}`} />
                    <AvatarFallback className="text-xs">
                      {note.author.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <span>by {note.author}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Statistics */}
        <div className="mt-6 p-4 border rounded-lg bg-blue-50">
          <h4 className="font-medium text-blue-800 mb-2">Communication Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-bold text-blue-700">{notes.length}</div>
              <div className="text-blue-600">Total Notes</div>
            </div>
            <div>
              <div className="font-bold text-blue-700">
                {notes.filter(n => n.type === 'call').length}
              </div>
              <div className="text-blue-600">Phone Calls</div>
            </div>
            <div>
              <div className="font-bold text-blue-700">
                {notes.filter(n => n.type === 'escalation').length}
              </div>
              <div className="text-blue-600">Escalations</div>
            </div>
            <div>
              <div className="font-bold text-blue-700">
                {notes.filter(n => n.type === 'support').length}
              </div>
              <div className="text-blue-600">Support Tickets</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
