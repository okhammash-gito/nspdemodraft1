
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Clock, DollarSign } from 'lucide-react';

interface PSEProjectAnalyticsProps {
  project: any;
}

export const PSEProjectAnalytics: React.FC<PSEProjectAnalyticsProps> = ({ project }) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Project Analytics & Performance
          </CardTitle>
          <CardDescription>Comprehensive metrics and performance insights</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">Analytics Dashboard</p>
            <p className="text-sm text-gray-500">
              Detailed project analytics and performance metrics will be displayed here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
