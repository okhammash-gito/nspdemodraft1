
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Zap, Home, Building, Factory, ArrowRight, CheckCircle, MessageSquare, FileText, Clock, Flame, Settings } from 'lucide-react';

interface WelcomeStepProps {
  onNext: () => void;
  formData: any;
  updateFormData: (data: any) => void;
}

const getServiceTypeInfo = (primaryServiceType: string, serviceType: string) => {
  const serviceTypeMap: Record<string, any> = {
    '100E': {
      title: '100E - Residential Electric',
      description: 'Single-family homes, duplexes, and small residential projects',
      icon: Home,
      features: ['Up to 400 amps', 'Residential meters', 'Standard hookup']
    },
    '400E': {
      title: '400E - Multi-family Electric',
      description: 'Multi-family residential complexes and larger buildings',
      icon: Building,
      features: ['400+ amps', 'Commercial meters', 'Complex installations']
    },
    '201E': {
      title: '201E - Non-residential Electric',
      description: 'Commercial and industrial electrical installations',
      icon: Factory,
      features: ['Commercial grade', 'Industrial meters', 'Heavy load capacity']
    },
    '100G': {
      title: '100G - Residential Gas',
      description: 'Single-family residential natural gas service',
      icon: Home,
      features: ['Residential meters', 'Pressure regulation', 'Safety inspections']
    },
    '400G': {
      title: '400G - Multi-family Gas',
      description: 'Multi-family residential gas service installations',
      icon: Building,
      features: ['Commercial meters', 'Multi-unit service', 'Enhanced safety systems']
    },
    '201G': {
      title: '201G - Non-residential Gas',
      description: 'Commercial and industrial gas service installations',
      icon: Factory,
      features: ['Industrial grade', 'High pressure systems', 'Commercial applications']
    },
    'plat-electric': {
      title: 'Plat Application - Electric',
      description: 'Electrical infrastructure for new developments',
      icon: Building,
      features: ['Development planning', 'Infrastructure design', 'Multi-phase installation']
    },
    'plat-gas': {
      title: 'Plat Application - Gas',
      description: 'Gas infrastructure for new developments',
      icon: Building,
      features: ['Development planning', 'Gas main extensions', 'Distribution systems']
    },
    'combined-residential': {
      title: 'Combined Residential Service',
      description: 'Both electrical and gas service for residential properties',
      icon: Settings,
      features: ['Dual service installation', 'Coordinated scheduling', 'Comprehensive solution']
    },
    'plat-combined': {
      title: 'Plat Application - Combined',
      description: 'Both electrical and gas infrastructure for developments',
      icon: Settings,
      features: ['Complete utility planning', 'Dual infrastructure', 'Development coordination']
    }
  };

  return serviceTypeMap[serviceType] || {
    title: 'Service Request',
    description: 'Utility service installation',
    icon: Zap,
    features: ['Professional installation', 'Quality service', 'Reliable connection']
  };
};

const communicationChannels = [
  {
    name: "In-App Messaging",
    icon: MessageSquare,
    description: "Send and receive messages directly within the Builder Portal"
  },
  {
    name: "Document Sharing",
    icon: FileText,
    description: "Upload, review and collaborate on project documents"
  },
  {
    name: "Status Updates",
    icon: Clock,
    description: "Receive real-time notifications about your project status"
  }
];

export const WelcomeStep: React.FC<WelcomeStepProps> = ({ onNext, formData }) => {
  const [activeTab, setActiveTab] = React.useState('service-overview');

  const serviceInfo = getServiceTypeInfo(formData.primaryServiceType, formData.serviceType);
  const ServiceIcon = serviceInfo.icon;

  const handleContinue = () => {
    onNext();
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Welcome to PSE Service Request Portal
          </h2>
          <p className="text-gray-600">
            Review your selected service and learn about our process
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="service-overview">Service Overview</TabsTrigger>
            <TabsTrigger value="communication">Communication Tools</TabsTrigger>
          </TabsList>
          
          <TabsContent value="service-overview" className="pt-4">
            <Card className="border-pse-blue bg-blue-50 shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center mr-4 bg-pse-blue text-white">
                      <ServiceIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{serviceInfo.title}</CardTitle>
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          Selected
                        </Badge>
                      </div>
                      <CardDescription className="mt-1">
                        {serviceInfo.description}
                      </CardDescription>
                    </div>
                  </div>
                  <CheckCircle className="w-6 h-6 text-pse-blue" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {serviceInfo.features.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-center text-gray-600">
                      <Zap className="w-3 h-3 mr-2 text-gray-400" />
                      {feature}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="communication" className="pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Enhanced Communication Tools</CardTitle>
                <CardDescription>
                  Our new communication system keeps you connected with PSE throughout your project
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {communicationChannels.map((channel, index) => {
                    const Icon = channel.icon;
                    return (
                      <div key={index} className="border rounded-lg p-4 text-center hover:border-blue-300 hover:bg-blue-50 transition-colors">
                        <div className="bg-blue-100 h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Icon className="h-6 w-6 text-pse-blue" />
                        </div>
                        <h3 className="font-medium text-lg mb-2">{channel.name}</h3>
                        <p className="text-gray-600 text-sm">{channel.description}</p>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-pse-blue mb-2">Communication Benefits</h4>
                  <ul className="text-gray-700 space-y-1 text-sm">
                    <li className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      Direct access to PSE project managers and engineers
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      Real-time document collaboration and feedback
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      Faster resolution of issues and questions
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      Transparent project status updates
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-amber-800 mb-2">What to Expect</h4>
          <ul className="text-amber-700 text-sm space-y-1">
            <li>• Complete the 7-step service request process</li>
            <li>• Upload required documentation and plans</li>
            <li>• Receive project number and timeline within 2 business days</li>
            <li>• Track progress through your Builder Portal</li>
          </ul>
        </div>

        <div className="flex justify-end sticky bottom-0 bg-white pt-4 pb-4 z-10 border-t border-gray-200 -mx-6 px-6">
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
