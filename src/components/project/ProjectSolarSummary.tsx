import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Sun, 
  Zap, 
  FileCheck, 
  Calendar, 
  DollarSign, 
  Leaf,
  Building2,
  Gauge
} from 'lucide-react';
import { Project } from '@/types/project';

interface ProjectSolarSummaryProps {
  project: Project;
}

export const ProjectSolarSummary: React.FC<ProjectSolarSummaryProps> = ({ project }) => {
  // Mock solar-specific data (would come from project in real app)
  const solarData = {
    systemSize: '8.5 kW',
    panelCount: 20,
    panelType: 'Monocrystalline 425W',
    inverterType: 'String Inverter',
    estimatedProduction: '10,200 kWh/year',
    roofType: 'Asphalt Shingle',
    roofAngle: '25°',
    azimuth: 'South-facing',
    interconnectionStatus: 'Application Submitted',
    netMeteringApproved: false,
    rebateAmount: 3200,
    rebateStatus: 'Pending',
    estimatedSavings: 1250,
    co2Offset: 7.2
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Sun className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{solarData.systemSize}</div>
                <div className="text-sm text-muted-foreground">System Size</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{solarData.estimatedProduction}</div>
                <div className="text-sm text-muted-foreground">Est. Annual Production</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">${solarData.estimatedSavings}/yr</div>
                <div className="text-sm text-muted-foreground">Est. Savings</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Leaf className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{solarData.co2Offset} tons/yr</div>
                <div className="text-sm text-muted-foreground">CO₂ Offset</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sun className="w-5 h-5 text-amber-500" />
              System Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Panel Count</div>
                <div className="font-medium">{solarData.panelCount} panels</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Panel Type</div>
                <div className="font-medium">{solarData.panelType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Inverter Type</div>
                <div className="font-medium">{solarData.inverterType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">System Size</div>
                <div className="font-medium">{solarData.systemSize}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Site Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-gray-500" />
              Site Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Roof Type</div>
                <div className="font-medium">{solarData.roofType}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Roof Angle</div>
                <div className="font-medium">{solarData.roofAngle}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Orientation</div>
                <div className="font-medium">{solarData.azimuth}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Address</div>
                <div className="font-medium text-sm">{project.address}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interconnection Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Gauge className="w-5 h-5 text-blue-500" />
              Interconnection Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Application Status</span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                {solarData.interconnectionStatus}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Net Metering</span>
              <Badge variant={solarData.netMeteringApproved ? "default" : "secondary"}>
                {solarData.netMeteringApproved ? 'Approved' : 'Pending'}
              </Badge>
            </div>
            <div className="pt-2">
              <div className="text-sm text-muted-foreground mb-2">Process Progress</div>
              <Progress value={project.progress} className="h-2" />
              <div className="text-xs text-muted-foreground mt-1">{project.progress}% Complete</div>
            </div>
          </CardContent>
        </Card>

        {/* Rebates & Incentives */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              Rebates & Incentives
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">PSE Solar Rebate</span>
              <div className="text-right">
                <div className="font-medium">${solarData.rebateAmount.toLocaleString()}</div>
                <Badge variant="secondary" className="text-xs">
                  {solarData.rebateStatus}
                </Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Federal Tax Credit (30%)</span>
              <div className="font-medium">Eligible</div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">WA Sales Tax Exemption</span>
              <div className="font-medium">Eligible</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            Installation Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {project.stages.map((stage, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  stage.completed ? 'bg-green-100 text-green-600' : 
                  stage.current ? 'bg-blue-100 text-blue-600' : 
                  'bg-gray-100 text-gray-400'
                }`}>
                  {stage.completed ? (
                    <FileCheck className="w-4 h-4" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <div className={`font-medium ${stage.current ? 'text-blue-600' : ''}`}>
                    {stage.name}
                  </div>
                </div>
                {stage.current && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    Current
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
