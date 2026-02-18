
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, CheckCircle, FileText, MapPin, Zap, Calculator, Timer, Send } from 'lucide-react';

interface ReviewSubmissionStepProps {
  onSubmit: () => void;
  onBack: () => void;
  formData: any;
}

export const ReviewSubmissionStep: React.FC<ReviewSubmissionStepProps> = ({ 
  onSubmit, 
  onBack, 
  formData 
}) => {
  const handleSubmit = () => {
    // Here you would typically submit the form data to your backend
    console.log('Submitting service request:', formData);
    onSubmit();
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Review & Submit
          </h2>
          <p className="text-gray-600">
            Please review your service request details before submission
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Service Type & Project Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2 text-pse-blue" />
                Service Request Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Service Type</span>
                  <Badge className="bg-pse-blue text-white">{formData.serviceType}</Badge>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-2 flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                  Project Information
                </h4>
                <div className="space-y-1 text-sm">
                  <div><span className="text-gray-600">Name:</span> {formData.projectDetails?.projectName}</div>
                  <div><span className="text-gray-600">Type:</span> {formData.projectDetails?.projectType}</div>
                  <div><span className="text-gray-600">Address:</span> {formData.projectDetails?.address}</div>
                  <div><span className="text-gray-600">City:</span> {formData.projectDetails?.city}, {formData.projectDetails?.zipCode}</div>
                  {formData.projectDetails?.estimatedStartDate && (
                    <div><span className="text-gray-600">Start Date:</span> {formData.projectDetails.estimatedStartDate}</div>
                  )}
                </div>
              </div>

              {formData.projectDetails?.builderContact && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Primary Contact</h4>
                    <div className="space-y-1 text-sm">
                      <div><span className="text-gray-600">Name:</span> {formData.projectDetails.builderContact}</div>
                      {formData.projectDetails?.phone && (
                        <div><span className="text-gray-600">Phone:</span> {formData.projectDetails.phone}</div>
                      )}
                      {formData.projectDetails?.email && (
                        <div><span className="text-gray-600">Email:</span> {formData.projectDetails.email}</div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Technical Specifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="w-5 h-5 mr-2 text-pse-blue" />
                Technical Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2 flex items-center">
                  <Calculator className="w-4 h-4 mr-2 text-gray-500" />
                  Electrical Service
                </h4>
                <div className="space-y-1 text-sm">
                  <div><span className="text-gray-600">Service Size:</span> {formData.meterConfig?.serviceSize}</div>
                  <div><span className="text-gray-600">Voltage:</span> {formData.meterConfig?.voltage}</div>
                  <div><span className="text-gray-600">Phases:</span> {formData.meterConfig?.phases}</div>
                  <div><span className="text-gray-600">Meter Location:</span> {formData.meterConfig?.meterLocation}</div>
                  {formData.meterConfig?.undergroundService && (
                    <div><span className="text-gray-600">Service Type:</span> Underground</div>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-2">Load Calculation</h4>
                <div className="space-y-1 text-sm">
                  <div><span className="text-gray-600">Square Footage:</span> {formData.loadCalculation?.squareFootage} sq ft</div>
                  <div><span className="text-gray-600">Total Load:</span> {formData.loadCalculation?.totalCalculatedLoad?.toLocaleString()} W</div>
                </div>
              </div>

              {formData.temporaryPower?.needsTempPower === 'yes' && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Timer className="w-4 h-4 mr-2 text-gray-500" />
                      Temporary Power
                    </h4>
                    <div className="space-y-1 text-sm">
                      <div><span className="text-gray-600">Type:</span> {formData.temporaryPower?.tempPowerType}</div>
                      <div><span className="text-gray-600">Duration:</span> {formData.temporaryPower?.constructionDuration}</div>
                      {formData.temporaryPower?.powerRequirements?.length > 0 && (
                        <div>
                          <span className="text-gray-600">Requirements:</span>
                          <ul className="list-disc list-inside ml-4 mt-1">
                            {formData.temporaryPower.powerRequirements.map((req: string, idx: number) => (
                              <li key={idx} className="text-xs">{req}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Next Steps */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
              What Happens Next?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start">
                <div className="w-6 h-6 rounded-full bg-pse-blue text-white flex items-center justify-center mr-3 mt-0.5 text-xs font-bold">1</div>
                <div>
                  <h4 className="font-medium">Submission Review</h4>
                  <p className="text-gray-600">PSE will review your request within 2 business days</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-6 h-6 rounded-full bg-pse-blue text-white flex items-center justify-center mr-3 mt-0.5 text-xs font-bold">2</div>
                <div>
                  <h4 className="font-medium">Project Assignment</h4>
                  <p className="text-gray-600">You'll receive a project number and assigned PSE project manager</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-6 h-6 rounded-full bg-pse-blue text-white flex items-center justify-center mr-3 mt-0.5 text-xs font-bold">3</div>
                <div>
                  <h4 className="font-medium">Document Upload</h4>
                  <p className="text-gray-600">Upload required plans and documentation through the Builder Portal</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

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
            onClick={handleSubmit}
            className="bg-green-600 hover:bg-green-700 px-6"
          >
            <Send className="w-4 h-4 mr-2" />
            Submit Service Request
          </Button>
        </div>
      </div>
    </div>
  );
};
