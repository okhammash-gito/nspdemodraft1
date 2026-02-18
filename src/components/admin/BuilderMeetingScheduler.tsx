
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useToast } from '@/hooks/use-toast';
import { CalendarIcon, Users, Plus, X } from 'lucide-react';
import { format } from 'date-fns';

interface BuilderMeetingSchedulerProps {
  onSchedule: (meeting: any) => void;
}

export const BuilderMeetingScheduler: React.FC<BuilderMeetingSchedulerProps> = ({ onSchedule }) => {
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [formData, setFormData] = useState({
    title: '',
    builder: '',
    project: '',
    organizer: '',
    time: '',
    duration: '1 hour',
    location: '',
    description: '',
    attendees: [] as string[],
    meetingType: 'consultation'
  });
  const [newAttendee, setNewAttendee] = useState('');
  const { toast } = useToast();

  // Mock builders data
  const builders = [
    'Pacific Northwest Builders',
    'Evergreen Construction',
    'Northwest Homes',
    'Mountain View Developers',
    'Puget Construction',
    'Cascade Building Group'
  ];

  // Mock organizers (PSE staff)
  const organizers = [
    'Sarah Davis',
    'Michael Chen',
    'John Smith',
    'Amanda Lee',
    'David Wilson',
    'Robert Chen'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddAttendee = () => {
    if (newAttendee.trim() && !formData.attendees.includes(newAttendee.trim())) {
      setFormData(prev => ({
        ...prev,
        attendees: [...prev.attendees, newAttendee.trim()]
      }));
      setNewAttendee('');
    }
  };

  const handleRemoveAttendee = (attendee: string) => {
    setFormData(prev => ({
      ...prev,
      attendees: prev.attendees.filter(a => a !== attendee)
    }));
  };

  const handleSubmit = () => {
    if (!selectedDate || !formData.title || !formData.builder || !formData.organizer || !formData.time) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const meetingData = {
      ...formData,
      date: format(selectedDate, 'yyyy-MM-dd'),
      attendees: [...formData.attendees, formData.organizer, `${formData.builder} Representative`]
    };

    onSchedule(meetingData);
    
    // Reset form
    setFormData({
      title: '',
      builder: '',
      project: '',
      organizer: '',
      time: '',
      duration: '1 hour',
      location: '',
      description: '',
      attendees: [],
      meetingType: 'consultation'
    });
    setSelectedDate(undefined);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700">
          <Users className="mr-2 h-4 w-4" />
          Schedule Meeting
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule Builder Meeting</DialogTitle>
          <DialogDescription>
            Schedule a meeting with builders, stakeholders, or project teams
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Meeting Title */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title *
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="e.g., Project Kickoff Meeting"
              className="col-span-3"
            />
          </div>

          {/* Meeting Type */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="meetingType" className="text-right">
              Type
            </Label>
            <Select value={formData.meetingType} onValueChange={(value) => handleInputChange('meetingType', value)}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select meeting type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="consultation">Consultation</SelectItem>
                <SelectItem value="kickoff">Project Kickoff</SelectItem>
                <SelectItem value="review">Project Review</SelectItem>
                <SelectItem value="planning">Planning Session</SelectItem>
                <SelectItem value="status">Status Update</SelectItem>
                <SelectItem value="technical">Technical Discussion</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Builder Selection */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="builder" className="text-right">
              Builder *
            </Label>
            <Select value={formData.builder} onValueChange={(value) => handleInputChange('builder', value)}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select builder" />
              </SelectTrigger>
              <SelectContent>
                {builders.map(builder => (
                  <SelectItem key={builder} value={builder}>{builder}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Project */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="project" className="text-right">
              Project
            </Label>
            <Input
              id="project"
              value={formData.project}
              onChange={(e) => handleInputChange('project', e.target.value)}
              placeholder="Project name (optional)"
              className="col-span-3"
            />
          </div>

          {/* Organizer */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="organizer" className="text-right">
              Organizer *
            </Label>
            <Select value={formData.organizer} onValueChange={(value) => handleInputChange('organizer', value)}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select organizer" />
              </SelectTrigger>
              <SelectContent>
                {organizers.map(organizer => (
                  <SelectItem key={organizer} value={organizer}>{organizer}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Selection */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Date *</Label>
            <div className="col-span-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'PPP') : 'Select date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Time and Duration */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="time" className="text-right">
              Time *
            </Label>
            <div className="col-span-3 flex gap-2">
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => handleInputChange('time', e.target.value)}
                className="flex-1"
              />
              <Select value={formData.duration} onValueChange={(value) => handleInputChange('duration', value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30 minutes">30 min</SelectItem>
                  <SelectItem value="1 hour">1 hour</SelectItem>
                  <SelectItem value="1.5 hours">1.5 hours</SelectItem>
                  <SelectItem value="2 hours">2 hours</SelectItem>
                  <SelectItem value="3 hours">3 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Location */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right">
              Location
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              placeholder="Meeting location or 'Virtual'"
              className="col-span-3"
            />
          </div>

          {/* Description */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Meeting agenda or description"
              className="col-span-3"
              rows={3}
            />
          </div>

          {/* Additional Attendees */}
          <div className="grid grid-cols-4 items-start gap-4">
            <Label className="text-right">
              Additional Attendees
            </Label>
            <div className="col-span-3 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={newAttendee}
                  onChange={(e) => setNewAttendee(e.target.value)}
                  placeholder="Enter attendee name"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddAttendee()}
                />
                <Button type="button" variant="outline" size="sm" onClick={handleAddAttendee}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {formData.attendees.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {formData.attendees.map((attendee, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {attendee}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => handleRemoveAttendee(attendee)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-500">
                Organizer and builder representative will be automatically added
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700">
            Schedule Meeting
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
