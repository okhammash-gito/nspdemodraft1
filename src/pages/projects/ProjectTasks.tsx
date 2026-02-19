import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, CheckCircle, Clock, AlertCircle } from "lucide-react";

export default function ProjectTasks() {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to={`/projects/${id}`}>
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Project
          </Button>
        </Link>
        
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Project Tasks</CardTitle>
                <CardDescription>Track and manage project tasks</CardDescription>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" /> New Task
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-gray-600">No tasks created yet.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
