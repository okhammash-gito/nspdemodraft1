import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle, FileText, MapPin, Zap, Calculator, Timer, AlertCircle, Settings, Users, CreditCard, Upload, FileCheck, PenTool, Building2, Calendar, Save, RotateCcw, Flame, Gauge, Store, Home, Car, Sun, Battery, Link } from 'lucide-react';
import { ServiceTypeSelectionStep } from './ServiceTypeSelectionStep';
import { WelcomeStep } from './WelcomeStep';
import { ProjectDetailsStep } from './ProjectDetailsStep';
import { EnhancedMeterConfigurationStep } from './EnhancedMeterConfigurationStep';
import { LoadCalculationStep } from './LoadCalculationStep';
import { TemporaryPowerStep } from './TemporaryPowerStep';
import { AdditionalStructuresStep } from './AdditionalStructuresStep';
import ProjectManagerStep from './ProjectManagerStep';
import { DocumentUploadStep } from './DocumentUploadStep';
import { PermitInformationStep } from './PermitInformationStep';
import BillingStep from './BillingStep';
import { InspectionSchedulingStep } from './InspectionSchedulingStep';
import { DigitalSignatureStep } from './DigitalSignatureStep';
import { ReviewSubmissionStep } from './ReviewSubmissionStep';
import ConfirmationStep from './ConfirmationStep';
import { shouldShowStep } from '@/utils/serviceTypeConfig';
import { GasServiceRequirementsStep } from './GasServiceRequirementsStep';
import { GasApplianceLoadStep } from './GasApplianceLoadStep';
import { GasMeteringStep } from './GasMeteringStep';
import { NonResidentialSpacesStep } from './NonResidentialSpacesStep';
import { ZeroLotLineStep } from './ZeroLotLineStep';
import { EVChargerDetailsStep } from './EVChargerDetailsStep';
import { SolarInstallationStep } from './SolarInstallationStep';
import { BatteryStorageStep } from './BatteryStorageStep';
import { InterconnectionStatusStep } from './InterconnectionStatusStep';

interface ServiceRequestWizardProps {
  isOpen: boolean;
  onClose: () => void;
}

// Generate a unique service request ID
const generateServiceRequestId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `SR-${timestamp}-${randomStr}`.toUpperCase();
};

const baseSteps = [
  { id: 1, title: 'Service Type', description: 'Select Service Category', icon: Settings, key: 'serviceType', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 2, title: 'Welcome', description: 'Service Overview', icon: CheckCircle, key: 'welcome', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 3, title: 'Project Details', description: 'Location & Basic Info', icon: MapPin, key: 'projectDetails', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 4, title: 'Gas Requirements', description: 'Gas Service Specifications', icon: Flame, key: 'gasRequirements', required: true, categories: ['gas', 'electric-gas'] },
  { id: 5, title: 'Meter Config', description: 'Enhanced Service Requirements', icon: Zap, key: 'meterConfig', required: true, categories: ['electric', 'electric-gas'] },
  { id: 6, title: 'Load Calculation', description: 'Power Requirements', icon: Calculator, key: 'loadCalculation', required: false, categories: ['electric', 'electric-gas', 'green-energy'] },
  { id: 7, title: 'EV Charger Details', description: 'Charger Specifications', icon: Car, key: 'evChargerDetails', required: true, categories: ['green-energy'] },
  { id: 8, title: 'Solar Details', description: 'Solar System Specs', icon: Sun, key: 'solarDetails', required: true, categories: ['green-energy'] },
  { id: 9, title: 'Battery Details', description: 'Battery Storage Specs', icon: Battery, key: 'batteryDetails', required: true, categories: ['green-energy'] },
  { id: 10, title: 'Interconnection', description: 'Grid Connection Status', icon: Link, key: 'interconnection', required: false, categories: ['green-energy'] },
  { id: 11, title: 'Appliance Load', description: 'Gas BTU Requirements', icon: Flame, key: 'applianceLoad', required: false, categories: ['gas', 'electric-gas'] },
  { id: 12, title: 'Gas Metering', description: 'Gas Meter Configuration', icon: Gauge, key: 'gasMetering', required: false, categories: ['gas', 'electric-gas'] },
  { id: 13, title: 'Temporary Power', description: 'Construction Needs', icon: Timer, key: 'temporaryPower', required: false, categories: ['electric', 'electric-gas'] },
  { id: 14, title: 'Additional Structures', description: 'Outbuildings & Extra Services', icon: Building2, key: 'additionalStructures', required: false, categories: ['electric', 'gas', 'electric-gas'] },
  { id: 15, title: 'Non-Residential', description: 'Commercial Spaces', icon: Store, key: 'nonResidentialSpaces', required: false, categories: ['gas', 'electric-gas'] },
  { id: 16, title: 'Zero Lot Line', description: 'Property Line Assessment', icon: Home, key: 'zeroLotLine', required: false, categories: ['gas', 'electric-gas'] },
  { id: 17, title: 'Project Team', description: 'Contacts & Management', icon: Users, key: 'projectTeam', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 18, title: 'Documents', description: 'Upload Site Plans', icon: Upload, key: 'documents', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 19, title: 'Permit Info', description: 'Permit Requirements', icon: FileCheck, key: 'permitInfo', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 20, title: 'Billing', description: 'Payment & Billing', icon: CreditCard, key: 'billing', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 21, title: 'Inspection', description: 'Schedule Inspections', icon: Calendar, key: 'inspection', required: false, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 22, title: 'Signature', description: 'Digital Authorization', icon: PenTool, key: 'signature', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 23, title: 'Review', description: 'Confirm Details', icon: FileText, key: 'review', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] },
  { id: 24, title: 'Confirmation', description: 'Final Submission', icon: CheckCircle, key: 'confirmation', required: true, categories: ['electric', 'gas', 'electric-gas', 'green-energy'] }
];

