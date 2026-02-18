
import React from 'react';
import { PSEAdminHeader } from '@/components/PSEAdminHeader';
import { PSEAdminSidebar } from '@/components/PSEAdminSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { PSEProjectDetails as PSEProjectDetailsComponent } from '@/components/admin/PSEProjectDetails';

const PSEProjectDetails = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PSEAdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <PSEAdminHeader />
          <main className="flex-1 overflow-auto bg-gray-50">
            <PSEProjectDetailsComponent />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default PSEProjectDetails;
