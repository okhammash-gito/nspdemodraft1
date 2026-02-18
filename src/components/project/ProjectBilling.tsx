
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText } from 'lucide-react';

interface ProjectBillingProps {
  project: any;
}

export const ProjectBilling: React.FC<ProjectBillingProps> = ({ project }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Billing & Signatures</CardTitle>
        <CardDescription>Manage payment information and signatures</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-medium mb-4">Billing Information</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Construction Charge Contact</h4>
                <p className="mt-1">{project.billing.constructionContact}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Ongoing Service Billing</h4>
                <p className="mt-1">{project.billing.ongoingBillingInfo}</p>
              </div>
              
              <div className="mt-4">
                <Button variant="outline" className="text-sm">
                  <FileText className="w-4 h-4 mr-2" />
                  Edit Billing Information
                </Button>
              </div>
              
              {project.billing.estimateAvailable ? (
                <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <h4 className="text-sm font-medium">Cost Estimate Available</h4>
                  <p className="mt-1 text-xs text-gray-600">
                    Your project cost estimate is ready for review.
                  </p>
                  <Button variant="outline" className="mt-3 text-xs h-8">
                    <FileText className="w-4 h-4 mr-2" />
                    Download Estimate
                  </Button>
                </div>
              ) : (
                <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <h4 className="text-sm font-medium">Cost Estimate Pending</h4>
                  <p className="mt-1 text-xs text-gray-600">
                    Your cost estimate will be available after engineering review is complete.
                  </p>
                </div>
              )}
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-4">Signature Tracker</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {project.billing.signatures.map((sig, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{sig.name}</TableCell>
                    <TableCell>
                      <Badge className={sig.signed ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>
                        {sig.signed ? 'Signed' : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell>{sig.date || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {project.billing.signatures.some(s => !s.signed) && (
              <div className="mt-4">
                <Button className="bg-pse-blue hover:bg-blue-700">
                  Complete Pending Signatures
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
