
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BuilderDocumentsDashboard } from './BuilderDocumentsDashboard';
import { BuilderDocumentsList } from './BuilderDocumentsList';
import { BuilderDocumentsUpload } from './BuilderDocumentsUpload';
import { BuilderDocumentsTemplates } from './BuilderDocumentsTemplates';

export const BuilderDocuments: React.FC = () => {
  const [activeProject, setActiveProject] = useState("all");

  return (
    <div className="space-y-6">
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="documents">All Documents</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>
        
        <TabsContent value="dashboard">
          <BuilderDocumentsDashboard 
            activeProject={activeProject} 
            setActiveProject={setActiveProject} 
          />
        </TabsContent>
        
        <TabsContent value="documents">
          <BuilderDocumentsList 
            activeProject={activeProject} 
            setActiveProject={setActiveProject} 
          />
        </TabsContent>
        
        <TabsContent value="upload">
          <BuilderDocumentsUpload activeProject={activeProject} />
        </TabsContent>
        
        <TabsContent value="templates">
          <BuilderDocumentsTemplates />
        </TabsContent>
      </Tabs>
    </div>
  );
};
