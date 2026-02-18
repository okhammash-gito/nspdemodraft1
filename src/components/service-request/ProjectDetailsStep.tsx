
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, MapPin, Building2, Calendar, User } from 'lucide-react';

interface ProjectDetailsStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

export const ProjectDetailsStep: React.FC<ProjectDetailsStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [projectData, setProjectData] = useState({
    projectName: formData.projectDetails?.projectName || '',
    address: formData.projectDetails?.address || '',
    city: formData.projectDetails?.city || '',
    zipCode: formData.projectDetails?.zipCode || '',
    projectType: formData.projectDetails?.projectType || '',
    constructionType: formData.projectDetails?.constructionType || '',
    estimatedStartDate: formData.projectDetails?.estimatedStartDate || '',
    description: formData.projectDetails?.description || '',
    builderContact: formData.projectDetails?.builderContact || '',
    phone: formData.projectDetails?.phone || '',
    email: formData.projectDetails?.email || ''
  });

  const handleInputChange = (field: string, value: string) => {
    setProjectData(prev => ({ ...prev, [field]: value }));
  };

  const handleContinue = () => {
    updateFormData({ projectDetails: projectData });
    onNext();
  };

  const isFormValid = projectData.projectName && projectData.address && 
                     projectData.city && projectData.zipCode && projectData.projectType;

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Project Information
          </h2>
          <p className="text-gray-600">
            Provide details about your construction project and location
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Project Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building2 className="w-5 h-5 mr-2 text-pse-blue" />
                Project Details
              </CardTitle>
              <CardDescription>
                Basic information about your construction project
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="projectName">Project Name *</Label>
                <Input
                  id="projectName"
                  value={projectData.projectName}
                  onChange={(e) => handleInputChange('projectName', e.target.value)}
                  placeholder="e.g., Maple Ridge Homes Phase 2"
                />
              </div>

              <div>
                <Label htmlFor="projectType">Project Type *</Label>
                <Select value={projectData.projectType} onValueChange={(value) => handleInputChange('projectType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single-family">Single Family Home</SelectItem>
                    <SelectItem value="duplex">Duplex</SelectItem>
                    <SelectItem value="townhome">Townhome</SelectItem>
                    <SelectItem value="multi-family">Multi-Family Residence</SelectItem>
                    <SelectItem value="adu">Accessory Dwelling Unit (ADU)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="constructionType">Construction Type</Label>
                <Select value={projectData.constructionType} onValueChange={(value) => handleInputChange('constructionType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select construction type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New Construction</SelectItem>
                    <SelectItem value="remodel">Major Remodel</SelectItem>
                    <SelectItem value="addition">Addition</SelectItem>
                    <SelectItem value="upgrade">Service Upgrade</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="estimatedStartDate">Estimated Construction Start</Label>
                <Input
                  id="estimatedStartDate"
                  type="date"
                  value={projectData.estimatedStartDate}
                  onChange={(e) => handleInputChange('estimatedStartDate', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="description">Project Description</Label>
                <Textarea
                  id="description"
                  value={projectData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Provide additional details about the project..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Location & Contact */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-pse-blue" />
                  Project Location
                </CardTitle>
                <CardDescription>
                  Where will the construction take place?
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    value={projectData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      value={projectData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Seattle"
                    />
                  </div>
                  <div>
                    <Label htmlFor="zipCode">ZIP Code *</Label>
                    <Input
                      id="zipCode"
                      value={projectData.zipCode}
                      onChange={(e) => handleInputChange('zipCode', e.target.value)}
                      placeholder="98101"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2 text-pse-blue" />
                  Primary Contact
                </CardTitle>
                <CardDescription>
                  Who should PSE contact about this project?
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="builderContact">Contact Name</Label>
                  <Input
                    id="builderContact"
                    value={projectData.builderContact}
                    onChange={(e) => handleInputChange('builderContact', e.target.value)}
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={projectData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="(425) 555-0123"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={projectData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="john.smith@builder.com"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-between sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200 -mx-6 px-6 mt-8">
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
            disabled={!isFormValid}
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
