
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Send, Phone, Mail, User } from 'lucide-react';

interface PSEBuilderCommunicationProps {
  project: any;
}

export const PSEBuilderCommunication: React.FC<PSEBuilderCommunicationProps> = ({ project }) => {
  const messages = project.communications || [];

  return (
    <div className="space-y-6">
      {/* Communication History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Builder Communication
          </CardTitle>
          <CardDescription>External communication history with the builder</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {messages.length > 0 ? (
              messages.map((message: any, index: number) => (
                <div key={index} className={`flex space-x-3 ${
                  message.role === 'pse' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  <div className="flex-shrink-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      message.role === 'pse' ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <User className="w-4 h-4" />
                    </div>
                  </div>
                  <div className={`flex-1 ${
                    message.role === 'pse' ? 'bg-blue-50' : 'bg-gray-50'
                  } p-3 rounded-lg`}>
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-medium text-sm">{message.sender}</p>
                      <p className="text-xs text-gray-500">{message.date} {message.time}</p>
                    </div>
                    <p className="text-sm">{message.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">No messages yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* New Message */}
      <Card>
        <CardHeader>
          <CardTitle>Send Message to Builder</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Subject</label>
              <Input placeholder="Message subject..." className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Message</label>
              <Textarea 
                placeholder="Type your message here..." 
                className="mt-1 min-h-[100px]"
              />
            </div>
            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                <Button variant="outline" size="sm">
                  <Phone className="h-4 w-4 mr-2" />
                  Schedule Call
                </Button>
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
              </div>
              <Button>
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Communication Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" className="h-auto p-4 text-left">
              <div>
                <p className="font-medium">Request Additional Documents</p>
                <p className="text-sm text-gray-600">Send standard document request</p>
              </div>
            </Button>
            <Button variant="outline" className="h-auto p-4 text-left">
              <div>
                <p className="font-medium">Schedule Site Visit</p>
                <p className="text-sm text-gray-600">Coordinate on-site inspection</p>
              </div>
            </Button>
            <Button variant="outline" className="h-auto p-4 text-left">
              <div>
                <p className="font-medium">Project Status Update</p>
                <p className="text-sm text-gray-600">Send progress notification</p>
              </div>
            </Button>
            <Button variant="outline" className="h-auto p-4 text-left">
              <div>
                <p className="font-medium">Issue Resolution</p>
                <p className="text-sm text-gray-600">Address project concerns</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
