
import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Home, Building2, Factory } from 'lucide-react';

interface ProjectsTemplatesProps {
  onSelectTemplate: () => void;
}

export const ProjectsTemplates: React.FC<ProjectsTemplatesProps> = ({ onSelectTemplate }) => {
  const templates = [
    {
      id: 'template-1',
      name: 'Single Family Residential',
      type: '100E',
      description: 'Template for single family residential electric service.',
      icon: Home,
      documents: ['Site Plan', 'Load Calculation', 'Permit Application'],
      popular: true
    },
    {
      id: 'template-2',
      name: 'Multi-Family Residential',
      type: '400E',
      description: 'Template for multi-family residential electric service.',
      icon: Building2,
      documents: ['Site Plan', 'Load Calculation', 'Units Details', 'Permit Application'],
      popular: false
    },
    {
      id: 'template-3',
      name: 'Single Family Residential with Gas',
      type: '100E+100G',
      description: 'Template for single family residential electric and gas service.',
      icon: Home,
      documents: ['Site Plan', 'Load Calculation', 'Gas Load Sheet', 'Permit Application'],
      popular: true
    },
    {
      id: 'template-4',
      name: 'Multi-Family Gas Service',
      type: '400G',
      description: 'Template for multi-family gas service.',
      icon: Building2,
      documents: ['Site Plan', 'BTU Load Calculation', 'Unit Details', 'Trenching Plan'],
      popular: false
    },
    {
      id: 'template-5',
      name: 'Commercial Electric Service',
      type: '500E',
      description: 'Template for commercial electric service.',
      icon: Factory,
      documents: ['Site Plan', 'Load Calculation', 'Equipment List', 'Permit Application'],
      popular: false
    },
    {
      id: 'template-6',
      name: 'Commercial Gas Service',
      type: '500G',
      description: 'Template for commercial gas service.',
      icon: Factory,
      documents: ['Site Plan', 'BTU Load Calculation', 'Equipment List', 'Trenching Plan'],
      popular: false
    }
  ];

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>Project Templates</CardTitle>
        <CardDescription>
          Start your new project faster with pre-configured templates
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map(template => (
            <Card key={template.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-md bg-blue-50">
                    <template.icon className="h-5 w-5 text-blue-700" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700">
                        {template.type}
                      </Badge>
                      {template.popular && (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                          Popular
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <p className="text-sm text-gray-500">{template.description}</p>
                <div className="mt-3">
                  <div className="text-xs font-medium text-gray-500 mb-1">Required Documents:</div>
                  <div className="flex flex-wrap gap-1">
                    {template.documents.map((doc, i) => (
                      <div key={i} className="flex items-center text-xs text-gray-600 border rounded px-2 py-0.5">
                        <FileText className="h-3 w-3 mr-1" />
                        {doc}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" onClick={onSelectTemplate} className="w-full">
                  Use Template
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
