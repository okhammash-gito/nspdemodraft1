
import React from 'react';
import { BuilderDashboardSummary } from './BuilderDashboardSummary';
import { BuilderUpcomingTasks } from './BuilderUpcomingTasks';
import { BuilderRecentActivity } from './BuilderRecentActivity';
import { BuilderProjectsChart } from './BuilderProjectsChart';
import { GreenEnergySummary } from './GreenEnergySummary';

// Sample data
const projectStats = {
  total: 36,
  actionNeeded: 9,
  onTrack: 20,
  delayed: 2,
  completed: 5,
};

// Sample projects for green energy summary
const allProjects = [
  { type: '100E', status: 'On Track', progress: 50 },
  { type: '400E', status: 'On Track', progress: 35 },
  { type: 'solar-install', status: 'On Track', progress: 45 },
  { type: 'EV-charger', status: 'Action Needed', progress: 20 },
  { type: 'battery-storage', status: 'On Track', progress: 60 },
  { type: 'solar-battery', status: 'In Review', progress: 30 },
];

const upcomingTasks = [
  {
    id: 'task-1',
    projectId: 'PRJ-2025-001',
    projectName: 'Westlake Residences',
    type: 'Document Required',
    dueDate: 'Today',
    priority: 'high' as const,
    status: 'pending',
  },
  {
    id: 'task-2',
    projectId: 'PRJ-2025-003',
    projectName: 'Evergreen Condos',
    type: 'Inspection',
    dueDate: 'Tomorrow',
    priority: 'medium' as const,
    status: 'scheduled',
  },
  {
    id: 'task-3',
    projectId: 'PRJ-2025-005',
    projectName: 'SunRise Solar Installation',
    type: 'Interconnection Review',
    dueDate: 'May 27, 2025',
    priority: 'medium' as const,
    status: 'upcoming',
  },
  {
    id: 'task-4',
    projectId: 'PRJ-2025-006',
    projectName: 'GreenCharge EV Station',
    type: 'Load Study Required',
    dueDate: 'May 28, 2025',
    priority: 'high' as const,
    status: 'pending',
  },
];

const recentActivities = [
  {
    id: 'act-1',
    projectId: 'PRJ-2025-001',
    projectName: 'Westlake Residences',
    type: 'message' as const,
    description: 'New message from PSE Engineering: "Updated plans required for electrical layout"',
    timestamp: '15 minutes ago',
    user: 'Michael Johnson (PSE)',
  },
  {
    id: 'act-2',
    projectId: 'PRJ-2025-005',
    projectName: 'SunRise Solar Installation',
    type: 'status' as const,
    description: 'Interconnection agreement submitted for review',
    timestamp: '1 hour ago',
  },
  {
    id: 'act-3',
    projectId: 'PRJ-2025-007',
    projectName: 'PowerVault Battery System',
    type: 'inspection' as const,
    description: 'Site inspection scheduled for May 25, 2025',
    timestamp: 'Yesterday',
  },
  {
    id: 'act-4',
    projectId: 'PRJ-2025-008',
    projectName: 'EcoHome Solar + Battery',
    type: 'document' as const,
    description: 'Rebate application documents received',
    timestamp: '2 days ago',
  },
];

const chartData = [
  { name: 'Action Needed', value: 9, color: '#F59E0B' },
  { name: 'On Track', value: 20, color: '#10B981' },
  { name: 'Delayed', value: 2, color: '#EF4444' },
  { name: 'Completed', value: 5, color: '#3B82F6' },
];

export const BuilderDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Summary Cards Row */}
      <BuilderDashboardSummary
        projectStats={projectStats}
        upcomingInspections={5}
        pendingDocuments={7}
      />

      {/* Green Energy Summary */}
      <GreenEnergySummary projects={allProjects} />

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Chart */}
        <div className="lg:col-span-1">
          <BuilderProjectsChart 
            chartData={chartData} 
            totalProjects={projectStats.total} 
          />
        </div>
        
        {/* Right Column - Tasks and Activity */}
        <div className="lg:col-span-2 space-y-6">
          <BuilderUpcomingTasks tasks={upcomingTasks} />
          <BuilderRecentActivity activities={recentActivities} />
        </div>
      </div>
    </div>
  );
};
