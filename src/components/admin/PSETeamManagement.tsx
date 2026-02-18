
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Mail, Phone, Calendar, FileText } from 'lucide-react';

interface PSETeamManagementProps {
  project: any;
}

export const PSETeamManagement: React.FC<PSETeamManagementProps> = ({ project }) => {
  const teamMembers = [
    {
      name: "Sarah Chen",
      role: "Lead Engineer",
      department: "Engineering",
      assigned: "2025-05-15",
      workload: 75,
      email: "sarah.chen@pse.com",
      phone: "(555) 123-4567",
      status: "active"
    },
    {
      name: "Mike Johnson", 
      role: "Safety Inspector",
      department: "Safety & Compliance",
      assigned: "2025-05-16",
      workload: 60,
      email: "mike.johnson@pse.com",
      phone: "(555) 234-5678",
      status: "active"
    },
    {
      name: "John Edwards",
      role: "Project Manager",
      department: "Project Management",
      assigned: "2025-05-15",
      workload: 80,
      email: "john.edwards@pse.com",
      phone: "(555) 345-6789",
      status: "active"
    },
    {
      name: "Lisa Wang",
      role: "Field Operations",
      department: "Operations",
      assigned: null,
      workload: 45,
      email: "lisa.wang@pse.com",
      phone: "(555) 456-7890",
      status: "available"
    }
  ];

  const getWorkloadColor = (workload: number) => {
    if (workload >= 80) return 'bg-red-100 text-red-800';
    if (workload >= 60) return 'bg-amber-100 text-amber-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'available': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Team Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            PSE Team & Assignments
          </CardTitle>
          <CardDescription>Manage internal team assignments and workload distribution</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">4</p>
              <p className="text-sm text-gray-600">Team Members</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">3</p>
              <p className="text-sm text-gray-600">Active</p>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <p className="text-2xl font-bold text-amber-600">65%</p>
              <p className="text-sm text-gray-600">Avg Workload</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">1</p>
              <p className="text-sm text-gray-600">Available</p>
            </div>
          </div>

          <div className="space-y-4">
            {teamMembers.map((member, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <Avatar>
                      <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.role}</p>
                      <p className="text-xs text-gray-500">{member.department}</p>
                      {member.assigned && (
                        <p className="text-xs text-gray-500">Assigned: {member.assigned}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(member.status)}>
                      {member.status}
                    </Badge>
                    <Badge className={getWorkloadColor(member.workload)}>
                      {member.workload}% Load
                    </Badge>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Mail className="h-3 w-3 mr-1" />
                      {member.email}
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-3 w-3 mr-1" />
                      {member.phone}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    {!member.assigned ? (
                      <Button size="sm">Assign to Project</Button>
                    ) : (
                      <>
                        <Button size="sm" variant="outline">
                          <Calendar className="h-3 w-3 mr-1" />
                          Schedule
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="h-3 w-3 mr-1" />
                          Tasks
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workload Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Department Workload</CardTitle>
          <CardDescription>Current workload distribution across departments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Engineering</span>
                <span className="text-sm text-gray-600">75%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Safety & Compliance</span>
                <span className="text-sm text-gray-600">60%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Project Management</span>
                <span className="text-sm text-gray-600">80%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-amber-600 h-2 rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Field Operations</span>
                <span className="text-sm text-gray-600">45%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resource Planning */}
      <Card>
        <CardHeader>
          <CardTitle>Resource Planning</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button>
              <Users className="h-4 w-4 mr-2" />
              Add Team Member
            </Button>
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Resources
            </Button>
            <Button variant="outline">
              Rebalance Workload
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
