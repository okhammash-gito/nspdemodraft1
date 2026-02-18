
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CalendarIcon, Clock, MapPin, User, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from "@/lib/utils";

interface InspectionSchedulerProps {
  onSchedule?: (inspection: any) => void;
}

export const InspectionScheduler: React.FC<InspectionSchedulerProps> = ({ onSchedule }) => {
  const [selectedProject, setSelectedProject] = useState("");
  const [inspectionType, setInspectionType] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedInspector, setSelectedInspector] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [open, setOpen] = useState(false);

  // Mock data for projects ready for inspection
  const readyProjects = [
    { id: "PRJ-2025-001", name: "Lakeside Heights Development", builder: "Pacific Northwest Builders", status: "Ready for Construction" },
    { id: "PRJ-2025-002", name: "Westlake Residences", builder: "Northwest Homes", status: "Construction Complete" },
    { id: "PRJ-2025-003", name: "Cascade View Homes", builder: "Mountain View Developers", status: "Ready for Final" },
  ];

  const inspectionTypes = [
    { value: "initial", label: "Initial Service Connection", duration: "2 hours" },
    { value: "trenching", label: "Trenching Inspection", duration: "1 hour" },
    { value: "meter", label: "Meter Set Inspection", duration: "1 hour" },
    { value: "final", label: "Final Service Inspection", duration: "1.5 hours" },
    { value: "reinspection", label: "Re-inspection", duration: "1 hour" },
  ];

  const inspectors = [
    { id: "david-wilson", name: "David Wilson", specialty: "Underground", availability: "Available" },
    { id: "amanda-lee", name: "Amanda Lee", specialty: "Overhead", availability: "Available" },
    { id: "robert-chen", name: "Robert Chen", specialty: "Gas Service", availability: "Busy until 2PM" },
    { id: "sarah-davis", name: "Sarah Davis", specialty: "Commercial", availability: "Available" },
  ];

  const timeSlots = [
    "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", 
    "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"
  ];

  const handleSchedule = () => {
    const selectedProjectData = readyProjects.find(p => p.id === selectedProject);
    const selectedInspectionType = inspectionTypes.find(t => t.value === inspectionType);
    const selectedInspectorData = inspectors.find(i => i.id === selectedInspector);

    const newInspection = {
      id: Math.random().toString(36).substr(2, 9),
      project: selectedProjectData?.name,
      projectId: selectedProject,
      builder: selectedProjectData?.builder,
      type: selectedInspectionType?.label,
      date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '',
      time: selectedTime,
      inspector: selectedInspectorData?.name,
      inspectorId: selectedInspector,
      status: "Scheduled",
      specialRequirements,
      estimatedDuration: selectedInspectionType?.duration,
    };

    onSchedule?.(newInspection);
    setOpen(false);
    
    // Reset form
    setSelectedProject("");
    setInspectionType("");
    setSelectedDate(undefined);
    setSelectedTime("");
    setSelectedInspector("");
    setSpecialRequirements("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-pse-green hover:bg-green-700">
          Schedule New Inspection
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule New Inspection</DialogTitle>
          <DialogDescription>
            Schedule an inspection for a project that's ready for the next phase.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Project Selection */}
          <div className="space-y-2">
            <Label htmlFor="project">Select Project</Label>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a project ready for inspection" />
              </SelectTrigger>
              <SelectContent>
                {readyProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="flex items-center justify-between w-full">
                      <div>
                        <div className="font-medium">{project.name}</div>
                        <div className="text-sm text-gray-500">{project.builder}</div>
                      </div>
                      <Badge variant="outline" className="ml-2">
                        {project.status}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Inspection Type */}
          <div className="space-y-2">
            <Label htmlFor="type">Inspection Type</Label>
            <Select value={inspectionType} onValueChange={setInspectionType}>
              <SelectTrigger>
                <SelectValue placeholder="Select inspection type" />
              </SelectTrigger>
              <SelectContent>
                {inspectionTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center justify-between w-full">
                      <span>{type.label}</span>
                      <span className="text-sm text-gray-500 ml-2">({type.duration})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date and Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Inspection Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Time Slot</Label>
              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      <div className="flex items-center">
                        <Clock className="mr-2 h-4 w-4" />
                        {time}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Inspector Assignment */}
          <div className="space-y-2">
            <Label htmlFor="inspector">Assign Inspector</Label>
            <Select value={selectedInspector} onValueChange={setSelectedInspector}>
              <SelectTrigger>
                <SelectValue placeholder="Select inspector" />
              </SelectTrigger>
              <SelectContent>
                {inspectors.map((inspector) => (
                  <SelectItem key={inspector.id} value={inspector.id}>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center">
                        <User className="mr-2 h-4 w-4" />
                        <div>
                          <div className="font-medium">{inspector.name}</div>
                          <div className="text-sm text-gray-500">{inspector.specialty}</div>
                        </div>
                      </div>
                      <div className={`text-xs px-2 py-1 rounded ${
                        inspector.availability === 'Available' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inspector.availability}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Special Requirements */}
          <div className="space-y-2">
            <Label htmlFor="requirements">Special Requirements</Label>
            <Textarea
              id="requirements"
              placeholder="Access instructions, safety requirements, equipment needed, etc."
              value={specialRequirements}
              onChange={(e) => setSpecialRequirements(e.target.value)}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSchedule}
              disabled={!selectedProject || !inspectionType || !selectedDate || !selectedTime || !selectedInspector}
              className="bg-pse-green hover:bg-green-700"
            >
              Schedule Inspection
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
