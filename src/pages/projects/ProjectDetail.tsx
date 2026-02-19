import React from 'react';
import { useParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { NspCard } from '@/components/ui/nsp-components';

export default function ProjectDetail() {
  const { projectId } = useParams();

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white border-b border-gray-200 pb-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Project Detail</h1>
          <p className="text-gray-600">Project ID: {projectId}</p>
        </div>

        <NspCard className="p-6">
          <h2 className="text-lg font-semibold mb-4">Project Information</h2>
          <p className="text-gray-600">
            Project detail page is being loaded...
          </p>
          <p className="text-sm text-gray-500 mt-4">
            This is a simplified version of the project detail page to ensure the application runs properly.
          </p>
        </NspCard>
      </div>
    </AppShell>
  );
}