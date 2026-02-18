
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Calendar, Clock, MapPin, User, Phone, Mail, FileText, Camera, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface InspectionDetailDialogProps {
  inspection: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const InspectionDetailDialog: React.FC<InspectionDetailDialogProps> = ({
  inspection,
  open,
  onOpenChange,
}) => {
  const [inspectionResult, setInspectionResult] = useState("");
  const [inspectionNotes, setInspectionNotes] = useState("");
  const [deficiencies, setDeficiencies] = useState<string[]>([]);

  if (!inspection) return null;

  const commonDeficiencies = [
    "Meter base improperly installed",
    "Insufficient clearance around equipment",
    "Missing required permits",
    "Improper grounding",
    "Safety hazards present",
    "Incomplete trenching work",
    "Non-compliant materials used"
  ];

  const handleDeficiencyToggle = (deficiency: string) => {
    setDeficiencies(prev => 
      prev.includes(deficiency) 
        ? prev.filter(d => d !== deficiency)
        : [...prev, deficiency]
    );
  };

  const mockProjectDetails = {
    address: inspection.location || "1234 Pine Ridge Dr, Bellevue, WA",
    serviceType: "Underground Electric",
    loadSize: "320A",
    builderContact: {
      name: "John Smith",
      phone: "(206) 555-0123",
      email: "john.smith@contractor.com"
    },
    projectManager: {
      name: "Sarah Johnson",
      phone: "(206) 555-0456",
      email: "sarah.johnson@pse.com"
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Inspection Details - {inspection.project}</DialogTitle>
          <DialogDescription>
            {inspection.type} scheduled for {inspection.date} at {inspection.time}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="checklist">Checklist</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Inspection Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Inspection Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-sm text-gray-500">Date & Time</Label>
                    <div className="font-medium">{inspection.date}</div>
                    <div className="text-sm text-gray-600">{inspection.time}</div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Inspector</Label>
                    <div className="font-medium">{inspection.inspector}</div>
                    <div className="text-sm text-gray-600">Lead Inspector</div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Duration</Label>
                    <div className="font-medium">{inspection.estimatedDuration}</div>
                    <div className="text-sm text-gray-600">Estimated</div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Status</Label>
                    <Badge className="bg-blue-100 text-blue-800">
                      {inspection.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Project Context */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Project Context
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-500">Project Address</Label>
                    <div className="font-medium">{mockProjectDetails.address}</div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Service Type</Label>
                    <div className="font-medium">{mockProjectDetails.serviceType}</div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Load Size</Label>
                    <div className="font-medium">{mockProjectDetails.loadSize}</div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">Builder</Label>
                    <div className="font-medium">{inspection.builder}</div>
                  </div>
                </div>

                {inspection.specialRequirements && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                      <div>
                        <div className="font-medium text-amber-800">Special Requirements</div>
                        <div className="text-amber-700">{inspection.specialRequirements}</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm text-gray-500">Builder Contact</Label>
                    <div className="space-y-1">
                      <div className="font-medium">{mockProjectDetails.builderContact.name}</div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Phone className="h-4 w-4" />
                        {mockProjectDetails.builderContact.phone}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Mail className="h-4 w-4" />
                        {mockProjectDetails.builderContact.email}
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500">PSE Project Manager</Label>
                    <div className="space-y-1">
                      <div className="font-medium">{mockProjectDetails.projectManager.name}</div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Phone className="h-4 w-4" />
                        {mockProjectDetails.projectManager.phone}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Mail className="h-4 w-4" />
                        {mockProjectDetails.projectManager.email}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="checklist" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Inspection Checklist</CardTitle>
                <CardDescription>Complete the inspection and record results</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Inspection Result */}
                <div className="space-y-2">
                  <Label htmlFor="result">Inspection Result</Label>
                  <Select value={inspectionResult} onValueChange={setInspectionResult}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select inspection outcome" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pass">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          Pass - No Issues Found
                        </div>
                      </SelectItem>
                      <SelectItem value="fail">
                        <div className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-red-600" />
                          Fail - Deficiencies Found
                        </div>
                      </SelectItem>
                      <SelectItem value="partial">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          Partial - Minor Issues
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Deficiencies (shown if fail or partial) */}
                {(inspectionResult === "fail" || inspectionResult === "partial") && (
                  <div className="space-y-2">
                    <Label>Common Deficiencies</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {commonDeficiencies.map((deficiency) => (
                        <div key={deficiency} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={deficiency}
                            checked={deficiencies.includes(deficiency)}
                            onChange={() => handleDeficiencyToggle(deficiency)}
                            className="rounded"
                          />
                          <label htmlFor={deficiency} className="text-sm">
                            {deficiency}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Inspection Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Inspection Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Detailed notes about the inspection, any observations, or follow-up requirements..."
                    value={inspectionNotes}
                    onChange={(e) => setInspectionNotes(e.target.value)}
                    rows={4}
                  />
                </div>

                {/* Photo Upload Section */}
                <div className="space-y-2">
                  <Label>Photo Documentation</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Camera className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      Upload photos from the inspection
                    </p>
                    <Button variant="outline" className="mt-2">
                      Upload Photos
                    </Button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-2 pt-4">
                  <Button variant="outline">Save Draft</Button>
                  <Button 
                    disabled={!inspectionResult}
                    className="bg-pse-green hover:bg-green-700"
                  >
                    Complete Inspection
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Inspection History</CardTitle>
                <CardDescription>Previous inspections for this project</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-2" />
                  <p>No previous inspections found</p>
                  <p className="text-sm">This is the first inspection for this project</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Project Documents</CardTitle>
                <CardDescription>Relevant documents and plans for this inspection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-2" />
                  <p>Project documents will be displayed here</p>
                  <p className="text-sm">Site plans, permits, and technical drawings</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
