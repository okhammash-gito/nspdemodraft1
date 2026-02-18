
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLifecyclePhasesForService } from '@/utils/applicationLifecycles';
import { Application } from '@/types/application';
import { ArrowRight } from 'lucide-react';

interface LifecycleOverviewProps {
  serviceType: 'electric' | 'gas';
  applications: Application[];
}

export const LifecycleOverview: React.FC<LifecycleOverviewProps> = ({
  serviceType,
  applications
}) => {
  const phases = getLifecyclePhasesForService(serviceType);
  const serviceApplications = applications.filter(app => 
    app.serviceType === serviceType || app.serviceType === 'combined'
  );

  const getPhaseCount = (phaseId: number) => {
    return serviceApplications.filter(app => app.currentPhase === phaseId).length;
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${serviceType === 'electric' ? 'bg-blue-500' : 'bg-orange-500'}`}></div>
          {serviceType === 'electric' ? 'Electric' : 'Gas'} Service Lifecycle
        </CardTitle>
        <CardDescription>
          {phases.length}-phase process for {serviceType} service installations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {phases.map((phase, index) => (
            <div key={phase.id} className="flex flex-col items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xs font-bold ${phase.color} mb-2`}>
                {serviceType === 'electric' ? phase.id : phase.id - 9}
              </div>
              <p className="text-xs text-center font-medium mb-1">{phase.name}</p>
              <Badge variant="secondary" className="text-xs mb-1">
                {getPhaseCount(phase.id)} active
              </Badge>
              <p className="text-xs text-gray-500 text-center">
                {phase.duration}
              </p>
              {index < phases.length - 1 && (
                <ArrowRight className="h-4 w-4 text-gray-400 mt-2 hidden lg:block" />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
