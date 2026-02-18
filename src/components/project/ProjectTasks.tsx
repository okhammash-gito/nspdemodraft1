
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Clock } from 'lucide-react';

interface ProjectTasksProps {
  project: any;
}

export const ProjectTasks: React.FC<ProjectTasksProps> = ({ project }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Stage Tracker</CardTitle>
        <CardDescription>Track the progress of your project through each stage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {project.stages.map((stage, idx) => (
            <div key={idx} className="relative">
              {/* Connector Line */}
              {idx < project.stages.length - 1 && (
                <div className="absolute left-3 top-6 h-full w-0.5 bg-gray-200"></div>
              )}
              
              <div className="flex">
                {/* Step Circle */}
                <div className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  stage.completed ? 'bg-green-500' : 
                  stage.current ? 'bg-blue-500' : 
                  'bg-gray-200'
                }`}>
                  {stage.completed ? (
                    <Check className="h-3 w-3 text-white" />
                  ) : (
                    <span className={`text-xs font-medium ${
                      stage.current ? 'text-white' : 'text-gray-600'
                    }`}>
                      {idx + 1}
                    </span>
                  )}
                </div>
                
                {/* Step Content */}
                <div className="ml-4 w-full">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <h3 className={`text-base font-medium ${
                        stage.current ? 'text-gray-900' : 'text-gray-600'
                      }`}>
                        {stage.name}
                      </h3>
                      
                      {stage.current && stage.name === 'PSE Intake Review' && (
                        <p className="mt-1 text-sm text-gray-500">
                          Waiting for missing documents
                        </p>
                      )}
                      
                      {stage.current && stage.name === 'Engineering/Design Review' && (
                        <p className="mt-1 text-sm text-gray-500">
                          Design in progress, estimated completion in 2 weeks
                        </p>
                      )}
                      
                      {stage.current && stage.name === 'Permits & Site Readiness' && (
                        <p className="mt-1 text-sm text-gray-500">
                          Permit approval pending
                        </p>
                      )}
                    </div>
                    
                    {stage.current && (
                      <div className="mt-2 md:mt-0">
                        {project.status === 'Action Needed' && stage.name === 'PSE Intake Review' && (
                          <Button className="bg-pse-blue hover:bg-blue-700">
                            Upload Missing Documents
                          </Button>
                        )}
                        
                        {stage.name === 'Engineering/Design Review' && (
                          <Badge className="bg-blue-100 text-blue-800">
                            <Clock className="w-3 h-3 mr-1" /> In Progress
                          </Badge>
                        )}
                        
                        {stage.name === 'Permits & Site Readiness' && (
                          <Button className="bg-pse-blue hover:bg-blue-700">
                            Renew Permit
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
