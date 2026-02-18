
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const ProjectNotFound = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <Link to="/builder-portal" className="inline-flex items-center text-pse-blue hover:underline mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Project Not Found</h1>
        <p className="text-gray-500">The project you're looking for doesn't exist or you don't have access to it.</p>
        <Button asChild className="mt-6">
          <Link to="/builder-portal">Return to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
};