export const ServiceRequestWizard: React.FC<ServiceRequestWizardProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [savedProgress, setSavedProgress] = useState<string | null>(null);
  const [serviceRequestId, setServiceRequestId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    primaryServiceType: '',
    serviceType: '',
    projectDetails: {} as any,
    meterConfig: {},
    loadCalculation: {},
    gasRequirements: {},
    applianceLoad: {},
    gasMetering: {},
    temporaryPower: {},
    additionalStructures: {},
    nonResidentialSpaces: {},
    zeroLotLine: {},
    evChargerDetails: {},
    solarDetails: {},
    batteryDetails: {},
    interconnection: {},
    projectManager: {
      builderProjectManager: null,
      pseProjectManager: null,
      contacts: []
    },
    documents: {},
    permitInfo: {},
    billing: {} as any,
    inspection: {},
    signature: {},
  });

  // Move the useEffect hook to a stable position - always called
  useEffect(() => {
    const saved = localStorage.getItem('serviceRequestProgress');
    if (saved) {
      try {
        const progressData = JSON.parse(saved);
        setSavedProgress(progressData.timestamp);
        setServiceRequestId(progressData.serviceRequestId);
      } catch (error) {
        console.error('Error loading saved progress:', error);
      }
    }
  }, []);

  // Memoize the visible steps to prevent unnecessary recalculations
  const steps = useMemo(() => {
    const primaryServiceType = formData.primaryServiceType;
    
    return baseSteps.filter(step => {
      // Always show first two steps and common steps
      if (step.key === 'serviceType' || step.key === 'welcome') {
        return true;
      }
      
      // If no primary service type selected, show all steps
      if (!primaryServiceType) {
        return true;
      }
      
      // Filter based on selected service category
      if (!step.categories.includes(primaryServiceType)) {
        return false;
      }
      
      // Apply additional filtering based on specific service types
      switch (step.key) {
        case 'gasRequirements':
          return shouldShowStep('gasRequirements', formData.serviceType);
        case 'meterConfig':
          return shouldShowStep('loadCalculation', formData.serviceType);
        case 'loadCalculation':
          return shouldShowStep('loadCalculation', formData.serviceType);
        case 'applianceLoad':
          return shouldShowStep('applianceLoad', formData.serviceType);
        case 'gasMetering':
          return shouldShowStep('gasMetering', formData.serviceType);
        case 'temporaryPower':
          return shouldShowStep('temporaryPower', formData.serviceType);
        case 'nonResidentialSpaces':
          return shouldShowStep('nonResidentialSpaces', formData.serviceType);
        case 'zeroLotLine':
          return shouldShowStep('zeroLotLine', formData.serviceType);
        case 'evChargerDetails':
          return shouldShowStep('evChargerDetails', formData.serviceType);
        case 'solarDetails':
          return shouldShowStep('solarDetails', formData.serviceType);
        case 'batteryDetails':
          return shouldShowStep('batteryDetails', formData.serviceType);
        case 'interconnection':
          return shouldShowStep('interconnection', formData.serviceType);
        case 'inspection':
          return shouldShowStep('inspection', formData.serviceType);
        default:
          return true;
      }
    }).map((step, index) => ({ 
      ...step, 
      id: index + 1,
      isCompleted: completedSteps.has(index + 1),
      isOptional: !step.required
    }));
  }, [formData.primaryServiceType, formData.serviceType, completedSteps]);

  if (!isOpen) return null;

  const currentStepData = steps.find(step => step.id === currentStep);
  const progress = (completedSteps.size / steps.length) * 100;

  // Check if user is past project details step
  const isPassedProjectDetails = () => {
    const projectDetailsStepIndex = steps.findIndex(step => step.key === 'projectDetails');
    return currentStep > projectDetailsStepIndex + 1 || completedSteps.has(projectDetailsStepIndex + 1);
  };

  // Handle cancel with different logic based on progress
  const handleCancel = () => {
    if (isPassedProjectDetails()) {
      // Auto-save progress and generate service request ID
      const requestId = serviceRequestId || generateServiceRequestId();
      const progressData = {
        currentStep,
        completedSteps: Array.from(completedSteps),
        formData,
        timestamp: new Date().toISOString(),
        serviceRequestId: requestId
      };
      
      localStorage.setItem('serviceRequestProgress', JSON.stringify(progressData));
      setServiceRequestId(requestId);
      
      toast({
        title: "Application Saved",
        description: `Your progress has been saved. Service Request ID: ${requestId}`,
        variant: "default",
      });
    } else {
      // Clear session if not past project details
      localStorage.removeItem('serviceRequestProgress');
      setCurrentStep(1);
      setCompletedSteps(new Set());
      setFormData({
        primaryServiceType: '',
        serviceType: '',
        projectDetails: {} as any,
        meterConfig: {},
        loadCalculation: {},
        gasRequirements: {},
        applianceLoad: {},
        gasMetering: {},
        temporaryPower: {},
        additionalStructures: {},
        nonResidentialSpaces: {},
        zeroLotLine: {},
        evChargerDetails: {},
        solarDetails: {},
        batteryDetails: {},
        interconnection: {},
        projectManager: {
          builderProjectManager: null,
          pseProjectManager: null,
          contacts: []
        },
        documents: {},
        permitInfo: {},
        billing: {} as any,
        inspection: {},
        signature: {},
      });
      setSavedProgress(null);
      setServiceRequestId(null);
      
      toast({
        title: "Session Cleared",
        description: "Your application has been reset.",
        variant: "default",
      });
    }
    
    onClose();
  };

  // Smart defaults based on service type
  const getSmartDefaults = (stepKey: string) => {
    const defaults: Record<string, any> = {};
    
    if (formData.serviceType === '100E') {
      defaults.meterConfig = {
        serviceSize: '200A',
        voltage: '120/240V',
        installationType: 'overhead'
      };
    } else if (formData.serviceType === '400E') {
      defaults.meterConfig = {
        serviceSize: '400A',
        voltage: '120/208V',
        installationType: 'underground',
        multipleMeters: true
      };
    } else if (formData.serviceType === '201E') {
      defaults.meterConfig = {
        serviceSize: '600A',
        voltage: '277/480V',
        installationType: 'underground',
        threePhase: true
      };
    }
    
    return defaults[stepKey] || {};
  };

  const handleNext = () => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      toast({
        title: `Step ${currentStep} completed`,
        description: `Moving to ${steps[currentStep].title}`,
        variant: "default",
      });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (stepId: number) => {
    const targetStep = steps[stepId - 1];
    
    if (stepId <= currentStep || completedSteps.has(stepId - 1)) {
      setCurrentStep(stepId);
    } else if (targetStep?.isOptional) {
      setCurrentStep(stepId);
      toast({
        title: "Optional step",
        description: `Skipped to ${targetStep.title}`,
        variant: "default",
      });
    }
  };

  const handleSkipOptionalStep = () => {
    if (currentStepData?.isOptional) {
      toast({
        title: "Step skipped",
        description: `${currentStepData.title} was skipped`,
        variant: "default",
      });
      handleNext();
    }
  };

  const saveProgress = () => {
    const requestId = serviceRequestId || generateServiceRequestId();
    const progressData = {
      currentStep,
      completedSteps: Array.from(completedSteps),
      formData,
      timestamp: new Date().toISOString(),
      serviceRequestId: requestId
    };
    
    localStorage.setItem('serviceRequestProgress', JSON.stringify(progressData));
    setSavedProgress(progressData.timestamp);
    setServiceRequestId(requestId);
    
    toast({
      title: "Progress saved",
      description: `Service Request ID: ${requestId}`,
      variant: "default",
    });
  };

  const loadProgress = () => {
    const saved = localStorage.getItem('serviceRequestProgress');
    if (saved) {
      try {
        const progressData = JSON.parse(saved);
        setCurrentStep(progressData.currentStep);
        setCompletedSteps(new Set(progressData.completedSteps));
        setFormData(progressData.formData);
        setSavedProgress(progressData.timestamp);
        setServiceRequestId(progressData.serviceRequestId);
        
        toast({
          title: "Progress restored",
          description: `Service Request ID: ${progressData.serviceRequestId}`,
          variant: "default",
        });
      } catch (error) {
        toast({
          title: "Error loading progress",
          description: "Could not restore previous progress",
          variant: "destructive",
        });
      }
    }
  };

  const updateFormData = (stepData: any) => {
    setFormData(prev => {
      const defaults = getSmartDefaults(currentStepData?.key || '');
      return { 
        ...prev, 
        ...stepData,
        [currentStepData?.key || '']: {
          ...defaults,
          ...prev[currentStepData?.key as keyof typeof prev],
          ...stepData[currentStepData?.key || '']
        }
      };
    });
  };

  const getServiceTypeLabel = () => {
    // Ensure we have valid string values for service types
    const primaryType = typeof formData.primaryServiceType === 'string' ? formData.primaryServiceType : '';
    const serviceType = typeof formData.serviceType === 'string' ? formData.serviceType : '';
    
    if (!primaryType || !serviceType) return 'Service Request';
    
    const serviceTypeMap: Record<string, string> = {
      '100E': '100E - Residential Electric',
      '400E': '400E - Multi-family Electric', 
      '201E': '201E - Non-residential Electric',
      '100G': '100G - Residential Gas',
      '400G': '400G - Multi-family Gas',
      '201G': '201G - Non-residential Gas',
      'plat-electric': 'Plat Application - Electric',
      'plat-gas': 'Plat Application - Gas',
      'combined-residential': 'Combined Residential Service',
      'plat-combined': 'Plat Application - Combined',
      'EV-charger': 'EV Charger Installation',
      'solar-install': 'Solar Panel Installation',
      'battery-storage': 'Battery Storage Installation',
      'solar-battery': 'Solar + Battery Installation'
    };
    
    return serviceTypeMap[serviceType] || `Service Type: ${serviceType}`;
  };

  const renderStepContent = () => {
    const stepKey = currentStepData?.key;
    
    switch (stepKey) {
      case 'serviceType':
        return <ServiceTypeSelectionStep onNext={handleNext} formData={formData} updateFormData={updateFormData} />;
      case 'welcome':
        return <WelcomeStep onNext={handleNext} formData={formData} updateFormData={updateFormData} />;
      case 'projectDetails':
        return <ProjectDetailsStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'gasRequirements':
        return <GasServiceRequirementsStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'meterConfig':
        return <EnhancedMeterConfigurationStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'loadCalculation':
        return <LoadCalculationStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'applianceLoad':
        return <GasApplianceLoadStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'gasMetering':
        return <GasMeteringStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'temporaryPower':
        return <TemporaryPowerStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'evChargerDetails':
        return <EVChargerDetailsStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'solarDetails':
        return <SolarInstallationStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'batteryDetails':
        return <BatteryStorageStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'interconnection':
        return <InterconnectionStatusStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'additionalStructures':
        return <AdditionalStructuresStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'nonResidentialSpaces':
        return <NonResidentialSpacesStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'zeroLotLine':
        return <ZeroLotLineStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'projectTeam':
        return (
          <ProjectManagerStep
            builderProjectManager={formData.projectManager.builderProjectManager}
            pseProjectManager={formData.projectManager.pseProjectManager}
            contacts={formData.projectManager.contacts}
            onBuilderPMChange={(pm) => updateFormData({ 
              projectManager: { 
                ...formData.projectManager, 
                builderProjectManager: pm 
              } 
            })}
            onContactAdd={(contact) => updateFormData({ 
              projectManager: { 
                ...formData.projectManager, 
                contacts: [...formData.projectManager.contacts, contact] 
              } 
            })}
            onContactUpdate={(contactId, contact) => updateFormData({ 
              projectManager: { 
                ...formData.projectManager, 
                contacts: formData.projectManager.contacts.map(c => c.id === contactId ? contact : c) 
              } 
            })}
            onNext={handleNext}
            onBack={handleBack}
          />
        );
      case 'documents':
        return <DocumentUploadStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'permitInfo':
        return <PermitInformationStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'billing':
        return <BillingStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'inspection':
        return <InspectionSchedulingStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'signature':
        return <DigitalSignatureStep onNext={handleNext} onBack={handleBack} formData={formData} updateFormData={updateFormData} />;
      case 'review':
        return <ReviewSubmissionStep onBack={handleBack} formData={formData} onSubmit={handleNext} />;
      case 'confirmation':
        return (
          <ConfirmationStep
            serviceType={getServiceTypeLabel()}
            serviceAddress={formData.projectDetails?.address || 'Address not specified'}
            builderProjectManager={formData.projectManager.builderProjectManager}
            pseProjectManager={formData.projectManager.pseProjectManager}
            contacts={formData.projectManager.contacts}
            billingInformation={formData.billing || undefined}
            projectDetails={formData.projectDetails}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl h-[95vh] flex overflow-hidden flex-col md:flex-row">
        {/* Enhanced Sidebar Navigation - Now sticky */}
        <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col flex-shrink-0">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Enhanced Service Request</h2>
            <div className="space-y-2">
              <Badge className="bg-pse-blue text-white text-xs">
                {getServiceTypeLabel()}
              </Badge>
              {serviceRequestId && (
                <Badge variant="outline" className="text-xs block">
                  ID: {serviceRequestId}
                </Badge>
              )}
            </div>
          </div>
          
          {/* Progress Section */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="text-xs text-gray-500 mt-1">
              {completedSteps.size} of {steps.length} steps completed
            </div>
          </div>

          {/* Save & Resume Controls */}
          <div className="p-4 border-b border-gray-200 space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={saveProgress}
              className="w-full text-xs"
            >
              <Save className="w-3 h-3 mr-1" />
              Save Progress
            </Button>
            {savedProgress && (
              <Button
                variant="outline"
                size="sm"
                onClick={loadProgress}
                className="w-full text-xs"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                Load Saved
              </Button>
            )}
          </div>

          {/* Navigation - Scrollable */}
          <div className="flex-1 overflow-y-auto p-4">
            <nav className="space-y-2">
              {steps.map((step) => {
                const Icon = step.icon;
                const isActive = step.id === currentStep;
                const isCompleted = step.isCompleted;
                const isAccessible = step.id <= currentStep + 1 || step.isOptional;

                return (
                  <button
                    key={step.id}
                    onClick={() => handleStepClick(step.id)}
                    disabled={!isAccessible}
                    className={`w-full text-left p-3 rounded-lg transition-colors text-sm ${
                      isActive
                        ? 'bg-pse-blue text-white'
                        : isCompleted
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : isAccessible
                        ? 'hover:bg-gray-200 text-gray-700'
                        : 'text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 flex-shrink-0 ${
                        isActive
                          ? 'bg-white text-pse-blue'
                          : isCompleted
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-300 text-gray-600'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <Icon className="w-3 h-3" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-medium truncate">{step.title}</div>
                          {step.isOptional && (
                            <Badge variant="secondary" className="text-xs ml-1 flex-shrink-0">
                              Optional
                            </Badge>
                          )}
                        </div>
                        <div className={`text-xs truncate ${
                          isActive ? 'text-blue-100' : isCompleted ? 'text-green-600' : 'text-gray-500'
                        }`}>
                          {step.description}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Help Section */}
          <div className="p-4 bg-blue-50 border-t border-blue-200">
            <div className="flex items-start">
              <AlertCircle className="w-4 h-4 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-800 text-xs">Smart Features</h4>
                <p className="text-blue-700 text-xs mt-1">
                  Auto-save • Smart defaults • Skip optional steps
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Enhanced Layout */}
        <div className="flex-1 flex flex-col bg-gray-50 min-h-0">
          {/* Compact Header */}
          <div className="bg-white border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-800 flex items-center">
                  {currentStepData?.title}
                  {currentStepData?.isOptional && (
                    <Badge variant="outline" className="ml-2 text-xs">Optional</Badge>
                  )}
                </h1>
                <p className="text-gray-600 text-sm mt-1">
                  {currentStepData?.description}
                </p>
              </div>
              <div className="flex space-x-2">
                {currentStepData?.isOptional && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSkipOptionalStep}
                    className="text-gray-500"
                  >
                    Skip Step
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>

          {/* Content Area - Optimized for scrolling */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {renderStepContent()}
          </div>
        </div>
      </div>
    </div>
  );
};
