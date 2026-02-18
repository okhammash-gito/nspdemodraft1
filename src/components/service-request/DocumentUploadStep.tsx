
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight, Upload, FileText, AlertTriangle, CheckCircle, X, Flame, Zap } from 'lucide-react';
import { getDocumentRequirements } from '@/utils/serviceTypeConfig';

interface DocumentUploadStepProps {
  onNext: () => void;
  onBack: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

interface DocumentType {
  id: string;
  name: string;
  description: string;
  required: boolean;
  category?: 'electric' | 'gas' | 'general';
}

export const DocumentUploadStep: React.FC<DocumentUploadStepProps> = ({ 
  onNext, 
  onBack, 
  formData, 
  updateFormData 
}) => {
  const [uploadedFiles, setUploadedFiles] = useState(formData.documents?.uploadedFiles || []);
  
  const serviceType = formData.serviceType;
  const primaryServiceType = formData.primaryServiceType;
  const docRequirements = getDocumentRequirements(serviceType);

  // Base document definitions
  const baseDocuments: Record<string, Omit<DocumentType, 'required'>> = {
    'site-plan': {
      id: 'site-plan',
      name: 'Site Plan',
      description: 'Detailed site plan showing property boundaries and proposed service location',
      category: 'general'
    },
    'electrical-plan': {
      id: 'electrical-plan',
      name: 'Electrical Plan',
      description: 'Electrical layout and panel schedule',
      category: 'electric'
    },
    'gas-plan': {
      id: 'gas-plan',
      name: 'Gas Plan',
      description: 'Gas line routing and meter location plan',
      category: 'gas'
    },
    'building-permit': {
      id: 'building-permit',
      name: 'Building Permit',
      description: 'Copy of building permit (if available)',
      category: 'general'
    },
    'survey': {
      id: 'survey',
      name: 'Property Survey',
      description: 'Official property survey (if different from site plan)',
      category: 'general'
    },
    'load-calculation': {
      id: 'load-calculation',
      name: 'Load Calculation',
      description: 'Detailed electrical load calculation worksheet',
      category: 'electric'
    },
    'appliance-schedule': {
      id: 'appliance-schedule',
      name: 'Appliance Schedule',
      description: 'Schedule of all gas appliances with BTU ratings',
      category: 'gas'
    },
    'gas-load-calculation': {
      id: 'gas-load-calculation',
      name: 'Gas Load Calculation',
      description: 'Gas BTU load calculation and pipe sizing',
      category: 'gas'
    },
    'meter-configuration': {
      id: 'meter-configuration',
      name: 'Meter Configuration',
      description: 'Gas meter configuration and installation details',
      category: 'gas'
    },
    'pressure-regulation-plan': {
      id: 'pressure-regulation-plan',
      name: 'Pressure Regulation Plan',
      description: 'Gas pressure regulation and safety systems plan',
      category: 'gas'
    },
    'fire-alarm-plan': {
      id: 'fire-alarm-plan',
      name: 'Fire Alarm Plan',
      description: 'Fire alarm system integration plan',
      category: 'electric'
    },
    'generator-plan': {
      id: 'generator-plan',
      name: 'Generator Plan',
      description: 'Backup generator installation plan',
      category: 'electric'
    },
    'utility-plan': {
      id: 'utility-plan',
      name: 'Utility Plan',
      description: 'Comprehensive utility layout and connections',
      category: 'general'
    },
    'industrial-meter-plan': {
      id: 'industrial-meter-plan',
      name: 'Industrial Meter Plan',
      description: 'Industrial gas metering and monitoring system plan',
      category: 'gas'
    },
    'safety-shutoff-plan': {
      id: 'safety-shutoff-plan',
      name: 'Safety Shutoff Plan',
      description: 'Emergency gas shutoff and safety systems plan',
      category: 'gas'
    },
    'emergency-plan': {
      id: 'emergency-plan',
      name: 'Emergency Response Plan',
      description: 'Emergency response and safety procedures',
      category: 'general'
    }
  };

  // Generate document list based on service type requirements
  const getRequiredDocuments = (): DocumentType[] => {
    if (!docRequirements) {
      // Fallback to default requirements
      return [
        { ...baseDocuments['site-plan'], required: true },
        { ...baseDocuments['electrical-plan'], required: true },
        { ...baseDocuments['building-permit'], required: false },
        { ...baseDocuments['survey'], required: false }
      ];
    }

    const documents: DocumentType[] = [];

    // Add required documents
    docRequirements.required.forEach(docId => {
      if (baseDocuments[docId]) {
        documents.push({ ...baseDocuments[docId], required: true });
      }
    });

    // Add optional documents
    docRequirements.optional.forEach(docId => {
      if (baseDocuments[docId]) {
        documents.push({ ...baseDocuments[docId], required: false });
      }
    });

    // Add gas-specific documents if applicable
    if (docRequirements.gasSpecific) {
      docRequirements.gasSpecific.forEach(docId => {
        if (baseDocuments[docId]) {
          documents.push({ ...baseDocuments[docId], required: true });
        }
      });
    }

    return documents;
  };

  const requiredDocuments = getRequiredDocuments();

  const handleFileUpload = (documentId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real implementation, you would upload to a file storage service
      const mockUploadedFile = {
        documentId,
        fileName: file.name,
        fileSize: file.size,
        uploadDate: new Date().toISOString(),
        url: URL.createObjectURL(file) // Mock URL for demo
      };

      const updatedFiles = uploadedFiles.filter(f => f.documentId !== documentId);
      updatedFiles.push(mockUploadedFile);
      setUploadedFiles(updatedFiles);
    }
  };

