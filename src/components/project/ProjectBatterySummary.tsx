import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Battery, 
  Zap, 
  FileCheck, 
  Calendar, 
  DollarSign, 
  Shield,
  Clock,
  Sun
} from 'lucide-react';
import { Project } from '@/types/project';

interface ProjectBatterySummaryProps {
  project: Project;
  includeSolar?: boolean;
}

export const ProjectBatterySummary: React.FC<ProjectBatterySummaryProps> = ({ 
  project, 
  includeSolar = false 
}) => {
  // Mock battery-specific data
  const batteryData = {
    batteryCapacity: '13.5 kWh',
    batteryBrand: 'Tesla Powerwall',
    batteryCount: 2,
    totalCapacity: '27 kWh',
    powerOutput: '10 kW continuous',
    peakOutput: '14 kW',
    backupDuration: '24+ hours',
    operationMode: 'Self-Consumption + Backup',
    gridInterconnection: 'Required',
    interconnectionStatus: 'Pending Review',
    rebateAmount: 2500,
    rebateStatus: 'Application Submitted',
    warrantyYears: 10
  };

  const solarData = includeSolar ? {
    systemSize: '10.2 kW',
    panelCount: 24,
    annualProduction: '12,500 kWh',
  } : null;

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Battery className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{batteryData.totalCapacity}</div>
                <div className="text-sm text-muted-foreground">Total Capacity</div>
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
                <div className="text-2xl font-bold">{batteryData.powerOutput}</div>
                <div className="text-sm text-muted-foreground">Power Output</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{batteryData.backupDuration}</div>
                <div className="text-sm text-muted-foreground">Backup Duration</div>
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
                <div className="text-2xl font-bold">${batteryData.rebateAmount.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Available Rebate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Battery System Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Battery className="w-5 h-5 text-emerald-500" />
              Battery System
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Battery Brand</div>
                <div className="font-medium">{batteryData.batteryBrand}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Unit Capacity</div>
                <div className="font-medium">{batteryData.batteryCapacity}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Number of Units</div>
                <div className="font-medium">{batteryData.batteryCount} batteries</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Capacity</div>
                <div className="font-medium">{batteryData.totalCapacity}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Power & Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-500" />
              Power & Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Continuous Output</div>
                <div className="font-medium">{batteryData.powerOutput}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Peak Output</div>
                <div className="font-medium">{batteryData.peakOutput}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Operation Mode</div>
                <div className="font-medium text-sm">{batteryData.operationMode}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Warranty</div>
                <div className="font-medium">{batteryData.warrantyYears} years</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Solar Integration (if applicable) */}
        {solarData && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-500" />
                Solar Integration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Solar System Size</div>
                  <div className="font-medium">{solarData.systemSize}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Panel Count</div>
                  <div className="font-medium">{solarData.panelCount} panels</div>
                </div>
                <div className="col-span-2">
                  <div className="text-sm text-muted-foreground">Est. Annual Production</div>
                  <div className="font-medium">{solarData.annualProduction}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Interconnection Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-gray-500" />
              Grid Interconnection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Interconnection Required</span>
              <Badge variant="secondary">
                {batteryData.gridInterconnection}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Application Status</span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                {batteryData.interconnectionStatus}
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
              <span className="text-sm text-muted-foreground">PSE Battery Rebate</span>
              <div className="text-right">
                <div className="font-medium">${batteryData.rebateAmount.toLocaleString()}</div>
                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                  {batteryData.rebateStatus}
                </Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Federal Tax Credit (30%)</span>
              <div className="font-medium">Eligible</div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Time-of-Use Savings</span>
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
