
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface ProjectTimelineProps {
  project: any;
}

export const ProjectTimeline: React.FC<ProjectTimelineProps> = ({ project }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Timeline</CardTitle>
        <CardDescription>History of all changes and updates to this project</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {project.timeline.map((event, idx) => (
            <div key={idx} className="relative">
              {/* Connector Line */}
              {idx < project.timeline.length - 1 && (
                <div className="absolute left-2 top-6 h-full w-0.5 bg-gray-200"></div>
              )}
              
              <div className="flex">
                {/* Event Circle */}
                <div className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500"></div>
                
                {/* Event Content */}
                <div className="ml-4">
                  <div className="flex flex-col sm:flex-row sm:items-center text-sm">
                    <span className="font-medium text-gray-900">{event.date}</span>
                    <span className="sm:mx-2 hidden sm:block text-gray-400">•</span>
                    <span className="text-gray-500">{event.time}</span>
                  </div>
                  
                  <p className="mt-1 text-gray-800">{event.event}</p>
                  <p className="text-sm text-gray-500">by {event.user}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