  const removeFile = (documentId: string) => {
    const updatedFiles = uploadedFiles.filter(f => f.documentId !== documentId);
    setUploadedFiles(updatedFiles);
  };

  const getUploadedFile = (documentId: string) => {
    return uploadedFiles.find(f => f.documentId === documentId);
  };

  const handleContinue = () => {
    updateFormData({ documents: { uploadedFiles } });
    onNext();
  };

  const requiredFilesUploaded = requiredDocuments
    .filter(doc => doc.required)
    .every(doc => getUploadedFile(doc.id));

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case 'electric':
        return <Zap className="w-5 h-5 mr-2 text-blue-600" />;
      case 'gas':
        return <Flame className="w-5 h-5 mr-2 text-orange-600" />;
      default:
        return <FileText className="w-5 h-5 mr-2 text-pse-blue" />;
    }
  };

  const getCategoryBadge = (category?: string) => {
    switch (category) {
      case 'electric':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 ml-2">Electric</span>;
      case 'gas':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 ml-2">Gas</span>;
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Document Upload
          </h2>
          <p className="text-gray-600">
            Upload required documents for your {serviceType} service request
          </p>
          {primaryServiceType && (
            <div className="mt-2 text-sm text-gray-500">
              Service Category: {primaryServiceType === 'electric' ? 'Electric' : primaryServiceType === 'gas' ? 'Gas' : 'Electric & Gas'}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {requiredDocuments.map((document) => {
            const uploadedFile = getUploadedFile(document.id);
            
            return (
              <Card key={document.id} className="border-2 border-dashed border-gray-200 hover:border-gray-300 transition-colors">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center text-lg">
                        {getCategoryIcon(document.category)}
                        {document.name}
                        {document.required && (
                          <span className="ml-2 text-red-500 text-sm">*</span>
                        )}
                        {getCategoryBadge(document.category)}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {document.description}
                      </CardDescription>
                    </div>
                    {uploadedFile && (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="w-5 h-5 mr-1" />
                        <span className="text-sm">Uploaded</span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {uploadedFile ? (
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center">
                        <FileText className="w-6 h-6 text-green-600 mr-3" />
                        <div>
                          <p className="font-medium text-green-800">{uploadedFile.fileName}</p>
                          <p className="text-sm text-green-600">
                            {(uploadedFile.fileSize / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(document.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <div className="space-y-2">
                        <Label htmlFor={`file-${document.id}`} className="cursor-pointer">
                          <Button variant="outline" className="cursor-pointer">
                            <Upload className="w-4 h-4 mr-2" />
                            Choose File
                          </Button>
                        </Label>
                        <Input
                          id={`file-${document.id}`}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png,.dwg"
                          onChange={(e) => handleFileUpload(document.id, e)}
                          className="hidden"
                        />
                        <p className="text-xs text-gray-500">
                          Accepted formats: PDF, JPG, PNG, DWG (Max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="mt-6 bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-800 text-sm">Document Requirements</h4>
                <ul className="text-amber-700 text-xs mt-1 space-y-1">
                  <li>• All documents must be legible and current</li>
                  <li>• Site plans must show accurate dimensions and property boundaries</li>
                  {primaryServiceType === 'electric' || primaryServiceType === 'electric-gas' ? (
                    <li>• Electrical plans must include panel schedules and load calculations</li>
                  ) : null}
                  {primaryServiceType === 'gas' || primaryServiceType === 'electric-gas' ? (
                    <li>• Gas plans must include appliance schedules and BTU calculations</li>
                  ) : null}
                  <li>• Files must be under 10MB each</li>
                </ul>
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
            onClick={handleContinue}
            disabled={!requiredFilesUploaded}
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
