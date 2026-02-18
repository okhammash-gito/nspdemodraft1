
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, AlertTriangle } from 'lucide-react';

interface ProjectInspectionProps {
  project: any;
}

export const ProjectInspection: React.FC<ProjectInspectionProps> = ({ project }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Permits & Inspection Information</CardTitle>
        <CardDescription>Status of permits and inspection scheduling</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-medium mb-4">Permit Information</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Permit Number</h4>
                <p className="mt-1">{project.permitNumber}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Status</h4>
                <Badge className={
                  project.permitStatus === 'Active' ? 'bg-green-100 text-green-800' :
                  'bg-amber-100 text-amber-800'
                }>
                  {project.permitStatus}
                </Badge>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Expiration Date</h4>
                <p className="mt-1">{project.permitExpiration}</p>
              </div>
              
              {project.permitStatus === 'Expiring Soon' && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md flex items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-amber-800">Permit Expiring Soon</h4>
                    <p className="mt-1 text-xs text-amber-700">
                      Your permit will expire on {project.permitExpiration}. Please renew it to avoid delays.
                    </p>
                    <Button className="mt-3 text-xs h-8 bg-pse-blue hover:bg-blue-700">
                      Renew Permit
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-6">
              <Button variant="outline" className="text-sm">
                <FileText className="w-4 h-4 mr-2" />
                View Permit Details
              </Button>
              <Button variant="outline" className="text-sm ml-2">
                <FileText className="w-4 h-4 mr-2" />
                L&I Permit Portal
              </Button>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Inspection Information</h3>
            {project.inspectionSchedule ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Scheduled Date</h4>
                  <p className="mt-1">{project.inspectionSchedule.date}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Scheduled Time</h4>
                  <p className="mt-1">{project.inspectionSchedule.time}</p>
                </div>
                
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-start">
                  <Calendar className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-green-800">Inspection Scheduled</h4>
                    <p className="mt-1 text-xs text-green-700">
                      Your inspection is scheduled for {project.inspectionSchedule.date} at {project.inspectionSchedule.time}.
                    </p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <Button variant="outline" className="text-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    Reschedule Inspection
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 mb-4">No inspection scheduled yet.</p>
                
                <Card className="border shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Schedule Inspection</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          className="w-full border rounded-md py-2 px-3 text-sm"
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Preferred Time
                        </label>
                        <select className="w-full border rounded-md py-2 px-3 text-sm">
                          <option>Morning (8AM - 12PM)</option>
                          <option>Afternoon (12PM - 4PM)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Special Instructions
                        </label>
                        <textarea 
                          className="w-full border rounded-md py-2 px-3 text-sm"
                          rows={3}
                          placeholder="Any special access instructions..."
                        ></textarea>
                      </div>
                      
                      <Button className="w-full bg-pse-blue hover:bg-blue-700">
                        Request Inspection
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
