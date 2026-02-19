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
  MapPin, 
  Calendar,
  Eye,
  AlertTriangle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type LocateStatus = 
  | 'submitted' 
  | 'under_review' 
  | 'scheduled' 
  | 'locate_in_progress' 
  | 'locate_complete' 
  | 'report_available';

interface CableLocateRequest {
  id: string;
  request_number: string;
  contact_name: string;
  business_name?: string;
  contact_phone: string;
  contact_email: string;
  nearest_civic_address: string;
  city: string;
  postal_code: string;
  halifax_water_request: boolean;
  overhead_safe_clearance: boolean;
  locate_required_date: string;
  work_start_date: string;
  site_contact_name: string;
  site_contact_phone: string;
  work_description: string;
  is_emergency: boolean;
  status: LocateStatus;
  submitted_at: string;
  location_map_url?: string;
}

const getStatusColor = (status: LocateStatus) => {
  switch (status) {
    case 'submitted':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'scheduled':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'locate_in_progress':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'locate_complete':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'report_available':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusLabel = (status: LocateStatus) => {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under Review';
    case 'scheduled':
      return 'Scheduled';
    case 'locate_in_progress':
      return 'In Progress';
    case 'locate_complete':
      return 'Complete';
    case 'report_available':
      return 'Report Available';
    default:
      return status;
  }
};

export default function LocateDashboard() {
  const [locates, setLocates] = useState<CableLocateRequest[]>([]);
  const [filteredLocates, setFilteredLocates] = useState<CableLocateRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLocateRequests();
  }, []);

  useEffect(() => {
    filterLocates();
  }, [locates, searchTerm, statusFilter]);

  const loadLocateRequests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if user is internal staff to show all requests or just their own
      const { data: profile } = await supabase
        .from('nsp_user_profiles')
        .select('user_type')
        .eq('id', user.id)
        .single();

      let query = supabase
        .from('cable_locate_requests')
        .select(`
          id,
          request_number,
          contact_name,
          business_name,
          contact_phone,
          contact_email,
          nearest_civic_address,
          city,
          postal_code,
          halifax_water_request,
          overhead_safe_clearance,
          locate_required_date,
          work_start_date,
          site_contact_name,
          site_contact_phone,
          work_description,
          is_emergency,
          status,
          submitted_at,
          location_map_url
        `)
        .order('submitted_at', { ascending: false });

      // If not internal staff, only show user's own requests
      if (!profile || profile.user_type !== 'internal') {
        query = query.eq('submitted_by', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;

      setLocates(data || []);
    } catch (error: any) {
      console.error('Error loading locate requests:', error);
      toast.error('Failed to load locate requests', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterLocates = () => {
    let filtered = locates;

    // Filter by search term (request number, contact name, or address)
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(locate => 
        locate.request_number.toLowerCase().includes(term) ||
        locate.contact_name.toLowerCase().includes(term) ||
        (locate.business_name && locate.business_name.toLowerCase().includes(term)) ||
        locate.nearest_civic_address.toLowerCase().includes(term) ||
        locate.city.toLowerCase().includes(term)
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(locate => locate.status === statusFilter);
    }

    setFilteredLocates(filtered);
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
          <p className="text-gray-600">Loading locate requests...</p>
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
          <Link to="/services/cable-locate">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Locate Request
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-6 w-6" />
              Cable Locate Dashboard
            </CardTitle>
            <CardDescription>
              Track and manage underground cable locate requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by request number, contact name, or address..."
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
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="locate_in_progress">In Progress</SelectItem>
                  <SelectItem value="locate_complete">Complete</SelectItem>
                  <SelectItem value="report_available">Report Available</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Locate Requests Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request Number</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Locate Date</TableHead>
                    <TableHead>Work Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLocates.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <div className="text-gray-500">
                          <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p className="text-lg font-medium mb-2">No locate requests found</p>
                          <p className="text-sm">
                            {locates.length === 0 
                              ? "You haven't submitted any locate requests yet."
                              : "No requests match your current filters."
                            }
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLocates.map((locate) => (
                      <TableRow key={locate.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {locate.request_number}
                            {locate.is_emergency && (
                              <AlertTriangle className="h-4 w-4 text-red-500" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{locate.contact_name}</div>
                            {locate.business_name && (
                              <div className="text-sm text-gray-600">{locate.business_name}</div>
                            )}
                            <div className="text-sm text-gray-600">{locate.contact_phone}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{locate.nearest_civic_address}</div>
                            <div className="text-gray-600">
                              {locate.city}, {locate.postal_code}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {formatDate(locate.locate_required_date)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            {formatDate(locate.work_start_date)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={getStatusColor(locate.status)}
                          >
                            {getStatusLabel(locate.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-600">
                            {formatDate(locate.submitted_at)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Link to={`/services/locates/${locate.id}`}>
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
            {locates.length > 0 && (
              <div className="mt-6 grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {locates.filter(l => l.status === 'submitted').length}
                  </div>
                  <div className="text-sm text-blue-600">Submitted</div>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {locates.filter(l => l.status === 'under_review').length}
                  </div>
                  <div className="text-sm text-yellow-600">Under Review</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {locates.filter(l => l.status === 'scheduled').length}
                  </div>
                  <div className="text-sm text-purple-600">Scheduled</div>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {locates.filter(l => l.status === 'locate_in_progress').length}
                  </div>
                  <div className="text-sm text-orange-600">In Progress</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {locates.filter(l => l.status === 'locate_complete').length}
                  </div>
                  <div className="text-sm text-green-600">Complete</div>
                </div>
                <div className="bg-indigo-50 p-3 rounded-lg text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {locates.filter(l => l.status === 'report_available').length}
                  </div>
                  <div className="text-sm text-indigo-600">Report Available</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}