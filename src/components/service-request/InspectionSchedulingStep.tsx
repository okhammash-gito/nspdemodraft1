
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ArrowLeft, ArrowRight, Calendar as CalendarIcon, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

interface InspectionSchedulingStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const InspectionSchedulingStep: React.FC<InspectionSchedulingStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [inspectionData, setInspectionData] = useState({
    scheduleInspection: formData.inspection?.scheduleInspection || 'later',
    inspectionType: formData.inspection?.inspectionType || 'rough',
    preferredDate: formData.inspection?.preferredDate || null,
    timeSlot: formData.inspection?.timeSlot || '',
    contactName: formData.inspection?.contactName || '',
    contactPhone: formData.inspection?.contactPhone || '',
    siteAccess: formData.inspection?.siteAccess || '',
    specialInstructions: formData.inspection?.specialInstructions || '',
    requiredInspections: formData.inspection?.requiredInspections || []
  });

  const handleChange = (field: string, value: any) => {
    setInspectionData(prev => ({ ...prev, [field]: value }));
  };

  const handleInspectionTypeToggle = (inspectionType: string, checked: boolean) => {
    setInspectionData(prev => ({
      ...prev,
      requiredInspections: checked 
        ? [...prev.requiredInspections, inspectionType]
        : prev.requiredInspections.filter((type: string) => type !== inspectionType)
    }));
  };

  const handleContinue = () => {
    updateFormData({ inspection: inspectionData });
    onNext();
  };

  const inspectionTypes = [
    { id: 'rough', label: 'Rough Inspection', description: 'Before covering wiring and electrical work' },
    { id: 'service', label: 'Service Inspection', description: 'After meter and service panel installation' },
    { id: 'final', label: 'Final Inspection', description: 'Complete electrical system inspection' },
    { id: 'underground', label: 'Underground Inspection', description: 'Before backfilling underground conduit' }
  ];

  const timeSlots = [
    { value: 'morning', label: '8:00 AM - 12:00 PM' },
    { value: 'afternoon', label: '12:00 PM - 4:00 PM' },
    { value: 'anytime', label: 'Anytime (8:00 AM - 4:00 PM)' }
  ];

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Inspection Scheduling
          </h2>
          <p className="text-gray-600">
            Schedule required electrical inspections for your project
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scheduling Preference */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CalendarIcon className="w-5 h-5 mr-2 text-pse-blue" />
                Scheduling Preference
              </CardTitle>
              <CardDescription>
                When would you like to schedule inspections?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup 
                value={inspectionData.scheduleInspection} 
                onValueChange={(value) => handleChange('scheduleInspection', value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="now" id="now" />
                  <Label htmlFor="now">Schedule now</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="later" id="later" />
                  <Label htmlFor="later">Schedule later (after approval)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="contact" id="contact" />
                  <Label htmlFor="contact">Have PSE contact me to schedule</Label>
                </div>
              </RadioGroup>

              {inspectionData.scheduleInspection === 'now' && (
                <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label>Preferred Inspection Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal mt-2"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {inspectionData.preferredDate ? format(inspectionData.preferredDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={inspectionData.preferredDate}
                          onSelect={(date) => handleChange('preferredDate', date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label htmlFor="timeSlot">Preferred Time</Label>
                    <Select value={inspectionData.timeSlot} onValueChange={(value) => handleChange('timeSlot', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time slot" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map(slot => (
                          <SelectItem key={slot.value} value={slot.value}>
                            {slot.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Required Inspections */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-pse-blue" />
                Required Inspections
              </CardTitle>
              <CardDescription>
                Select the inspections needed for your project
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {inspectionTypes.map((inspection) => (
                <div key={inspection.id} className="flex items-start space-x-2">
                  <Checkbox 
                    id={inspection.id}
                    checked={inspectionData.requiredInspections.includes(inspection.id)}
                    onCheckedChange={(checked) => handleInspectionTypeToggle(inspection.id, !!checked)}
                  />
                  <div className="flex-1">
                    <Label htmlFor={inspection.id} className="font-medium">
                      {inspection.label}
                    </Label>
                    <p className="text-sm text-gray-600 mt-1">
                      {inspection.description}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Contact Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-pse-blue" />
              Inspection Contact Information
            </CardTitle>
            <CardDescription>
              Who should the inspector contact to schedule and access the site?
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactName">Contact Name</Label>
              <input
                id="contactName"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Primary contact for inspections"
                value={inspectionData.contactName}
                onChange={(e) => handleChange('contactName', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <input
                id="contactPhone"
                type="tel"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Phone number for inspection coordination"
                value={inspectionData.contactPhone}
                onChange={(e) => handleChange('contactPhone', e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="siteAccess">Site Access Information</Label>
              <Select value={inspectionData.siteAccess} onValueChange={(value) => handleChange('siteAccess', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="How will inspector access the site?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unlocked">Site is unlocked during business hours</SelectItem>
                  <SelectItem value="lockbox">Key available in lockbox</SelectItem>
                  <SelectItem value="contact">Contact required for access</SelectItem>
                  <SelectItem value="gated">Gated community - code provided</SelectItem>
                  <SelectItem value="escort">Escort required</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="specialInstructions">Special Instructions</Label>
              <Textarea
                id="specialInstructions"
                placeholder="Any special instructions for the inspector (gate codes, safety requirements, etc.)"
                value={inspectionData.specialInstructions}
                onChange={(e) => handleChange('specialInstructions', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-800 text-sm">Inspection Guidelines</h4>
                <ul className="text-blue-700 text-xs mt-1 space-y-1">
                  <li>• Inspections must be scheduled at least 24 hours in advance</li>
                  <li>• All electrical work must be accessible for inspection</li>
                  <li>• Site must be safe and ready for inspector access</li>
                  <li>• Failed inspections require correction and re-inspection</li>
                  <li>• Inspection fees may apply for re-inspections</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-8 sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onBack}
            className="px-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={handleContinue}
            className="bg-pse-teal hover:bg-pse-tealDark text-white px-6"
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
