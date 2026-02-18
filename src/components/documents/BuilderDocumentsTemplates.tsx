
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, ExternalLink } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  fileType: string;
  size: string;
  lastUpdated: string;
  isRequired: boolean;
  applicableServices: string[];
}

const mockTemplates: Template[] = [
  {
    id: "TMPL-001",
    name: "Load Calculation Worksheet",
    description: "Standard form for calculating electrical loads in residential developments",
    category: "Electrical",
    fileType: "PDF",
    size: "2.3 MB",
    lastUpdated: "2025-05-01",
    isRequired: true,
    applicableServices: ["100E", "400E"]
  },
  {
    id: "TMPL-002", 
    name: "Gas Load Calculation Form",
    description: "Template for calculating BTU requirements for gas service applications",
    category: "Gas",
    fileType: "Excel",
    size: "1.8 MB",
    lastUpdated: "2025-04-28",
    isRequired: true,
    applicableServices: ["100G", "400G"]
  },
  {
    id: "TMPL-003",
    name: "Site Plan Requirements Checklist",
    description: "Comprehensive checklist of all required elements for site plans",
    category: "Planning",
    fileType: "PDF",
    size: "850 KB",
    lastUpdated: "2025-04-15",
    isRequired: false,
    applicableServices: ["100E", "100G", "400E", "400G"]
  },
  {
    id: "TMPL-004",
    name: "Trenching Detail Template",
    description: "CAD template for trenching plans and underground utility layouts",
    category: "Construction",
    fileType: "DWG",
    size: "4.2 MB",
    lastUpdated: "2025-03-20",
    isRequired: false,
    applicableServices: ["400E", "400G"]
  },
  {
    id: "TMPL-005",
    name: "Environmental Assessment Form",
    description: "Required environmental impact assessment for large developments",
    category: "Environmental",
    fileType: "PDF",
    size: "1.2 MB",
    lastUpdated: "2025-04-10",
    isRequired: true,
    applicableServices: ["400E", "400G"]
  },
  {
    id: "TMPL-006",
    name: "Safety Plan Template",
    description: "Construction safety plan template for utility installation projects",
    category: "Safety",
    fileType: "Word",
    size: "950 KB",
    lastUpdated: "2025-05-05",
    isRequired: true,
    applicableServices: ["100E", "100G", "400E", "400G"]
  }
];

const categories = ["All", "Electrical", "Gas", "Planning", "Construction", "Environmental", "Safety"];

export const BuilderDocumentsTemplates: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = React.useState("All");

  const filteredTemplates = selectedCategory === "All" 
    ? mockTemplates 
    : mockTemplates.filter(template => template.category === selectedCategory);

  const getCategoryBadgeColor = (category: string) => {
    const colors = {
      "Electrical": "bg-blue-100 text-blue-800",
      "Gas": "bg-orange-100 text-orange-800", 
      "Planning": "bg-purple-100 text-purple-800",
      "Construction": "bg-yellow-100 text-yellow-800",
      "Environmental": "bg-green-100 text-green-800",
      "Safety": "bg-red-100 text-red-800"
    };
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-6">
      {/* Header and Category Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Document Templates & Forms</CardTitle>
          <p className="text-sm text-gray-600">
            Download standard forms, templates, and checklists to ensure your submissions meet PSE requirements.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "bg-pse-blue hover:bg-blue-700" : ""}
              >
                {category}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    {template.name}
                    {template.isRequired && (
                      <Badge className="bg-red-100 text-red-800 text-xs">Required</Badge>
                    )}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={getCategoryBadgeColor(template.category)}>
                      {template.category}
                    </Badge>
                    <span className="text-xs text-gray-500">{template.fileType} • {template.size}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{template.description}</p>
              
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">Applicable Service Types:</p>
                  <div className="flex flex-wrap gap-1">
                    {template.applicableServices.map((service) => (
                      <Badge key={service} variant="outline" className="text-xs">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-xs text-gray-500">
                    Updated: {template.lastUpdated}
                  </span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Preview
                    </Button>
                    <Button size="sm" className="bg-pse-blue hover:bg-blue-700">
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Document Requirements Guide</h4>
              <p className="text-sm text-gray-600 mb-3">
                Comprehensive guide on what documents are required for each service type.
              </p>
              <Button variant="outline" size="sm">
                <ExternalLink className="h-3 w-3 mr-1" />
                View Guide
              </Button>
            </div>
            <div>
              <h4 className="font-medium mb-2">Contact Document Support</h4>
              <p className="text-sm text-gray-600 mb-3">
                Get help with document requirements, templates, or submission issues.
              </p>
              <Button variant="outline" size="sm">
                <ExternalLink className="h-3 w-3 mr-1" />
                Contact Support
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
