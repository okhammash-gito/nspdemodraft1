import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  FileText, 
  Calendar,
  Filter,
  Eye
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type PermitStatus = 
  | 'submitted' 
  | 'under_review' 
  | 'approved' 
  | 'inspection_scheduled' 
  | 'inspection_complete' 
  | 'permit_closed';

interface PermitRequest {
  id: string;
  permit_number: string;
  customer_first_name: string;
  customer_last_name: string;
  company_name: string;
  electrician_name: string;
  service_type: 'existing' | 'new';
  classification: 'residential' | 'commercial';
  amps: number;
  volts: number;
  status: PermitStatus;
  estimated_installed_value: number;
  requested_inspection_date: string;
  submitted_at: string;
  street_name: string;
  city_town: string;
}

const getStatusColor = (status: PermitStatus) => {
  switch (status) {
    case 'submitted':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'approved':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'inspection_scheduled':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'inspection_complete':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'permit_closed':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusLabel = (status: PermitStatus) => {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under Review';
    case 'approved':
      return 'Approved';
    case 'inspection_scheduled':
      return 'Inspection Scheduled';
    case 'inspection_complete':
      return 'Inspection Complete';
    case 'permit_closed':
      return 'Closed';
    default:
      return status;
  }
};

export default function PermitDashboard() {
  const [permits, setPermits] = useState<PermitRequest[]>([]);
  const [filteredPermits, setFilteredPermits] = useState<PermitRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPermits();
  }, []);

  useEffect(() => {
    filterPermits();
  }, [permits, searchTerm, statusFilter, serviceTypeFilter]);

  const loadPermits = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if user is internal staff to show all permits or just their own
      const { data: profile } = await supabase
        .from('nsp_user_profiles')
        .select('user_type')
        .eq('id', user.id)
        .single();

      let query = supabase
        .from('permit_requests')
        .select(`
          id,
          permit_number,
          customer_first_name,
          customer_last_name,
          company_name,
          electrician_name,
          service_type,
          classification,
          amps,
          volts,
          status,
          estimated_installed_value,
          requested_inspection_date,
          submitted_at,
          street_name,
          city_town
        `)
        .order('submitted_at', { ascending: false });

      // If not internal staff, only show user's own permits
      if (!profile || profile.user_type !== 'internal') {
        query = query.eq('submitted_by', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;

      setPermits(data || []);
    } catch (error: any) {
      console.error('Error loading permits:', error);
      toast.error('Failed to load permits', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterPermits = () => {
    let filtered = permits;

    // Filter by search term (permit number, customer name, or company)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(permit => 
        permit.permit_number.toLowerCase().includes(term) ||
        `${permit.customer_first_name} ${permit.customer_last_name}`.toLowerCase().includes(term) ||
        permit.company_name.toLowerCase().includes(term) ||
        permit.electrician_name.toLowerCase().includes(term)
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(permit => permit.status === statusFilter);
    }

    // Filter by service type
    if (serviceTypeFilter !== 'all') {
      filtered = filtered.filter(permit => permit.service_type === serviceTypeFilter);
    }

    setFilteredPermits(filtered);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading permits...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <Link to="/dashboard">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
            </Button>
          </Link>
          <Link to="/services/wiring-permit">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Permit Request
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Wiring Permit Dashboard
            </CardTitle>
            <CardDescription>
              Track and manage electrical wiring permit requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search permits by number, customer, or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="inspection_scheduled">Inspection Scheduled</SelectItem>
                  <SelectItem value="inspection_complete">Inspection Complete</SelectItem>
                  <SelectItem value="permit_closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={serviceTypeFilter} onValueChange={setServiceTypeFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Service Types</SelectItem>
                  <SelectItem value="existing">Existing</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Permits Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Permit Number</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPermits.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-12">
                        <div className="text-gray-500">
                          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p className="text-lg font-medium mb-2">No permits found</p>
                          <p className="text-sm">
                            {permits.length === 0 
                              ? "You haven't submitted any permit requests yet."
                              : "No permits match your current filters."
                            }
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPermits.map((permit) => (
                      <TableRow key={permit.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {permit.permit_number}
                        </TableCell>
                        <TableCell>
                          {permit.customer_first_name} {permit.customer_last_name}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{permit.company_name}</div>
                            <div className="text-sm text-gray-600">{permit.electrician_name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium capitalize">{permit.service_type}</div>
                            <div className="text-sm text-gray-600">
                              {permit.amps}A / {permit.volts}V
                            </div>
                            <div className="text-sm text-gray-600 capitalize">
                              {permit.classification}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{permit.street_name}</div>
                            <div className="text-gray-600">{permit.city_town}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatCurrency(permit.estimated_installed_value)}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={getStatusColor(permit.status)}
                          >
                            {getStatusLabel(permit.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="h-4 w-4" />
                            {formatDate(permit.submitted_at)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Link to={`/services/permits/${permit.id}`}>
                            <Button size="sm" variant="ghost">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Summary Statistics */}
            {permits.length > 0 && (
              <div className="mt-6 grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {permits.filter(p => p.status === 'submitted').length}
                  </div>
                  <div className="text-sm text-blue-600">Submitted</div>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {permits.filter(p => p.status === 'under_review').length}
                  </div>
                  <div className="text-sm text-yellow-600">Under Review</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {permits.filter(p => p.status === 'approved').length}
                  </div>
                  <div className="text-sm text-green-600">Approved</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {permits.filter(p => p.status === 'inspection_scheduled').length}
                  </div>
                  <div className="text-sm text-purple-600">Scheduled</div>
                </div>
                <div className="bg-indigo-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {permits.filter(p => p.status === 'inspection_complete').length}
                  </div>
                  <div className="text-sm text-indigo-600">Complete</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-gray-600">
                    {permits.filter(p => p.status === 'permit_closed').length}
                  </div>
                  <div className="text-sm text-gray-600">Closed</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}