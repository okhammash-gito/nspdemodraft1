
import React from 'react';
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { EngineeringQueue } from '@/components/admin/EngineeringQueue';

const PSEEngineeringPortal = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          
          <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              <EngineeringQueue />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default PSEEngineeringPortal;
