
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, FileText, Clock, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ActivityItem {
  id: string;
  projectId: string;
  projectName: string;
  type: 'message' | 'document' | 'status' | 'inspection';
  description: string;
  timestamp: string;
  user?: string;
}

interface BuilderRecentActivityProps {
  activities: ActivityItem[];
}

export const BuilderRecentActivity: React.FC<BuilderRecentActivityProps> = ({ activities }) => {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'message':
        return (
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <MessageSquare className="h-4 w-4 text-blue-600" />
          </div>
        );
      case 'document':
        return (
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <FileText className="h-4 w-4 text-purple-600" />
          </div>
        );
      case 'status':
        return (
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
        );
      case 'inspection':
        return (
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
            <Check className="h-4 w-4 text-green-600" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <Clock className="h-4 w-4 text-gray-600" />
          </div>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-5">
          {activities.map((activity) => (
            <div key={activity.id} className="flex">
              <div className="mr-4 flex-shrink-0">
                {getActivityIcon(activity.type)}
              </div>
              <div>
                <div className="mb-1">
                  <Link to={`/project/${activity.projectId}`} className="font-medium text-blue-600 hover:underline">
                    {activity.projectName}
                  </Link>
                </div>
                <p className="text-sm text-gray-600">{activity.description}</p>
                <div className="mt-1 flex items-center text-xs text-gray-500">
                  <span>{activity.timestamp}</span>
                  {activity.user && (
                    <>
                      <span className="mx-1">•</span>
                      <span>{activity.user}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
